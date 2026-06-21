<template>
  <div class="home">
    <div class="container">
      <!-- AI Disclaimer Banner -->
      <AIDisclaimer
        type="banner"
        title="⚠️ Information Importante"
        message="MINDPATH utilise l'intelligence artificielle pour vous guider dans votre projet. Les suggestions générées doivent toujours être vérifiées par un professionnel qualifié avant toute décision importante."
        icon="🤖"
        :dismissible="true"
        class="mb-4"
      />

      <!-- Hero Section -->
      <section class="hero">
        <div class="hero-content">
          <h1 class="hero-title fade-in">
            Transformez votre idée<br>
            en projet <span class="text-gold">concret</span>
          </h1>
          <p class="hero-subtitle fade-in">
            MINDPATH est votre AI Coach personnel qui vous guide pas à pas
            pour structurer, valider et lancer votre projet entrepreneurial.
          </p>
          
          <div class="hero-features fade-in">
            <div class="feature">
              <span class="feature-icon">🎯</span>
              <span class="feature-text">Dual-Channel Memory</span>
            </div>
            <div class="feature">
              <span class="feature-icon">📊</span>
              <span class="feature-text">Score en Temps Réel</span>
            </div>
            <div class="feature">
              <span class="feature-icon">📄</span>
              <span class="feature-text">3 Livrables Pro</span>
            </div>
          </div>
        </div>
      </section>

      <!-- Create Project Form -->
      <section class="create-project">
        <div class="card create-card fade-in">
          <div class="card-header">
            <h2 class="card-title">✨ Créer un nouveau projet</h2>
          </div>
          
          <form @submit.prevent="handleCreateProject" class="project-form">
            <div class="input-group">
              <label for="project-name" class="input-label">
                Nom du projet *
              </label>
              <input
                id="project-name"
                v-model="projectName"
                type="text"
                class="input"
                placeholder="Ex: AgriConnect, EduTech Platform..."
                required
                :disabled="loading"
              />
            </div>

            <div class="input-group">
              <label for="project-type" class="input-label">
                Type de projet *
              </label>
              <select
                id="project-type"
                v-model="projectType"
                class="select"
                required
                :disabled="loading"
              >
                <option value="" disabled>Sélectionnez un type</option>
                <option value="application-mobile">📱 Application mobile</option>
                <option value="site-web">🌐 Site web</option>
                <option value="saas">☁️ SaaS (Software as a Service)</option>
                <option value="ecommerce">🛒 E-commerce</option>
                <option value="marketplace">🏪 Marketplace</option>
                <option value="autre">💡 Autre</option>
              </select>
            </div>

            <div class="input-group">
              <label for="project-stage" class="input-label">
                Stade du projet *
              </label>
              <select
                id="project-stage"
                v-model="projectStage"
                class="select"
                required
                :disabled="loading"
              >
                <option value="" disabled>Où en êtes-vous ?</option>
                <option value="idee">💭 Idée initiale</option>
                <option value="prototype">🔧 Prototype en cours</option>
                <option value="mvp">🚀 MVP prêt</option>
                <option value="lance">✅ Déjà lancé</option>
              </select>
            </div>

            <div v-if="error" class="error-message">
              ⚠️ {{ error }}
            </div>

            <button
              type="submit"
              class="btn btn-primary btn-large"
              :disabled="loading || !projectName.trim() || !projectType || !projectStage"
            >
              <span v-if="loading" class="loading">
                <span class="loading-dot"></span>
                <span class="loading-dot"></span>
                <span class="loading-dot"></span>
              </span>
              <span v-else>
                🚀 Démarrer mon projet
              </span>
            </button>
          </form>
        </div>
      </section>

      <!-- How It Works -->
      <section class="how-it-works">
        <h2 class="section-title text-center mb-4">
          Comment ça marche ?
        </h2>
        
        <div class="grid grid-3">
          <div class="card step-card">
            <div class="step-number">1</div>
            <h3 class="step-title">Conversation Guidée</h3>
            <p class="step-description">
              L'IA vous pose les bonnes questions pour comprendre votre projet
              en profondeur : problème, solution, utilisateurs, budget.
            </p>
          </div>

          <div class="card step-card">
            <div class="step-number">2</div>
            <h3 class="step-title">Analyse Intelligente</h3>
            <p class="step-description">
              Chaque réponse est analysée et structurée. Le score augmente
              au fur et à mesure que votre projet se précise.
            </p>
          </div>

          <div class="card step-card">
            <div class="step-number">3</div>
            <h3 class="step-title">Livrables Professionnels</h3>
            <p class="step-description">
              Générez automatiquement un Canvas, une Matrice de Risques
              et une Roadmap 30 jours prêts à l'emploi.
            </p>
          </div>
        </div>
      </section>

      <!-- Features -->
      <section class="features-section">
        <div class="grid grid-2">
          <div class="card feature-card">
            <div class="feature-icon-large">🧠</div>
            <h3>Dual-Channel Memory</h3>
            <p>
              L'IA comprend ET structure vos réponses simultanément.
              Conversation naturelle + extraction de données structurées.
            </p>
          </div>

          <div class="card feature-card">
            <div class="feature-icon-large">⚡</div>
            <h3>Feedback Instantané</h3>
            <p>
              Score de complétude en temps réel. Visualisez l'évolution
              de votre projet sur 4 piliers essentiels.
            </p>
          </div>

          <div class="card feature-card">
            <div class="feature-icon-large">🎯</div>
            <h3>Questions Pertinentes</h3>
            <p>
              L'IA adapte ses questions selon vos réponses. Pas de formulaire
              rigide, juste une conversation intelligente.
            </p>
          </div>

          <div class="card feature-card">
            <div class="feature-icon-large">📊</div>
            <h3>Livrables Actionnables</h3>
            <p>
              Canvas stratégique, analyse de risques, roadmap opérationnelle.
              Tout ce qu'il faut pour passer à l'action.
            </p>
          </div>
        </div>
      </section>

      <!-- CTA -->
      <section class="cta-section text-center">
        <h2 class="cta-title">
          Prêt à transformer votre idée en réalité ?
        </h2>
        <p class="cta-subtitle">
          Commencez maintenant, c'est gratuit et ça prend 10 minutes.
        </p>
        <button
          @click="scrollToForm"
          class="btn btn-primary btn-large"
        >
          ✨ Créer mon projet
        </button>
      </section>
    </div>

    <!-- AI Consent Modal -->
    <AIConsentModal
      v-model="showConsentModal"
      @accept="handleConsentAccepted"
      @cancel="handleConsentCancelled"
    />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useProjectStore } from '../stores/project'
import AIDisclaimer from '../components/AIDisclaimer.vue'
import AIConsentModal from '../components/AIConsentModal.vue'

const router = useRouter()
const projectStore = useProjectStore()

const projectName = ref('')
const projectType = ref('')
const projectStage = ref('')
const loading = ref(false)
const error = ref(null)
const showConsentModal = ref(false)
const consentGiven = ref(false)

// Store form data temporarily when showing consent modal
const pendingProjectData = ref(null)

// Labels pour affichage
const typeLabels = {
  'application-mobile': 'Application mobile',
  'site-web': 'Site web',
  'saas': 'SaaS',
  'ecommerce': 'E-commerce',
  'marketplace': 'Marketplace',
  'autre': 'Autre'
}

const stageLabels = {
  'idee': 'Idée initiale',
  'prototype': 'Prototype en cours',
  'mvp': 'MVP prêt',
  'lance': 'Déjà lancé'
}

// Générer une description automatique basée sur les choix
const generatedDescription = computed(() => {
  if (!projectType.value || !projectStage.value) return ''
  return `Projet de type ${typeLabels[projectType.value]} au stade ${stageLabels[projectStage.value]}`
})

async function handleCreateProject() {
  if (!projectName.value.trim() || !projectType.value || !projectStage.value) return

  // Store project data and show consent modal
  pendingProjectData.value = {
    name: projectName.value.trim(),
    type: projectType.value,
    stage: projectStage.value,
    description: generatedDescription.value
  }
  
  showConsentModal.value = true
}

async function handleConsentAccepted() {
  if (!pendingProjectData.value) return
  
  console.log('Création du projet avec consentement:', pendingProjectData.value)
  
  loading.value = true
  error.value = null
  consentGiven.value = true

  try {
    const data = await projectStore.createProject({
      name: pendingProjectData.value.name,
      description: pendingProjectData.value.description
    })
    
    localStorage.setItem('currentProjectId', data?.project_id)
    
    // Rediriger vers la page du projet
    router.push('/project')
  } catch (err) {
    alert('Erreur lors de la création du projet')
    console.error('Erreur création projet:', err)
    error.value = err.response?.data?.error || 'Erreur lors de la création du projet'
  } finally {
    loading.value = false
    pendingProjectData.value = null
  }
}

function handleConsentCancelled() {
  pendingProjectData.value = null
  consentGiven.value = false
}

function scrollToForm() {
  document.querySelector('.create-project').scrollIntoView({
    behavior: 'smooth',
    block: 'center'
  })
  document.getElementById('project-name')?.focus()
}
</script>

<style scoped>
.home {
  padding: 2rem 0;
}

/* Hero Section */
.hero {
  text-align: center;
  padding: 4rem 0;
  margin-bottom: 4rem;
}

.hero-title {
  font-size: 3.5rem;
  margin-bottom: 1.5rem;
  line-height: 1.2;
}

.hero-subtitle {
  font-size: 1.25rem;
  color: var(--color-text-secondary);
  max-width: 700px;
  margin: 0 auto 2rem;
}

.hero-features {
  display: flex;
  justify-content: center;
  gap: 2rem;
  flex-wrap: wrap;
  margin-top: 3rem;
}

.feature {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  background: var(--color-bg-secondary);
  border: 1px solid rgba(212, 175, 55, 0.3);
  border-radius: var(--border-radius-lg);
}

.feature-icon {
  font-size: 1.5rem;
}

.feature-text {
  font-weight: 600;
  color: var(--color-text-primary);
}

/* Create Project Form */
.create-project {
  max-width: 600px;
  margin: 0 auto 6rem;
}

.create-card {
  background: linear-gradient(135deg, var(--color-bg-secondary), var(--color-bg-tertiary));
  border: 2px solid var(--color-gold);
}

.project-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.select {
  width: 100%;
  padding: 0.875rem 1rem;
  background: var(--color-bg-tertiary);
  border: 1px solid rgba(212, 175, 55, 0.3);
  border-radius: var(--border-radius-md);
  color: var(--color-text-primary);
  font-size: 1rem;
  font-family: inherit;
  cursor: pointer;
  transition: all var(--transition-fast);
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%23d4af37' d='M6 9L1 4h10z'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 1rem center;
  padding-right: 2.5rem;
}

.select:hover {
  border-color: var(--color-gold);
  background-color: var(--color-bg-secondary);
}

.select:focus {
  outline: none;
  border-color: var(--color-gold);
  box-shadow: 0 0 0 3px rgba(212, 175, 55, 0.1);
}

.select:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.select option {
  background: var(--color-bg-tertiary);
  color: var(--color-text-primary);
  padding: 0.5rem;
}

.btn-large {
  padding: 1rem 2rem;
  font-size: 1.125rem;
}

.error-message {
  padding: 1rem;
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid var(--color-error);
  border-radius: var(--border-radius-md);
  color: var(--color-error);
  text-align: center;
}

/* How It Works */
.how-it-works {
  margin-bottom: 6rem;
}

.section-title {
  font-size: 2.5rem;
  margin-bottom: 3rem;
}

.step-card {
  text-align: center;
  padding: 2rem;
}

.step-number {
  width: 60px;
  height: 60px;
  margin: 0 auto 1.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  font-weight: 700;
  background: linear-gradient(135deg, var(--color-gold), var(--color-gold-dark));
  color: var(--color-bg-primary);
  border-radius: 50%;
}

.step-title {
  font-size: 1.5rem;
  margin-bottom: 1rem;
  color: var(--color-gold);
}

.step-description {
  color: var(--color-text-secondary);
  line-height: 1.6;
}

/* Features Section */
.features-section {
  margin-bottom: 6rem;
}

.feature-card {
  text-align: center;
  padding: 2.5rem;
}

.feature-icon-large {
  font-size: 4rem;
  margin-bottom: 1.5rem;
}

.feature-card h3 {
  font-size: 1.5rem;
  margin-bottom: 1rem;
  color: var(--color-gold);
}

.feature-card p {
  color: var(--color-text-secondary);
  line-height: 1.6;
}

/* CTA Section */
.cta-section {
  padding: 4rem 0;
  margin-bottom: 4rem;
}

.cta-title {
  font-size: 2.5rem;
  margin-bottom: 1rem;
}

.cta-subtitle {
  font-size: 1.25rem;
  color: var(--color-text-secondary);
  margin-bottom: 2rem;
}

/* Responsive */
@media (max-width: 768px) {
  .hero-title {
    font-size: 2.5rem;
  }

  .hero-subtitle {
    font-size: 1.125rem;
  }

  .hero-features {
    flex-direction: column;
    align-items: center;
  }

  .section-title {
    font-size: 2rem;
  }

  .cta-title {
    font-size: 2rem;
  }
}
</style>