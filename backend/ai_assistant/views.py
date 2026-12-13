from rest_framework.decorators import api_view,permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from .serializers import AskQuestionSerializer,ConversationSerializer,MessageSerializer,SendMessageSerializer
from .services.rag_service import answer_question
from . models import Conversation,Message


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def ask_question(request):
    serializer=AskQuestionSerializer(data=request.data)
    if serializer.is_valid():
        question=serializer.validated_data['question']
        answer=answer_question(question,request.user)
        
        return Response({
            'question': question,
            'answer': answer
        }, status=201)
        
    return Response(serializer.errors,status=400)

@api_view(['GET','POST'])
@permission_classes([IsAuthenticated])
def conversations(request):
    if request.method == 'GET':
        conversation=Conversation.objects.filter(user=request.user).order_by('-updated_at')
        serializer=ConversationSerializer(conversation,many=True)

        return Response(serializer.data,status=200)
    
    elif request.method == 'POST':
        serializer=ConversationSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response(serializer.data,status=201)
        
    return Response(serializer.errors,status=400)


@api_view(['GET','POST'])
@permission_classes([IsAuthenticated])
def conversation_message(request,conversation_id):
    conversation=Conversation.objects.filter(
        id=conversation_id,
        user=request.user
    ).first()                     #insted of get() we uses first() that returns None when their is no conversation exitst
    
    if not conversation:
        return Response(
            {'error': 'Conversation not found'},
            status=404
        )

# GET: Retrieve previous messages
    if request.method == 'GET':
        messages = conversation.messages.all().order_by('created_at')
        # Remember in our Message model, we defined:Because we used related_name='messages', Django allows us to access all messages belonging to a particular conversation using:conversation.messages
        # Without related_name	conversation.message_set.all()
        serializer=MessageSerializer(messages,many=True)
        return Response(serializer.data,status=200)

# POST: Send a new message
    elif request.method == 'POST':
        serializer=SendMessageSerializer(data=request.data)
        if serializer.is_valid():
            content=serializer.validated_data['content']

            conversation_history=list(conversation.messages.all().order_by('created_at'))      # list() fetches the database records immediately and stores them in a Python list., calling list() is primarily used to force immediate evaluation of a lazy QuerySet message is the related name and this is to get the conversation of the context 
            # Save user's message                                                              # - QuerySet: Django waits until you actually need the messages to fetch them. - list(QuerySet): Django fetches the messages immediately and keeps them in a list.
            user_message=Message.objects.create(                                               # list() here not for speed, but to make sure we capture the old conversation history before saving the new message.
                conversation=conversation,
                role='user',
                content=content
            )
            
            # Generate AI answer using RAG
            answer=answer_question(content,user=request.user,conversation_history=conversation_history)

            # Save assistant's answer
            assistant_message=Message.objects.create(
                conversation=conversation,
                role='assistant',
                content=answer
            )
            
            # Update conversation's updated_at timestamp save the conversation model and update its updated_at timestamp.
            conversation.save()
            
            # Serialize both messages  The serializer converts this into JSON-compatible data. helps send both records to the frontend.
            user_data=MessageSerializer(user_message)
            assistant_data=MessageSerializer(assistant_message)

            return Response(
                {
                    'user_message': user_data.data,
                    'assistant_message': assistant_data.data
                },
                status=201
            )
    return Response(serializer.errors,status=400)
            

#for delete and update any field or title in convesation model
@api_view(['DELETE','PATCH'])
@permission_classes([IsAuthenticated])
def conversation_details(request,conversation_id):
    conversation=Conversation.objects.filter(
        id=conversation_id,
        user=request.user,
    ).first()
    
    if not conversation:
        return Response(
            {'error': 'Conversation not found'},
            status=404
        )
    
    if request.method == 'DELETE':
        conversation.delete()
        
        return Response(
            {'message': 'Conversation deleted successfully'},
            status=200
        )
    
    elif request.method == 'PATCH':
        serializer=ConversationSerializer(conversation,data=request.data,partial=True)  #   partial=True It tells the serializer that we're updating only the fields provided in the request, rather than requiring every field.
        
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data,status=200)

    return Response(serializer.errors,status=400)

    
    
