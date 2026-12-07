from django.urls import path
from . import views

urlpatterns = [
    path('ask/',views.ask_question,name='ask-question'),
    path('conversations/',views.conversations,name='conversations'),
    path('conversations/<int:conversation_id>/messages/',views.conversation_message,name='conversation-messages'),
    path('conversations/<int:conversation_id>/',views.conversation_details,name='conversation-details'),
    
]
