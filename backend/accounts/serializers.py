from rest_framework import serializers
from .models import UserProfile

class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserProfile
        fields=['id','profile_picture','bio','learning_preferences','created_at','updated_at',]

        read_only_fields=['id','created_at','updated_at',]
        