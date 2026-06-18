from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from .models import Project, Message
from .serializers import ProjectSerializer, MessageSerializer

class ProjectListCreateAPIView(generics.ListCreateAPIView):
    """
    List all projects belonging to the authenticated user, or create a new project.
    """
    serializer_class = ProjectSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        # Strict IDOR safety: only return projects belonging to the authenticated user
        return Project.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        # Automatically associate the project with the authenticated user
        serializer.save(user=self.request.user)


class MessageListCreateAPIView(generics.ListCreateAPIView):
    """
    Retrieve message history for a specific project or post a new message.
    Protects against IDOR by checking project ownership before listing or creating messages.
    """
    serializer_class = MessageSerializer
    permission_classes = [IsAuthenticated]

    def get_project(self):
        """
        Helper method to retrieve the project based on route parameter 'project_id'.
        Verifies that the project exists and belongs to the authenticated user.
        Raises 404 if not found or if the project does not belong to the user (anti-IDOR).
        """
        project_id = self.kwargs.get('project_id')
        return get_object_or_404(Project, id=project_id, user=self.request.user)

    def get_queryset(self):
        # Strict IDOR safety check at the beginning of retrieving history
        project = self.get_project()
        return Message.objects.filter(project=project)

    def create(self, request, *args, **kwargs):
        """
        Custom create method to:
        1. Perform strict IDOR security check on the project.
        2. Save the user's message.
        3. Simulate/generate the AI response.
        4. Save the AI's message.
        5. Return both messages combined in a single HTTP 201 response.
        """
        # 1. Strict IDOR safety check at the beginning of creation
        project = self.get_project()

        # Validate incoming user message
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        # 2. Save the user's message (sender='user')
        user_message = serializer.save(project=project, sender='user')

        # 3. Simulate or invoke the AI Response (integrate LLM API here)
        ai_content = self.generate_ai_response(user_message.content, project.name)

        # 4. Save the AI's response in the database (sender='ai')
        ai_message = Message.objects.create(
            project=project,
            sender='ai',
            content=ai_content
        )

        # 5. Return both messages in a list inside a single JSON HTTP 201 response
        response_serializer = self.get_serializer([user_message, ai_message], many=True)
        return Response(response_serializer.data, status=status.HTTP_201_CREATED)

    def generate_ai_response(self, user_content, project_name):
        """
        Simulates an AI LLM response.
        To plug in a real LLM (like Google Gemini), use the block below:
        
        ```python
        import google.generativeai as genai
        
        # Configure Gemini API
        genai.configure(api_key="YOUR_GEMINI_API_KEY")
        model = genai.GenerativeModel("gemini-1.5-flash")
        
        # Call the API
        response = model.generate_content(
            f"You are a helpful AI assistant for the project '{project_name}'. "
            f"User message: {user_content}"
        )
        return response.text
        ```
        """
        # Placeholder / Simulated AI response
        return (
            f"[IA Simulée - Projet: {project_name}]\n"
            f"J'ai bien reçu votre message : \"{user_content}\".\n"
            f"Ceci est une réponse simulée. Pour activer l'IA réelle, configurez l'API Gemini "
            f"dans la méthode generate_ai_response de views.py."
        )
