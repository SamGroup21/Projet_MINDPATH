<template>
  <div id="app">
    <nav class="navbar">
      <div class="container">
        <div class="navbar-content">
          <router-link to="/" class="logo">
            <img :src="LogoIcon" alt="MINDPATH Logo" class="logo-icon" width="40" height="40" />
            <span class="logo-text">MINDPATH</span>
          </router-link>
          
          <div class="nav-links" v-if="currentProject">
            <router-link to="/project" class="nav-link">
              💬 Chat
            </router-link>
            <router-link to="/deliverables" class="nav-link">
              📄 Livrables
            </router-link>
            <div class="score-badge">
              <span class="score-label">Score:</span>
              <span class="score-value" :style="{ color: scoreColor }">
                {{ globalScore }}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </nav>

    <main class="main-content">
      <router-view />
    </main>

    <footer class="footer">
      <div class="container">
        <div class="footer-content">
          <p class="text-muted">
            Made with ❤️ by Bob • Powered by Groq AI (llama-3.3-70b-versatile)
          </p>
          <div class="footer-disclaimer">
            <span class="disclaimer-icon">⚠️</span>
            <span class="disclaimer-text">
              Les réponses de l'IA doivent être vérifiées par des professionnels qualifiés
            </span>
          </div>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useProjectStore } from './stores/project'
import LogoIcon from './components/LogoIcon.svg'

const projectStore = useProjectStore()

const currentProject = computed(() => projectStore.currentProject)
const globalScore = computed(() => projectStore.globalScore)
const scoreColor = computed(() => projectStore.scoreColor)
</script>

<style scoped>
.navbar {
  background: var(--color-bg-primary);
  border-bottom: 1px solid rgba(212, 175, 55, 0.2);
  padding: 1rem 0;
  position: sticky;
  top: 0;
  z-index: 100;
  backdrop-filter: blur(10px);
}

.navbar-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  text-decoration: none;
  font-size: 1.5rem;
  font-weight: 700;
  transition: transform var(--transition-fast);
}

.logo:hover {
  transform: scale(1.05);
}

.logo-icon {
  display: flex;
  align-items: center;
}

.logo-text {
  background: linear-gradient(135deg, var(--color-gold-light), var(--color-gold));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.nav-link {
  color: var(--color-text-secondary);
  text-decoration: none;
  font-weight: 500;
  padding: 0.5rem 1rem;
  border-radius: var(--border-radius-md);
  transition: all var(--transition-fast);
}

.nav-link:hover {
  color: var(--color-gold);
  background: rgba(212, 175, 55, 0.1);
}

.nav-link.router-link-active {
  color: var(--color-gold);
  background: rgba(212, 175, 55, 0.2);
}

.score-badge {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: var(--color-bg-tertiary);
  border: 1px solid rgba(212, 175, 55, 0.3);
  border-radius: var(--border-radius-md);
}

.score-label {
  color: var(--color-text-secondary);
  font-size: 0.875rem;
}

.score-value {
  font-weight: 700;
  font-size: 1.125rem;
}

.main-content {
  min-height: calc(100vh - 140px);
  padding: 2rem 0;
}

.footer {
  background: var(--color-bg-secondary);
  border-top: 1px solid rgba(212, 175, 55, 0.2);
  padding: 1.5rem 0;
  margin-top: 4rem;
}

.footer-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.footer-disclaimer {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.25rem;
  background: rgba(245, 158, 11, 0.1);
  border: 1px solid rgba(245, 158, 11, 0.3);
  border-radius: var(--border-radius-md);
}

.disclaimer-icon {
  font-size: 1.125rem;
}

.disclaimer-text {
  font-size: 0.875rem;
  color: var(--color-text-secondary);
  font-weight: 500;
}

@media (max-width: 768px) {
  .navbar-content {
    flex-direction: column;
    gap: 1rem;
  }

  .nav-links {
    width: 100%;
    justify-content: center;
    flex-wrap: wrap;
  }
}
</style>