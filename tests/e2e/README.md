# End-to-end tests

Browser tests that click through the real pages (login, the hall, the book modal, every librarian tab). They are separate from the 42 API tests in `tests/`.

1. Install Playwright (no browser download needed, it uses your installed Chrome):

   ```
   pip install playwright
   ```

2. Start the application in another terminal:

   ```
   python run.py
   ```

3. Run them:

   ```
   python -m pytest tests/e2e -q
   ```

If the app runs on another address, set `E2E_BASE_URL` (default `http://127.0.0.1:5000`). The tests log in with the sample accounts from `database/seed.sql`, so run `python database/setup_db.py` first if you changed the data.
