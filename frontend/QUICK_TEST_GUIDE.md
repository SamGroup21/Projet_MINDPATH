# 🚀 Guide Rapide - Tests Frontend MINDPATH

## ⚡ Démarrage en 3 étapes

### 1️⃣ Installer les dépendances

```bash
cd frontend
npm install
```

### 2️⃣ Exécuter les tests

```bash
npm test
```

### 3️⃣ Voir les résultats

Les tests s'exécutent et affichent les résultats dans le terminal.

---

## 📋 Commandes essentielles

| Commande | Description |
|----------|-------------|
| `npm test` | Exécuter tous les tests |
| `npm test -- --watch` | Mode watch (ré-exécution auto) |
| `npm run test:ui` | Interface graphique |
| `npm run test:coverage` | Rapport de couverture |

---

## 📊 Ce qui est testé

### ✅ Service API (`api.spec.js`)
- Tous les appels HTTP (GET, POST)
- Gestion des erreurs
- 6 fonctions testées

### ✅ Store Pinia (`project.spec.js`)
- État et propriétés calculées
- 7 actions testées
- Gestion des erreurs

### ✅ Composant App (`App.spec.js`)
- Navigation
- Affichage du score
- 6 tests

### ✅ Vue Home (`HomeView.spec.js`)
- Formulaire de création
- Validation
- 10 tests

---

## 🎯 Résultats attendus

```
✓ src/services/api.spec.js (8 tests)
✓ src/stores/project.spec.js (15 tests)
✓ src/App.spec.js (6 tests)
✓ src/views/HomeView.spec.js (10 tests)

Test Files  4 passed (4)
Tests  39 passed (39)
```

---

## 🐛 En cas de problème

### Les tests ne démarrent pas ?

```bash
# Réinstaller les dépendances
rm -rf node_modules package-lock.json
npm install
```

### Erreur de module ?

Vérifiez que vous êtes dans le dossier `frontend/` :
```bash
cd frontend
npm test
```

### Besoin d'aide ?

Consultez la documentation complète : `frontend/TESTS_README.md`

---

## 📈 Couverture de code

Pour voir la couverture détaillée :

```bash
npm run test:coverage
```

Ouvrez ensuite `coverage/index.html` dans votre navigateur.

**Objectif** : > 80% de couverture sur tous les fichiers

---

## 🎨 Interface UI

Pour une expérience visuelle :

```bash
npm run test:ui
```

Puis ouvrez http://localhost:51204/__vitest__/ dans votre navigateur.

**Fonctionnalités** :
- Vue graphique des tests
- Filtrage et recherche
- Ré-exécution sélective
- Graphiques de couverture

---

## 📝 Ajouter de nouveaux tests

### Structure d'un test

```javascript
import { describe, it, expect } from 'vitest'

describe('MonComposant', () => {
  it('should do something', () => {
    // Arrange
    const input = 'test'
    
    // Act
    const result = myFunction(input)
    
    // Assert
    expect(result).toBe('expected')
  })
})
```

### Nommage des fichiers

- Même nom que le fichier source + `.spec.js`
- Exemple : `api.js` → `api.spec.js`

---

## ✨ Bonnes pratiques

1. ✅ **Un test = une fonctionnalité**
2. ✅ **Descriptions claires** : "should do X when Y"
3. ✅ **Tests isolés** : pas de dépendances entre tests
4. ✅ **Mock les API** : pas d'appels réels
5. ✅ **Async/await** : pour les opérations asynchrones

---

## 🔗 Liens utiles

- [Documentation complète](./TESTS_README.md)
- [Vitest Docs](https://vitest.dev/)
- [Vue Test Utils](https://test-utils.vuejs.org/)

---

**Made with ❤️ by Bob**