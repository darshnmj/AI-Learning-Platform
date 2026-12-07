
from rest_framework import serializers

class AskQuestionSerializer(serializers.Serializer):
    question=serializers.CharField(
        required=True,
        trim_whitespace=True
    )