# Remember, serializers act as the bridge between Django models and API data.

# They will help us:
# - Convert Assessment model objects into JSON for the frontend.
# - Validate incoming data.
# - Accept assessment creation requests.

# It performs two main jobs:
# 1. Converts Django model objects into JSON that the frontend can understand.
# 2. Converts incoming JSON into validated Python data that the backend can use.



# **************************It means the frontend can see these fields, but it cannot change or send values for them to control the backend.**************
# Direction	What happens?
# Frontend → Backend	Frontend cannot set read-only fields.
# Backend → Frontend	Backend can still send read-only fields in the response.

from rest_framework import serializers
from .models import Assessment,AssessmentAttempt,Question,AttemptAnswer
class AssessmentSerializer(serializers.ModelSerializer):
    class Meta:
        model=Assessment
        fields='__all__'
        read_only_fields=['id','user','created_at','updated_at']

# Why make user read-only?
# We should assign the assessment owner using the authenticated user (request.user) in our API view, not trust a user ID sent by the frontend. This prevents users from creating assessments under someone else's account.

# class QuestionSerializer(serializers.ModelSerializer):
#     class Meta:
#         model=Question
#         fields='__all__'
#         read_only_fields=['id','correct_answer','created_at']

# we made correct_answer read-only.
# Why?
# When students take an assessment, the API should return:
# - Question text
# - Available options
# - Marks
# - Question order
# But it should never reveal the correct answer before submission.
# We'll handle correct answers separately when implementing assessment creation and answer evaluation.

# We'll replace the existing QuestionSerializer with these two serializers:
# - QuestionCreateSerializer: Allows the assessment owner to provide the correct answer when creating questions.
# - Later, StudentQuestionSerializer: Will return question details without revealing the correct answer.


class QuestionCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model=Question
        fields='__all__'
        read_only_fields=['id','assessment','created_at']

# - QuestionCreateSerializer: Allows the backend to save AI-generated questions, including correct answers and explanations.
# - Assessment read-only: Ensures the question is linked to the assessment specified in the URL, preventing incorrect or conflicting relationships.from frontend to pass the wrong assessment


class AssessmentAttemptSerializer(serializers.ModelSerializer):
    class Meta:
        model=AssessmentAttempt
        fields='__all__'
        read_only_fields=['id','user','status','started_at','submitted_at','score','total_marks','percentage','is_passed']
        
#  Why is only assessment writable?
# When a student starts an assessment, the frontend needs to tell the backend:
# "I want to attempt this particular assessment."
# So the frontend sends:
# {
#     "assessment": 5
# }
# Here, 5 is the ID of the assessment.
# The backend then:
# - Gets the logged-in user from request.user.
# - Creates an attempt for that user.
# - Automatically sets the starting time.
# - Sets the status to in_progress.
# - Initializes the score fields to zero.

class AttemptAnswerSerializer(serializers.ModelSerializer):
    class Meta:
        model=AttemptAnswer
        fields='__all__'
        read_only_fields=['id','attempt','question','is_correct','marks_awarded','answered_at']


# Why these fields are read-only?
# When a student answers a question:
# - attempt: Which assessment attempt this answer belongs to.
# - question: Which question the student is answering.
# - selected_answer: The option selected by the student.
# These three fields are writable.

# The backend calculates:
# - is_correct: Whether the selected answer is correct.
# - marks_awarded: How many marks the student receives.
# - answered_at: When the answer was last saved.
# This prevents students from deciding their own marks or correctness.

# Why make attempt and question read-only?
# The backend gets these IDs from the URL and assigns them automatically, preventing users from submitting incorrect or unrelated IDs.