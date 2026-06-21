<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="modelValue" class="modal-overlay" @click.self="handleCancel">
        <div class="modal-container">
          <div class="modal-header">
            <div class="modal-icon">🤖</div>
            <h2 class="modal-title">Utilisation de l'Intelligence Artificielle</h2>
          </div>

          <div class="modal-body">
            <div class="info-section">
              <p class="intro-text">
                <strong>MINDPATH</strong> utilise l'intelligence artificielle pour vous accompagner 
                dans la structuration de votre projet entrepreneurial.
              </p>
            </div>

            <div class="warning-section">
              <h3 class="section-title">⚠️ Points Importants</h3>
              <ul class="warning-list">
                <li>
                  <strong>Suggestions automatiques :</strong> Les réponses sont générées 
                  automatiquement par IA et peuvent contenir des erreurs ou approximations.
                </li>
                <li>
                  <strong>Vérification nécessaire :</strong> Toutes les informations fournies 
                  doivent être vérifiées par un professionnel qualifié.
                </li>
                <li>
                  <strong>Votre responsabilité :</strong> Vous restez entièrement responsable 
                  des décisions prises concernant votre projet.
                </li>
                <li>
                  <strong>Pas de conseil professionnel :</strong> L'IA ne remplace pas l'expertise 
                  d'un consultant, avocat, comptable ou autre professionnel.
                </li>
                <li>
                  <strong>Base de travail :</strong> Utilisez les livrables générés comme point 
                  de départ, pas comme vérité absolue.
                </li>
              </ul>
            </div>

            <div class="consent-section">
              <label class="consent-checkbox">
                <input 
                  type="checkbox" 
                  v-model="consentGiven"
                  @change="$emit('update:consent', consentGiven)"
                />
                <span class="checkbox-text">
                  Je comprends que les informations fournies par l'IA sont des suggestions 
                  à valider et ne constituent pas des conseils professionnels définitifs. 
                  Je m'engage à vérifier toutes les informations importantes avec des experts qualifiés.
                </span>
              </label>
            </div>

            <div class="recommendation-box">
              <div class="recommendation-icon">💡</div>
              <div class="recommendation-text">
                <strong>Recommandation :</strong> Consultez toujours des experts (juristes, 
                comptables, consultants) pour les décisions stratégiques et légales importantes.
              </div>
            </div>
          </div>

          <div class="modal-footer">
            <button 
              @click="handleCancel" 
              class="btn btn-secondary"
            >
              Annuler
            </button>
            <button 
              @click="handleAccept" 
              class="btn btn-primary"
              :disabled="!consentGiven"
            >
              J'accepte et je crée mon projet
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    required: true
  }
})

const emit = defineEmits(['update:modelValue', 'update:consent', 'accept', 'cancel'])

const consentGiven = ref(false)

// Reset consent when modal is closed
watch(() => props.modelValue, (newValue) => {
  if (!newValue) {
    consentGiven.value = false
    emit('update:consent', false)
  }
})

function handleAccept() {
  if (consentGiven.value) {
    emit('accept')
    emit('update:modelValue', false)
  }
}

function handleCancel() {
  consentGiven.value = false
  emit('cancel')
  emit('update:modelValue', false)
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.75);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 1rem;
  backdrop-filter: blur(4px);
}

.modal-container {
  background: var(--color-bg-secondary);
  border: 2px solid var(--color-gold);
  border-radius: var(--border-radius-lg);
  max-width: 600px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
}

.modal-header {
  padding: 2rem;
  border-bottom: 1px solid rgba(212, 175, 55, 0.2);
  text-align: center;
}

.modal-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.modal-title {
  font-size: 1.75rem;
  color: var(--color-gold);
  margin: 0;
}

.modal-body {
  padding: 2rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.intro-text {
  font-size: 1.0625rem;
  line-height: 1.6;
  color: var(--color-text-primary);
  margin: 0;
}

.section-title {
  font-size: 1.125rem;
  color: var(--color-gold);
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.warning-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.warning-list li {
  padding-left: 1.5rem;
  position: relative;
  line-height: 1.6;
  color: var(--color-text-secondary);
}

.warning-list li::before {
  content: '▸';
  position: absolute;
  left: 0;
  color: var(--color-gold);
  font-weight: bold;
}

.warning-list strong {
  color: var(--color-text-primary);
}

.consent-section {
  padding: 1.5rem;
  background: var(--color-bg-tertiary);
  border: 2px solid rgba(245, 158, 11, 0.3);
  border-radius: var(--border-radius-md);
}

.consent-checkbox {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  cursor: pointer;
  user-select: none;
}

.consent-checkbox input[type="checkbox"] {
  margin-top: 0.25rem;
  width: 20px;
  height: 20px;
  cursor: pointer;
  flex-shrink: 0;
  accent-color: var(--color-gold);
}

.checkbox-text {
  flex: 1;
  line-height: 1.6;
  color: var(--color-text-primary);
  font-weight: 500;
}

.recommendation-box {
  display: flex;
  gap: 1rem;
  padding: 1rem;
  background: rgba(59, 130, 246, 0.1);
  border: 1px solid rgba(59, 130, 246, 0.3);
  border-radius: var(--border-radius-md);
}

.recommendation-icon {
  font-size: 1.5rem;
  flex-shrink: 0;
}

.recommendation-text {
  flex: 1;
  font-size: 0.9375rem;
  line-height: 1.6;
  color: var(--color-text-secondary);
}

.recommendation-text strong {
  color: var(--color-text-primary);
}

.modal-footer {
  padding: 1.5rem 2rem;
  border-top: 1px solid rgba(212, 175, 55, 0.2);
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
}

.modal-footer .btn {
  min-width: 120px;
}

/* Transitions */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-active .modal-container,
.modal-leave-active .modal-container {
  transition: transform 0.3s ease;
}

.modal-enter-from .modal-container,
.modal-leave-to .modal-container {
  transform: scale(0.9);
}

/* Scrollbar */
.modal-container::-webkit-scrollbar {
  width: 8px;
}

.modal-container::-webkit-scrollbar-track {
  background: var(--color-bg-tertiary);
}

.modal-container::-webkit-scrollbar-thumb {
  background: var(--color-gold-dark);
  border-radius: 4px;
}

.modal-container::-webkit-scrollbar-thumb:hover {
  background: var(--color-gold);
}

/* Responsive */
@media (max-width: 768px) {
  .modal-container {
    max-height: 95vh;
  }

  .modal-header {
    padding: 1.5rem;
  }

  .modal-icon {
    font-size: 2.5rem;
  }

  .modal-title {
    font-size: 1.5rem;
  }

  .modal-body {
    padding: 1.5rem;
  }

  .modal-footer {
    padding: 1rem 1.5rem;
    flex-direction: column;
  }

  .modal-footer .btn {
    width: 100%;
  }
}
</style>