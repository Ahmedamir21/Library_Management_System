"""Flask application: routes only. Rules are in services.py, SQL in data_access.py."""
import os
import secrets
import time
from collections import defaultdict, deque
from datetime import date
from functools import wraps

import psycopg2
from flask import Flask, Response, jsonify, redirect, render_template, request, session

from . import services as svc
from .services import LMSError

# login attempts kept in memory, per address. On a serverless host every
# instance has its own counter, so it slows brute force down instead of
# stopping it completely.
LOGIN_LIMIT = 10
LOGIN_WINDOW = 60  # seconds
_login_attempts = defaultdict(deque)


def _client_ip():
    forwarded = request.headers.get("X-Forwarded-For")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.remote_addr or "unknown"


def create_app():
    app = Flask(__name__, static_folder="../static", template_folder="../templates")
    secret = os.environ.get("SECRET_KEY")
    if not secret:
        # No key set: use a random one. Sessions then reset on every restart.
        secret = secrets.token_hex(32)
        app.logger.warning("SECRET_KEY is not set, using a random key (logins reset on restart)")
    app.config["SECRET_KEY"] = secret
    app.config["SESSION_COOKIE_HTTPONLY"] = True
    app.config["SESSION_COOKIE_SAMESITE"] = "Lax"
    # the cookie only travels over HTTPS on the deployed site (Vercel), but a
    # plain http://localhost demo has no HTTPS, so it stays off there
    secure = os.environ.get("SESSION_COOKIE_SECURE")
    app.config["SESSION_COOKIE_SECURE"] = (
        secure == "1" if secure is not None else bool(os.environ.get("VERCEL"))
    )
    app.json.sort_keys = False

    # ---------- request guards ----------

    @app.before_request
    def make_csrf_token():
        if "csrf_token" not in session:
            session["csrf_token"] = secrets.token_hex(16)

    @app.before_request
    def csrf_protect():
        # the API only speaks JSON with a custom header, which a cross-site
        # form cannot send; the token covers the rest
        if request.method in ("POST", "PUT", "PATCH", "DELETE"):
            if app.testing:
                return None
            token = session.get("csrf_token")
            if not token or request.headers.get("X-CSRF-Token") != token:
                return jsonify(error="Invalid or missing CSRF token"), 403
        return None

    @app.before_request
    def limit_login():
        if request.path != "/api/login" or request.method != "POST":
            return None
        if app.testing:
            return None
        attempts = _login_attempts[_client_ip()]
        now = time.time()
        while attempts and now - attempts[0] > LOGIN_WINDOW:
            attempts.popleft()
        if len(attempts) >= LOGIN_LIMIT:
            return jsonify(error="Too many login attempts, wait a minute and try again"), 429
        return None

    @app.after_request
    def count_failed_login(response):
        # only wrong passwords count, a normal login or demo is never limited
        if request.path == "/api/login" and request.method == "POST" and not app.testing:
            attempts = _login_attempts[_client_ip()]
            if response.status_code == 401:
                attempts.append(time.time())
            elif response.status_code == 200:
                attempts.clear()
            if len(_login_attempts) > 1000:  # keep memory bounded
                _login_attempts.clear()
        return response

    @app.after_request
    def security_headers(response):
        if response.mimetype == "text/html":
            # private pages must not be stored by proxies or the browser cache
            response.headers["Cache-Control"] = "no-store"
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault("X-Frame-Options", "DENY")
        response.headers.setdefault("Referrer-Policy", "same-origin")
        response.headers.setdefault("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
        response.headers.setdefault(
            "Content-Security-Policy",
            "default-src 'self'; img-src 'self' data: https://covers.openlibrary.org https://archive.org https://*.archive.org; "
            "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; "
            "script-src 'self' 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; "
            "base-uri 'self'; form-action 'self'",
        )
        return response

    app.jinja_env.globals["csrf_token"] = lambda: session.get("csrf_token", "")

    # ---------- helpers ----------

    def api_login_required(role=None):
        def wrap(fn):
            @wraps(fn)
            def inner(*args, **kwargs):
                if "user" not in session:
                    return jsonify(error="Please log in first"), 401
                if role and session["user"]["role"] != role:
                    return jsonify(error="You are not allowed to do this"), 403
                return fn(*args, **kwargs)
            return inner
        return wrap

    def page_login_required(role=None):
        def wrap(fn):
            @wraps(fn)
            def inner(*args, **kwargs):
                if "user" not in session:
                    return redirect("/login")
                if role and session["user"]["role"] != role:
                    return redirect("/")
                return fn(*args, **kwargs)
            return inner
        return wrap

    def body():
        data = request.get_json(silent=True)
        if not isinstance(data, dict):
            raise LMSError("Request body must be JSON")
        return data

    def me():
        return session["user"]

    def log(action, details=""):
        svc.log_action(me(), action, details)

    @app.errorhandler(LMSError)
    def handle_lms_error(e):
        return jsonify(error=e.message), e.status

    @app.errorhandler(psycopg2.OperationalError)
    def handle_db_down(e):
        app.logger.error("database error: %s", e)
        return jsonify(error="The database is not available right now, please try again"), 503

    @app.errorhandler(psycopg2.Error)
    def handle_db_error(e):
        app.logger.error("database error: %s", e)
        return jsonify(error="Something went wrong on the server"), 500

    @app.errorhandler(psycopg2.errors.NumericValueOutOfRange)
    def handle_number_out_of_range(e):
        # a number too big for the database column is a bad request, not a crash
        return jsonify(error="Value out of range"), 400

    @app.errorhandler(404)
    def not_found(e):
        if request.path.startswith("/api/"):
            return jsonify(error="Not found"), 404
        return redirect("/")

    @app.errorhandler(Exception)
    def handle_other(e):
        from werkzeug.exceptions import HTTPException
        wants_json = request.path.startswith("/api/")
        if isinstance(e, HTTPException):
            if wants_json:
                return jsonify(error=e.description), e.code
            return e.description, e.code
        app.logger.exception(e)
        if wants_json:
            return jsonify(error="Something went wrong on the server"), 500
        return "Something went wrong on the server", 500

    # ---------- pages ----------

    @app.get("/")
    def home():
        if "user" not in session:
            return redirect("/login")
        return redirect("/librarian" if me()["role"] == "librarian" else "/hall")

    @app.get("/login")
    def login_page():
        return render_template("login.html")

    @app.get("/hall")
    @page_login_required()
    def hall_page():
        return render_template("hall.html", user=me())

    @app.get("/my-books")
    @page_login_required("member")
    def my_books_page():
        return render_template("my_books.html", user=me())

    @app.get("/librarian")
    @page_login_required("librarian")
    def librarian_page():
        return render_template("librarian.html", user=me())

    @app.get("/profile")
    @page_login_required("member")
    def profile_page():
        return render_template("profile.html", user=me())

    # ---------- auth ----------

    @app.post("/api/login")
    def api_login():
        d = body()
        user = svc.login(d.get("email"), d.get("password"))
        session["user"] = user
        log("login")
        return jsonify(user)

    @app.post("/api/register")
    def api_register():
        d = body()
        user = svc.register_member(d.get("full_name"), d.get("email"), d.get("password"), d.get("phone"))
        session["user"] = user
        log("register", user["name"])
        return jsonify(user), 201

    @app.post("/api/logout")
    def api_logout():
        session.clear()
        return jsonify(ok=True)

    @app.get("/api/me")
    @api_login_required()
    def api_me():
        return jsonify(me())

    @app.get("/api/profile")
    @api_login_required("member")
    def api_profile():
        return jsonify(svc.profile(me()["id"]))

    @app.put("/api/profile")
    @api_login_required("member")
    def api_update_profile():
        user = svc.update_profile(me()["id"], body())
        session["user"] = user          # the top bar shows the new name
        log("update profile")
        return jsonify(message="Profile saved", user=user)

    # ---------- catalogue ----------

    @app.get("/api/categories")
    @api_login_required()
    def api_categories():
        return jsonify(svc.list_categories())

    @app.post("/api/categories")
    @api_login_required("librarian")
    def api_add_category():
        row = svc.add_category(body().get("name"))
        log("add category", row["name"])
        return jsonify(row), 201

    @app.put("/api/categories/<int:category_id>")
    @api_login_required("librarian")
    def api_edit_category(category_id):
        row = svc.edit_category(category_id, body().get("name"))
        log("edit category", row["name"])
        return jsonify(row)

    @app.delete("/api/categories/<int:category_id>")
    @api_login_required("librarian")
    def api_delete_category(category_id):
        svc.remove_category(category_id)
        log("delete category", "id " + str(category_id))
        return jsonify(ok=True)

    @app.get("/api/books")
    @api_login_required()
    def api_books():
        return jsonify(svc.search_books(request.args.get("q"), request.args.get("category_id")))

    @app.get("/api/books/<int:book_id>")
    @api_login_required()
    def api_book(book_id):
        return jsonify(svc.get_book(book_id))

    @app.get("/api/books/<int:book_id>/qr.svg")
    @api_login_required()
    def api_book_qr(book_id):
        return Response(svc.book_qr(book_id), mimetype="image/svg+xml")

    @app.post("/api/books")
    @api_login_required("librarian")
    def api_add_book():
        book = svc.add_book(body())
        log("add book", book["title"])
        return jsonify(book), 201

    @app.put("/api/books/<int:book_id>")
    @api_login_required("librarian")
    def api_edit_book(book_id):
        book = svc.edit_book(book_id, body())
        log("edit book", book["title"])
        return jsonify(book)

    @app.delete("/api/books/<int:book_id>")
    @api_login_required("librarian")
    def api_delete_book(book_id):
        svc.remove_book(book_id)
        log("delete book", "id " + str(book_id))
        return jsonify(ok=True)

    # ---------- borrowing ----------

    @app.post("/api/borrow")
    @api_login_required("member")
    def api_borrow():
        record = svc.request_borrow(me()["id"], body().get("book_id"))
        log("borrow", record["title"])
        return jsonify(message="Request sent, collect the book from the library", borrowing=record), 201

    @app.post("/api/borrow/direct")
    @api_login_required("librarian")
    def api_direct_borrow():
        d = body()
        record = svc.direct_borrow(me()["id"], d.get("member_id"), d.get("book_id"))
        log("direct borrow", record["title"] + " to " + record["member_name"])
        return jsonify(message="Borrow recorded", borrowing=record), 201

    @app.get("/api/borrowings")
    @api_login_required()
    def api_borrowings():
        return jsonify(svc.borrowings_for(me()["role"], me()["id"], request.args.get("status")))

    @app.post("/api/borrowings/<int:borrow_id>/approve")
    @api_login_required("librarian")
    def api_approve(borrow_id):
        record = svc.approve(borrow_id, me()["id"])
        log("approve", record["title"] + " · " + record["member_name"])
        return jsonify(message="Request approved", borrowing=record)

    @app.post("/api/borrowings/<int:borrow_id>/reject")
    @api_login_required("librarian")
    def api_reject(borrow_id):
        record = svc.reject(borrow_id, me()["id"])
        log("reject", record["title"] + " · " + record["member_name"])
        message = "Request rejected, the copy is available again"
        if record.get("offered_to"):
            message = "Request rejected, the copy was given to " + record["offered_to"] + " from the queue (waiting for approval)"
        return jsonify(message=message, borrowing=record)

    @app.post("/api/borrowings/<int:borrow_id>/return")
    @api_login_required("librarian")
    def api_return(borrow_id):
        record = svc.return_book(borrow_id, me()["id"])
        log("return", record["title"] + " · " + record["member_name"])
        message = "Return recorded"
        if record.get("offered_to"):
            message = "Return recorded, the copy was given to " + record["offered_to"] + " from the queue (waiting for approval)"
        return jsonify(message=message, borrowing=record)

    @app.post("/api/borrowings/<int:borrow_id>/renew")
    @api_login_required("member")
    def api_renew(borrow_id):
        record = svc.renew(borrow_id, me()["id"])
        log("renew", record["title"])
        return jsonify(message="Renewed, the new due date is " + record["due_date"].strftime("%d %b %Y"),
                       borrowing=record)

    @app.post("/api/borrowings/<int:borrow_id>/cancel")
    @api_login_required("member")
    def api_cancel_request(borrow_id):
        record = svc.cancel_request(borrow_id, me()["id"])
        log("cancel request", record["title"])
        message = "Request cancelled, the copy is available again"
        if record.get("offered_to"):
            message = "Request cancelled, the copy was given to " + record["offered_to"] + " from the queue (waiting for approval)"
        return jsonify(message=message, borrowing=record)

    # ---------- reservations ----------

    @app.post("/api/reserve")
    @api_login_required("member")
    def api_reserve():
        record = svc.reserve(me()["id"], body().get("book_id"))
        log("reserve", record["title"])
        return jsonify(message="You are number " + str(record["position"]) + " in the queue", reservation=record), 201

    @app.get("/api/reservations")
    @api_login_required()
    def api_reservations():
        return jsonify(svc.reservations_for(me()["role"], me()["id"]))

    @app.post("/api/reservations/<int:reservation_id>/cancel")
    @api_login_required("member")
    def api_cancel_reservation(reservation_id):
        record = svc.cancel_reservation(reservation_id, me()["id"])
        log("cancel reservation", record["title"])
        return jsonify(message="Reservation cancelled", reservation=record)

    # ---------- librarian ----------

    @app.get("/api/members")
    @api_login_required("librarian")
    def api_members():
        return jsonify(svc.members())

    @app.get("/api/activity")
    @api_login_required("librarian")
    def api_activity():
        return jsonify(svc.activity())

    @app.get("/api/dashboard")
    @api_login_required("librarian")
    def api_dashboard():
        return jsonify(svc.dashboard())

    @app.get("/api/stats")
    @api_login_required("librarian")
    def api_stats():
        return jsonify(svc.stats())

    @app.get("/api/export/<kind>.<fmt>")
    @api_login_required("librarian")
    def api_export(kind, fmt):
        if fmt == "csv":
            text, filename = svc.export_csv(kind)
            return Response(text, mimetype="text/csv",
                            headers={"Content-Disposition": 'attachment; filename="' + filename + '"'})
        if fmt == "xlsx":
            data, filename = svc.export_xlsx(kind)
            return Response(data, mimetype="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                            headers={"Content-Disposition": 'attachment; filename="' + filename + '"'})
        raise LMSError("Unknown export format", 404)

    # ---------- PWA ----------

    @app.get("/sw.js")
    def service_worker():
        # served from / so its scope covers the whole app, not only /static
        res = app.send_static_file("sw.js")
        res.headers["Service-Worker-Allowed"] = "/"
        res.headers["Cache-Control"] = "no-cache"
        return res

    return app
