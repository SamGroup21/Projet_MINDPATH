import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

// Mock axios avant l'import du module api
const mockAxiosInstance = {
  get: vi.fn(),
  post: vi.fn(),
  interceptors: {
    response: {
      use: vi.fn()
    }
  }
}

vi.mock('axios', () => ({
  default: {
    create: vi.fn(() => mockAxiosInstance)
  }
}))

// Importer api après le mock
const api = await import('./api')

describe('API Service', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('healthCheck', () => {
    it('should call GET /health/', async () => {
      const mockResponse = { data: { status: 'ok' } }
      mockAxiosInstance.get.mockResolvedValue(mockResponse)

      const result = await api.default.healthCheck()

      expect(mockAxiosInstance.get).toHaveBeenCalledWith('/health/')
      expect(result).toEqual(mockResponse)
    })
  })

  describe('createProject', () => {
    it('should call POST /projects/create/ with project data', async () => {
      const projectData = {
        name: 'Test Project',
        description: 'Test Description'
      }
      const mockResponse = {
        data: {
          project_id: '123',
          name: 'Test Project',
          description: 'Test Description',
          global_score: 0,
          state_json: {},
          welcome_message: 'Welcome!'
        }
      }
      mockAxiosInstance.post.mockResolvedValue(mockResponse)

      const result = await api.default.createProject(projectData)

      expect(mockAxiosInstance.post).toHaveBeenCalledWith('/projects/create/', projectData)
      expect(result).toEqual(mockResponse)
    })
  })

  describe('getProject', () => {
    it('should call GET /projects/:id/', async () => {
      const projectId = '123'
      const mockResponse = {
        data: {
          project_id: '123',
          name: 'Test Project',
          messages: []
        }
      }
      mockAxiosInstance.get.mockResolvedValue(mockResponse)

      const result = await api.default.getProject(projectId)

      expect(mockAxiosInstance.get).toHaveBeenCalledWith(`/projects/${projectId}/`)
      expect(result).toEqual(mockResponse)
    })
  })

  describe('sendMessage', () => {
    it('should call POST /projects/:id/message/ with message', async () => {
      const projectId = '123'
      const message = 'Hello AI'
      const mockResponse = {
        data: {
          ai_message: 'Hello User',
          global_score: 50,
          state_json: {}
        }
      }
      mockAxiosInstance.post.mockResolvedValue(mockResponse)

      const result = await api.default.sendMessage(projectId, message)

      expect(mockAxiosInstance.post).toHaveBeenCalledWith(
        `/projects/${projectId}/message/`,
        { message }
      )
      expect(result).toEqual(mockResponse)
    })
  })

  describe('generateDeliverable', () => {
    it('should call POST /projects/:id/deliverables/generate/ with type', async () => {
      const projectId = '123'
      const type = 'business_plan'
      const mockResponse = {
        data: {
          deliverable_id: '456',
          deliverable_type: 'business_plan',
          content: 'Business plan content',
          generated_at: '2024-01-01T00:00:00Z'
        }
      }
      mockAxiosInstance.post.mockResolvedValue(mockResponse)

      const result = await api.default.generateDeliverable(projectId, type)

      expect(mockAxiosInstance.post).toHaveBeenCalledWith(
        `/projects/${projectId}/deliverables/generate/`,
        { type }
      )
      expect(result).toEqual(mockResponse)
    })
  })

  describe('listDeliverables', () => {
    it('should call GET /projects/:id/deliverables/', async () => {
      const projectId = '123'
      const mockResponse = {
        data: {
          deliverables: [
            {
              id: '456',
              type: 'business_plan',
              content: 'Content',
              generated_at: '2024-01-01T00:00:00Z'
            }
          ]
        }
      }
      mockAxiosInstance.get.mockResolvedValue(mockResponse)

      const result = await api.default.listDeliverables(projectId)

      expect(mockAxiosInstance.get).toHaveBeenCalledWith(`/projects/${projectId}/deliverables/`)
      expect(result).toEqual(mockResponse)
    })
  })

  describe('Error Handling', () => {
    it('should handle API errors', async () => {
      const error = {
        response: {
          data: { error: 'API Error' }
        }
      }
      mockAxiosInstance.get.mockRejectedValue(error)

      await expect(api.default.healthCheck()).rejects.toEqual(error)
    })
  })
})

// Made with Bob