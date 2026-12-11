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
    serializer=SubjectSerializer(
        data=request.data,
        context={'request': request}
        )
    
    if serializer.is_valid():
        serializer.save(user=request.user)
        return Response(serializer.data,status=200)
    
    return Response(serializer.errors,status=400)

# subject_detail – Get one particular subject by its ID (GET), update it (PUT/PATCH), or delete it (DELETE).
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
            partial=(request.method=='PATCH'),
            context={'request': request}
        )
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data,status=200)
        
        return Response(serializer.errors,status=400)
    
    elif request.method=='DELETE':
        subject.delete()
        return Response({'message':'subject is deleted'},status=200)
    
    
    
# Get all topics and create a new topic
@api_view(['GET','POST'])
@permission_classes([IsAuthenticated])
def topic_list_create(request):
    # GET: Returns the logged-in user's topics.
    if request.method=='GET':
        topic=Topic.objects.filter(subject__user=request.user)    #subject → ForeignKey field name in Topic. user → Field name inside Subject. coz here Topic has no direct user field
        serializer=TopicSerializer(topic,many=True)
        return Response(serializer.data,status=200)
    
    # POST: Creates a topic and Its ownership comes through the selected Subject..
    serializer=TopicSerializer(
        data=request.data,
        context={'request': request}
        )
    
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data,status=200)
    
    return Response(serializer.errors,status=400)

# topic_detail – Get one particular topic by its ID (GET), update it (PUT/PATCH), or delete it (DELETE).
@api_view(['GET','PUT','PATCH','DELETE'])
@permission_classes([IsAuthenticated])
def topic_detail(request,topic_id):
    #owner ship filtering users subject__user coz topic does not have the direct user
    topic=get_object_or_404(
        Topic,id=topic_id,subject__user=request.user                      
    )
    
    if request.method=='GET':
        serializer=TopicSerializer(topic)
        return Response(serializer.data,status=200)
    
    elif request.method in ['PUT','PATCH']:
        serializer=TopicSerializer(
            topic,
            data=request.data,
            partial=(request.method=='PATCH'),
            context={'request': request}
        )
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data,status=200)
        
        return Response(serializer.errors,status=400)
    
    elif request.method=='DELETE':
        topic.delete()
        return Response({'message':'topic is deleted'},status=200)
    
    
# Get all notes and create a new note
@api_view(['GET','POST'])
@permission_classes([IsAuthenticated])
def note_list_create(request):
    # GET: Returns the logged-in user's notes.
    if request.method=='GET':
        note=Note.objects.filter(user=request.user)
        serializer=NoteSerializer(note,many=True)
        return Response(serializer.data,status=200)
    
    # POST: Creates a note and assigns it to the logged-in user.
    serializer=NoteSerializer(
        data=request.data,
        context={'request': request}
        )
    
    if serializer.is_valid():
        serializer.save(user=request.user)
        return Response(serializer.data,status=200)
    
    return Response(serializer.errors,status=400)

# note_detail – Get one particular note by its ID (GET), update it (PUT/PATCH), or delete it (DELETE).
@api_view(['GET','PUT','PATCH','DELETE'])
@permission_classes([IsAuthenticated])
def note_detail(request,note_id):
    note=get_object_or_404(
        Note,id=note_id,user=request.user
    )
    
    if request.method=='GET':
        serializer=NoteSerializer(note)
        return Response(serializer.data,status=200)
    
    elif request.method in ['PUT','PATCH']:
        serializer=NoteSerializer(
            note,
            data=request.data,
            partial=(request.method=='PATCH'),
            context={'request': request}
        )
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data,status=200)
        
        return Response(serializer.errors,status=400)
    
    elif request.method=='DELETE':
        note.delete()
        return Response({'message':'note is deleted'},status=200)
    