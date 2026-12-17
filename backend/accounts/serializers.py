from rest_framework import serializers
from .models import UserProfile,User

class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserProfile
        fields=['id','profile_picture','bio','learning_preferences','created_at','updated_at',]

        read_only_fields=['id','created_at','updated_at',]

class UserRegistrationSerializer(serializers.ModelSerializer):
    password=serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields=['id','email','password','first_name','last_name']

        read_only_fields=['id']
    
    def create(self, validated_data):
        user=User.objects.create_user(**validated_data)
        return user
    

# 1. password = serializers.CharField(write_only=True) – accepts the password but never includes it in the API response.
# 2. model = User – tells the serializer that we're creating records in your custom User model.
# 3. fields – specifies the registration information we accept.
# 4. create() – creates the user through your custom create_user() manager method.
# Why use create_user() instead of User.objects.create()?
# Your custom user manager uses set_password() to hash the password securely. 
# We must use that method rather than saving a plain-text password.