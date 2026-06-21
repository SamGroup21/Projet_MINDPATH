import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createRouter, createMemoryHistory } from 'vue-router'
import App from './App.vue'
import { useProjectStore } from './stores/project'

// Mock router
const router = createRouter({
  history: createMemoryHistory(),
  routes: [
    { path: '/', component: { template: '<div>Home</div>' } },
    { path: '/project', component: { template: '<div>Project</div>' } },
    { path: '/deliverables', component: { template: '<div>Deliverables</div>' } }
  ]
})

describe('App.vue', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('should render the app', () => {
    const wrapper = mount(App, {
      global: {
        plugins: [createPinia(), router]
      }
    })

    expect(wrapper.find('.navbar').exists()).toBe(true)
    expect(wrapper.find('.logo-text').text()).toBe('MINDPATH')
    expect(wrapper.find('.footer').exists()).toBe(true)
  })

  it('should not show navigation links when no project', () => {
    const wrapper = mount(App, {
      global: {
        plugins: [createPinia(), router]
      }
    })

    expect(wrapper.find('.nav-links').exists()).toBe(false)
  })

  it('should show navigation links when project exists', async () => {
    const wrapper = mount(App, {
      global: {
        plugins: [createPinia(), router]
      }
    })

    const store = useProjectStore()
    store.currentProject = {
      project_id: '123',
      name: 'Test Project',
      global_score: 50
    }

    await wrapper.vm.$nextTick()

    expect(wrapper.find('.nav-links').exists()).toBe(true)
    expect(wrapper.find('.score-badge').exists()).toBe(true)
  })

  it('should display correct score', async () => {
    const wrapper = mount(App, {
      global: {
        plugins: [createPinia(), router]
      }
    })

    const store = useProjectStore()
    store.currentProject = {
      project_id: '123',
      name: 'Test Project',
      global_score: 75
    }

    await wrapper.vm.$nextTick()

    expect(wrapper.find('.score-value').text()).toBe('75%')
  })

  it('should apply correct score color', async () => {
    const wrapper = mount(App, {
      global: {
        plugins: [createPinia(), router]
      }
    })

    const store = useProjectStore()
    
    // High score - success color
    store.currentProject = { project_id: '123', global_score: 80 }
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.score-value').attributes('style')).toContain('var(--color-success)')

    // Medium score - warning color
    store.currentProject = { project_id: '123', global_score: 50 }
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.score-value').attributes('style')).toContain('var(--color-warning)')

    // Low score - error color
    store.currentProject = { project_id: '123', global_score: 30 }
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.score-value').attributes('style')).toContain('var(--color-error)')
  })

  it('should render router-view', () => {
    const wrapper = mount(App, {
      global: {
        plugins: [createPinia(), router]
      }
    })

    expect(wrapper.find('.main-content').exists()).toBe(true)
  })
})

// Made with Bob