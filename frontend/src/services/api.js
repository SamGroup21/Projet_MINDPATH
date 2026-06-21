import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Intercepteur pour gérer les erreurs
api.interceptors.response.use(
  response => response,
  error => {
    console.error('API Error:', error.response?.data || error.message)
    return Promise.reject(error)
  }
)

export default {
  // Health Check
  healthCheck() {
    return api.get('/health/')
  },

  // Projects
  createProject(data) {
    return api.post('/projects/create/', data)
  },

  getProject(projectId) {
    return api.get(`/projects/${projectId}/`)
  },

  // Messages
  sendMessage(projectId, message) {
    return api.post(`/projects/${projectId}/message/`, { message })
  },

  // Deliverables
  generateDeliverable(projectId, type) {
    return api.post(`/projects/${projectId}/deliverables/generate/`, { type })
  },

  listDeliverables(projectId) {
    return api.get(`/projects/${projectId}/deliverables/`)
  }
}

// Made with Bob
