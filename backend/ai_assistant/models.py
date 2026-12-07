from django.db import models
from django.conf import settings


# A conversation represents one chat session created by a user.
class Conversation(models.Model):
    user=models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='conversation'
    )
    title=models.CharField(max_length=255)
    created_at=models.DateTimeField(auto_now_add=True)
    updated_at=models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.title

# A message represents one individual message inside a conversation.

class Message(models.Model):
    ROLE_CHOICE=[
        ('user','User'),
        ('assistant','Assistant')
    ]
    conversation=models.ForeignKey(Conversation,on_delete=models.CASCADE,related_name='messages')
    role=models.CharField(max_length=10,choices=ROLE_CHOICE)
    content=models.TextField()
    created_at=models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'{self.role} : {self.content[:50]}'

