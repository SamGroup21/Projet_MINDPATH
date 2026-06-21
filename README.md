# 🧠 MINDPATH - AI Coach pour Entrepreneurs

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Python](https://img.shields.io/badge/Python-3.8+-blue.svg)](https://www.python.org/)
[![Django](https://img.shields.io/badge/Django-4.2+-green.svg)](https://www.djangoproject.com/)
[![Vue.js](https://img.shields.io/badge/Vue.js-3.0+-brightgreen.svg)](https://vuejs.org/)

**MINDPATH** est un assistant intelligent qui transforme vos idées entrepreneuriales en projets structurés et concrets grâce à l'intelligence artificielle.

---

## 🎯 Qu'est-ce que MINDPATH ?

MINDPATH vous accompagne dans la structuration de votre projet entrepreneurial à travers :

- 💬 **Conversation guidée** : L'IA vous pose les bonnes questions pour clarifier votre vision
- 📊 **Extraction intelligente** : Structuration automatique de vos informations
- 📄 **Génération de livrables** : Documents professionnels (Canvas, Matrice de Risques, Roadmap)
- 🎯 **Évaluation continue** : Score de complétude de votre projet en temps réel

---

## ✨ Fonctionnalités Principales

### 🤖 Intelligence Artificielle
- Modèle **Groq AI** (llama-3.3-70b-versatile)
- Architecture **Dual-Channel Memory**
- Génération de documents professionnels
- Évaluation automatique de la complétude

### 📋 Livrables Générés
1. **Project Canvas** : Vue d'ensemble structurée de votre projet
2. **Matrice de Risques** : Identification et mitigation des risques
3. **Roadmap 30 jours** : Plan d'action détaillé pour démarrer

### 🛡️ IA Responsable
- ⚠️ Disclaimers clairs sur l'utilisation de l'IA
- ✅ Consentement explicite avant utilisation
- 📚 Documentation complète sur les limites et bonnes pratiques
- 🔒 Recommandations de sécurité et confidentialité

---

## 🚀 Démarrage Rapide

### Prérequis
- Python 3.8+
- Node.js 16+ (pour le frontend)
- Clé API Groq (gratuite)

### Installation Backend

```bash
# Cloner le dépôt
git clone https://github.com/SamGroup21/Projet_MINDPATH.git
cd Projet_MINDPATH

# Installer les dépendances Python
cd Projet_MINDPATH
pip install -r requirements.txt

# Configurer la base de données
python manage.py migrate

# Lancer le serveur
python manage.py runserver
```

Le backend sera accessible sur `http://localhost:8000`

### Installation Frontend

```bash
# Aller dans le dossier frontend
cd frontend

# Installer les dépendances
npm install

# Lancer le serveur de développement
npm run dev
```

Le frontend sera accessible sur `http://localhost:5173`

### Configuration

Créez un fichier `.env` dans `Projet_MINDPATH/` :

```env
GROQ_API_KEY=votre_clé_api_groq
DEBUG=True
SECRET_KEY=votre_secret_key_django
```

---

## 📚 Documentation

### Guides Essentiels
- 📖 **[Guide de Démarrage Rapide](Projet_MINDPATH/QUICK_START.md)** - Configuration en 3 minutes
- 🔧 **[Guide d'Implémentation](Projet_MINDPATH/IMPLEMENTATION_GUIDE.md)** - Documentation technique complète
- 🧪 **[Guide des Tests](Projet_MINDPATH/TESTS_README.md)** - Tests automatisés et manuels

### IA Responsable
- 🛡️ **[Garde-fous IA](AI_GUARDRAILS_IMPLEMENTATION.md)** - Implémentation des protections
- 📋 **[Utilisation Responsable](RESPONSIBLE_AI_USAGE.md)** - Guide pour les utilisateurs

---

## 🏗️ Architecture

### Backend (Django)
```
Projet_MINDPATH/
├── backend/          # Configuration Django
├── chat/             # Application principale
│   ├── models.py     # Modèles de données
│   ├── views.py      # API REST
│   ├── services/     # Services IA
│   │   ├── groq_client.py
│   │   ├── ai_orchestrator.py
│   │   └── deliverable_generator.py
│   └── migrations/
└── manage.py
```

### Frontend (Vue.js)
```
frontend/
├── src/
│   ├── components/   # Composants réutilisables
│   ├── views/        # Pages principales
│   ├── stores/       # Gestion d'état (Pinia)
│   ├── services/     # API client
│   └── router/       # Configuration des routes
└── package.json
```

---

## 🔧 Technologies Utilisées

### Backend
- **Django 4.2+** - Framework web Python
- **Django REST Framework** - API REST
- **Groq SDK** - Client IA
- **SQLite** - Base de données (développement)

### Frontend
- **Vue.js 3** - Framework JavaScript
- **Pinia** - Gestion d'état
- **Vue Router** - Routing
- **Vite** - Build tool

### IA
- **Groq Cloud** - Provider IA
- **llama-3.3-70b-versatile** - Modèle de langage

---

## 🧪 Tests

### Tests Automatisés
```bash
# Backend
cd Projet_MINDPATH
python run_tests.py

# Frontend
cd frontend
npm run test
```

### Tests Manuels
Consultez [test_manual.md](Projet_MINDPATH/test_manual.md) pour les scénarios de test détaillés.

---

## 📊 API Endpoints

### Projets
- `POST /api/projects/create/` - Créer un nouveau projet
- `GET /api/projects/{id}/` - Récupérer un projet

### Messages
- `POST /api/projects/{id}/message/` - Envoyer un message à l'IA

### Livrables
- `POST /api/projects/{id}/deliverables/generate/` - Générer un livrable
- `GET /api/projects/{id}/deliverables/` - Liste des livrables

### Utilitaires
- `GET /api/health/` - Health check

---

## ⚠️ Utilisation Responsable de l'IA

MINDPATH utilise l'intelligence artificielle pour vous assister, mais :

- ✅ **Vérifiez toujours** les suggestions avec des experts
- ✅ **Adaptez** le contenu à votre contexte spécifique
- ✅ **Consultez** des professionnels pour les décisions importantes
- ⚠️ **L'IA peut faire des erreurs** - utilisez votre jugement

Consultez [RESPONSIBLE_AI_USAGE.md](RESPONSIBLE_AI_USAGE.md) pour plus de détails.

---

## 🤝 Contribution

Les contributions sont les bienvenues ! Pour contribuer :

1. Forkez le projet
2. Créez une branche (`git checkout -b feature/AmazingFeature`)
3. Committez vos changements (`git commit -m 'Add AmazingFeature'`)
4. Poussez vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrez une Pull Request

---

## 📝 Licence

Ce projet est sous licence MIT. Voir le fichier [LICENSE](LICENSE) pour plus de détails.

---

## 👥 Équipe

Développé avec ❤️ par **SamGroup21**

---

## 📞 Support

- 📧 **Issues** : [GitHub Issues](https://github.com/SamGroup21/Projet_MINDPATH/issues)
- 📚 **Documentation** : Consultez les fichiers `.md` dans le projet
- 💬 **Discussions** : [GitHub Discussions](https://github.com/SamGroup21/Projet_MINDPATH/discussions)

---

## 🎯 Roadmap

- [ ] Authentification utilisateur
- [ ] Export des livrables en PDF
- [ ] Intégration avec d'autres modèles IA
- [ ] Mode collaboratif multi-utilisateurs
- [ ] Templates de projets personnalisables
- [ ] Tableau de bord analytique

---

## 🙏 Remerciements

- **Groq** pour l'accès à leur API IA
- **Django** et **Vue.js** pour leurs excellents frameworks
- La communauté open-source pour leur soutien

---

**⭐ Si ce projet vous aide, n'hésitez pas à lui donner une étoile sur GitHub !**

*Dernière mise à jour : Juin 2026*