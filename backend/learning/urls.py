from django.urls import path
from . import views

urlpatterns = [
    path('courses/',views.course_list_create,name='course-list-create'),
    path('courses/<uuid:course_id>/',views.course_detail,name='course-detail'),
]
