"""Entry point for Vercel: expose the Flask app as a WSGI handler.

Vercel looks for a Flask instance named ``app`` in index.py at the project
root and runs it as a single function with the original request path.
"""
from app import create_app

app = create_app()
