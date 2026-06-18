from django.urls import path
from .views import ProjectListCreateAPIView, MessageListCreateAPIView

urlpatterns = [
    path('projects/', ProjectListCreateAPIView.as_view(), name='project-list-create'),
    path('messages/<uuid:project_id>/messages/', MessageListCreateAPIView.as_view(), name='message-list-create'),
]
