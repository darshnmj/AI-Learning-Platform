
from datetime import timedelta
from django.utils import timezone

def is_attempt_expired(attempt):           #attempt is an AssessmentAttempt model object.
    if attempt.assessment.time_limit is None:
        return False
    
    expiry_time=attempt.started_at + timedelta(minutes=attempt.assessment.time_limit)

    return timezone.now() >= expiry_time
    