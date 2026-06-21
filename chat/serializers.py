from rest_framework import serializers
from .models import Project, Message

class ProjectSerializer(serializers.ModelSerializer):
    # user is read-only because it is automatically set in the view from the request context
    user = serializers.ReadOnlyField(source='user.username')

    class Meta:
        model = Project
        fields = ['id', 'user', 'name', 'created_at']
        read_only_fields = ['id', 'created_at']

    def validate_name(self, value):
        """
        Validate that the project name is not empty or composed solely of whitespace.
        """
        if not value or not value.strip():
            raise serializers.ValidationError("Le nom du projet ne peut pas être vide.")
        return value.strip()


class MessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = Message
        fields = ['id', 'project', 'sender', 'content', 'created_at']
        read_only_fields = ['id', 'project', 'sender', 'created_at']

    def validate_content(self, value):
        """
        Ensure the message content is not empty.
        """
        if not value or not value.strip():
            raise serializers.ValidationError("Le contenu du message ne peut pas être vide.")
        return value.strip()
