# - First line: Imports the Celery application from celery.py and gives it the name celery_app.
# - Second line: Specifies that celery_app should be imported when someone uses from config import *.
# This makes Django load the Celery application automatically when the project starts.
# - This code automatically imports the Celery application when Django loads the config package.
# - But it does not start the Celery worker.You still need to start the Celery worker manually using:
# Remember: Importing the Celery application ≠ starting the Celery worker.

from .celery import app as celery_app

__all__ = ('celery_app',)