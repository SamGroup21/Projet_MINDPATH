import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import ProjectView from '../views/ProjectView.vue'
import DeliverablesView from '../views/DeliverablesView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
      meta: {
        title: 'MINDPATH - AI Coach pour Entrepreneurs'
      }
    },
    {
      path: '/project',
      name: 'project',
      component: ProjectView,
      meta: {
        title: 'Chat - MINDPATH',
        requiresProject: true
      }
    },
    {
      path: '/deliverables',
      name: 'deliverables',
      component: DeliverablesView,
      meta: {
        title: 'Livrables - MINDPATH',
        requiresProject: true
      }
    }
  ]
})

// Navigation guard
router.beforeEach((to, from, next) => {
  // Update page title
  document.title = to.meta.title || 'MINDPATH'
  
  // Check if route requires a project
  if (to.meta.requiresProject) {
    // Check if there's a project in localStorage or store
    const hasProject = localStorage.getItem('currentProjectId')
    if (!hasProject) {
      // Redirect to home if no project
      next('/')
      return
    }
  }
  
  next()
})

export default router

// Made with Bob
