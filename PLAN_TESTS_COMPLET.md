# 🧪 Plan de Tests Complet - MINDPATH
## Analyse Exhaustive pour Production-Ready

---

## 📊 Vue d'Ensemble du Projet

### Architecture Analysée
```
MINDPATH/
├── Backend (Django REST API)
│   ├── Models: Project, Message, Deliverable
│   ├── Services: AI Orchestrator, Deliverable Generator, Groq Client
│   └── API Endpoints: 6 endpoints REST
├── Frontend (Vue 3 + Vite)
│   ├── Services: API Client
│   ├── Stores: Pinia Project Store
│   └── Views: Home, Project, Deliverables
└── Intégration: Backend ↔ Frontend ↔ Groq API
```

### Technologies Détectées
- **Backend**: Django 4.2+, DRF, SQLite, Groq SDK
- **Frontend**: Vue 3, Vite, Pinia, Axios, Vitest
- **Tests Existants**: 
  - Backend: 40 tests unitaires Django
  - Frontend: Tests Vitest (api, store, composants)
  - Script automatisé: run_tests.py

---

## 🎯 Zones à Risque Identifiées

### 🔴 Critiques (Priorité 1)

#### 1. **Service Groq Client** [`groq_client.py`](Projet_MINDPATH/chat/services/groq_client.py:1)
**Risques**:
- ❌ Pas de gestion de retry en cas d'échec API
- ❌ Pas de timeout configuré
- ❌ Pas de rate limiting (30 req/min Groq)
- ❌ Erreur générique retournée à l'utilisateur
- ❌ Pas de fallback si API indisponible
- ❌ Pas de validation de la clé API au démarrage

**Tests à Ajouter**:
- Test de connexion API invalide
- Test de timeout
- Test de rate limiting
- Test de retry automatique
- Test de fallback gracieux

#### 2. **AI Orchestrator** [`ai_orchestrator.py`](Projet_MINDPATH/chat/services/ai_orchestrator.py:1)
**Risques**:
- ❌ Parsing JSON fragile (ligne 115-155)
- ❌ Pas de validation du format de réponse AI
- ❌ Fallback trop permissif (retourne réponse brute)
- ❌ Pas de limite sur l'historique de conversation
- ❌ Score peut dépasser 100 ou être négatif

**Tests à Ajouter**:
- Test de réponse AI malformée
- Test de réponse non-JSON
- Test de score invalide (>100, <0)
- Test d'historique trop long
- Test de state_json corrompu

#### 3. **Endpoints API** [`views.py`](Projet_MINDPATH/chat/views.py:1)
**Risques**:
- ❌ Pas de validation des UUIDs
- ❌ Pas de pagination pour les messages
- ❌ Pas de limite de taille pour les messages
- ❌ CORS ouvert à tous (ligne 140 settings.py)
- ❌ Pas de throttling

**Tests à Ajouter**:
- Test UUID invalide
- Test message vide/trop long
- Test de charge (100+ messages)
- Test CORS
- Test de sécurité (injection SQL, XSS)

#### 4. **Frontend Store** [`project.js`](frontend/src/stores/project.js:1)
**Risques**:
- ❌ Pas de gestion de déconnexion réseau
- ❌ Messages ajoutés avant confirmation API
- ❌ Pas de debouncing sur sendMessage
- ❌ Pas de cache local
- ❌ Erreurs non propagées correctement

**Tests à Ajouter**:
- Test de perte de connexion
- Test de rollback en cas d'erreur
- Test de messages multiples rapides
- Test de persistance locale

### 🟡 Importantes (Priorité 2)

#### 5. **Modèles Django** [`models.py`](Projet_MINDPATH/chat/models.py:1)
**Risques**:
- ⚠️ Pas de contraintes sur state_json
- ⚠️ Pas de validation du score (0-100)
- ⚠️ Pas d'index sur les requêtes fréquentes
- ⚠️ Pas de soft delete

**Tests à Ajouter**:
- Test de contraintes de données
- Test de performances sur gros volumes
- Test de cascade delete

#### 6. **Deliverable Generator** [`deliverable_generator.py`](Projet_MINDPATH/chat/services/deliverable_generator.py:1)
**Risques**:
- ⚠️ Prompts très longs (risque de timeout)
- ⚠️ Pas de cache des livrables
- ⚠️ Génération peut échouer silencieusement
- ⚠️ Pas de validation du markdown généré

**Tests à Ajouter**:
- Test de génération avec state_json minimal
- Test de timeout sur génération
- Test de markdown invalide
- Test de régénération

### 🟢 Mineures (Priorité 3)

#### 7. **Configuration** [`.env`](Projet_MINDPATH/.env.example:1)
**Risques**:
- ℹ️ SECRET_KEY par défaut en production
- ℹ️ DEBUG=True par défaut
- ℹ️ ALLOWED_HOSTS = ['*']

#### 8. **Frontend UI**
**Risques**:
- ℹ️ Pas de gestion du mode hors ligne
- ℹ️ Pas de loading states uniformes
- ℹ️ Pas d'accessibilité (ARIA)

---

## 📋 Stratégie de Tests Complète

### Phase 1: Tests Backend (Django)

#### A. Tests Unitaires Modèles
```bash
# Fichier: Projet_MINDPATH/chat/tests.py (déjà existant)
python manage.py test chat.tests.ProjectModelTests
python manage.py test chat.tests.MessageModelTests
python manage.py test chat.tests.DeliverableModelTests
```

**Tests à Ajouter**:
```python
# Nouveaux tests dans chat/tests.py

class ProjectModelSecurityTests(TestCase):
    def test_score_cannot_exceed_100(self):
        """Score doit être limité à 100"""
        
    def test_score_cannot_be_negative(self):
        """Score ne peut pas être négatif"""
        
    def test_state_json_validation(self):
        """State JSON doit avoir la structure attendue"""

class MessageModelPerformanceTests(TestCase):
    def test_large_message_handling(self):
        """Test avec message de 10000 caractères"""
        
    def test_message_pagination(self):
        """Test avec 1000+ messages"""
```

#### B. Tests Services AI
```bash
# Nouveaux fichiers à créer
Projet_MINDPATH/chat/tests_services.py
```

**Contenu**:
```python
class GroqClientTests(TestCase):
    @patch('groq.Groq')
    def test_api_timeout(self, mock_groq):
        """Test timeout API Groq"""
        
    @patch('groq.Groq')
    def test_rate_limiting(self, mock_groq):
        """Test rate limiting 30 req/min"""
        
    def test_invalid_api_key(self):
        """Test avec clé API invalide"""
        
    @patch('groq.Groq')
    def test_retry_on_failure(self, mock_groq):
        """Test retry automatique"""

class AIOrchestatorTests(TestCase):
    def test_malformed_json_response(self):
        """Test réponse AI non-JSON"""
        
    def test_invalid_score_in_response(self):
        """Test score > 100 dans réponse"""
        
    def test_conversation_history_limit(self):
        """Test limite historique conversation"""
        
    def test_state_update_rollback(self):
        """Test rollback si erreur"""

class DeliverableGeneratorTests(TestCase):
    def test_generation_timeout(self):
        """Test timeout génération livrable"""
        
    def test_minimal_state_json(self):
        """Test génération avec state minimal"""
        
    def test_markdown_validation(self):
        """Test validation markdown généré"""
```

#### C. Tests API Endpoints
```bash
# Fichier: Projet_MINDPATH/chat/tests_api.py (nouveau)
```

**Contenu**:
```python
class APISecurityTests(APITestCase):
    def test_invalid_uuid(self):
        """Test avec UUID invalide"""
        
    def test_sql_injection(self):
        """Test injection SQL dans paramètres"""
        
    def test_xss_in_message(self):
        """Test XSS dans contenu message"""
        
    def test_cors_headers(self):
        """Test headers CORS"""
        
    def test_rate_limiting(self):
        """Test throttling API"""

class APIPerformanceTests(APITestCase):
    def test_large_message_payload(self):
        """Test message de 100KB"""
        
    def test_concurrent_requests(self):
        """Test 50 requêtes simultanées"""
        
    def test_database_n_plus_1(self):
        """Test requêtes N+1"""

class APIErrorHandlingTests(APITestCase):
    def test_groq_api_down(self):
        """Test si Groq API indisponible"""
        
    def test_database_connection_lost(self):
        """Test perte connexion DB"""
        
    def test_invalid_json_payload(self):
        """Test JSON malformé"""
```

### Phase 2: Tests Frontend (Vue + Vitest)

#### A. Tests Services
```bash
# Fichier: frontend/src/services/api.spec.js (déjà existant)
npm test -- src/services/api.spec.js
```

**Tests à Ajouter**:
```javascript
// frontend/src/services/api.spec.js

describe('API Error Handling', () => {
  it('should handle network timeout', async () => {
    // Test timeout réseau
  })
  
  it('should retry on 5xx errors', async () => {
    // Test retry automatique
  })
  
  it('should handle CORS errors', async () => {
    // Test erreurs CORS
  })
})

describe('API Request Validation', () => {
  it('should validate UUID format', () => {
    // Test validation UUID
  })
  
  it('should sanitize message content', () => {
    // Test sanitization XSS
  })
})
```

#### B. Tests Store Pinia
```bash
# Fichier: frontend/src/stores/project.spec.js (déjà existant)
npm test -- src/stores/project.spec.js
```

**Tests à Ajouter**:
```javascript
// frontend/src/stores/project.spec.js

describe('Store Error Recovery', () => {
  it('should rollback on API error', async () => {
    // Test rollback message
  })
  
  it('should handle network disconnection', async () => {
    // Test perte connexion
  })
  
  it('should debounce rapid messages', async () => {
    // Test debouncing
  })
})

describe('Store State Persistence', () => {
  it('should persist to localStorage', () => {
    // Test persistance locale
  })
  
  it('should restore from localStorage', () => {
    // Test restauration
  })
})
```

#### C. Tests Composants Vue
```bash
# Fichiers existants
npm test -- src/App.spec.js
npm test -- src/views/HomeView.spec.js
```

**Tests à Ajouter**:
```javascript
// frontend/src/views/ProjectView.spec.js (nouveau)

describe('ProjectView', () => {
  it('should show loading state', () => {
    // Test état loading
  })
  
  it('should handle empty messages', () => {
    // Test liste vide
  })
  
  it('should scroll to bottom on new message', () => {
    // Test auto-scroll
  })
  
  it('should disable input while loading', () => {
    // Test désactivation input
  })
})

// frontend/src/views/DeliverablesView.spec.js (nouveau)

describe('DeliverablesView', () => {
  it('should show generation progress', () => {
    // Test progression
  })
  
  it('should handle generation error', () => {
    // Test erreur génération
  })
  
  it('should render markdown correctly', () => {
    // Test rendu markdown
  })
})
```

### Phase 3: Tests d'Intégration

#### A. Tests End-to-End
```bash
# Nouveau fichier: Projet_MINDPATH/tests_integration.py
```

**Contenu**:
```python
class IntegrationTests(TestCase):
    """Tests du workflow complet"""
    
    def test_complete_user_journey(self):
        """
        Test du parcours utilisateur complet:
        1. Créer projet
        2. Envoyer 5 messages
        3. Atteindre score 80%
        4. Générer 3 livrables
        5. Vérifier cohérence
        """
        
    def test_concurrent_users(self):
        """Test 10 utilisateurs simultanés"""
        
    def test_data_consistency(self):
        """Test cohérence données entre requêtes"""
        
    def test_error_recovery_flow(self):
        """Test récupération après erreur"""
```

#### B. Tests Frontend-Backend
```bash
# Nouveau fichier: frontend/tests/integration.spec.js
```

**Contenu**:
```javascript
describe('Frontend-Backend Integration', () => {
  it('should sync state correctly', async () => {
    // Test synchronisation état
  })
  
  it('should handle backend errors gracefully', async () => {
    // Test gestion erreurs backend
  })
  
  it('should maintain session across page reload', async () => {
    // Test persistance session
  })
})
```

### Phase 4: Tests de Sécurité

#### A. Tests OWASP Top 10
```bash
# Nouveau fichier: Projet_MINDPATH/tests_security.py
```

**Contenu**:
```python
class SecurityTests(TestCase):
    """Tests de sécurité OWASP"""
    
    def test_sql_injection_prevention(self):
        """A1: Injection SQL"""
        
    def test_xss_prevention(self):
        """A7: Cross-Site Scripting"""
        
    def test_csrf_protection(self):
        """A8: CSRF"""
        
    def test_sensitive_data_exposure(self):
        """A3: Exposition données sensibles"""
        
    def test_broken_authentication(self):
        """A2: Authentification cassée"""
        
    def test_security_misconfiguration(self):
        """A6: Mauvaise configuration"""
```

#### B. Tests de Validation
```python
class InputValidationTests(TestCase):
    """Tests validation entrées"""
    
    def test_message_length_limit(self):
        """Message max 10000 caractères"""
        
    def test_project_name_sanitization(self):
        """Nom projet sanitizé"""
        
    def test_uuid_format_validation(self):
        """UUID valide requis"""
        
    def test_json_schema_validation(self):
        """State JSON valide"""
```

### Phase 5: Tests de Performance

#### A. Tests de Charge
```bash
# Nouveau fichier: Projet_MINDPATH/tests_performance.py
```

**Contenu**:
```python
class PerformanceTests(TestCase):
    """Tests de performance"""
    
    def test_api_response_time(self):
        """Temps réponse < 200ms"""
        
    def test_database_query_optimization(self):
        """Nombre requêtes SQL optimisé"""
        
    def test_concurrent_requests_handling(self):
        """100 requêtes simultanées"""
        
    def test_memory_usage(self):
        """Utilisation mémoire < 500MB"""
        
    def test_groq_api_latency(self):
        """Latence Groq API < 5s"""
```

#### B. Tests de Scalabilité
```python
class ScalabilityTests(TestCase):
    """Tests de scalabilité"""
    
    def test_1000_projects(self):
        """Performance avec 1000 projets"""
        
    def test_10000_messages(self):
        """Performance avec 10000 messages"""
        
    def test_100_concurrent_users(self):
        """100 utilisateurs simultanés"""
```

---

## 🚀 Plan d'Exécution

### Semaine 1: Tests Backend

#### Jour 1-2: Configuration et Tests Unitaires
```bash
# 1. Installer dépendances de test
cd Projet_MINDPATH
pip install pytest pytest-django pytest-cov coverage

# 2. Exécuter tests existants
python manage.py test chat.tests --verbosity=2

# 3. Mesurer couverture actuelle
coverage run --source='.' manage.py test chat.tests
coverage report
coverage html
```

**Objectif**: Couverture > 80%

#### Jour 3-4: Tests Services AI
```bash
# 1. Créer tests_services.py
# 2. Implémenter tests Groq Client
# 3. Implémenter tests AI Orchestrator
# 4. Implémenter tests Deliverable Generator

python manage.py test chat.tests_services --verbosity=2
```

**Objectif**: Tous les cas d'erreur couverts

#### Jour 5: Tests API et Sécurité
```bash
# 1. Créer tests_api.py
# 2. Créer tests_security.py
# 3. Exécuter tous les tests

python manage.py test --verbosity=2
```

**Objectif**: 0 vulnérabilités critiques

### Semaine 2: Tests Frontend

#### Jour 1-2: Tests Services et Store
```bash
cd frontend

# 1. Exécuter tests existants
npm test

# 2. Ajouter nouveaux tests
npm test -- --coverage

# 3. Vérifier couverture
npm run test:coverage
```

**Objectif**: Couverture > 80%

#### Jour 3-4: Tests Composants
```bash
# 1. Créer tests manquants
# 2. Tests ProjectView
# 3. Tests DeliverablesView
# 4. Tests d'accessibilité

npm test -- --watch
```

**Objectif**: Tous les composants testés

#### Jour 5: Tests d'Intégration Frontend
```bash
# 1. Tests end-to-end avec Playwright (optionnel)
npm install -D @playwright/test
npx playwright test
```

### Semaine 3: Tests d'Intégration et Performance

#### Jour 1-2: Tests d'Intégration
```bash
# 1. Tests workflow complet
python manage.py test tests_integration

# 2. Tests Frontend-Backend
npm run test:integration
```

#### Jour 3-4: Tests de Performance
```bash
# 1. Tests de charge avec Locust
pip install locust
locust -f tests_load.py

# 2. Profiling Django
python -m cProfile manage.py runserver
```

#### Jour 5: Tests de Sécurité
```bash
# 1. Scan de sécurité
pip install bandit safety
bandit -r .
safety check

# 2. Tests OWASP
python manage.py test tests_security
```

---

## 📊 Métriques de Qualité

### Objectifs de Couverture

| Composant | Couverture Actuelle | Objectif | Priorité |
|-----------|---------------------|----------|----------|
| Models | ~80% | 95% | 🔴 Haute |
| Views | ~70% | 90% | 🔴 Haute |
| Services AI | ~40% | 85% | 🔴 Haute |
| Frontend Store | ~75% | 90% | 🟡 Moyenne |
| Frontend Components | ~60% | 80% | 🟡 Moyenne |
| API Client | ~80% | 90% | 🟡 Moyenne |

### Critères de Succès

#### ✅ Tests Backend
- [ ] 100% des endpoints testés
- [ ] 100% des modèles testés
- [ ] 85%+ couverture services AI
- [ ] 0 vulnérabilités critiques
- [ ] Temps réponse API < 200ms
- [ ] Support 100 requêtes/sec

#### ✅ Tests Frontend
- [ ] 100% des stores testés
- [ ] 80%+ des composants testés
- [ ] 100% des services testés
- [ ] 0 erreurs console
- [ ] Temps chargement < 2s
- [ ] Score Lighthouse > 90

#### ✅ Tests d'Intégration
- [ ] Workflow complet fonctionnel
- [ ] Gestion erreurs robuste
- [ ] Synchronisation état correcte
- [ ] Récupération après erreur
- [ ] Support multi-utilisateurs

#### ✅ Tests de Sécurité
- [ ] OWASP Top 10 couvert
- [ ] Validation entrées complète
- [ ] Pas d'exposition données sensibles
- [ ] CORS configuré correctement
- [ ] Rate limiting actif

---

## 🛠️ Outils et Configuration

### Backend Testing Stack
```bash
# requirements-test.txt
pytest==7.4.3
pytest-django==4.7.0
pytest-cov==4.1.0
coverage==7.3.2
factory-boy==3.3.0
faker==20.1.0
locust==2.19.1
bandit==1.7.5
safety==2.3.5
```

### Frontend Testing Stack
```json
// package.json devDependencies
{
  "vitest": "^1.1.0",
  "@vue/test-utils": "^2.4.3",
  "@vitest/ui": "^1.1.0",
  "@vitest/coverage-v8": "^1.1.0",
  "happy-dom": "^12.10.3",
  "@playwright/test": "^1.40.0"
}
```

### Configuration CI/CD
```yaml
# .github/workflows/tests.yml
name: Tests Complets

on: [push, pull_request]

jobs:
  backend-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Run Backend Tests
        run: |
          cd Projet_MINDPATH
          pip install -r requirements.txt
          python manage.py test --verbosity=2
          
  frontend-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Run Frontend Tests
        run: |
          cd frontend
          npm install
          npm test
          npm run test:coverage
          
  integration-tests:
    runs-on: ubuntu-latest
    needs: [backend-tests, frontend-tests]
    steps:
      - name: Run Integration Tests
        run: |
          # Start backend
          cd Projet_MINDPATH
          python manage.py runserver &
          # Run integration tests
          python manage.py test tests_integration
```

---

## 📝 Checklist de Validation

### Avant Déploiement Production

#### Configuration
- [ ] `.env` configuré avec vraies valeurs
- [ ] `DEBUG=False` en production
- [ ] `SECRET_KEY` unique et sécurisée
- [ ] `ALLOWED_HOSTS` restreint
- [ ] `CORS_ALLOWED_ORIGINS` configuré
- [ ] `GROQ_API_KEY` valide

#### Base de Données
- [ ] Migrations appliquées
- [ ] Backup configuré
- [ ] Index optimisés
- [ ] Contraintes validées

#### Sécurité
- [ ] HTTPS activé
- [ ] CSRF protection active
- [ ] Rate limiting configuré
- [ ] Validation entrées complète
- [ ] Logs sécurisés (pas de données sensibles)

#### Performance
- [ ] Cache configuré
- [ ] CDN pour assets statiques
- [ ] Compression activée
- [ ] Monitoring actif
- [ ] Alertes configurées

#### Tests
- [ ] Tous les tests passent
- [ ] Couverture > 80%
- [ ] 0 vulnérabilités critiques
- [ ] Performance validée
- [ ] Documentation à jour

---

## 🐛 Bugs Potentiels Détectés

### 🔴 Critiques à Corriger

1. **[`groq_client.py:49`](Projet_MINDPATH/chat/services/groq_client.py:49)** - Erreur retournée comme string au lieu d'exception
2. **[`ai_orchestrator.py:151`](Projet_MINDPATH/chat/services/ai_orchestrator.py:151)** - Fallback retourne réponse brute non sécurisée
3. **[`views.py:137`](Projet_MINDPATH/chat/views.py:137)** - Pas de validation message vide
4. **[`settings.py:140`](Projet_MINDPATH/backend/settings.py:140)** - CORS_ALLOW_ALL_ORIGINS=True en production
5. **[`project.js:103`](frontend/src/stores/project.js:103)** - Message ajouté avant confirmation API

### 🟡 Importantes à Améliorer

6. **[`models.py:17`](Projet_MINDPATH/chat/models.py:17)** - Pas de validation global_score (0-100)
7. **[`ai_orchestrator.py:62`](Projet_MINDPATH/chat/services/ai_orchestrator.py:62)** - Historique illimité peut causer problèmes mémoire
8. **[`deliverable_generator.py:75`](Projet_MINDPATH/chat/services/deliverable_generator.py:75)** - Pas de timeout sur génération
9. **Frontend** - Pas de gestion mode hors ligne
10. **Frontend** - Pas de debouncing sur sendMessage

---

## 📚 Documentation Tests

### Structure des Fichiers de Tests

```
Projet_MINDPATH/
├── chat/
│   ├── tests.py (existant - 40 tests)
│   ├── tests_services.py (nouveau - tests AI)
│   ├── tests_api.py (nouveau - tests endpoints)
│   └── tests_security.py (nouveau - tests sécurité)
├── tests_integration.py (nouveau - tests E2E)
├── tests_performance.py (nouveau - tests perf)
└── tests_load.py (nouveau - tests charge)

frontend/
├── src/
│   ├── services/
│   │   └── api.spec.js (existant)
│   ├── stores/
│   │   └── project.spec.js (existant)
│   ├── views/
│   │   ├── HomeView.spec.js (existant)
│   │   ├── ProjectView.spec.js (nouveau)
│   │   └── DeliverablesView.spec.js (nouveau)
│   └── App.spec.js (existant)
└── tests/
    └── integration.spec.js (nouveau)
```

### Commandes Rapides

```bash
# Backend - Tous les tests
cd Projet_MINDPATH
python manage.py test --verbosity=2

# Backend - Tests spécifiques
python manage.py test chat.tests.ProjectModelTests
python manage.py test chat.tests_services.GroqClientTests

# Backend - Avec couverture
coverage run --source='.' manage.py test
coverage report
coverage html

# Frontend - Tous les tests
cd frontend
npm test

# Frontend - Mode watch
npm test -- --watch

# Frontend - Avec couverture
npm run test:coverage

# Frontend - UI interactive
npm run test:ui

# Tests d'intégration
python run_tests.py

# Tests de charge
locust -f tests_load.py --host=http://localhost:8000
```

---

## 🎯 Prochaines Étapes

### Immédiat (Cette Semaine)
1. ✅ Créer fichiers de tests manquants
2. ✅ Implémenter tests critiques (Groq, Orchestrator)
3. ✅ Corriger bugs critiques identifiés
4. ✅ Atteindre 80% couverture backend

### Court Terme (2 Semaines)
5. ✅ Compléter tests frontend
6. ✅ Implémenter tests d'intégration
7. ✅ Tests de sécurité OWASP
8. ✅ Configuration CI/CD

### Moyen Terme (1 Mois)
9. ✅ Tests de performance et optimisation
10. ✅ Tests de charge et scalabilité
11. ✅ Documentation complète
12. ✅ Préparation production

---

## 📞 Support et Ressources

### Documentation
- [Django Testing](https://docs.djangoproject.com/en/stable/topics/testing/)
- [Vitest](https://vitest.dev/)
- [Vue Test Utils](https://test-utils.vuejs.org/)
- [OWASP Testing Guide](https://owasp.org/www-project-web-security-testing-guide/)

### Outils Recommandés
- **Backend**: pytest, coverage, bandit, safety
- **Frontend**: vitest, playwright, lighthouse
- **Performance**: locust, django-debug-toolbar
- **Sécurité**: OWASP ZAP, Snyk

---

**Créé par Bob - Plan de Tests Complet MINDPATH**
**Date**: 2026-06-20
**Version**: 1.0.0