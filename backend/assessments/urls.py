from django.urls import path
from . import views

urlpatterns = [
    path('',views.assessment_list_create,name='assessment_list_create'),
    path('<int:assessment_id>/',views.assessment_detail,name='assessment_detail'),
    path('<int:assessment_id>/questions/',views.question_create,name='question-create'),
    path('<int:assessment_id>/questions/list/',views.question_list,name='questions-list'),
    path('<int:assessment_id>/start/',views.start_assessment,name='start-assessment'),
    path('attempts/<int:attempt_id>/questions/<int:question_id>/answer/',views.save_answer,name='save-answer'),
    path('attempts/<int:attempt_id>/submit/',views.submit_answer,name='submit-assessment'),
    path('attempts/history/',views.attempt_history,name='attempt-history'),
    path('<int:assessment_id>/attempts/history/',views.assessment_attempt_history,name='assessment-attempt-history'),
    path('attempts/<int:attempt_id>/result/',views.attempt_result,name='attempt-result'),
]
