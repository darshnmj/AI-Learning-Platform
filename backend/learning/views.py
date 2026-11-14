from rest_framework.response import Response
from rest_framework.decorators import api_view,permission_classes
from rest_framework.permissions import IsAuthenticated
from .models import Course,Subject,Topic,Note
from .serializers import CourseSerializer,SubjectSerializer,TopicSerializer,NoteSerializer
from django.shortcuts import get_object_or_404
# get_object_or_404() is simpler because it automatically handles the 404 error. and the simple filter method also works but it handles error even when their is not course in short


# Create a new course (POST) and get all your courses (GET).
@api_view(['GET','POST'])
@permission_classes([IsAuthenticated])
def course_list_create(request):
    # GET: Returns only the logged-in user's courses.
    if request.method == 'GET':
        course=Course.objects.filter(user=request.user)
        serializer=CourseSerializer(course,many=True)
        return Response(serializer.data,status=200)
    
    # POST: Creates a course and automatically assigns it to the logged-in user.
    serializer=CourseSerializer(data=request.data)
    
    if serializer.is_valid():
        serializer.save(user=request.user)
        return Response(serializer.data,status=200)
    
    return Response(serializer.errors,status=400)


# course_detail – Get one particular course by its ID (GET), update it (PUT/PATCH), or delete it (DELETE).
@api_view(['GET','PUT','PATCH','DELETE'])
@permission_classes([IsAuthenticated])
def course_detail(request,course_id):
    course=get_object_or_404(
        Course,id=course_id,user=request.user
    )
    
    if request.method=='GET':
        serializer=CourseSerializer(course)
        return Response(serializer.data, status=200)
    
    elif request.method in ['PUT','PATCH']:
        serializer=CourseSerializer(
            course,
            data=request.data,
            partial=(request.method=='PATCH')
        )
        
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data,status=200)
        
        return Response(serializer.errors,status=400)
    
    elif request.method == 'DELETE':
        course.delete()
        return Response({'message':'course is deleted'},status=200)
    
# Get all subjects and create a new subject
@api_view(['GET','POST'])
@permission_classes([IsAuthenticated])
def subject_list_create(request):
    # GET: Returns the logged-in user's subjects.
    if request.method=='GET':
        subject=Subject.objects.filter(user=request.user)
        serializer=SubjectSerializer(subject,many=True)
        return Response(serializer.data,status=200)
    
    # POST: Creates a subject and assigns it to the logged-in user.
    serializer=SubjectSerializer(data=request.data)
    
    if serializer.is_valid():
        serializer.save(user=request.user)
        return Response(serializer.data,status=200)
    
    return Response(serializer.errors,status=400)

@api_view(['GET','PUT','PATCH','DELETE'])
@permission_classes([IsAuthenticated])
def subject_detail(request,subject_id):
    subject=get_object_or_404(
        Subject,id=subject_id,user=request.user
    )
    
    if request.method=='GET':
        serializer=SubjectSerializer(subject)
        return Response(serializer.data,status=200)
    
    elif request.method in ['PUT','PATCH']:
        serializer=SubjectSerializer(
            subject,
            data=request.data,
            partial=(request.method=='PATCH')
        )
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data,status=200)
        
        return Response(serializer.errors,status=400)
    
    elif request.method=='DELETE':
        subject.delete()
        return Response({'message':'subject is deleted'},status=200)
    
    
