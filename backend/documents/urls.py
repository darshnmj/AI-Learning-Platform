from django.urls import path
from . import views

urlpatterns = [
    path('',views.document_list_create,name='document-create-list'),
    path('<uuid:document_id>/',views.document_detail,name='document-detail'),
]