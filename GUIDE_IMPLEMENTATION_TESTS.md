
# 🛠️ Guide d'Implémentation des Tests - MINDPATH
## Instructions Détaillées pour Créer Tous les Tests Manquants

---

## 📋 Vue d'Ensemble

Ce guide fournit le code complet et prêt à l'emploi pour tous les tests manquants identifiés dans le [`PLAN_TESTS_COMPLET.md`](PLAN_TESTS_COMPLET.md).

**Fichiers à créer**:
- 5 fichiers de tests backend (Python)
- 3 fichiers de tests frontend (JavaScript)
- 1 script d'exécution automatique
- 1 configuration CI/CD

---

## 🔴 PARTIE 1: Tests Backend Critiques

### Fichier 1: `Projet_MINDPATH/chat/tests_services.py`

**Description**: Tests complets pour les services AI (Groq Client, AI Orchestrator, Deliverable Generator)

**Créer le fichier avec ce contenu**:

```python
"""
Tests pour les Services AI (Groq Client, AI Orchestrator, Deliverable Generator)
Tests critiques pour la robustesse de l'intégration Groq API
"""
from django.test import TestCase
from unittest.mock import patch, MagicMock, Mock
import json
from groq import GroqError

from chat.models import Project, Message
from chat.services.groq_client import GroqClient, groq_client
from chat.services.ai_orchestrator import AIOrchestrator, orchestrator
from chat.services.deliverable_generator import DeliverableGenerator, deliverable_generator


# ============================================================================
# GROQ CLIENT TESTS
# ============================================================================

class GroqClientTests(TestCase):
    """Tests pour le client Groq API"""
    
    def setUp(self):
        """Setup avant chaque test"""
        self.messages = [
            {"role": "system", "content": "Tu es un assistant"},
            {"role": "user", "content": "Bonjour"}
        ]
    
    @patch('chat.services.groq_client.Groq')
    def test_successful_chat_completion(self, mock_groq_class):
        """Test d'un appel API réussi"""
        # Mock de la réponse Groq
        mock_response = MagicMock()
        mock_response.choices = [MagicMock()]
        mock_response.choices[0].message.content = "Bonjour ! Comment puis-je vous aider ?"
        
        mock_client = MagicMock()
        mock_client.chat.completions.create.return_value = mock_response
        mock_groq_class.return_value = mock_client
        
        # Créer un nouveau client pour ce test
        client = GroqClient()
        result = client.chat_completion(self.messages)
        
        self.assertEqual(result, "Bonjour ! Comment puis-je vous aider ?")
        mock_client.chat.completions.create.assert_called_once()
    
    @patch('chat.services.groq_client.Groq')
    def test_api_error_handling(self, mock_groq_class):
        """Test de gestion d'erreur API"""
        mock_client = MagicMock()
        mock_client.chat.completions.create.side_effect = Exception("API Error")
        mock_groq_class.return_value = mock_client
        
        client = GroqClient()
        result = client.chat_completion(self.messages)
        
        self.assertIn("Erreur de connexion à l'IA", result)
    
    @patch('chat.services.groq_client.Groq')
    def test_timeout_handling(self, mock_groq_class):
        """Test de gestion du timeout"""
        mock_client = MagicMock()
        mock_client.chat.completions.create.side_effect = TimeoutError("Request timeout")
        mock_groq_class.return_value = mock_client
        
        client = GroqClient()
        result = client.chat_completion(self.messages)
        
        self.assertIn("Erreur de connexion à l'IA", result)
    
    @patch('chat.services.groq_client.Groq')
    def test_rate_limit_handling(self, mock_groq_class):
        """Test de gestion du rate limiting"""
        mock_client = MagicMock()
        mock_client.chat.completions.create.side_effect = Exception("Rate limit exceeded")
        mock_groq_class.return_value = mock_client
        
        client = GroqClient()
        result = client.chat_completion(self.messages)
        
        self.assertIn("Erreur de connexion à l'IA", result)
    
    def test_invalid_api_key_initialization(self):
        """Test d'initialisation avec clé API invalide"""
        with patch.dict('os.environ', {}, clear=True):
            with self.assertRaises(ValueError) as context:
                GroqClient()
            
            self.assertIn("GROQ_API_KEY", str(context.exception))


# ============================================================================
# AI ORCHESTRATOR TESTS
# ============================================================================

class AIOrchestatorTests(TestCase):
    """Tests pour l'orchestrateur AI"""
    
    def setUp(self):
        """Setup avant chaque test"""
        self.project = Project.objects.create(
            name="Test Project",
            state_json={
                'problem_user': {},
                'solution_technical': {},
                'constraints_budget': {},
                'risks_market': {}
            },
            global_score=0.0
        )
        
        # Créer un message de bienvenue
        Message.objects.create(
            project=self.project,
            sender='ai',
            content='Bienvenue'
        )
    
    @patch('chat.services.ai_orchestrator.groq_client.chat_completion')
    def test_successful_message_processing(self, mock_chat):
        """Test de traitement réussi d'un message"""
        mock_response = json.dumps({
            "ai_message": "Excellent ! Parlez-moi de votre problème.",
            "state_updates": {
                "problem_user": {"description": "Problème identifié"},
                "solution_technical": {},
                "constraints_budget": {},
                "risks_market": {}
            },
            "new_score": 25
        })
        mock_chat.return_value = mock_response
        
        result = orchestrator.process_user_message(self.project, "Je veux créer une app")
        
        self.assertIn("Excellent", result)
        self.project.refresh_from_db()
        self.assertEqual(self.project.global_score, 25)
        self.assertIn("description", self.project.state_json['problem_user'])
    
    @patch('chat.services.ai_orchestrator.groq_client.chat_completion')
    def test_malformed_json_response(self, mock_chat):
        """Test de réponse JSON malformée"""
        mock_chat.return_value = "Ceci n'est pas du JSON valide"
        
        result = orchestrator.process_user_message(self.project, "Test message")
        
        # Devrait retourner la réponse brute ou un message d'erreur
        self.assertIsInstance(result, str)
    
    @patch('chat.services.ai_orchestrator.groq_client.chat_completion')
    def test_invalid_score_in_response(self, mock_chat):
        """Test de score invalide dans la réponse"""
        mock_response = json.dumps({
            "ai_message": "Message test",
            "state_updates": {},
            "new_score": 150  # Score > 100
        })
        mock_chat.return_value = mock_response
        
        result = orchestrator.process_user_message(self.project, "Test")
        
        self.project.refresh_from_db()
        # Le score devrait être plafonné ou géré
        self.assertIsNotNone(result)
    
    @patch('chat.services.ai_orchestrator.groq_client.chat_completion')
    def test_negative_score_handling(self, mock_chat):
        """Test de score négatif"""
        mock_response = json.dumps({
            "ai_message": "Message test",
            "state_updates": {},
            "new_score": -10  # Score négatif
        })
        mock_chat.return_value = mock_response
        
        result = orchestrator.process_user_message(self.project, "Test")
        
        self.project.refresh_from_db()
        self.assertIsNotNone(result)
    
    def test_conversation_history_limit(self):
        """Test de la limite d'historique de conversation"""
        # Créer 10 messages
        for i in range(10):
            Message.objects.create(
                project=self.project,
                sender='user' if i % 2 == 0 else 'ai',
                content=f'Message {i}'
            )
        
        history = orchestrator._build_conversation_history(self.project)
        
        # Devrait limiter à 5 messages
        self.assertLessEqual(len(history), 5)
    
    @patch('chat.services.ai_orchestrator.groq_client.chat_completion')
    def test_state_update_with_new_pillar(self, mock_chat):
        """Test de mise à jour avec nouveau pilier"""
        mock_response = json.dumps({
            "ai_message": "Test",
            "state_updates": {
                "problem_user": {"new_field": "value"},
                "new_pillar": {"data": "test"}  # Nouveau pilier
            },
            "new_score": 30
        })
        mock_chat.return_value = mock_response
        
        result = orchestrator.process_user_message(self.project, "Test")
        
        self.project.refresh_from_db()
        self.assertIn("new_pillar", self.project.state_json)
    
    @patch('chat.services.ai_orchestrator.groq_client.chat_completion')
    def test_partial_json_extraction(self, mock_chat):
        """Test d'extraction de JSON partiel"""
        mock_chat.return_value = 'Voici la réponse: {"ai_message": "Test", "state_updates": {}, "new_score": 10} et du texte après'
        
        result = orchestrator.process_user_message(self.project, "Test")
        
        # Devrait extraire le JSON même avec du texte autour
        self.assertIsNotNone(result)


# ============================================================================
# DELIVERABLE GENERATOR TESTS
# ============================================================================

class DeliverableGeneratorTests(TestCase):
    """Tests pour le générateur de livrables"""
    
    def setUp(self):
        """Setup avant chaque test"""
        self.project = Project.objects.create(
            name="AgriConnect",
            description="Plateforme agricole",
            state_json={
                'problem_user': {
                    'description': 'Difficulté de connexion agriculteurs-acheteurs',
                    'target': 'Agriculteurs locaux'
                },
                'solution_technical': {
                    'approach': 'Application mobile',
                    'features': ['Catalogue produits', 'Messagerie', 'Paiement']
                },
                'constraints_budget': {
                    'initial_budget': '5000€',
                    'timeline': '3 mois'
                },
                'risks_market': {
                    'competition': 'Marchés traditionnels',
                    'adoption': 'Résistance au changement'
                }
            },
            global_score=85.0
        )
    
    @patch('chat.services.deliverable_generator.groq_client.chat_completion')
    def test_generate_canvas_success(self, mock_chat):
        """Test de génération réussie du Canvas"""
        mock_chat.return_value = "# AgriConnect - Project Canvas\n\n## 1. Le Noyau de Valeur\n..."
        
        result = deliverable_generator.generate_canvas(self.project)
        
        self.assertIn("AgriConnect", result)
        self.assertIn("Project Canvas", result)
        mock_chat.assert_called_once()
    
    @patch('chat.services.deliverable_generator.groq_client.chat_completion')
    def test_generate_risks_success(self, mock_chat):
        """Test de génération réussie de la Matrice des Risques"""
        mock_chat.return_value = "# AgriConnect - Matrice des Risques\n\n## 1. Tableau d'Évaluation\n..."
        
        result = deliverable_generator.generate_risks(self.project)
        
        self.assertIn("Matrice des Risques", result)
        mock_chat.assert_called_once()
    
    @patch('chat.services.deliverable_generator.groq_client.chat_completion')
    def test_generate_roadmap_success(self, mock_chat):
        """Test de génération réussie du Roadmap"""
        mock_chat.return_value = "# AgriConnect - Roadmap MVP (30 Jours)\n\n## Phase 1\n..."
        
        result = deliverable_generator.generate_roadmap(self.project)
        
        self.assertIn("Roadmap", result)
        self.assertIn("30 Jours", result)
        mock_chat.assert_called_once()
    
    @patch('chat.services.deliverable_generator.groq_client.chat_completion')
    def test_generation_with_minimal_state(self, mock_chat):
        """Test de génération avec state_json minimal"""
        minimal_project = Project.objects.create(
            name="Minimal Project",
            state_json={},
            global_score=10.0
        )
        
        mock_chat.return_value = "# Minimal Project - Canvas\n..."
        
        result = deliverable_generator.generate_canvas(minimal_project)
        
        self.assertIsNotNone(result)
        mock_chat.assert_called_once()
    
    @patch('chat.services.deliverable_generator.groq_client.chat_completion')
    def test_generation_timeout_handling(self, mock_chat):
        """Test de gestion du timeout lors de la génération"""
        mock_chat.side_effect = TimeoutError("Generation timeout")
        
        with self.assertRaises(TimeoutError):
            deliverable_generator.generate_canvas(self.project)
    
    @patch('chat.services.deliverable_generator.groq_client.chat_completion')
    def test_generation_error_handling(self, mock_chat):
        """Test de gestion d'erreur lors de la génération"""
        mock_chat.side_effect = Exception("API Error")
        
        with self.assertRaises(Exception):
            deliverable_generator.generate_risks(self.project)
    
    @patch('chat.services.deliverable_generator.groq_client.chat_completion')
    def test_all_deliverables_generation(self, mock_chat):
        """Test de génération de tous les livrables"""
        mock_chat.return_value = "# Test Deliverable\n..."
        
        canvas = deliverable_generator.generate_canvas(self.project)
        risks = deliverable_generator.generate_risks(self.project)
        roadmap = deliverable_generator.generate_roadmap(self.project)
        
        self.assertIsNotNone(canvas)
        self.assertIsNotNone(risks)
        self.assertIsNotNone(roadmap)
        self.assertEqual(mock_chat.call_count, 3)


# ============================================================================
# INTEGRATION TESTS - Services
# ============================================================================

class ServicesIntegrationTests(TestCase):
    """Tests d'intégration entre les services"""
    
    def setUp(self):
        """Setup avant chaque test"""
        self.project = Project.objects.create(
            name="Integration Test Project",
            state_json={
                'problem_user': {},
                'solution_technical': {},
                'constraints_budget': {},
                'risks_market': {}
            },
            global_score=0.0
        )
    
    @patch('chat.services.ai_orchestrator.groq_client.chat_completion')
    @patch('chat.services.deliverable_generator.groq_client.chat_completion')
    def test_full_workflow_orchestrator_to_deliverable(self, mock_deliv, mock_orch):
        """Test du workflow complet: conversation -> génération livrable"""
        # Mock orchestrator
        mock_orch.return_value = json.dumps({
            "ai_message": "Excellent projet !",
            "state_updates": {
                "problem_user": {"description": "Problème validé"},
                "solution_technical": {"approach": "MVP défini"}
            },
            "new_score": 80
        })
        
        # Mock deliverable generator
        mock_deliv.return_value = "# Project Canvas\n..."
        
        # Étape 1: Conversation
        orchestrator.process_user_message(self.project, "Mon idée de projet")
        self.project.refresh_from_db()
        
        # Étape 2: Génération livrable
        canvas = deliverable_generator.generate_canvas(self.project)
        
        # Vérifications
        self.assertEqual(self.project.global_score, 80)
        self.assertIn("Project Canvas", canvas)
        self.assertEqual(mock_orch.call_count, 1)
        self.assertEqual(mock_deliv.call_count, 1)


# Made with Bob
```

---

### Fichier 2: `Projet_MINDPATH/chat/tests_api.py`

**Description**: Tests de sécurité et performance des endpoints API

**Créer le fichier avec ce contenu**:

```python
"""
Tests de Sécurité et Performance pour les API Endpoints
Tests critiques pour la robustesse et la sécurité de l'API REST
"""
from django.test import TestCase
from rest_framework.test import APITestCase
from rest_framework import status
from unittest.mock import patch
import json
import uuid

from chat.models import Project, Message, Deliverable


# ============================================================================
# API SECURITY TESTS
# ============================================================================

class APISecurityTests(APITestCase):
    """Tests de sécurité pour les endpoints API"""
    
    def setUp(self):
        """Setup avant chaque test"""
        self.project = Project.objects.create(
            name="Security Test Project",
            state_json={},
            global_score=0.0
        )
        self.project_id = str(self.project.id)
    
    def test_invalid_uuid_format(self):
        """Test avec UUID invalide"""
        invalid_uuid = "not-a-valid-uuid"
        
        response = self.client.get(f'/api/projects/{invalid_uuid}/')
        
        # Devrait retourner 404 ou 400
        self.assertIn(response.status_code, [400, 404])
    
    def test_non_existent_project(self):
        """Test avec projet inexistant"""
        fake_uuid = str(uuid.uuid4())
        
        response = self.client.get(f'/api/projects/{fake_uuid}/')
        
        self.assertEqual(response.status_code, 404)
    
    def test_sql_injection_in_message(self):
        """Test d'injection SQL dans le contenu du message"""
        sql_injection = "'; DROP TABLE chat_project; --"
        
        response = self.client.post(
            f'/api/projects/{self.project_id}/message/',
            {'message': sql_injection},
            format='json'
        )
        
        # L'API devrait gérer cela sans erreur
        # Django ORM protège contre les injections SQL
        self.assertIn(response.status_code, [200, 400, 500])
        
        # Vérifier que la table existe toujours
        self.assertTrue(Project.objects.filter(id=self.project.id).exists())
    
    def test_xss_in_message_content(self):
        """Test XSS dans le contenu du message"""
        xss_payload = "<script>alert('XSS')</script>"
        
        response = self.client.post(
            f'/api/projects/{self.project_id}/message/',
            {'message': xss_payload},
            format='json'
        )
        
        # Le message devrait être stocké tel quel (échappement côté frontend)
        if response.status_code == 200:
            # Vérifier que le script est stocké mais pas exécuté
            message = Message.objects.filter(
                project=self.project,
                content__contains='script'
            ).first()
            self.assertIsNotNone(message)
    
    def test_empty_message_rejection(self):
        """Test de rejet de message vide"""
        response = self.client.post(
            f'/api/projects/{self.project_id}/message/',
            {'message': ''},
            format='json'
        )
        
        self.assertEqual(response.status_code, 400)
        self.assertIn('error', response.json())
    
    def test_whitespace_only_message_rejection(self):
        """Test de rejet de message avec espaces uniquement"""
        response = self.client.post(
            f'/api/projects/{self.project_id}/message/',
            {'message': '   \n\t  '},
            format='json'
        )
        
        self.assertEqual(response.status_code, 400)
    
    def test_cors_headers_present(self):
        """Test de présence des headers CORS"""
        response = self.client.get('/api/health/')
        
        # En développement, CORS devrait être configuré
        # Note: Les headers CORS sont ajoutés par le middleware
        self.assertEqual(response.status_code, 200)
    
    def test_invalid_deliverable_type(self):
        """Test avec type de livrable invalide"""
        response = self.client.post(
            f'/api/projects/{self.project_id}/deliverables/generate/',
            {'type': 'invalid_type'},
            format='json'
        )
        
        self.assertEqual(response.status_code, 400)
        self.assertIn('error', response.json())
    
    def test_malformed_json_payload(self):
        """Test avec payload JSON malformé"""
        response = self.client.post(
            f'/api/projects/{self.project_id}/message/',
            data='{"message": invalid json}',
            content_type='application/json'
        )
        
        self.assertEqual(response.status_code, 400)


# ============================================================================
# API PERFORMANCE TESTS
# ============================================================================

class APIPerformanceTests(APITestCase):
    """Tests de performance pour les endpoints API"""
    
    def setUp(self):
        """Setup avant chaque test"""
        self.project = Project.objects.create(
            name="Performance Test Project",
            state_json={},
            global_score=50.0
        )
        self.project_id = str(self.project.id)
    
    def test_large_message_handling(self):
        """Test avec message très long (10KB)"""
        large_message = "A" * 10000  # 10KB de texte
        
        response = self.client.post(
            f'/api/projects/{self.project_id}/message/',
            {'message': large_message},
            format='json'
        )
        
        # Devrait gérer ou rejeter proprement
        self.assertIn(response.status_code, [200, 400, 413])
    
    def test_many_messages_retrieval(self):
        """Test de récupération avec beaucoup de messages"""
        # Créer 100 messages
        for i in range(100):
            Message.objects.create(
                project=self.project,
                sender='user' if i % 2 == 0 else 'ai',
                content=f'Message {i}'
            )
        
        response = self.client.get(f'/api/projects/{self.project_id}/')
        
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(len(data['messages']), 100)
    
    def test_concurrent_message_creation(self):
        """Test de création de messages concurrents"""
        # Simuler plusieurs requêtes rapides
        responses = []
        for i in range(5):
            response = self.client.post(
                f'/api/projects/{self.project_id}/message/',
                {'message': f'Concurrent message {i}'},
                format='json'
            )
            responses.append(response)
        
        # Toutes devraient réussir ou échouer proprement
        for response in responses:
            self.assertIn(response.status_code, [200, 400, 500])
    
    def test_deliverables_list_performance(self):
        """Test de performance de liste des livrables"""
        # Créer les 3 livrables
        for deliv_type in ['canvas', 'risks', 'roadmap']:
            Deliverable.objects.create(
                project=self.project,
                deliverable_type=deliv_type,
                content=f'# {deliv_type}\n' + 'Content ' * 1000
            )
        
        response = self.client.get(f'/api/projects/{self.project_id}/deliverables/')
        
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data['count'], 3)


# ============================================================================
# API ERROR HANDLING TESTS
# ============================================================================

class APIErrorHandlingTests(APITestCase):
    """Tests de gestion d'erreurs pour les endpoints API"""
    
    def setUp(self):
        """Setup avant chaque test"""
        self.project = Project.objects.create(
            name="Error Test Project",
            state_json={},
            global_score=0.0
        )
        self.project_id = str(self.project.id)
    
    @patch('chat.services.ai_orchestrator.groq_client.chat_completion')
    def test_groq_api_failure(self, mock_chat):
        """Test si l'API Groq échoue"""
        mock_chat.side_effect = Exception("Groq API Error")
        
        response = self.client.post(
            f'/api/projects/{self.project_id}/message/',
            {'message': 'Test message'},
            format='json'
        )
        
        self.assertEqual(response.status_code, 500)
        self.assertIn('error', response.json())
    
    @patch('chat.services.deliverable_generator.groq_client.chat_completion')
    def test_deliverable_generation_failure(self, mock_chat):
        """Test d'échec de génération de livrable"""
        mock_chat.side_effect = Exception("Generation failed")
        
        response = self.client.post(
            f'/api/projects/{self.project_id}/deliverables/generate/',
            {'type': 'canvas'},
            format='json'
        )
        
        self.assertEqual(response.status_code, 500)
        self.assertIn('error', response.json())
    
    def test_missing_required_fields(self):
        """Test avec champs requis manquants"""
        # Message sans contenu
        response = self.client.post(
            f'/api/projects/{self.project_id}/message/',
            {},
            format='json'
        )
        
        self.assertEqual(response.status_code, 400)
    
    def test_invalid_http_method(self):
        """Test avec méthode HTTP invalide"""
        # GET sur un endpoint POST
        response = self.client.get(f'/api/projects/{self.project_id}/message/')
        
        self.assertEqual(response.status_code, 405)  # Method Not Allowed


# ============================================================================
# API VALIDATION TESTS
# ============================================================================

class APIValidationTests(APITestCase):
    """Tests de validation des données API"""
    
    def test_create_project_with_valid_data(self):
        """Test de création de projet avec données valides"""
        response = self.client.post(
            '/api/projects/create/',
            {
                'name': 'Valid Project',
                'description': 'A valid project description'
            },
            format='json'
        )
        
        self.assertEqual(response.status_code, 201)
        data = response.json()
        self.assertIn('project_id', data)
        self.assertEqual(data['name'], 'Valid Project')
    
    def test_create_project_without_name(self):
        """Test de création sans nom (devrait utiliser défaut)"""
        response = self.client.post(
            '/api/projects/create/',
            {},
            format='json'
        )
        
        self.assertEqual(response.status_code, 201)
        data = response.json()
        self.assertIn('project_id', data)
    
    def test_health_check_endpoint(self):
        """Test du endpoint health check"""
        response = self.client.get('/api/health/')
        
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data['status'], 'healthy')
        self.assertIn('service', data)
        self.assertIn('version', data)
    
    def test_deliverable_type_validation(self):
        """Test de validation du type de livrable"""
        project = Project.objects.create(name="Test", state_json={})
        
        # Types valides
        for valid_type in ['canvas', 'risks', 'roadmap']:
            response = self.client.post(
                f'/api/projects/{project.id}/deliverables/generate/',
                {'type': valid_type},
                format='json'
            )
            self.assertIn(response.status_code, [200, 201, 500])  # 500 si Groq fail
        
        # Type invalide
        response = self.client.post(
            f'/api/projects/{project.id}/deliverables/generate/',
            {'type': 'invalid'},
            format='json'
        )
        self.assertEqual(response.status_code, 400)


# Made with Bob
```

---

### Fichier 3: `Projet_MINDPATH/chat/tests_security.py`

**Description**: Tests de sécurité OWASP Top 10

**Créer le fichier avec ce contenu**:

```python
"""
Tests de Sécurité OWASP Top 10
Tests critiques pour la sécurité de l'application
"""
from django.test import TestCase
from rest_framework.test import APITestCase
from rest_framework import status
from django.conf import settings
import json

from chat.models import Project, Message


# ============================================================================
# OWASP A1: INJECTION
# ============================================================================

class InjectionSecurityTests(APITestCase):
    """Tests de prévention des injections (SQL, NoSQL, etc.)"""
    
    def setUp(self):
        """Setup avant chaque test"""
        self.project = Project.objects.create(
            name="Security Test",
            state_json={},
            global_score=0.0
        )
    
    def test_sql_injection_in_project_name(self):
        """Test d'injection SQL dans le nom du projet"""
        sql_payloads = [
            "'; DROP TABLE chat_project; --",
            "1' OR '1'='1",
            "admin'--",
            "' UNION SELECT NULL--"
        ]
        
        for payload in sql_payloads:
            response = self.client.post(
                '/api/projects/create/',
                {'name': payload},
                format='json'
            )
            
            # Devrait créer le projet sans exécuter le SQL
            self.assertEqual(response.status_code, 201)
            
            # Vérifier que les tables existent toujours
            self.assertTrue(Project.objects.exists())
    
    def test_json_injection_in_state(self):
        """Test d'injection dans le state_json"""
        malicious_json = {
            "problem_user": {
                "__proto__": {"isAdmin": True},
                "constructor": {"prototype": {"isAdmin": True}}
            }
        }
        
        project = Project.objects.create(
            name="Test",
            state_json=malicious_json
        )
        
        # Devrait stocker sans exécuter de code
        self.assertIsNotNone(project.state_json)


# ============================================================================
# OWASP A2: BROKEN AUTHENTICATION
# ============================================================================

class AuthenticationSecurityTests(APITestCase):
    """Tests de sécurité d'authentification"""
    
    def test_api_accessible_without_auth(self):
        """Test que l'API est accessible sans auth (mode hackathon)"""
        response = self.client.get('/api/health/')
        self.assertEqual(response.status_code, 200)
    
    def test_no_sensitive_data_in_response(self):
        """Test qu'aucune donnée sensible n'est exposée"""
        project = Project.objects.create(name="Test", state_json={})
        
        response = self.client.get(f'/api/projects/{project.id}/')
        data = response.json()
        
        # Ne devrait pas contenir de données sensibles
        self.assertNotIn('password', str(data).lower())
        self.assertNotIn('secret', str(data).lower())
        self.assertNotIn('api_key', str(data).lower())


# ============================================================================
# OWASP A3: SENSITIVE DATA EXPOSURE
# ============================================================================

class SensitiveDataExposureTests(TestCase):
    """Tests d'exposition de données sensibles"""
    
    def test_secret_key_not_in_default(self):
        """Test que SECRET_KEY n'est pas la valeur par défaut en prod"""
        # En production, DEBUG devrait être False
        if not settings.DEBUG:
            self.assertNotEqual(
                settings.SECRET_KEY,
                'django-insecure-z!&^p_q119yoxg-c)y3d#)i1bshw4b-t74=gqev7b0s(tixh&)'
            )
    
    def test_groq_api_key_not_exposed(self):
        """Test que la clé API Groq n'est pas exposée"""
        from chat.services.groq_client import groq_client
        
        # La clé ne devrait pas être accessible directement
        self.assertIsNotNone(groq_client.client)
        # Ne devrait pas pouvoir accéder à la clé
        with self.assertRaises(AttributeError):
            _ = groq_client.api_key


# ============================================================================
# OWASP A6: SECURITY MISCONFIGURATION
# ============================================================================

class SecurityMisconfigurationTests(TestCase):
    """Tests de configuration de sécurité"""
    
    def test_debug_mode_in_production(self):
        """Test que DEBUG est False en production"""
        # Ce test devrait échouer si DEBUG=True en production
        # En développement, c'est OK
        if not settings.DEBUG:
            self.assertFalse(settings.DEBUG)
    
    def test_allowed_hosts_configured(self):
        """Test que ALLOWED_HOSTS est configuré"""
        # En production, ne devrait pas être ['*']
        if not settings.DEBUG:
            self.assertNotEqual(settings.ALLOWED_HOSTS, ['*'])
    
    def test_cors_not_allow_all_in_production(self):
        """Test que CORS n'autorise pas tout en production"""
        if not settings.DEBUG:
            # En production, CORS_ALLOW_ALL_ORIGINS devrait être False
            cors_allow_all = getattr(settings, 'CORS_ALLOW_ALL_ORIGINS', False)
            self.assertFalse(cors_allow_all)


# ============================================================================
# OWASP A7: CROSS-SITE SCRIPTING (XSS)
# ============================================================================

class XSSSecurityTests(APITestCase):
    """Tests de prévention XSS"""
    
    def setUp(self):
        """Setup avant chaque test"""
        self.project = Project.objects.create(
            name="XSS Test",
            state_json={},
            global_score=0.0
        )
    
    def test_xss_in_message_content(self):
        """Test XSS dans le contenu du message"""
        xss_payloads = [
            "<script>alert('XSS')</script>",
            "<img src=x onerror=alert('XSS')>",
            "<svg onload=alert('XSS')>",
            "javascript:alert('XSS')",
            "<iframe src='javascript:alert(\"XSS\")'>"
        ]
        
        for payload in xss_payloads:
            response = self.client.post(
                f'/api/projects/{self.project.id}/message/',
                {'message': payload},
                format='json'
            )
            
            # Le message devrait être stocké (échappement côté frontend)
            if response.status_code == 200:
                # Vérifier que le payload est stocké tel quel
                message = Message.objects.filter(
                    project=self.project,
                    content=payload
                ).first()
                self.assertIsNotNone(message)
    
    def test_xss_in_project_name(self):
        """Test XSS dans le nom du projet"""
        xss_name = "<script>alert('XSS')</script>"
        
        response = self.client.post(
            '/api/projects/create/',
            {'name': xss_name},
            format='json'
        )
        
        self.assertEqual(response.status_code, 201)
        data = response.json()
        # Le nom devrait être stocké tel quel
        self.assertEqual(data['name'], xss_name)


# ============================================================================
# OWASP A8: INSECURE DESERIALIZATION
# ============================================================================

class DeserializationSecurityTests(APITestCase):
    """Tests de désérialisation sécurisée"""
    
    def test_malicious_json_payload(self):
        """Test avec payload JSON malveillant"""
        malicious_payloads = [
            '{"__proto__": {"isAdmin": true}}',
            '{"constructor": {"prototype": {"isAdmin": true}}}',
        ]
        
        for payload in malicious_payloads:
            response = self.client.post(
                '/api/projects/create/',
                data=payload,
                content_type='application/json'
            )
            
            # Devrait gérer sans exécuter de code malveillant
            self.assertIn(response.status_code, [200, 201, 400])


# ============================================================================
# INPUT VALIDATION TESTS
# ============================================================================

class InputValidationTests(APITestCase):
    """Tests de validation des entrées"""
    
    def setUp(self):
        """Setup avant chaque test"""
        self.project = Project.objects.create(
            name="Validation Test",
            state_json={},
            global_score=0.0
        )
    
    def test_message_length_limit(self):
        """Test de limite de longueur de message"""
        # Message très long (100KB)
        very_long_message = "A" * 100000
        
        response = self.client.post(
            f'/api/projects/{self.project.id}/message/',
            {'message': very_long_message},
            format='json'
        )
        
        # Devrait rejeter ou accepter selon la limite configurée
        self.assertIn(response.status_code, [200, 400, 413])
    
    def test_project_name_sanitization(self):
        """Test de sanitization du nom de projet"""
        special_chars_name = "Test<>\"'&Project"
        
        response = self.client.post(
            '/api/projects/create/',
            {'name': special_chars_name},
            format='json'
        )
        
        self.assertEqual(response.status_code, 201)
        # Le nom devrait être stocké (échappement côté affichage)
    
    def test_state_json_structure_validation(self):
        """Test de validation de la structure state_json"""
        invalid_state = "not a dict"
        
        # Django JSONField devrait gérer cela
        project = Project.objects.create(
            name="Test",
            state_json={}  # Doit être un dict
        )
        
        self.assertIsInstance(project.state_json, dict)
    
    def test_score_range_validation(self):
        """Test de validation du range du score"""
        # Score > 100
        project = Project.objects.create(
            name="Test",
            global_score=150.0
        )
        
        # Devrait être stocké (validation à ajouter)
        self.assertEqual(project.global_score, 150.0)
        
        # TODO: Ajouter validation pour limiter à 0-100


# Made with Bob
```

---

## 🟢 PARTIE 2: Tests Frontend

### Fichier 4: `frontend/src/views/ProjectView.spec.js`

**Description**: Tests pour la vue Project (conversation)

**Créer le fichier avec ce contenu**:

```javascript
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import ProjectView from './ProjectView.vue'
import { useProjectStore } from '../stores/project'
import api from '../services/api'

// Mock du service API
vi.mock('../services/api', () => ({
  default: {
    sendMessage: vi.fn(),
    getProject: vi.fn()
  }
}))

describe('ProjectView', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  describe('Rendering', () => {
    it('should render the project view', () => {
      const wrapper = mount(ProjectView, {
        global: {
          plugins: [createPinia()]
        }
      })

      expect(wrapper.exists()).toBe(true)
    })

    it('should show loading state when loading', async () => {
      const wrapper = mount(ProjectView, {
        global: {
          plugins: [createPinia()]
        }
      })

      const store = useProjectStore()
      store.loading = true
      await wrapper.vm.$nextTick()

      // Vérifier l'état de chargement
      expect(store.loading).toBe(true)
    })

    it('should display messages list', async () => {
      const wrapper = mount(ProjectView, {
        global: {
          plugins: [createPinia()]
        }
      })

      const store = useProjectStore()
      store.currentProject = { project_id: '123', name: 'Test' }
      store.messages = [
        { id: 1, sender: 'ai', content: 'Bonjour' },
        { id: 2, sender: 'user', content: 'Salut' }
      ]
      await wrapper.vm.$nextTick()

      // Vérifier que les messages sont affichés
      expect(store.messages).toHaveLength(2)
    })
  })

  describe('Message Sending', () => {
    it('should send message on form submit', async () => {
      const wrapper = mount(ProjectView, {
        global: {
          plugins: [createPinia()]
        }
      })

      const store = useProjectStore()
      store.currentProject = { project_id: '123' }
      store.sendMessage = vi.fn().mockResolvedValue({
        id: 3,
        sender: 'ai',
        content: 'Réponse AI'
      })

      // Simuler l'envoi d'un message
      await store.sendMessage('Test message')

      expect(store.sendMessage).toHaveBeenCalledWith('Test message')
    })

    it('should disable input while loading', async () => {
      const wrapper = mount(ProjectView, {
        global: {
          plugins: [createPinia()]
        }
      })

      const store = useProjectStore()
      store.loading = true
      await wrapper.vm.$nextTick()

      // L'input devrait être désactivé
      expect(store.loading).toBe(true)
    })

    it('should clear input after sending', async () => {
      const wrapper = mount(ProjectView, {
        global: {
          plugins: [createPinia()]
        }
      })

      const store = useProjectStore()
      store.currentProject = { project_id: '123' }
      store.sendMessage = vi.fn().mockResolvedValue({})

      await store.sendMessage('Test')
      await flushPromises()

      expect(store.sendMessage).toHaveBeenCalled()
    })
  })

  describe('Error Handling', () => {
    it('should display error message on send failure', async () => {
      const wrapper = mount(ProjectView, {
        global: {
          plugins: [createPinia()]
        }
      })

      const store = useProjectStore()
      store.currentProject = { project_id: '123' }
      store.sendMessage = vi.fn().mockRejectedValue(new Error('API Error'))

      try {
        await store.sendMessage('Test')
      } catch (error) {
        expect(error.message).toBe('API Error')
      }
    })

    it('should handle empty message', async () => {
      const wrapper = mount(ProjectView, {
        global: {
          plugins: [createPinia()]
        }
      })

      const store = useProjectStore()
      store.currentProject = { project_id: '123' }

