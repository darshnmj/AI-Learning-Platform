from django.db import models
import uuid
from learning.models import Course,Subject,Topic
from django.conf import settings

from pgvector.django import VectorField

class Document(models.Model):
    id=models.UUIDField(primary_key=True,default=uuid.uuid4,editable=False)

    user=models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='document'
    )
    Course=models.ForeignKey(
        Course,
        on_delete=models.SET_NULL,
        blank=True,
        null=True,
        related_name='document'
    )
    Subject=models.ForeignKey(
        Subject,
        on_delete=models.SET_NULL,
        blank=True,null=True,
        related_name='document'
    )
    
    topic=models.ForeignKey(
        Topic,
        on_delete=models.SET_NULL,
        blank=True,null=True,
        related_name='document'
    )
    title=models.CharField(max_length=255)
    file=models.FileField(upload_to='documents/')
    file_type=models.CharField(max_length=20)
    file_size=models.PositiveBigIntegerField()
    extracted_text=models.TextField(blank=True)
    created_at=models.DateTimeField(auto_now_add=True)
    updated_at=models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.title
    
class DocumentProcessingJob(models.Model):
    JOB_TYPES=[
        ('text_extraction','Text_Extraction'),
        ('chunking','Chunking'),
        ('embedding','Embedding'),
        ('document_processing','Document Processing'),
    ]
    
    STATUS_CHOICES=[
        ('pending','Pending'),
        ('processing','Processing'),
        ('completed','Completed'),
        ('failed','Failed'),
    ]
    
    document=models.ForeignKey(Document,on_delete=models.CASCADE,related_name='processing_job')
    job_type=models.CharField(max_length=30,choices=JOB_TYPES)
    status=models.CharField(max_length=30,choices=STATUS_CHOICES,default='pending')
    error_message=models.TextField(blank=True)
    retry_count=models.PositiveIntegerField(default=0)
    started_at=models.DateTimeField(blank=True,null=True)
    completed_at=models.DateTimeField(blank=True,null=True)
    created_at=models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"{self.document.title} - {self.job_type}"

class DocumentChunk(models.Model):
    id=models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    document=models.ForeignKey(Document,on_delete=models.CASCADE,related_name='chunks')

    content=models.TextField()
    chunk_index=models.PositiveIntegerField()
    embedding=VectorField(dimensions=1536,null=True,blank=True)
    created_at=models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.document.title} - Chunks{self.chunk_index}"