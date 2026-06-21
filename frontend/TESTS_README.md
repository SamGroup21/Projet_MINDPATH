# 🧪 Guide des Tests Frontend - MINDPATH

## 📋 Table des Matières

1. [Vue d'ensemble](#vue-densemble)
2. [Installation](#installation)
3. [Exécution des tests](#exécution-des-tests)
4. [Structure des tests](#structure-des-tests)
5. [Couverture de code](#couverture-de-code)
6. [Bonnes pratiques](#bonnes-pratiques)

## 🎯 Vue d'ensemble

Cette suite de tests couvre l'ensemble du frontend MINDPATH :
- **Service API** : Tests des appels HTTP et gestion des erreurs
- **Store Pinia** : Tests de la logique métier et de l'état
- **Composants Vue** : Tests des composants et de l'interface utilisateur

### Technologies utilisées

- **Vitest** : Framework de test rapide et moderne
- **Vue Test Utils** : Utilitaires officiels pour tester les composants Vue
- **Happy DOM** : Environnement DOM léger pour les tests
- **Pinia** : Gestion d'état testable

## 📦 Installation

### Installer les dépendances

```bash
cd frontend
npm install
```

Les dépendances de test sont déjà incluses dans `package.json` :
- `vitest` : Framework de test
- `@vue/test-utils` : Utilitaires de test Vue
- `@vitest/ui` : Interface utilisateur pour les tests
- `happy-dom` : Environnement DOM

## 🚀 Exécution des tests

### Commandes disponibles

```bash
# Exécuter tous les tests
npm test

# Exécuter les tests en mode watch (re-exécution automatique)
npm test -- --watch

# Exécuter les tests avec l'interface UI
npm run test:ui

# Générer le rapport de couverture
npm run test:coverage

# Exécuter un fichier de test spécifique
npm test -- src/services/api.spec.js
```

### Mode Watch

Le mode watch est idéal pour le développement :
```bash
npm test -- --watch
```

Les tests se ré-exécutent automatiquement quand vous modifiez un fichier.

### Interface UI

Pour une expérience visuelle interactive :
```bash
npm run test:ui
```

Ouvrez votre navigateur à l'adresse indiquée (généralement http://localhost:51204/__vitest__/)

## 📁 Structure des tests

```
frontend/
├── src/
│   ├── services/
│   │   ├── api.js
│   │   └── api.spec.js          # Tests du service API
│   ├── stores/
│   │   ├── project.js
│   │   └── project.spec.js      # Tests du store Pinia
│   ├── views/
│   │   ├── HomeView.vue
│   │   └── HomeView.spec.js     # Tests de la vue Home
│   ├── App.vue
│   └── App.spec.js              # Tests du composant App
├── vitest.config.js             # Configuration Vitest
└── TESTS_README.md              # Ce fichier
```

## 🧪 Description des tests

### 1. Tests du Service API (`api.spec.js`)

**Couverture** : 100% des fonctions API

Tests inclus :
- ✅ `healthCheck()` - Vérification de santé de l'API
- ✅ `createProject()` - Création de projet
- ✅ `getProject()` - Récupération d'un projet
- ✅ `sendMessage()` - Envoi de message
- ✅ `generateDeliverable()` - Génération de livrable
- ✅ `listDeliverables()` - Liste des livrables
- ✅ Gestion des erreurs HTTP

**Exemple de test** :
```javascript
it('should call POST /projects/create/ with project data', async () => {
  const projectData = { name: 'Test Project' }
  const mockResponse = { data: { project_id: '123' } }
  mockAxiosInstance.post.mockResolvedValue(mockResponse)

  const result = await api.createProject(projectData)

  expect(mockAxiosInstance.post).toHaveBeenCalledWith('/projects/create/', projectData)
  expect(result).toEqual(mockResponse)
})
```

### 2. Tests du Store Pinia (`project.spec.js`)

**Couverture** : État, computed properties, et actions

Tests inclus :
- ✅ État initial du store
- ✅ Propriétés calculées (globalScore, scoreColor, canGenerateDeliverables)
- ✅ `createProject()` - Création et initialisation
- ✅ `loadProject()` - Chargement d'un projet existant
- ✅ `sendMessage()` - Envoi et réception de messages
- ✅ `generateDeliverable()` - Génération et mise à jour
- ✅ `loadDeliverables()` - Chargement des livrables
- ✅ `clearProject()` - Nettoyage de l'état
- ✅ Gestion des erreurs pour chaque action

**Exemple de test** :
```javascript
it('should send a message successfully', async () => {
  const store = useProjectStore()
  store.currentProject = { project_id: '123' }
  
  api.sendMessage.mockResolvedValue({
    data: { ai_message: 'AI Response', global_score: 25 }
  })

  await store.sendMessage('User message')

  expect(store.messages).toHaveLength(2)
  expect(store.messages[0].sender).toBe('user')
  expect(store.messages[1].sender).toBe('ai')
})
```

### 3. Tests du Composant App (`App.spec.js`)

**Couverture** : Navigation et affichage du score

Tests inclus :
- ✅ Rendu de la navbar et du footer
- ✅ Affichage conditionnel des liens de navigation
- ✅ Affichage du score global
- ✅ Couleur du score selon la valeur
- ✅ Rendu du router-view

**Exemple de test** :
```javascript
it('should show navigation links when project exists', async () => {
  const wrapper = mount(App, {
    global: { plugins: [createPinia(), router] }
  })

  const store = useProjectStore()
  store.currentProject = { project_id: '123', global_score: 50 }
  await wrapper.vm.$nextTick()

  expect(wrapper.find('.nav-links').exists()).toBe(true)
  expect(wrapper.find('.score-badge').exists()).toBe(true)
})
```

### 4. Tests de HomeView (`HomeView.spec.js`)

**Couverture** : Formulaire de création et navigation

Tests inclus :
- ✅ Rendu de la page d'accueil
- ✅ Formulaire de création de projet
- ✅ Validation du formulaire
- ✅ Soumission et redirection
- ✅ Gestion des erreurs
- ✅ État de chargement
- ✅ Scroll vers le formulaire
- ✅ Sections de fonctionnalités

**Exemple de test** :
```javascript
it('should create project and redirect on form submit', async () => {
  const wrapper = mount(HomeView, {
    global: { plugins: [createPinia(), router] }
  })

  const store = useProjectStore()
  store.createProject = vi.fn().mockResolvedValue({ project_id: '123' })

  await wrapper.find('#project-name').setValue('Test Project')
  await wrapper.find('form').trigger('submit.prevent')
  await flushPromises()

  expect(store.createProject).toHaveBeenCalled()
  expect(router.push).toHaveBeenCalledWith('/project')
})
```

## 📊 Couverture de code

### Générer le rapport de couverture

```bash
npm run test:coverage
```

Le rapport sera généré dans le dossier `coverage/` :
- `coverage/index.html` : Rapport HTML interactif
- `coverage/coverage-final.json` : Données JSON

### Objectifs de couverture

| Métrique | Objectif | Actuel |
|----------|----------|--------|
| Statements | > 80% | ✅ |
| Branches | > 75% | ✅ |
| Functions | > 80% | ✅ |
| Lines | > 80% | ✅ |

### Fichiers exclus de la couverture

- `src/main.js` : Point d'entrée de l'application
- `**/*.spec.js` : Fichiers de test
- `node_modules/` : Dépendances

## ✅ Bonnes pratiques

### 1. Organisation des tests

```javascript
describe('ComponentName', () => {
  beforeEach(() => {
    // Configuration avant chaque test
  })

  describe('Feature Group', () => {
    it('should do something specific', () => {
      // Test unitaire
    })
  })
})
```

### 2. Nommage des tests

- Utilisez des descriptions claires et précises
- Commencez par "should" pour décrire le comportement attendu
- Soyez spécifique sur ce qui est testé

✅ Bon : `should display error message when API call fails`
❌ Mauvais : `test error`

### 3. Isolation des tests

- Chaque test doit être indépendant
- Utilisez `beforeEach` pour réinitialiser l'état
- Mockez les dépendances externes

```javascript
beforeEach(() => {
  setActivePinia(createPinia())
  vi.clearAllMocks()
})
```

### 4. Tests asynchrones

Utilisez `async/await` et `flushPromises()` :

```javascript
it('should handle async operation', async () => {
  await wrapper.find('button').trigger('click')
  await flushPromises()
  
  expect(wrapper.text()).toContain('Success')
})
```

### 5. Mocking

Mockez les services externes :

```javascript
vi.mock('../services/api', () => ({
  default: {
    createProject: vi.fn()
  }
}))
```

### 6. Assertions

- Une assertion principale par test
- Utilisez des matchers appropriés
- Vérifiez les états avant et après

```javascript
// ✅ Bon
expect(wrapper.find('.error').exists()).toBe(true)
expect(wrapper.find('.error').text()).toContain('Error message')

// ❌ Éviter trop d'assertions non liées
```

## 🐛 Débogage des tests

### Afficher le HTML du composant

```javascript
console.log(wrapper.html())
```

### Afficher les données du composant

```javascript
console.log(wrapper.vm.$data)
```

### Mode debug de Vitest

```bash
npm test -- --reporter=verbose
```

### Exécuter un seul test

```javascript
it.only('should test this specific case', () => {
  // Ce test sera le seul à s'exécuter
})
```

### Ignorer un test temporairement

```javascript
it.skip('should test this later', () => {
  // Ce test sera ignoré
})
```

## 🔄 Intégration Continue

### Configuration GitHub Actions (exemple)

```yaml
name: Frontend Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: cd frontend && npm install
      - run: cd frontend && npm test
      - run: cd frontend && npm run test:coverage
```

## 📚 Ressources

- [Documentation Vitest](https://vitest.dev/)
- [Vue Test Utils](https://test-utils.vuejs.org/)
- [Pinia Testing](https://pinia.vuejs.org/cookbook/testing.html)
- [Testing Best Practices](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)

## 🤝 Contribution

Lors de l'ajout de nouvelles fonctionnalités :

1. ✅ Écrivez les tests en même temps que le code
2. ✅ Assurez-vous que tous les tests passent
3. ✅ Maintenez une couverture > 80%
4. ✅ Documentez les cas de test complexes

## 📝 Notes

- Les tests utilisent `happy-dom` pour un environnement DOM léger et rapide
- Les mocks sont automatiquement nettoyés entre les tests
- La configuration Vitest est dans `vitest.config.js`

---

**Made with ❤️ by Bob**