<template>
  <div v-if="visible" :class="['ai-disclaimer', `disclaimer-${type}`]">
    <div class="disclaimer-content">
      <div class="disclaimer-icon">{{ icon }}</div>
      <div class="disclaimer-text">
        <h3 v-if="title" class="disclaimer-title">{{ title }}</h3>
        <p class="disclaimer-message">{{ message }}</p>
        <slot></slot>
      </div>
      <button 
        v-if="dismissible" 
        @click="dismiss" 
        class="disclaimer-close"
        aria-label="Fermer"
      >
        ✕
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  type: {
    type: String,
    default: 'banner',
    validator: (value) => ['banner', 'badge', 'inline', 'alert'].includes(value)
  },
  title: {
    type: String,
    default: ''
  },
  message: {
    type: String,
    required: true
  },
  icon: {
    type: String,
    default: '⚠️'
  },
  dismissible: {
    type: Boolean,
    default: false
  }
})

const visible = ref(true)

function dismiss() {
  visible.value = false
}
</script>

<style scoped>
.ai-disclaimer {
  border-radius: var(--border-radius-md);
  transition: all var(--transition-fast);
}

.disclaimer-content {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  position: relative;
}

.disclaimer-icon {
  font-size: 1.5rem;
  flex-shrink: 0;
}

.disclaimer-text {
  flex: 1;
}

.disclaimer-title {
  font-size: 1.125rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
  color: inherit;
}

.disclaimer-message {
  margin: 0;
  line-height: 1.6;
  color: inherit;
}

.disclaimer-close {
  position: absolute;
  top: 0;
  right: 0;
  background: transparent;
  border: none;
  font-size: 1.25rem;
  cursor: pointer;
  padding: 0.25rem 0.5rem;
  color: inherit;
  opacity: 0.6;
  transition: opacity var(--transition-fast);
}

.disclaimer-close:hover {
  opacity: 1;
}

/* Banner Style - Large informative banner */
.disclaimer-banner {
  padding: 1.5rem;
  background: linear-gradient(135deg, #FEF3C7 0%, #FDE68A 100%);
  border: 2px solid #F59E0B;
  box-shadow: 0 2px 8px rgba(245, 158, 11, 0.2);
}

.disclaimer-banner .disclaimer-icon {
  font-size: 2rem;
}

.disclaimer-banner .disclaimer-title {
  color: #92400E;
}

.disclaimer-banner .disclaimer-message {
  color: #78350F;
}

/* Badge Style - Compact inline badge */
.disclaimer-badge {
  padding: 0.5rem 1rem;
  background: rgba(245, 158, 11, 0.15);
  border: 1px solid rgba(245, 158, 11, 0.4);
  display: inline-flex;
  align-items: center;
}

.disclaimer-badge .disclaimer-icon {
  font-size: 1.25rem;
}

.disclaimer-badge .disclaimer-message {
  font-size: 0.875rem;
  color: var(--color-text-secondary);
}

/* Inline Style - Subtle inline message */
.disclaimer-inline {
  padding: 0.75rem 1rem;
  background: rgba(245, 158, 11, 0.1);
  border-left: 3px solid #F59E0B;
}

.disclaimer-inline .disclaimer-message {
  font-size: 0.9375rem;
  color: var(--color-text-secondary);
}

/* Alert Style - Prominent alert box */
.disclaimer-alert {
  padding: 1.25rem;
  background: rgba(239, 68, 68, 0.1);
  border: 2px solid #EF4444;
  box-shadow: 0 2px 8px rgba(239, 68, 68, 0.15);
}

.disclaimer-alert .disclaimer-icon {
  font-size: 1.75rem;
}

.disclaimer-alert .disclaimer-title {
  color: #991B1B;
}

.disclaimer-alert .disclaimer-message {
  color: #7F1D1D;
}

/* Responsive */
@media (max-width: 768px) {
  .disclaimer-banner,
  .disclaimer-alert {
    padding: 1rem;
  }

  .disclaimer-icon {
    font-size: 1.25rem !important;
  }

  .disclaimer-title {
    font-size: 1rem;
  }

  .disclaimer-message {
    font-size: 0.875rem;
  }
}
</style>