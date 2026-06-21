import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useProjectStore } from './project'
import api from '../services/api'

// Mock du service API
vi.mock('../services/api', () => ({
  default: {
    createProject: vi.fn(),
    getProject: vi.fn(),
    sendMessage: vi.fn(),
    generateDeliverable: vi.fn(),
    listDeliverables: vi.fn()
  }
}))

describe('Project Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  describe('Initial State', () => {
    it('should have correct initial state', () => {
      const store = useProjectStore()

      expect(store.currentProject).toBeNull()
      expect(store.messages).toEqual([])
      expect(store.deliverables).toEqual([])
      expect(store.loading).toBe(false)
      expect(store.error).toBeNull()
    })
  })

  describe('Computed Properties', () => {
    it('should compute globalScore correctly', () => {
      const store = useProjectStore()
      
      expect(store.globalScore).toBe(0)
      
      store.currentProject = { global_score: 75 }
      expect(store.globalScore).toBe(75)
    })

    it('should compute scoreColor based on score', () => {
      const store = useProjectStore()
      
      store.currentProject = { global_score: 80 }
      expect(store.scoreColor).toBe('var(--color-success)')
      
      store.currentProject = { global_score: 50 }
      expect(store.scoreColor).toBe('var(--color-warning)')
      
      store.currentProject = { global_score: 30 }
      expect(store.scoreColor).toBe('var(--color-error)')
    })

    it('should compute canGenerateDeliverables correctly', () => {
      const store = useProjectStore()
      
      store.currentProject = { global_score: 80 }
      expect(store.canGenerateDeliverables).toBe(true)
      
      store.currentProject = { global_score: 60 }
      expect(store.canGenerateDeliverables).toBe(false)
    })

    it('should compute stateJson with default values', () => {
      const store = useProjectStore()
      
      expect(store.stateJson).toEqual({
        problem_user: {},
        solution_technical: {},
        constraints_budget: {},
        risks_market: {}
      })
    })
  })

  describe('createProject', () => {
    it('should create a project successfully', async () => {
      const store = useProjectStore()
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
          welcome_message: 'Bienvenue!'
        }
      }

      api.createProject.mockResolvedValue(mockResponse)

      const result = await store.createProject(projectData)

      expect(api.createProject).toHaveBeenCalledWith(projectData)
      expect(store.currentProject).toEqual({
        project_id: '123',
        name: 'Test Project',
        description: 'Test Description',
        global_score: 0,
        state_json: {}
      })
      expect(store.messages).toHaveLength(1)
      expect(store.messages[0].sender).toBe('ai')
      expect(store.messages[0].content).toBe('Bienvenue!')
      expect(store.loading).toBe(false)
      expect(result).toEqual(store.currentProject)
    })

    it('should handle createProject error', async () => {
      const store = useProjectStore()
      const error = {
        response: {
          data: { error: 'Creation failed' }
        }
      }

      api.createProject.mockRejectedValue(error)

      await expect(store.createProject({})).rejects.toEqual(error)
      expect(store.error).toBe('Creation failed')
      expect(store.loading).toBe(false)
    })
  })

  describe('loadProject', () => {
    it('should load a project successfully', async () => {
      const store = useProjectStore()
      const mockResponse = {
        data: {
          project_id: '123',
          name: 'Test Project',
          description: 'Test Description',
          global_score: 50,
          state_json: { test: 'data' },
          messages: [
            { id: 1, sender: 'ai', content: 'Hello' }
          ]
        }
      }

      api.getProject.mockResolvedValue(mockResponse)

      const result = await store.loadProject('123')

      expect(api.getProject).toHaveBeenCalledWith('123')
      expect(store.currentProject.project_id).toBe('123')
      expect(store.messages).toHaveLength(1)
      expect(store.loading).toBe(false)
      expect(result).toEqual(store.currentProject)
    })

    it('should handle loadProject error', async () => {
      const store = useProjectStore()
      const error = {
        response: {
          data: { error: 'Load failed' }
        }
      }

      api.getProject.mockRejectedValue(error)

      await expect(store.loadProject('123')).rejects.toEqual(error)
      expect(store.error).toBe('Load failed')
      expect(store.loading).toBe(false)
    })
  })

  describe('sendMessage', () => {
    it('should send a message successfully', async () => {
      const store = useProjectStore()
      store.currentProject = { project_id: '123', global_score: 0 }
      
      const mockResponse = {
        data: {
          ai_message: 'AI Response',
          global_score: 25,
          state_json: { updated: true }
        }
      }

      api.sendMessage.mockResolvedValue(mockResponse)

      const result = await store.sendMessage('User message')

      expect(api.sendMessage).toHaveBeenCalledWith('123', 'User message')
      expect(store.messages).toHaveLength(2)
      expect(store.messages[0].sender).toBe('user')
      expect(store.messages[0].content).toBe('User message')
      expect(store.messages[1].sender).toBe('ai')
      expect(store.messages[1].content).toBe('AI Response')
      expect(store.currentProject.global_score).toBe(25)
      expect(store.loading).toBe(false)
      expect(result.sender).toBe('ai')
    })

    it('should throw error if no active project', async () => {
      const store = useProjectStore()

      await expect(store.sendMessage('Test')).rejects.toThrow('Aucun projet actif')
    })

    it('should remove user message on error', async () => {
      const store = useProjectStore()
      store.currentProject = { project_id: '123' }
      
      const error = {
        response: {
          data: { error: 'Send failed' }
        }
      }

      api.sendMessage.mockRejectedValue(error)

      await expect(store.sendMessage('Test')).rejects.toEqual(error)
      expect(store.messages).toHaveLength(0)
      expect(store.error).toBe('Send failed')
    })
  })

  describe('generateDeliverable', () => {
    it('should generate a new deliverable', async () => {
      const store = useProjectStore()
      store.currentProject = { project_id: '123' }
      
      const mockResponse = {
        data: {
          deliverable_id: '456',
          deliverable_type: 'business_plan',
          content: 'Business plan content',
          generated_at: '2024-01-01T00:00:00Z'
        }
      }

      api.generateDeliverable.mockResolvedValue(mockResponse)

      const result = await store.generateDeliverable('business_plan')

      expect(api.generateDeliverable).toHaveBeenCalledWith('123', 'business_plan')
      expect(store.deliverables).toHaveLength(1)
      expect(store.deliverables[0].type).toBe('business_plan')
      expect(store.loading).toBe(false)
      expect(result).toEqual(mockResponse.data)
    })

    it('should update existing deliverable', async () => {
      const store = useProjectStore()
      store.currentProject = { project_id: '123' }
      store.deliverables = [
        {
          id: '456',
          type: 'business_plan',
          content: 'Old content',
          generated_at: '2024-01-01T00:00:00Z'
        }
      ]
      
      const mockResponse = {
        data: {
          deliverable_id: '789',
          deliverable_type: 'business_plan',
          content: 'New content',
          generated_at: '2024-01-02T00:00:00Z'
        }
      }

      api.generateDeliverable.mockResolvedValue(mockResponse)

      await store.generateDeliverable('business_plan')

      expect(store.deliverables).toHaveLength(1)
      expect(store.deliverables[0].id).toBe('789')
      expect(store.deliverables[0].content).toBe('New content')
    })

    it('should throw error if no active project', async () => {
      const store = useProjectStore()

      await expect(store.generateDeliverable('business_plan')).rejects.toThrow('Aucun projet actif')
    })
  })

  describe('loadDeliverables', () => {
    it('should load deliverables successfully', async () => {
      const store = useProjectStore()
      store.currentProject = { project_id: '123' }
      
      const mockResponse = {
        data: {
          deliverables: [
            { id: '1', type: 'business_plan', content: 'Content 1' },
            { id: '2', type: 'pitch_deck', content: 'Content 2' }
          ]
        }
      }

      api.listDeliverables.mockResolvedValue(mockResponse)

      const result = await store.loadDeliverables()

      expect(api.listDeliverables).toHaveBeenCalledWith('123')
      expect(store.deliverables).toHaveLength(2)
      expect(store.loading).toBe(false)
      expect(result).toEqual(mockResponse.data.deliverables)
    })

    it('should throw error if no active project', async () => {
      const store = useProjectStore()

      await expect(store.loadDeliverables()).rejects.toThrow('Aucun projet actif')
    })
  })

  describe('clearProject', () => {
    it('should clear all project data', () => {
      const store = useProjectStore()
      store.currentProject = { project_id: '123' }
      store.messages = [{ id: 1, content: 'Test' }]
      store.deliverables = [{ id: 1, type: 'test' }]
      store.error = 'Some error'

      store.clearProject()

      expect(store.currentProject).toBeNull()
      expect(store.messages).toEqual([])
      expect(store.deliverables).toEqual([])
      expect(store.error).toBeNull()
    })
  })
})

// Made with Bob