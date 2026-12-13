from django.db import models
import uuid
from django.contrib.auth.models import AbstractUser
from django.contrib.auth.models import BaseUserManager
from django.conf import settings


class CustomUserManager(BaseUserManager):

    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError("Email is required")

        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('is_active', True)
        
        if extra_fields.get('is_staff') is not True:
            raise ValueError('Superuser must have is_staff=True.')

        if extra_fields.get('is_superuser') is not True:
            raise ValueError('Superuser must have is_superuser=True.')


        return self.create_user(email, password, **extra_fields)



class User(AbstractUser):
    id=models.UUIDField(primary_key=True,default=uuid.uuid4,editable=False)
    objects = CustomUserManager()
    email=models.EmailField(unique=True)
    username=None
    
    USERNAME_FIELD='email'
    REQUIRED_FIELDS=[]

    def __str__(self):
        return self.email
    


# USERNAME_FIELD = Which field Django uses to identify a user during login.
# By default:Django uses username for login.
# If customized: You can set USERNAME_FIELD = 'email' to use email for login instead.

# REQUIRED_FIELDS=[]:It tells Django which additional fields it should ask for when creating a superuser through the terminal.

# We inherit Django’s AbstractUser to create our own User model instead of using Django’s default User model directly.

# This allows us to:
# - Keep Django’s existing authentication features and fields.
# - Remove the username field and use email as the login field.
# - Make email unique.
# - Replace the default integer ID with a UUID primary key.
# - Add our own custom fields whenever needed.
# In simple words: We reuse Django’s existing user functionality and customize it according to our project’s requirements.


class UserProfile(models.Model):
    user=models.OneToOneField(settings.AUTH_USER_MODEL,on_delete=models.CASCADE,related_name='profile')
    profile_picture=models.ImageField(upload_to='profile_pictures/',blank=True,null=True)
    bio=models.TextField(blank=True)
    learning_preferences=models.JSONField(default=dict,blank=True)
    created_at=models.DateTimeField(auto_now_add=True)
    updated_at=models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user.email}'s profile "