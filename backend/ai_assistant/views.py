from rest_framework.decorators import api_view,permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from .serializers import AskQuestionSerializer
from .services.rag_service import answer_question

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
        }, status=200)
        
    return Response(serializer.errors,status=400)