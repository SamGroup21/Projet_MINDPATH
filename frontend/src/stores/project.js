import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '../services/api'

export const useProjectStore = defineStore('project', () => {
  // State
  const currentProject = ref(null)
  const messages = ref([])
  const deliverables = ref([])
  const loading = ref(false)
  const error = ref(null)

  // Computed
  const globalScore = computed(() => currentProject.value?.global_score || 0)
  
  const stateJson = computed(() => currentProject.value?.state_json || {
    problem_user: {},
    solution_technical: {},
    constraints_budget: {},
    risks_market: {}
  })

  const scoreColor = computed(() => {
    const score = globalScore.value
    if (score >= 80) return 'var(--color-success)'
    if (score >= 50) return 'var(--color-warning)'
    return 'var(--color-error)'
  })

  const canGenerateDeliverables = computed(() => globalScore.value >= 80)

  // Actions
  async function createProject(projectData) {
    loading.value = true
    error.value = null
    
    try {
      const response = await api.createProject(projectData)
      currentProject.value = {
        project_id: response.data.project_id,
        name: response.data.name,
        description: response.data.description,
        global_score: response.data.global_score,
        state_json: response.data.state_json
      }
      
      // Ajouter le message de bienvenue
      messages.value = [{
        id: Date.now(),
        sender: 'ai',
        content: response.data.welcome_message,
        created_at: new Date().toISOString()
      }]
      
      return currentProject.value
    } catch (err) {
      error.value = err.response?.data?.error || 'Erreur lors de la création du projet'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function loadProject(projectId) {
    loading.value = true
    error.value = null
    
    try {
      const response = await api.getProject(projectId)
      currentProject.value = {
        project_id: response.data.project_id,
        name: response.data.name,
        description: response.data.description,
        global_score: response.data.global_score,
        state_json: response.data.state_json
      }
      
      messages.value = response.data.messages || []
      return currentProject.value
    } catch (err) {
      error.value = err.response?.data?.error || 'Erreur lors du chargement du projet'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function sendMessage(content) {
    if (!currentProject.value) {
      throw new Error('Aucun projet actif')
    }

    loading.value = true
    error.value = null

    try {
      // SECURITY FIX: Envoyer d'abord à l'API, ajouter aux messages seulement si succès
      const response = await api.sendMessage(currentProject.value.project_id, content)
      
      // Ajouter le message utilisateur après confirmation API
      const userMessage = {
        id: Date.now(),
        sender: 'user',
        content,
        created_at: new Date().toISOString()
      }
      messages.value.push(userMessage)
      
      // Ajouter la réponse de l'IA
      const aiMessage = {
        id: Date.now() + 1,
        sender: 'ai',
        content: response.data.ai_message,
        created_at: new Date().toISOString()
      }
      messages.value.push(aiMessage)

      // Mettre à jour le score et l'état
      currentProject.value.global_score = response.data.global_score
      currentProject.value.state_json = response.data.state_json

      return aiMessage
    } catch (err) {
      error.value = err.response?.data?.error || 'Erreur lors de l\'envoi du message'
      // Pas besoin de rollback car messages non ajoutés avant succès
      throw err
    } finally {
      loading.value = false
    }
  }

  async function generateDeliverable(type) {
    if (!currentProject.value) {
      throw new Error('Aucun projet actif')
    }

    loading.value = true
    error.value = null

    try {
      const response = await api.generateDeliverable(currentProject.value.project_id, type)
      
      // Mettre à jour ou ajouter le livrable
      const existingIndex = deliverables.value.findIndex(d => d.type === type)
      if (existingIndex >= 0) {
        deliverables.value[existingIndex] = {
          id: response.data.deliverable_id,
          type: response.data.deliverable_type,
          content: response.data.content,
          generated_at: response.data.generated_at
        }
      } else {
        deliverables.value.push({
          id: response.data.deliverable_id,
          type: response.data.deliverable_type,
          content: response.data.content,
          generated_at: response.data.generated_at
        })
      }

      return response.data
    } catch (err) {
      error.value = err.response?.data?.error || 'Erreur lors de la génération du livrable'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function loadDeliverables() {
    if (!currentProject.value) {
      throw new Error('Aucun projet actif')
    }

    loading.value = true
    error.value = null

    try {
      const response = await api.listDeliverables(currentProject.value.project_id)
      deliverables.value = response.data.deliverables || []
      return deliverables.value
    } catch (err) {
      error.value = err.response?.data?.error || 'Erreur lors du chargement des livrables'
      throw err
    } finally {
      loading.value = false
    }
  }

  function clearProject() {
    currentProject.value = null
    messages.value = []
    deliverables.value = []
    error.value = null
  }

  return {
    // State
    currentProject,
    messages,
    deliverables,
    loading,
    error,
    
    // Computed
    globalScore,
    stateJson,
    scoreColor,
    canGenerateDeliverables,
    
    // Actions
    createProject,
    loadProject,
    sendMessage,
    generateDeliverable,
    loadDeliverables,
    clearProject
  }
})

// Made with Bob
