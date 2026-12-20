"""End-to-end smoke tests: a real browser against a running app.

Start the app first (``python run.py``), then run ``python -m pytest e2e -q``.
They need ``pip install playwright`` but no browser download: they use the
Chrome already installed on the machine. Kept apart from the 42 API tests in
``tests/`` so the two suites can run separately.
"""
import os
import urllib.request

import pytest

pytest.importorskip("playwright")
from playwright.sync_api import sync_playwright  # noqa: E402

BASE = os.environ.get("E2E_BASE_URL", "http://127.0.0.1:5000")


def _server_up():
    try:
        urllib.request.urlopen(BASE + "/login", timeout=3)
        return True
    except Exception:
        return False


pytestmark = pytest.mark.skipif(not _server_up(), reason="start the app first: python run.py")


class UI:
    """The page plus the browser errors seen on it."""

    def __init__(self, page):
        self.page = page
        self.errors = []


@pytest.fixture(scope="module")
def browser():
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome", headless=True)
        yield browser
        browser.close()


@pytest.fixture
def ui(browser):
    page = browser.new_page()
    ui = UI(page)
    page.on("pageerror", lambda e: ui.errors.append(str(e)))
    yield ui
    page.close()


def login(ui, email, password):
    ui.page.goto(BASE + "/login")
    ui.page.fill("#l-email", email)
    ui.page.fill("#l-pass", password)
    ui.page.click("#login-form button.btn")


def test_member_hall_and_book_modal(ui):
    login(ui, "mona@example.com", "member123")
    ui.page.wait_for_url("**/hall")
    ui.page.wait_for_selector(".book")
    ui.page.locator(".book").first.click()
    ui.page.wait_for_selector("#overlay:not([hidden])")
    assert ui.page.locator("#mTitle").inner_text()
    ui.page.keyboard.press("Escape")
    assert ui.page.locator("#overlay[hidden]").count() == 1
    assert ui.errors == []


def test_librarian_tabs(ui):
    login(ui, "Library@gmail.com", "Library1234@")
    ui.page.wait_for_url("**/librarian")
    for tab in ("requests", "loans", "queue", "books", "categories", "members", "activity", "overview"):
        ui.page.click(f"#tabs button[data-tab='{tab}']")
        ui.page.wait_for_timeout(500)
        assert ui.page.locator("#view").inner_text().strip()
    assert ui.errors == []
