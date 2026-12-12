from django.urls import path
from . import views

urlpatterns = [
    path('learning-overview/',views.learning_overview,name='learning-overview'),
    path('assessment-performance/',views.assessment_performance,name='assessment-performance'),
]
