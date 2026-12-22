from rest_framework.response import Response
from rest_framework.decorators import api_view,permission_classes
from rest_framework.permissions import IsAuthenticated
from learning.models import Course,Subject,Topic,Note
from django.db.models import Max,Avg
from assessments.models import AssessmentAttempt


# This API will give the logged-in user a quick summary of their learning activity, including content counts and recently created items.
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def learning_overview(request):
    # Calculate total learning content.
    total_courses=Course.objects.filter(user=request.user).count()
    total_subjects=Subject.objects.filter(user=request.user).count()
    total_topics=Topic.objects.filter(subject__user=request.user).count()
    total_notes=Note.objects.filter(user=request.user).count()

    # Collect recently created learning content.
    recent_items=[]
    models=[
        (Course,'Course'),
        (Subject,'Subject'),
        (Topic,'Topic'),
        (Note,'Note'),
    ]
    
    for model,content_type in models:
        if model == Topic:
            items=model.objects.filter(subject__user=request.user)
        else:
            items=model.objects.filter(user=request.user)
        
        for item in items.order_by('-created_at')[:5]:
            recent_items.append({
                'id':str(item.id),
                'title':item.title,
                'type':content_type,
                'created_at':item.created_at
            })
    
     # Sort all items and select the five newest.
    recent_items.sort(
        key=lambda item : item['created_at'],
        reverse=True
    )

    return Response({
        'total_courses':total_courses,
        'total_subjects':total_subjects,
        'total_topics':total_topics,
        'total_notes':total_notes,
        'recent_items':recent_items[:5]
    },status=200)
    


# It will show the logged-in user's assessment statistics, such as total attempts, average score, highest score, pass/fail counts, and recent assessment results.
# For accurate performance statistics, we'll consider only submitted attempts, because in-progress attempts don't have final results yet.


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def assessment_performance(request):
    # Get the logged-in user's submitted attempts.
    attempts=AssessmentAttempt.objects.filter(user=request.user,status='submitted')

    # Calculate assessment performance statistics.
    total_attempts=attempts.count()
    passed_attempts=attempts.filter(is_passed=True).count()
    failed_attempts=attempts.filter(is_passed=False).count()

    performance=attempts.aggregate(
        average_percentage=Avg('percentage'),                             # it returns the dictonary here 
        highest_percentage=Max('percentage')
    )
    
    # Collect the five most recent assessment results.
    recent_results=[]

    for attempt in attempts.select_related('assessment').order_by('-submitted_at')[:5]:
        recent_results.append({
            'assessment_title': attempt.assessment.title,
            'score': attempt.score,
            'total_marks': attempt.total_marks,
            'percentage': attempt.percentage,
            'is_passed': attempt.is_passed,
            'submitted_at': attempt.submitted_at
        })
        
    return Response({
        'total_attempts': total_attempts,
        'passed_attempts': passed_attempts,
        'failed_attempts': failed_attempts,
        'average_percentage': performance['average_percentage'] or 0,                         
        'highest_percentage': performance['highest_percentage'] or 0,
        'recent_results': recent_results
    },status=200)
    
# What does performance actually contain?
# After .aggregate() executes, Django returns a dictionary like this:
# performance = {    
#                'average_percentage': 80,
#                'highest_percentage': 100
#             }
# So, performance is simply a dictionary containing both calculated statistics.