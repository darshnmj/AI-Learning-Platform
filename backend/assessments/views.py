from rest_framework.response import Response
from rest_framework.decorators import api_view,permission_classes
from rest_framework.permissions import IsAuthenticated
from .models import AssessmentAttempt,Assessment,Question,AttemptAnswer
from .serializers import AssessmentSerializer,QuestionCreateSerializer,AssessmentAttemptSerializer,AttemptAnswerSerializer,AssessmentAttemptResultSerializer,AttemptAnswerResultSerializer,StudentQuestionSerializer
from django.shortcuts import get_object_or_404
from django.db.models import Sum
from decimal import Decimal
from django.utils import timezone
from .utils import is_attempt_expired
from django.db.models import Q                            #Q is provided by Django and is used to create complex database query conditions, such as OR, AND, and NOT.
# We use filter() because a user can have multiple assessments.
# - filter() → Returns multiple matching records (QuerySet).
# - get() → Returns exactly one matching record. It raises an error if zero or multiple records are found

# get_object_or_404() is a Django shortcut that does two things:
# 1. Tries to retrieve one matching object from the database.
# 2. If the object doesn't exist, automatically returns an HTTP 404 Not Found response.
# Why use it instead of get()? If the assessment doesn't exist, Django raises a DoesNotExist exception. We would need to handle that exception ourselves.

# - assessment_list_create works with the entire collection:
#   - GET → Retrieve all assessments belonging to the logged-in user.
#   - POST → Create a new assessment.
  
@api_view(['GET','POST'])
@permission_classes([IsAuthenticated])
def assessment_list_create(request):
    if request.method == 'GET':
        assessment=Assessment.objects.filter(
            Q(user=request.user) | Q(is_published=True)                       #- Q(user=request.user) → Fetches the logged-in user's assessments.- Q(is_published=True) → Fetches assessments published by anyone.- | → Combines both conditions using OR.
            )
        serializer=AssessmentSerializer(assessment,many=True)
        return Response(serializer.data,status=200)
    
    elif request.method == 'POST':
        serializer=AssessmentSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response(serializer.data,status=201)
        
    return Response(serializer.errors,status=400)

# - assessment_detail works with one specific assessment:
#   - GET → Retrieve one assessment.
#   - PATCH → Update that assessment.
#   - DELETE → Delete that assessment.

@api_view(['GET','PATCH','DELETE'])
@permission_classes([IsAuthenticated])
def assessment_detail(request,assessment_id):
    if request.method == 'GET':
        assessment = get_object_or_404(
            Assessment.objects.filter(
                Q(user=request.user) | Q(is_published=True)                      #Allow students to start assessments published by other users, while owners can still start their own assessments.
            ),
            id=assessment_id
        )

        serializer = AssessmentSerializer(assessment)
        return Response(serializer.data, status=200)

    elif request.method == 'PATCH':
        assessment = get_object_or_404(
            Assessment,
            id=assessment_id,
            user=request.user
        )

        serializer = AssessmentSerializer(
            assessment,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=200)

        return Response(serializer.errors, status=400)

    elif request.method == 'DELETE':
        assessment = get_object_or_404(
            Assessment,
            id=assessment_id,
            user=request.user
        )

        assessment.delete()
        return Response(
            {'message': 'Assessment deleted successfully'},
            status=200
        )



# 1. Create question – QuestionCreateSerializer
# Method: POST
# Suppose the assessment owner wants to add a question to an assessment.

# 2. Display questions – StudentQuestionSerializer
# Method: GET
# Now suppose a student opens the assessment and wants to see its questions.

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def question_create(request,assessment_id):
    assessment=get_object_or_404(Assessment,id=assessment_id,user=request.user)
    serializer=QuestionCreateSerializer(data=request.data)

    if serializer.is_valid():
        serializer.save(assessment=assessment)         #This assigns the question to the assessment we retrieved from the URL. Also, checking user=request.user ensures only the assessment owner can add questions.
        return Response(serializer.data,status=201)
    
    return Response(serializer.errors,status=400)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def question_list(request,assessment_id):
    assessment=get_object_or_404(
        Assessment.objects.filter(
            Q(user=request.user) | Q(is_published=True)        #Allow students to retrieve questions from published assessments created by other users.
        ),
        id=assessment_id                        
    )
    questions=assessment.questions.all()    #related_name='questions' This lets us retrieve all questions associated with an assessment through the assessment object.

    serializer=StudentQuestionSerializer(questions,many=True)

    return Response(serializer.data,status=200)



# The Assessment Attempt API manages a student's participation in an assessment.

# It handles the complete attempt lifecycle:
# 1. Start attempt: Create an attempt record when the student starts an assessment.
# 2. Save answers: Store the student's selected answers.
# 3. Submit attempt: Compare selected answers with correct answers and calculate the score.
# 4. View result: Return the final score, percentage, and pass/fail status.


# 1. Start attempt: Create an attempt record when the student starts an assessment. is this for this
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def start_assessment(request,assessment_id):
    assessment=get_object_or_404(
        Assessment.objects.filter(
            Q(user=request.user) | Q(is_published=True)        #Allow students to start assessments published by other users, while owners can still start their own assessments.
        ),
        id=assessment_id
    )

    if not assessment.questions.exists():                 #questions is the related name in the questions model
        return Response(
            {'error': 'This assessment has no questions.'},
            status=400
        )
        
    attempt_count=AssessmentAttempt.objects.filter(
        assessment=assessment,
        user=request.user
    ).count()
    
    if assessment.max_attempts is not None and attempt_count >= assessment.max_attempts:
        return Response(
            {'error': 'Maximum attempts reached.'},
            status=400
        )
    
    total_marks=assessment.questions.aggregate(
        total=Sum('marks')
    )['total'] or 0
    
    attempt=AssessmentAttempt.objects.create(
        assessment=assessment,
        user=request.user,
        total_marks=total_marks
    )
    
    serializer=AssessmentAttemptSerializer(attempt)
    return Response(serializer.data,status=201)


# Create the Save Answer view
# Purpose: This API allows a student to save their selected answer for a question during an active assessment attempt.
# We'll use the attempt ID and question ID from the URL to identify the records securely.

# Update the existing save_answer view
# Purpose: Allow students to change their previously saved answers before submitting the assessment.

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def save_answer(request,attempt_id,question_id):
    
    attempt=get_object_or_404(AssessmentAttempt,id=attempt_id,user=request.user,status='in_progress')
    
    if is_attempt_expired(attempt):
        return Response(
            {'error': 'Assessment time limit has expired.'},
            status=400
        )
    question=get_object_or_404(Question,id=question_id,assessment=attempt.assessment)        #assessment=attempt.assessment here the attempt stores the object from the AssessmentAttempt and from taht we get the assessment here
    
    serializer=AttemptAnswerSerializer(
        data=request.data,
        context={'question':question}               #Validate the selected answer Currently, your save_answer view accepts a selected_answer. We should ensure that the selected answer actually exists in that question's options.also update the AttemptAnswerSerilizer here
        )
    
    if serializer.is_valid():
        answer,created=AttemptAnswer.objects.update_or_create(
            attempt=attempt,
            question=question,
            # explain this here This defaults dictionary tells Django which field should be updated when an existing answer is found, or set when a new answer is created.
            defaults={
                'selected_answer': serializer.validated_data['selected_answer']                      
            }
        )
        answer_serializer=AttemptAnswerSerializer(answer)
        return Response(
            answer_serializer.data,
            status=201 if created else 200
        )
    return Response(serializer.errors,status=400)

    
# # Submit Assessment API
# Purpose: Evaluates the student's answers and saves the final assessment result.
# 1. Get attempt: Finds the student's attempt and checks ownership and in_progress status.
# 2. Initialize score: Starts the total score at 0.
# 3. Get answers: Retrieves all submitted answers along with their related questions.
# 4. Check answers: Compares each selected answer with the correct answer.
# 5. Award marks: Gives question marks for correct answers and zero for incorrect answers.
# 6. Save answers: Updates each answer with its correctness and awarded marks.
# 7. Calculate percentage: Calculates the final percentage using score and total marks.
# 8. Check result: Compares the percentage with the passing percentage to determine pass or fail.
# 9. Update attempt: Sets the score, percentage, result, submission status and submission time.
# 10. Save and respond: Saves the final result and returns it as JSON with HTTP 200.

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def submit_answer(request,attempt_id):
    attempt=get_object_or_404(AssessmentAttempt,id=attempt_id,user=request.user,status='in_progress')

    score=Decimal(0.00)
    answers=attempt.answers.select_related('question').all()
    
    for answer in answers:
        if answer.selected_answer.strip().casefold() == answer.question.correct_answer.strip().casefold():
            answer.is_correct=True
            answer.marks_awarded=answer.question.marks
            score += answer.question.marks
        
        else:
            answer.is_correct=False
            answer.marks_awarded=Decimal('0.00')
        
        answer.save()
    
    percentage=(
        (score/attempt.total_marks)*Decimal('100') if attempt.total_marks > 0 else Decimal('0.00')
    )
    
    attempt.score=score
    attempt.percentage=percentage
    attempt.is_passed=percentage>=attempt.assessment.passing_percentage
    attempt.status='submitted'
    attempt.submitted_at=timezone.now()
    attempt.save()
    
    serializer=AssessmentAttemptSerializer(attempt)
    return Response(serializer.data,status=200)
            
            
            
# Assessment Attempt History API.
# Purpose: Allows students to retrieve all their previous assessment attempts, including scores, percentages, pass/fail status and submission dates.
# Overall attempt history – All assessments taken by the student.or logged in user

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def attempt_history(request):
    attempts=AssessmentAttempt.objects.filter(user=request.user).select_related('assessment').order_by('-started_at')
    serializer=AssessmentAttemptSerializer(attempts,many=True)
    return Response(serializer.data,status=200)


# Assessment-Specific History: Shows attempts for one particular assessment.
# Suppose a student has taken Python Basics (Assessment ID: 1) three times.

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def assessment_attempt_history(request,assessment_id):
    assessment=get_object_or_404(
        Assessment.objects.filter(
            Q(user=request.user) | Q(is_published=True)                                #The history should show only the logged-in user's attempts, regardless of whether the assessment is published or private. For example: - Private assessment: Only its creator can access it, and they see only their own attempts. - Published assessment: Other users can also access it, but each user sees only their own attempts.
        ),
        id=assessment_id
    )
    attempt=AssessmentAttempt.objects.filter(
        assessment=assessment,
        user=request.user
    ).order_by('-started_at')

    serializer=AssessmentAttemptSerializer(attempt,many=True)
    return Response(serializer.data,status=200)


# Attempt Result Detail API.

# This API will let a student retrieve the detailed result of a specific submitted attempt, including:
# - Each question.
# - The student's selected answer.
# - Whether the answer was correct.
# - Marks awarded.
# - The question's explanation.
# We should also ensure the API doesn't reveal result details for an attempt that hasn't been submitted.

# # Purpose: This view allows a student to retrieve the complete result of a submitted assessment attempt,
#including overall marks and individual question details.

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def attempt_result(request,attempt_id):
    attempt=get_object_or_404(
        AssessmentAttempt,
        id=attempt_id,
        user=request.user,
        status='submitted'
    )
    
    serializer=AssessmentAttemptResultSerializer(attempt)
    return Response(serializer.data,status=200)
