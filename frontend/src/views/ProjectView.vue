<template>
  <div class="project-view">
    <div class="container-fluid">
      <!-- AI Warning Badge -->
      <AIDisclaimer
        type="badge"
        message="Assistant IA • Vérifiez toujours les informations fournies"
        icon="🤖"
        class="mb-3"
      />

      <div class="project-layout">
        <!-- Chat Section -->
        <div class="chat-section">
          <div class="card chat-card">
            <div class="card-header">
              <div>
                <h2 class="card-title">💬 Conversation avec l'IA</h2>
                <p class="text-muted">{{ currentProject?.name }}</p>
              </div>
              <div class="score-display">
                <div class="score-circle" :style="{ borderColor: scoreColor }">
                  <span class="score-text">{{ globalScore }}%</span>
                </div>
              </div>
            </div>

            <!-- Messages -->
            <div class="messages-container" ref="messagesContainer">
              <div
                v-for="message in messages"
                :key="message.id"
                :class="['message', `message-${message.sender}`]"
              >
                <div class="message-avatar">
                  {{ message.sender === 'user' ? '👤' : '🤖' }}
                </div>
                <div class="message-content">
                  <div v-html="formatMessage(message.content)"></div>
                </div>
              </div>

              <div v-if="loading" class="message message-ai">
                <div class="message-avatar">🤖</div>
                <div class="message-content">
                  <div class="loading">
                    <span class="loading-dot"></span>
                    <span class="loading-dot"></span>
                    <span class="loading-dot"></span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Input -->
            <div class="message-input-container">
              <form @submit.prevent="handleSendMessage" class="message-form">
                <textarea
                  v-model="messageInput"
                  class="message-input"
                  placeholder="Tapez votre message..."
                  rows="3"
                  :disabled="loading"
                  @keydown.enter.exact.prevent="handleSendMessage"
                ></textarea>
                <button
                  type="submit"
                  class="btn btn-primary"
                  :disabled="loading || !messageInput.trim()"
                >
                  <span v-if="loading">⏳</span>
                  <span v-else>📤 Envoyer</span>
                </button>
              </form>
            </div>
          </div>
        </div>

        <!-- State Section -->
        <div class="state-section">
          <!-- Progress -->
          <div class="card progress-card">
            <div class="card-header">
              <h3 class="card-title">📊 Progression</h3>
            </div>
            <div class="card-body">
              <div class="progress-info">
                <span class="progress-label">Score Global</span>
                <span class="progress-value" :style="{ color: scoreColor }">
                  {{ globalScore }}%
                </span>
              </div>
              <div class="progress-bar">
                <div
                  class="progress-fill"
                  :style="{ width: `${globalScore}%` }"
                ></div>
              </div>
              
              <div v-if="canGenerateDeliverables" class="mt-3">
                <div class="badge badge-success">
                  ✅ Prêt pour générer les livrables !
                </div>
              </div>
              <div v-else class="mt-3">
                <div class="badge badge-warning">
                  ⏳ Score minimum: 80%
                </div>
              </div>
            </div>
          </div>

          <!-- State JSON -->
          <div class="card state-card">
            <div class="card-header">
              <h3 class="card-title">🧠 État du Projet</h3>
            </div>
            <div class="card-body">
              <div class="state-pillars">
                <div
                  v-for="(pillar, key) in stateJson"
                  :key="key"
                  class="pillar"
                >
                  <div class="pillar-header">
                    <span class="pillar-icon">{{ getPillarIcon(key) }}</span>
                    <span class="pillar-name">{{ getPillarName(key) }}</span>
                  </div>
                  <div class="pillar-status">
                    <span
                      v-if="Object.keys(pillar).length > 0"
                      class="badge badge-success"
                    >
                      {{ Object.keys(pillar).length }} clés
                    </span>
                    <span v-else class="badge badge-warning">
                      Vide
                    </span>
                  </div>
                  <div v-if="Object.keys(pillar).length > 0" class="pillar-content">
                    <div
                      v-for="(value, subKey) in pillar"
                      :key="subKey"
                      class="pillar-item"
                    >
                      <strong>{{ subKey }}:</strong>
                      <span>{{ formatValue(value) }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Actions -->
          <div class="card actions-card">
            <div class="card-header">
              <h3 class="card-title">⚡ Actions</h3>
            </div>
            <div class="card-body">
              <router-link
                to="/deliverables"
                class="btn btn-primary"
                style="width: 100%"
                :class="{ 'btn-disabled': !canGenerateDeliverables }"
              >
                📄 Générer les Livrables
              </router-link>
              <p class="text-muted text-center mt-2" style="font-size: 0.875rem;">
                {{ canGenerateDeliverables
                  ? 'Votre projet est prêt !'
                  : `Continuez la conversation (${globalScore}% / 80%)`
                }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useProjectStore } from '../stores/project'
import AIDisclaimer from '../components/AIDisclaimer.vue'

const router = useRouter()
const projectStore = useProjectStore()

const messageInput = ref('')
const messagesContainer = ref(null)

const currentProject = computed(() => projectStore.currentProject)
const messages = computed(() => projectStore.messages)
const globalScore = computed(() => projectStore.globalScore)
const scoreColor = computed(() => projectStore.scoreColor)
const stateJson = computed(() => projectStore.stateJson)
const canGenerateDeliverables = computed(() => projectStore.canGenerateDeliverables)
const loading = computed(() => projectStore.loading)

onMounted(() => {
  if (!currentProject.value) {
    router.push('/')
  }
  scrollToBottom()
})

watch(messages, () => {
  nextTick(() => scrollToBottom())
})

async function handleSendMessage() {
  if (!messageInput.value.trim() || loading.value) return

  const content = messageInput.value.trim()
  messageInput.value = ''

  try {
    await projectStore.sendMessage(content)
  } catch (error) {
    console.error('Error sending message:', error)
    messageInput.value = content // Restore message on error
  }
}

function scrollToBottom() {
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
}

function formatMessage(content) {
  // Simple formatting: convert line breaks to <br>
  return content.replace(/\n/g, '<br>')
}

function getPillarIcon(key) {
  const icons = {
    problem_user: '🎯',
    solution_technical: '💡',
    constraints_budget: '💰',
    risks_market: '⚠️'
  }
  return icons[key] || '📌'
}

function getPillarName(key) {
  const names = {
    problem_user: 'Problème & Utilisateurs',
    solution_technical: 'Solution Technique',
    constraints_budget: 'Contraintes & Budget',
    risks_market: 'Risques & Marché'
  }
  return names[key] || key
}

function formatValue(value) {
  if (typeof value === 'object') {
    return JSON.stringify(value, null, 2)
  }
  return String(value)
}
</script>

<style scoped>
.project-view {
  padding: 1rem 0;
  min-height: 100vh;
}

.project-layout {
  display: grid;
  grid-template-columns: 1fr 400px;
  gap: 1.5rem;
  align-items: start;
  height: calc(100vh - 120px);
  max-height: calc(100vh - 120px);
}

/* Chat Section */
.chat-section {
  height: 100%;
  display: flex;
  flex-direction: column;
  max-height: 100%;
}

.chat-card {
  height: 100%;
  max-height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  position: relative;
}

.card-header {
  flex-shrink: 0;
  position: sticky;
  top: 0;
  background: var(--color-bg-secondary);
  z-index: 10;
  border-bottom: 1px solid rgba(212, 175, 55, 0.2);
}

.score-display {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.score-circle {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  border: 4px solid;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-bg-tertiary);
}

.score-text {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--color-text-primary);
}

.messages-container {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 1.5rem;
  padding-bottom: 2rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  min-height: 0;
  max-height: 100%;
  scroll-behavior: smooth;
}

/* Assurer que le dernier message est toujours visible */
.messages-container::after {
  content: '';
  display: block;
  height: 1px;
  flex-shrink: 0;
}

.messages-container::-webkit-scrollbar {
  width: 8px;
}

.messages-container::-webkit-scrollbar-track {
  background: var(--color-bg-tertiary);
  border-radius: 4px;
}

.messages-container::-webkit-scrollbar-thumb {
  background: var(--color-gold-dark);
  border-radius: 4px;
}

.messages-container::-webkit-scrollbar-thumb:hover {
  background: var(--color-gold);
}

.message-input-container {
  flex-shrink: 0;
  padding: 1.5rem;
  border-top: 1px solid rgba(212, 175, 55, 0.2);
  background: var(--color-bg-secondary);
  position: sticky;
  bottom: 0;
  z-index: 10;
  box-shadow: 0 -4px 12px rgba(0, 0, 0, 0.3);
}

.message-form {
  display: flex;
  gap: 1rem;
  align-items: flex-end;
}

.message-input {
  flex: 1;
  min-height: 60px;
  max-height: 150px;
  resize: vertical;
  padding: 0.875rem 1rem;
  background: var(--color-bg-tertiary);
  border: 1px solid rgba(212, 175, 55, 0.3);
  border-radius: var(--border-radius-md);
  color: var(--color-text-primary);
  font-size: 1rem;
  font-family: inherit;
  line-height: 1.5;
  transition: all var(--transition-fast);
}

.message-input:focus {
  outline: none;
  border-color: var(--color-gold);
  box-shadow: 0 0 0 3px rgba(212, 175, 55, 0.1);
}

.message-input:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.message-form .btn {
  flex-shrink: 0;
  min-width: 120px;
  padding: 0.875rem 1.5rem;
}

/* State Section */
.state-section {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  position: sticky;
  top: 100px;
}

.progress-card,
.state-card,
.actions-card {
  background: var(--color-bg-secondary);
}

.progress-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.75rem;
}

.progress-label {
  font-weight: 600;
  color: var(--color-text-secondary);
}

.progress-value {
  font-size: 1.5rem;
  font-weight: 700;
}

/* State Pillars */
.state-pillars {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.pillar {
  padding: 1rem;
  background: var(--color-bg-tertiary);
  border: 1px solid rgba(212, 175, 55, 0.2);
  border-radius: var(--border-radius-md);
}

.pillar-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}

.pillar-icon {
  font-size: 1.25rem;
}

.pillar-name {
  font-weight: 600;
  color: var(--color-text-primary);
  font-size: 0.875rem;
}

.pillar-status {
  margin-bottom: 0.75rem;
}

.pillar-content {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  font-size: 0.875rem;
}

.pillar-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 0.5rem;
  background: var(--color-bg-primary);
  border-radius: var(--border-radius-sm);
}

.pillar-item strong {
  color: var(--color-gold);
}

.pillar-item span {
  color: var(--color-text-secondary);
  word-break: break-word;
}

.btn-disabled {
  opacity: 0.5;
  cursor: not-allowed;
  pointer-events: none;
}

/* Responsive */
@media (max-width: 1200px) {
  .project-layout {
    grid-template-columns: 1fr 350px;
  }
}

@media (max-width: 1024px) {
  .project-layout {
    grid-template-columns: 1fr;
    height: auto;
  }

  .state-section {
    position: static;
  }

  .chat-section {
    height: 70vh;
    min-height: 500px;
  }

  .chat-card {
    height: 100%;
  }
}

@media (max-width: 768px) {
  .project-view {
    padding: 0.5rem 0;
  }

  .card-header {
    flex-direction: column;
    gap: 1rem;
    align-items: flex-start;
  }

  .score-display {
    align-self: flex-end;
  }

  .score-circle {
    width: 60px;
    height: 60px;
  }

  .score-text {
    font-size: 1.25rem;
  }

  .messages-container {
    padding: 1rem;
  }

  .message-content {
    max-width: 85%;
  }

  .message-input-container {
    padding: 1rem;
  }

  .message-form {
    flex-direction: column;
    gap: 0.75rem;
  }

  .message-form .btn {
    width: 100%;
  }

  .chat-section {
    height: 60vh;
    min-height: 400px;
  }
}

@media (max-width: 480px) {
  .message-content {
    max-width: 90%;
    padding: 0.875rem 1rem;
  }

  .message-avatar {
    width: 36px;
    height: 36px;
    font-size: 1.125rem;
  }

  .message-input {
    min-height: 50px;
    font-size: 0.9375rem;
  }
}
</style>