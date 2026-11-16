from rest_framework.response import Response
from rest_framework.decorators import api_view,permission_classes,parser_classes
from .models import Document,DocumentChunk,DocumentProcessingJob
from .serializers import DocumentSerializer,DocumentProcessingJobSerializer,DocumentChunksSerializer
from  rest_framework.permissions import IsAuthenticated
from rest_framework.parsers import MultiPartParser,FormParser,JSONParser
from pathlib import Path
from django.shortcuts import get_object_or_404
from .services.text_extractor import extract_pdf_text

# document_list_create will get all documents and also upload one document 
@api_view(['GET','POST'])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser,FormParser])
def document_list_create(request):
    if request.method == 'GET':
        document=Document.objects.filter(user=request.user)
        serializer=DocumentSerializer(document,many=True)
        return Response(serializer.data,status=200)
    
    serializer=DocumentSerializer(data=request.data)
    if serializer.is_valid():
        uploaded_file=serializer.validated_data['file']
        document=serializer.save(
            user=request.user,
            file_type=Path(uploaded_file.name).suffix.lower().lstrip('.'),
            file_size=uploaded_file.size
            )
        
        #Extract text from PDF and save it in database
        if document.file_type == 'pdf':
            document.extracted_text=extract_pdf_text(document.file.path)
            document.save(update_fields=['extracted_text'])
            
            
        return Response(serializer.data,status=201)
    
    return Response(serializer.errors,status=400)



# document_detail will retrieve, update, or delete one particular document.

@api_view(['GET','PUT','PATCH','DELETE'])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser,FormParser,JSONParser])
def document_detail(request,document_id):
    document=get_object_or_404(
        Document,
        user=request.user,
        id=document_id
    )
    
    if request.method=='GET':
        serializer=DocumentSerializer(document)
        return Response(serializer.data,status=200)
    
    elif request.method in ['PUT','PATCH']:
        serializer=DocumentSerializer(
            document,
            data=request.data,
            partial=(request.method == 'PATCH'),
        )
        
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data,status=200)
        
        return Response(serializer.errors,status=400)
    
    elif request.method== 'DELETE':
        document.delete()
        return Response({'message':'document is deleted'},status=200)
    