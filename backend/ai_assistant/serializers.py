
from rest_framework import serializers
from . models import Conversation,Message

class AskQuestionSerializer(serializers.Serializer):
    question=serializers.CharField(
        required=True,
        trim_whitespace=True
    )
    
class ConversationSerializer(serializers.ModelSerializer):
    class Meta:
        model=Conversation
        fields=['id','title','created_at','updated_at']
        read_only_fields=['id','created_at','updated_at']
    
    
class MessageSerializer(serializers.ModelSerializer):
    class Meta:
        model=Message
        fields=['id','role','content','created_at']
        read_only_fields=['id','created_at']
    
class SendMessageSerializer(serializers.Serializer):
    content=serializers.CharField(
        required=True,
        trim_whitespace=True
    )