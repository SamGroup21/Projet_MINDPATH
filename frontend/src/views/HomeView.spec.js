import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createRouter, createMemoryHistory } from 'vue-router'
import HomeView from './HomeView.vue'
import { useProjectStore } from '../stores/project'

const router = createRouter({
  history: createMemoryHistory(),
  routes: [
    { path: '/', component: HomeView },
    { path: '/project', component: { template: '<div>Project</div>' } }
  ]
})

describe('HomeView.vue', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    router.push('/')
  })

  it('should render the home page', () => {
    const wrapper = mount(HomeView, {
      global: {
        plugins: [createPinia(), router]
      }
    })

    expect(wrapper.find('.hero-title').exists()).toBe(true)
    expect(wrapper.find('.hero-title').text()).toContain('Transformez votre idée')
    expect(wrapper.find('.create-project').exists()).toBe(true)
  })

  it('should render the project creation form', () => {
    const wrapper = mount(HomeView, {
      global: {
        plugins: [createPinia(), router]
      }
    })

    expect(wrapper.find('#project-name').exists()).toBe(true)
    expect(wrapper.find('#project-description').exists()).toBe(true)
    expect(wrapper.find('button[type="submit"]').exists()).toBe(true)
  })

  it('should disable submit button when project name is empty', async () => {
    const wrapper = mount(HomeView, {
      global: {
        plugins: [createPinia(), router]
      }
    })

    const submitButton = wrapper.find('button[type="submit"]')
    expect(submitButton.attributes('disabled')).toBeDefined()
  })

  it('should enable submit button when project name is filled', async () => {
    const wrapper = mount(HomeView, {
      global: {
        plugins: [createPinia(), router]
      }
    })

    const nameInput = wrapper.find('#project-name')
    await nameInput.setValue('Test Project')

    const submitButton = wrapper.find('button[type="submit"]')
    expect(submitButton.attributes('disabled')).toBeUndefined()
  })

  it('should create project and redirect on form submit', async () => {
    const wrapper = mount(HomeView, {
      global: {
        plugins: [createPinia(), router]
      }
    })

    const store = useProjectStore()
    store.createProject = vi.fn().mockResolvedValue({
      project_id: '123',
      name: 'Test Project'
    })

    const routerPush = vi.spyOn(router, 'push')

    const nameInput = wrapper.find('#project-name')
    await nameInput.setValue('Test Project')

    const descriptionInput = wrapper.find('#project-description')
    await descriptionInput.setValue('Test Description')

    const form = wrapper.find('form')
    await form.trigger('submit.prevent')
    await flushPromises()

    expect(store.createProject).toHaveBeenCalledWith({
      name: 'Test Project',
      description: 'Test Description'
    })
    expect(routerPush).toHaveBeenCalledWith('/project')
  })

  it('should display error message on creation failure', async () => {
    const wrapper = mount(HomeView, {
      global: {
        plugins: [createPinia(), router]
      }
    })

    const store = useProjectStore()
    store.createProject = vi.fn().mockRejectedValue({
      response: {
        data: { error: 'Creation failed' }
      }
    })

    const nameInput = wrapper.find('#project-name')
    await nameInput.setValue('Test Project')

    const form = wrapper.find('form')
    await form.trigger('submit.prevent')
    await flushPromises()

    expect(wrapper.find('.error-message').exists()).toBe(true)
    expect(wrapper.find('.error-message').text()).toContain('Creation failed')
  })

  it('should show loading state during project creation', async () => {
    const wrapper = mount(HomeView, {
      global: {
        plugins: [createPinia(), router]
      }
    })

    const store = useProjectStore()
    store.createProject = vi.fn().mockImplementation(() => {
      return new Promise(resolve => setTimeout(resolve, 100))
    })

    const nameInput = wrapper.find('#project-name')
    await nameInput.setValue('Test Project')

    const form = wrapper.find('form')
    form.trigger('submit.prevent')
    await wrapper.vm.$nextTick()

    expect(wrapper.find('.loading').exists()).toBe(true)
    expect(wrapper.find('#project-name').attributes('disabled')).toBeDefined()
  })

  it('should scroll to form when CTA button is clicked', async () => {
    const wrapper = mount(HomeView, {
      global: {
        plugins: [createPinia(), router]
      }
    })

    // Mock scrollIntoView
    const mockScrollIntoView = vi.fn()
    const mockFocus = vi.fn()
    
    vi.spyOn(document, 'querySelector').mockImplementation((selector) => {
      if (selector === '.create-project') {
        return { scrollIntoView: mockScrollIntoView }
      }
      return null
    })
    
    vi.spyOn(document, 'getElementById').mockImplementation((id) => {
      if (id === 'project-name') {
        return { focus: mockFocus }
      }
      return null
    })

    const ctaButton = wrapper.findAll('.btn-primary').find(btn => 
      btn.text().includes('Créer mon projet')
    )
    
    await ctaButton.trigger('click')

    expect(mockScrollIntoView).toHaveBeenCalled()
    expect(mockFocus).toHaveBeenCalled()
  })

  it('should render all feature sections', () => {
    const wrapper = mount(HomeView, {
      global: {
        plugins: [createPinia(), router]
      }
    })

    expect(wrapper.find('.hero-features').exists()).toBe(true)
    expect(wrapper.find('.how-it-works').exists()).toBe(true)
    expect(wrapper.find('.features-section').exists()).toBe(true)
    expect(wrapper.find('.cta-section').exists()).toBe(true)
  })

  it('should display three step cards', () => {
    const wrapper = mount(HomeView, {
      global: {
        plugins: [createPinia(), router]
      }
    })

    const stepCards = wrapper.findAll('.step-card')
    expect(stepCards).toHaveLength(3)
  })

  it('should display four feature cards', () => {
    const wrapper = mount(HomeView, {
      global: {
        plugins: [createPinia(), router]
      }
    })

    const featureCards = wrapper.findAll('.feature-card')
    expect(featureCards).toHaveLength(4)
  })
})

// Made with Bob