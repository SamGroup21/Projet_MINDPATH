from django.contrib.auth.models import User
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from rest_framework.authtoken.models import Token
from .models import Project, Message

class ChatAPITests(APITestCase):

    def setUp(self):
        # Create two separate users
        self.user_a = User.objects.create_user(username='user_a', password='password123')
        self.user_b = User.objects.create_user(username='user_b', password='password123')

        # Create auth tokens
        self.token_a = Token.objects.create(user=self.user_a)
        self.token_b = Token.objects.create(user=self.user_b)

        # Create a project owned by user_a
        self.project_a = Project.objects.create(name="Project User A", user=self.user_a)
        # Create a project owned by user_b
        self.project_b = Project.objects.create(name="Project User B", user=self.user_b)

    def test_anonymous_user_is_blocked(self):
        """
        Ensure anonymous users are blocked from accessing projects.
        """
        url = reverse('project-list-create')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_list_projects_only_returns_own_projects(self):
        """
        Strict IDOR test: user A should only see user A's projects.
        """
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.token_a.key)
        url = reverse('project-list-create')
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        # Should only return 1 project (project_a)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['name'], "Project User A")

    def test_create_project_auto_assigns_user(self):
        """
        Creating a project automatically associates it with the authenticated user.
        """
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.token_a.key)
        url = reverse('project-list-create')
        data = {'name': 'New Project A'}
        response = self.client.post(url, data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['name'], 'New Project A')
        
        # Verify in database
        project = Project.objects.get(id=response.data['id'])
        self.assertEqual(project.user, self.user_a)

    def test_validate_project_name(self):
        """
        Verify that creating a project with an empty or whitespace name is rejected.
        """
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.token_a.key)
        url = reverse('project-list-create')
        
        # Empty name
        data = {'name': '   '}
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('name', response.data)

    def test_list_messages_in_own_project(self):
        """
        A user can fetch the message history of their own project.
        """
        # Create a message beforehand
        Message.objects.create(project=self.project_a, sender='user', content="Hello")
        
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.token_a.key)
        url = reverse('message-list-create', kwargs={'project_id': self.project_a.id})
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['content'], "Hello")

    def test_list_messages_in_other_user_project_is_blocked_idor(self):
        """
        Strict IDOR test: User A cannot read message history of User B's project (returns 404).
        """
        # Create a message in user B's project
        Message.objects.create(project=self.project_b, sender='user', content="Secret message")
        
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.token_a.key)
        url = reverse('message-list-create', kwargs={'project_id': self.project_b.id})
        response = self.client.get(url)
        
        # Should raise 404 (or 403, but 404 is cleaner so we don't leak project existence)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_post_message_saves_user_msg_and_generates_ai_msg(self):
        """
        Posting a message creates the user message, triggers simulated AI response, and returns both.
        """
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.token_a.key)
        url = reverse('message-list-create', kwargs={'project_id': self.project_a.id})
        data = {'content': 'Hello, AI!'}
        
        response = self.client.post(url, data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        # Should return a list containing the user message and the AI message
        self.assertEqual(len(response.data), 2)
        
        # First message is the user message
        self.assertEqual(response.data[0]['sender'], 'user')
        self.assertEqual(response.data[0]['content'], 'Hello, AI!')
        
        # Second message is the AI message
        self.assertEqual(response.data[1]['sender'], 'ai')
        self.assertIn('simulée', response.data[1]['content'])
        
        # Check database count
        self.assertEqual(Message.objects.filter(project=self.project_a).count(), 2)

    def test_post_message_to_other_user_project_is_blocked_idor(self):
        """
        Strict IDOR test: User A cannot post messages to User B's project (returns 404).
        """
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.token_a.key)
        url = reverse('message-list-create', kwargs={'project_id': self.project_b.id})
        data = {'content': 'Attempting IDOR'}
        
        response = self.client.post(url, data, format='json')
        
        # Should raise 404 Not Found
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        # Database in project B should remain empty of new messages
        self.assertEqual(Message.objects.filter(project=self.project_b).count(), 0)
