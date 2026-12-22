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
        
    def validate_passing_percentage(self,value):
        if not 1 <= value <= 100:
            raise serializers.ValidationError(
                "Passing percentage must be between 1 and 100."
            )
        return value

    def validate_max_attempts(self,value): 
        if value is not None and value <= 0:                      # allow None Because None means unlimited attempts in our model. We must allow it.
            raise serializers.ValidationError(
                "Maximum attempts must be greater than zero."
            )
        return value
    
    def validate_time_limit(self,value):
        if value is not None and value <= 0:                      #Why allow None? Because our model defines null=True, meaning an assessment can have unlimited time.
            raise serializers.ValidationError(
                "Time limit must be greater than zero."
            )
        return value
    
    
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
        
    def validate(self, data):                  # Why use validate() instead of validate_correct_answer()? Because we need to compare two fields: - options - correct_answer
        options=data.get('options')            # data comes from the incoming request (request.data)
        correct_answer=data.get('correct_answer')

        if correct_answer not in options:
            raise serializers.ValidationError({
                'correct_answer': 'Correct answer must be one of the provided options.'                 
            })
        return data

    def validate_marks(self,value):
        if value<=0:
            raise serializers.ValidationError(
                "Marks must be greater than zero."
            )
        return value
# - QuestionCreateSerializer: Allows the backend to save AI-generated questions, including correct answers and explanations.
# - Assessment read-only: Ensures the question is linked to the assessment specified in the URL, preventing incorrect or conflicting relationships.from frontend to pass the wrong assessment

# StudentQuestionSerializer – Used to show questions to students without revealing correct_answer and explanation
# Purpose: It returns assessment questions to students without exposing correct_answer or explanation before they submit the assessment.
# Why do we need it?
# Our existing QuestionCreateSerializer includes correct_answer. We shouldn't use that serializer for students while they are taking an assessment.

class StudentQuestionSerializer(serializers.ModelSerializer):
    class Meta:
        model=Question
        fields=['id','question_text','question_type','options','marks','order']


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
    
    def validate_selected_answer(self,value):
        question=self.context.get('question')

        if value  not in question.options:
            raise serializers.ValidationError(
                "Please select a valid option."
            )
        
        return value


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


class AttemptAnswerResultSerializer(serializers.ModelSerializer):
    question_text=serializers.CharField(
        source='question.question_text',
        read_only=True
    )    
    correct_answer=serializers.CharField(
        source='question.correct_answer',
        read_only=True
    )    
    question_type = serializers.CharField(
        source='question.question_type',
        read_only=True
    )
    explanation = serializers.CharField(
        source='question.explanation',
        read_only=True
    )
    class Meta:
        model=AttemptAnswer
        fields=['id','question','question_text','question_type','selected_answer','correct_answer','is_correct','marks_awarded','explanation']


class AssessmentAttemptResultSerializer(serializers.ModelSerializer):
    answers=AttemptAnswerResultSerializer(many=True)
    class Meta:
        model=AssessmentAttempt
        fields=['id','assessment','status','started_at','submitted_at','score','total_marks','percentage','is_passed','answers']


# - We use two serializers to display the complete assessment result.
# - AssessmentAttemptResultSerializer handles one complete attempt and returns the score, percentage, status and pass/fail result.
# - Inside it, AttemptAnswerResultSerializer(many=True) handles multiple answer records belonging to that attempt.
# - The answers relationship comes from related_name='answers' in the AttemptAnswer model, allowing us to access answers using attempt.answers.all().
# - DRF automatically retrieves these answers through the nested serializer.
# - AttemptAnswerResultSerializer converts each answer into JSON and retrieves question text, correct answer and explanation using source.
# - read_only=True means these related fields are only displayed, not modified.
# - Finally, both serializers combine the overall attempt details and individual answer details into one JSON response.