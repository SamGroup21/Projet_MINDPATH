# 🎨 MINDPATH Frontend

Interface utilisateur élégante pour MINDPATH - AI Coach pour Entrepreneurs

## 🚀 Démarrage Rapide

### Installation

```bash
# Installer les dépendances
npm install

# Lancer le serveur de développement
npm run dev

# Ouvrir http://localhost:5173
```

### Build pour Production

```bash
npm run build
npm run preview
```

## 🎯 Structure du Projet

```
frontend/
├── src/
│   ├── assets/          # CSS et ressources
│   │   └── main.css     # Styles globaux (thème sombre + or)
│   ├── components/      # Composants réutilisables
│   ├── router/          # Configuration Vue Router
│   │   └── index.js     # Routes de l'application
│   ├── services/        # Services API
│   │   └── api.js       # Client Axios pour le backend
│   ├── stores/          # Pinia stores
│   │   └── project.js   # Store de gestion de projet
│   ├── views/           # Pages de l'application
│   │   ├── HomeView.vue          # Landing page
│   │   ├── ProjectView.vue       # Chat + State
│   │   └── DeliverablesView.vue  # Génération livrables
│   ├── App.vue          # Composant racine
│   └── main.js          # Point d'entrée
├── index.html           # Template HTML
├── vite.config.js       # Configuration Vite
└── package.json         # Dépendances
```

## 🎨 Design System

### Couleurs

- **Background**: `#0a0a0a` (primary), `#1a1a1a` (secondary), `#2a2a2a` (tertiary)
- **Gold**: `#d4af37` (primary), `#f4d03f` (light), `#b8941f` (dark)
- **Text**: `#ffffff` (primary), `#b0b0b0` (secondary), `#707070` (muted)

### Composants

- **Buttons**: `.btn`, `.btn-primary`, `.btn-secondary`
- **Cards**: `.card`, `.card-header`, `.card-body`
- **Inputs**: `.input`, `.textarea`, `.input-group`
- **Messages**: `.message`, `.message-user`, `.message-ai`
- **Badges**: `.badge`, `.badge-success`, `.badge-warning`

## 📱 Pages

### 1. HomeView (`/`)
- Hero section avec présentation
- Formulaire de création de projet
- Section "Comment ça marche"
- Features et CTA

### 2. ProjectView (`/project`)
- Chat en temps réel avec l'IA
- Affichage du score global
- Visualisation du State JSON (4 piliers)
- Navigation vers les livrables

### 3. DeliverablesView (`/deliverables`)
- Génération des 3 livrables:
  - 🎯 Project Canvas
  - ⚠️ Matrice de Risques
  - 🗺️ Roadmap 30 jours
- Téléchargement en Markdown
- Copie dans le presse-papier

## 🔌 API Integration

Le frontend communique avec le backend Django via Axios:

```javascript
// Exemple d'utilisation
import api from '@/services/api'

// Créer un projet
const response = await api.createProject({
  name: 'Mon Projet',
  description: 'Description'
})

// Envoyer un message
await api.sendMessage(projectId, 'Mon message')

// Générer un livrable
await api.generateDeliverable(projectId, 'canvas')
```

## 🎯 State Management (Pinia)

Le store `project` gère tout l'état de l'application:

```javascript
import { useProjectStore } from '@/stores/project'

const projectStore = useProjectStore()

// State
projectStore.currentProject
projectStore.messages
projectStore.deliverables
projectStore.loading

// Computed
projectStore.globalScore
projectStore.stateJson
projectStore.canGenerateDeliverables

// Actions
await projectStore.createProject(data)
await projectStore.sendMessage(content)
await projectStore.generateDeliverable(type)
```

## 🎨 Personnalisation

### Modifier les couleurs

Éditer `src/assets/main.css`:

```css
:root {
  --color-gold: #d4af37;  /* Votre couleur */
  --color-bg-primary: #0a0a0a;
  /* ... */
}
```

### Ajouter une page

1. Créer `src/views/MaPage.vue`
2. Ajouter la route dans `src/router/index.js`
3. Ajouter un lien dans `App.vue`

## 🐛 Debugging

### Problème: Page blanche

```bash
# Vérifier la console du navigateur
# Vérifier que le backend tourne sur :8000
# Vérifier les CORS dans Django
```

### Problème: API ne répond pas

```bash
# Vérifier l'URL dans vite.config.js
# Vérifier le proxy Vite
# Tester directement: curl http://localhost:8000/api/health/
```

### Problème: Styles cassés

```bash
# Vérifier que main.css est importé dans main.js
# Vider le cache du navigateur
# Relancer le serveur Vite
```

## 📦 Dépendances

- **Vue 3**: Framework JavaScript
- **Vue Router**: Routing
- **Pinia**: State management
- **Axios**: HTTP client
- **Marked**: Markdown rendering
- **Vite**: Build tool

## 🚀 Déploiement

### Vercel (Recommandé)

```bash
npm run build
vercel --prod
```

### Netlify

```bash
npm run build
# Drag & drop le dossier dist/
```

### Variables d'environnement

Créer `.env.production`:

```
VITE_API_URL=https://votre-backend.com/api
```

## 📝 Notes

- Le frontend utilise le proxy Vite pour éviter les problèmes CORS en dev
- Les messages sont stockés dans le store Pinia (pas de localStorage)
- Le markdown est rendu avec `marked` dans DeliverablesView
- Le design est responsive (mobile-first)

## 🎯 Prochaines Améliorations

- [ ] Persistance dans localStorage
- [ ] Mode sombre/clair toggle
- [ ] Export PDF des livrables
- [ ] Graphique radar pour les 4 piliers
- [ ] Historique des projets
- [ ] Animations avancées

---

**Made with ❤️ by Bob**