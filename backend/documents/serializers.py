from rest_framework import serializers 
from .models import DocumentChunk,Document,DocumentProcessingJob
class DocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model=Document
        fields='__all__'
        read_only_fields=['id','user','file_type','file_size','extracted_text','created_at','updated_at']
    
class DocumentProcessingJobSerializer(serializers.ModelSerializer):
    class Meta:
        model=DocumentProcessingJob
        fields='__all__'
        read_only_fields=['id','created_at']
    
class DocumentChunksSerializer(serializers.ModelSerializer):
    class Meta:
        model=DocumentChunk
        fields='__all__'
        read_only_fields=['id','created_at']
    
    