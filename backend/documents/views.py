from rest_framework.response import Response
from rest_framework.decorators import api_view,permission_classes,parser_classes
from .models import Document,DocumentChunk,DocumentProcessingJob
from .serializers import DocumentSerializer,DocumentProcessingJobSerializer,DocumentChunksSerializer
from  rest_framework.permissions import IsAuthenticated
from rest_framework.parsers import MultiPartParser,FormParser,JSONParser
from pathlib import Path
from django.shortcuts import get_object_or_404
# from .services.text_extractor import extract_pdf_text,extract_image_text,extract_docx_text,extract_txt_text,extract_pptx_text,extract_xlsx_text
# from .services.text_chunker import create_document_chunk
from .tasks import process_document

ALLOWED_FILE_TYPES = [
    'pdf',
    'docx',
    'txt',
    'pptx',
    'xlsx',
    'jpg',
    'jpeg',
    'png'
]

MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB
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
        file_type=Path(uploaded_file.name).suffix.lower().lstrip('.')
        if file_type not in ALLOWED_FILE_TYPES:
            return Response(
                {'error': 'Unsupported file format.'},
                status=400
            )
        if uploaded_file.size > MAX_FILE_SIZE:
            return Response(
                {'error': 'File size must not exceed 10 MB.'},
                status=400
            )
            
        document=serializer.save(
            user=request.user,
            file_type=file_type,
            file_size=uploaded_file.size
            )
        
        # OLD CODE - REMOVE
        # #Extract text from PDF and save it in database
        # if document.file_type == 'pdf':
        #     document.extracted_text=extract_pdf_text(document.file.path)
            
        # #Extract the text from image
        # elif document.file_type in ['jpg', 'jpeg', 'png']:
        #     document.extracted_text=extract_image_text(document.file.path)
        
        # #Extract the text from Docx
        # elif document.file_type == 'docx':
        #     document.extracted_text=extract_docx_text(document.file.path)
            
        # #Extract the text from txt
        # elif document.file_type == 'txt':
        #     document.extracted_text=extract_txt_text(document.file.path)
            
        # #Extract the text from pptx
        # elif document.file_type == 'pptx':
        #     document.extracted_text=extract_pptx_text(document.file.path)

        # #Extract the text from xlsx
        # elif document.file_type == 'xlsx':
        #     document.extracted_text=extract_xlsx_text(document.file.path)
            

        # document.save(update_fields=['extracted_text'])
        # create_document_chunk(document)
            
        # NEW: Create a processing job
        job = DocumentProcessingJob.objects.create(
            document=document,
            job_type='document_processing'
        )
        
        # NEW: Send document processing task to Celery
        process_document.delay(document.id,job.id)
        
        # NEW: Return document and processing job details
        return Response({
            'message': 'Document uploaded successfully. Processing has started.',
            'document': DocumentSerializer(document).data,
            'processing_job': DocumentProcessingJobSerializer(job).data
        }, status=201)
    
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
    

# This view allows an authenticated user to check the latest processing status of an uploaded document.
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def document_processing_status(request,document_id):
    
    job=DocumentProcessingJob.objects.filter(
        document__id=document_id,
        document__user=request.user
    ).order_by('created_at').first()               #.first() because we want to retrieve one processing job, not a QuerySet containing multiple jobs.
    if not job:
        return Response(
            {'error': 'Processing job not found.'},
            status=404
        )
        
    serializer=DocumentProcessingJobSerializer(job)
    return Response(serializer.data,status=200)

# Since DocumentProcessingJob doesn't have a user field, we use its ForeignKey relationship to reach the Document model.
# document__id=document_id,
# document__user=request.user
# Django does this:
# 1. Start with DocumentProcessingJob.
# 2. Follow its document relationship to the Document model.
# 3. Check whether the document's ID matches document_id.
# 4. Check whether that document belongs to the currently logged-in user.
# 5. Return the matching processing job.