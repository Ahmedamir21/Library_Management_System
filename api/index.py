"""Entry point for Vercel: expose the Flask app as a WSGI handler."""
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)

from app import create_app  # noqa: E402

app = create_app()


class FixRewrittenPath:
    """Vercel rewrites every request to /api/index. If the runtime keeps that
    path in the WSGI environ, put the real path back so the Flask routes match."""

    PREFIX = "/api/index"

    def __init__(self, wsgi_app):
        self.wsgi_app = wsgi_app

    def __call__(self, environ, start_response):
        script = environ.get("SCRIPT_NAME", "") or ""
        path = environ.get("PATH_INFO", "") or ""
        full = script + path
        if full.startswith(self.PREFIX):
            environ["SCRIPT_NAME"] = ""
            environ["PATH_INFO"] = full[len(self.PREFIX):] or "/"
        return self.wsgi_app(environ, start_response)


app.wsgi_app = FixRewrittenPath(app.wsgi_app)
