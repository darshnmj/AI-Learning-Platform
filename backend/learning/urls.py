from django.urls import path
from . import views

urlpatterns = [
    path('courses/',views.course_list_create,name='course-list-create'),
    path('courses/<uuid:course_id>/',views.course_detail,name='course-detail'),
    
    path('subjects/',views.subject_list_create,name='subject-list-create'),
    path('subjects/<uuid:subject_id>/',views.subject_detail,name='subject-detail'),
    
    path('topics/',views.topic_list_create,name='topic-list-create'),
    path('topics/<uuid:topic_id>/',views.topic_detail,name='topic-detail'),
    
    path('notes/',views.note_list_create,name='note-list-create'),
    path('notes/<uuid:note_id>/',views.note_detail,name='note-detail'),
]
