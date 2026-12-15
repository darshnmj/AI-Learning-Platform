from celery import shared_task
from django.utils import timezone
from documents.services.text_extractor import (
    extract_pdf_text,
    extract_image_text,
    extract_scanned_pdf_text,
    extract_docx_text,
    extract_txt_text,
    extract_pptx_text,
    extract_xlsx_text
)
from documents.services.text_chunker import create_document_chunk
from .models import Document,DocumentProcessingJob

# @shared_task
# def test_celery_task():
#     return "Celery is working!"

@shared_task
def process_document(document_id,job_id):
    job=DocumentProcessingJob.objects.get(id=job_id)
    document=Document.objects.get(id=document_id)

    try:
        job.status='processing'
        job.started_at=timezone.now()
        job.save(update_fields=['status','started_at'])

        if document.file_type == 'pdf':
            document.extracted_text = extract_pdf_text(document.file.path)

        elif document.file_type in ['jpg', 'jpeg', 'png']:
            document.extracted_text = extract_image_text(document.file.path)

        elif document.file_type == 'docx':
            document.extracted_text = extract_docx_text(document.file.path)

        elif document.file_type == 'txt':
            document.extracted_text = extract_txt_text(document.file.path)

        elif document.file_type == 'pptx':
            document.extracted_text = extract_pptx_text(document.file.path)

        elif document.file_type == 'xlsx':
            document.extracted_text = extract_xlsx_text(document.file.path)

        else:
            raise ValueError('Unsupported document file type.')
        
        document.save(update_fields=['extracted_text'])
        
        create_document_chunk(document)
        job.status='completed'
        job.completed_at=timezone.now()
        job.save(update_fields=['status','completed_at'])

    except Exception as error:
        job.status='failed'
        job.error_message=str(error)
        job.created_at=timezone.now()
        job.save(update_fields=['status','error_message','completed_at'])
        raise
