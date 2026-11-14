from rest_framework import serializers
from .models import Course,Subject,Topic,Note

class CourseSerializer(serializers.ModelSerializer):
    class Meta:
        model=Course
        fields='__all__'
        read_only_fields=['id','user','created_at','updated_at']
        
class SubjectSerializer(serializers.ModelSerializer):
    class Meta:
        model=Subject
        fields='__all__'
        read_only_fields=['id','user','created_at','updated_at']

class TopicSerializer(serializers.ModelSerializer):
    class Meta:
        model=Topic
        fields='__all__'
        read_only_fields=['id','created_at','updated_at']

class NoteSerializer(serializers.ModelSerializer):
    class Meta:
        model=Note
        fields='=__all__'
        read_only_fields=['id','user','created_at','updated_at']
    