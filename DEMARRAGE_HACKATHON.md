# 🚀 Démarrage Rapide - MINDPATH Hackathon

## ⚡ Démarrage en 2 Minutes

### Étape 1: Démarrer le Backend (Terminal 1)

```bash
# Aller dans le dossier backend
cd Projet_MINDPATH

# Configurer la clé API Groq (IMPORTANT!)
# Windows PowerShell:
$env:GROQ_API_KEY="gsk_votre_clé_ici"

# Ou créer un fichier .env avec:
# GROQ_API_KEY=gsk_votre_clé_ici

# Appliquer les migrations (première fois seulement)
python manage.py migrate

# Démarrer le serveur Django
python manage.py runserver
```

**✅ Le backend devrait afficher**:
```
Starting development server at http://127.0.0.1:8000/
```

### Étape 2: Démarrer le Frontend (Terminal 2)

```bash
# Aller dans le dossier frontend
cd frontend

# Démarrer Vite
npm run dev
```

**✅ Le frontend devrait afficher**:
```
VITE ready in XXX ms
➜  Local:   http://localhost:5173/
```

### Étape 3: Ouvrir dans le Navigateur

Ouvrir: **http://localhost:5173**

---

## 🐛 Problèmes Courants

### Problème 1: "GROQ_API_KEY not found"

**Solution**:
```bash
# Windows PowerShell
$env:GROQ_API_KEY="gsk_votre_clé_ici"

# Ou créer Projet_MINDPATH/.env avec:
GROQ_API_KEY=gsk_votre_clé_ici
DEBUG=True
SECRET_KEY=votre-secret-key
```

### Problème 2: "Port 8000 already in use"

**Solution**:
```bash
# Tuer le processus sur le port 8000
# Windows:
netstat -ano | findstr :8000
taskkill /PID <PID> /F

# Ou utiliser un autre port:
python manage.py runserver 8001
```

### Problème 3: "Failed to load resource" dans la console

**Cause**: Le backend n'est pas démarré

**Solution**: Vérifier que le backend tourne sur http://localhost:8000

```bash
# Tester le backend
curl http://localhost:8000/api/health/
# Devrait retourner: {"status":"healthy",...}
```

### Problème 4: Page blanche / Rien ne s'affiche

**Checklist**:
1. ✅ Backend démarré sur port 8000?
2. ✅ Frontend démarré sur port 5173?
3. ✅ GROQ_API_KEY configurée?
4. ✅ Migrations appliquées?

**Vérification rapide**:
```bash
# Terminal 1 - Backend
cd Projet_MINDPATH
python manage.py runserver
# Doit afficher: Starting development server...

# Terminal 2 - Frontend  
cd frontend
npm run dev
# Doit afficher: Local: http://localhost:5173/

# Terminal 3 - Test
curl http://localhost:8000/api/health/
# Doit retourner du JSON
```

---

## 📝 Checklist Avant Démo

- [ ] Backend démarré (port 8000)
- [ ] Frontend démarré (port 5173)
- [ ] GROQ_API_KEY configurée
- [ ] Page s'affiche dans le navigateur
- [ ] Peut créer un projet
- [ ] Peut envoyer des messages
- [ ] Score s'affiche et augmente
- [ ] Peut générer des livrables

---

## 🎯 Scénario de Démo Rapide

### 1. Créer un Projet (30 sec)
- Nom: "AgriConnect"
- Description: "Plateforme connectant agriculteurs et acheteurs urbains"
- Cliquer "Démarrer mon projet"

### 2. Conversation avec l'IA (2 min)
Envoyer ces messages:
1. "Je veux créer une plateforme pour connecter les agriculteurs locaux avec les restaurants"
2. "Mon budget est de 5000€ et j'ai 3 mois"
3. "Je sais coder en Python et JavaScript"
4. "Mon principal risque est la concurrence des grandes plateformes"

**Score devrait atteindre 80%+**

### 3. Générer les Livrables (1 min)
- Cliquer sur "Livrables"
- Générer: Canvas, Matrice des Risques, Roadmap
- Télécharger ou copier le contenu

---

## 🔧 Commandes Utiles

### Backend
```bash
# Créer des migrations
python manage.py makemigrations

# Appliquer les migrations
python manage.py migrate

# Créer un superuser (admin)
python manage.py createsuperuser

# Accéder à l'admin Django
# http://localhost:8000/admin

# Lancer les tests
python manage.py test chat.tests
```

### Frontend
```bash
# Installer les dépendances
npm install

# Démarrer en dev
npm run dev

# Build pour production
npm run build

# Lancer les tests
npm test
```

---

## 📊 Vérification Rapide

### Test Backend
```bash
curl http://localhost:8000/api/health/
# Réponse attendue:
# {"status":"healthy","service":"MINDPATH API","version":"1.0.0-hackathon"}
```

### Test Frontend
Ouvrir http://localhost:5173 et vérifier:
- ✅ Logo MINDPATH s'affiche
- ✅ Bouton "Démarrer mon projet" visible
- ✅ Pas d'erreurs dans la console (F12)

---

## 🎉 Votre Projet est Prêt !

Si tout fonctionne:
- ✅ Backend répond sur http://localhost:8000
- ✅ Frontend s'affiche sur http://localhost:5173
- ✅ Vous pouvez créer un projet et discuter avec l'IA

**Bon hackathon ! 🚀**

---

## 📞 Aide Rapide

### Logs Backend
Les logs Django s'affichent dans le terminal où vous avez lancé `runserver`

### Logs Frontend
Ouvrir la console du navigateur (F12) pour voir les erreurs

### Réinitialiser la Base de Données
```bash
cd Projet_MINDPATH
rm db.sqlite3
python manage.py migrate
```

### Réinstaller les Dépendances
```bash
# Backend
cd Projet_MINDPATH
pip install -r requirements.txt

# Frontend
cd frontend
rm -rf node_modules package-lock.json
npm install