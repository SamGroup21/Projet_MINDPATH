<template>
  <div class="deliverables-view">
    <div class="container">
      <!-- AI Disclaimer for Deliverables -->
      <AIDisclaimer
        type="banner"
        title="⚠️ Documents Générés par IA"
        message="Les livrables ci-dessous ont été générés automatiquement par intelligence artificielle. Ils constituent une base de travail à valider et adapter selon votre contexte spécifique. Consultez des experts pour les décisions stratégiques importantes."
        icon="📄"
        class="mb-4"
      />

      <!-- Header -->
      <div class="page-header">
        <div>
          <h1>📄 Livrables Professionnels</h1>
          <p class="text-muted">
            Générez vos documents stratégiques et opérationnels
          </p>
        </div>
        <router-link to="/project" class="btn btn-secondary">
          ← Retour au Chat
        </router-link>
      </div>

      <!-- Score Check -->
      <div v-if="!canGenerateDeliverables" class="alert-card">
        <div class="alert-icon">⚠️</div>
        <div class="alert-content">
          <h3>Score insuffisant</h3>
          <p>
            Votre projet doit atteindre un score de 80% minimum pour générer les livrables.
            Score actuel: <strong :style="{ color: scoreColor }">{{ globalScore }}%</strong>
          </p>
          <router-link to="/project" class="btn btn-primary mt-2">
            Continuer la conversation
          </router-link>
        </div>
      </div>

      <!-- Deliverables Grid -->
      <div v-else class="deliverables-grid">
        <!-- Canvas -->
        <div class="card deliverable-card">
          <div class="card-header">
            <div>
              <h2 class="card-title">🎯 Project Canvas</h2>
              <p class="text-muted">Vision stratégique du projet</p>
            </div>
            <button
              @click="handleGenerate('canvas')"
              class="btn btn-primary"
              :disabled="loading"
            >
              <span v-if="loadingType === 'canvas'">⏳</span>
              <span v-else>{{ getDeliverable('canvas') ? '🔄' : '✨' }}</span>
              {{ getDeliverable('canvas') ? 'Régénérer' : 'Générer' }}
            </button>
          </div>
          <div v-if="getDeliverable('canvas')" class="card-body">
            <div class="deliverable-content" v-html="renderMarkdown(getDeliverable('canvas').content)"></div>
            <div class="deliverable-actions">
              <div class="download-group">
                <button @click="showDownloadMenu('canvas')" class="btn btn-secondary">
                  💾 Télécharger
                </button>
                <div v-if="downloadMenuOpen === 'canvas'" class="download-menu">
                  <button @click="downloadAsPDF('canvas')" class="download-option">
                    📄 PDF (Format MindPath)
                  </button>
                  <button @click="downloadAsDOCX('canvas')" class="download-option">
                    📝 Word (Modifiable)
                  </button>
                </div>
              </div>
              <button @click="copyToClipboard(getDeliverable('canvas').content)" class="btn btn-secondary">
                📋 Copier
              </button>
            </div>
          </div>
          <div v-else class="card-body text-center text-muted">
            <p>Cliquez sur "Générer" pour créer votre Project Canvas</p>
          </div>
        </div>

        <!-- Risk Matrix -->
        <div class="card deliverable-card">
          <div class="card-header">
            <div>
              <h2 class="card-title">⚠️ Matrice de Risques</h2>
              <p class="text-muted">Analyse et mitigation des risques</p>
            </div>
            <button
              @click="handleGenerate('risks')"
              class="btn btn-primary"
              :disabled="loading"
            >
              <span v-if="loadingType === 'risks'">⏳</span>
              <span v-else>{{ getDeliverable('risks') ? '🔄' : '✨' }}</span>
              {{ getDeliverable('risks') ? 'Régénérer' : 'Générer' }}
            </button>
          </div>
          <div v-if="getDeliverable('risks')" class="card-body">
            <div class="deliverable-content" v-html="renderMarkdown(getDeliverable('risks').content)"></div>
            <div class="deliverable-actions">
              <div class="download-group">
                <button @click="showDownloadMenu('risks')" class="btn btn-secondary">
                  💾 Télécharger
                </button>
                <div v-if="downloadMenuOpen === 'risks'" class="download-menu">
                  <button @click="downloadAsPDF('risks')" class="download-option">
                    📄 PDF (Format MindPath)
                  </button>
                  <button @click="downloadAsDOCX('risks')" class="download-option">
                    📝 Word (Modifiable)
                  </button>
                </div>
              </div>
              <button @click="copyToClipboard(getDeliverable('risks').content)" class="btn btn-secondary">
                📋 Copier
              </button>
            </div>
          </div>
          <div v-else class="card-body text-center text-muted">
            <p>Cliquez sur "Générer" pour créer votre Matrice de Risques</p>
          </div>
        </div>

        <!-- Roadmap -->
        <div class="card deliverable-card">
          <div class="card-header">
            <div>
              <h2 class="card-title">🗺️ Roadmap 30 Jours</h2>
              <p class="text-muted">Plan d'action opérationnel</p>
            </div>
            <button
              @click="handleGenerate('roadmap')"
              class="btn btn-primary"
              :disabled="loading"
            >
              <span v-if="loadingType === 'roadmap'">⏳</span>
              <span v-else>{{ getDeliverable('roadmap') ? '🔄' : '✨' }}</span>
              {{ getDeliverable('roadmap') ? 'Régénérer' : 'Générer' }}
            </button>
          </div>
          <div v-if="getDeliverable('roadmap')" class="card-body">
            <div class="deliverable-content" v-html="renderMarkdown(getDeliverable('roadmap').content)"></div>
            <div class="deliverable-actions">
              <div class="download-group">
                <button @click="showDownloadMenu('roadmap')" class="btn btn-secondary">
                  💾 Télécharger
                </button>
                <div v-if="downloadMenuOpen === 'roadmap'" class="download-menu">
                  <button @click="downloadAsPDF('roadmap')" class="download-option">
                    📄 PDF (Format MindPath)
                  </button>
                  <button @click="downloadAsDOCX('roadmap')" class="download-option">
                    📝 Word (Modifiable)
                  </button>
                </div>
              </div>
              <button @click="copyToClipboard(getDeliverable('roadmap').content)" class="btn btn-secondary">
                📋 Copier
              </button>
            </div>
          </div>
          <div v-else class="card-body text-center text-muted">
            <p>Cliquez sur "Générer" pour créer votre Roadmap 30 jours</p>
          </div>
        </div>
      </div>

      <!-- Generate All Button -->
      <div v-if="canGenerateDeliverables" class="generate-all-section">
        <button
          @click="generateAll"
          class="btn btn-primary btn-large"
          :disabled="loading"
        >
          <span v-if="loading">⏳ Génération en cours...</span>
          <span v-else>✨ Générer tous les livrables</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useProjectStore } from '../stores/project'
import { marked } from 'marked'
import jsPDF from 'jspdf'
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } from 'docx'
import { saveAs } from 'file-saver'
import AIDisclaimer from '../components/AIDisclaimer.vue'

const router = useRouter()
const projectStore = useProjectStore()

const loadingType = ref(null)
const downloadMenuOpen = ref(null)

const currentProject = computed(() => projectStore.currentProject)
const deliverables = computed(() => projectStore.deliverables)
const globalScore = computed(() => projectStore.globalScore)
const scoreColor = computed(() => projectStore.scoreColor)
const canGenerateDeliverables = computed(() => projectStore.canGenerateDeliverables)
const loading = computed(() => projectStore.loading)

onMounted(async () => {
  if (!currentProject.value) {
    router.push('/')
    return
  }

  // Load existing deliverables
  try {
    await projectStore.loadDeliverables()
  } catch (error) {
    console.error('Error loading deliverables:', error)
  }
})

function getDeliverable(type) {
  return deliverables.value.find(d => d.type === type)
}

async function handleGenerate(type) {
  loadingType.value = type
  try {
    await projectStore.generateDeliverable(type)
  } catch (error) {
    console.error(`Error generating ${type}:`, error)
    alert(`Erreur lors de la génération du livrable: ${error.message}`)
  } finally {
    loadingType.value = null
  }
}

async function generateAll() {
  const types = ['canvas', 'risks', 'roadmap']
  
  for (const type of types) {
    if (!getDeliverable(type)) {
      await handleGenerate(type)
      // Small delay between generations to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 2000))
    }
  }
}

function renderMarkdown(content) {
  try {
    return marked(content)
  } catch (error) {
    console.error('Error rendering markdown:', error)
    return content.replace(/\n/g, '<br>')
  }
}

function showDownloadMenu(type) {
  downloadMenuOpen.value = downloadMenuOpen.value === type ? null : type
}

// Fermer le menu si on clique ailleurs
onMounted(() => {
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.download-group')) {
      downloadMenuOpen.value = null
    }
  })
})

function getDeliverableTitle(type) {
  const titles = {
    canvas: 'Project Canvas',
    risks: 'Matrice de Risques',
    roadmap: 'Roadmap 30 Jours'
  }
  return titles[type] || type
}

async function downloadAsPDF(type) {
  const deliverable = getDeliverable(type)
  if (!deliverable) return

  downloadMenuOpen.value = null

  try {
    const doc = new jsPDF()
    const pageWidth = doc.internal.pageSize.getWidth()
    const pageHeight = doc.internal.pageSize.getHeight()
    const margin = 20
    const maxWidth = pageWidth - 2 * margin
    let yPosition = margin

    // En-tête MindPath avec style doré
    doc.setFillColor(212, 175, 55) // Couleur dorée
    doc.rect(0, 0, pageWidth, 30, 'F')
    
    doc.setTextColor(10, 10, 10)
    doc.setFontSize(24)
    doc.setFont('helvetica', 'bold')
    doc.text('MINDPATH', margin, 20)
    
    yPosition = 45

    // Titre du document
    doc.setTextColor(212, 175, 55)
    doc.setFontSize(18)
    doc.setFont('helvetica', 'bold')
    doc.text(getDeliverableTitle(type), margin, yPosition)
    yPosition += 10

    // Nom du projet
    doc.setTextColor(100, 100, 100)
    doc.setFontSize(12)
    doc.setFont('helvetica', 'normal')
    doc.text(currentProject.value.name, margin, yPosition)
    yPosition += 15

    // Ligne de séparation
    doc.setDrawColor(212, 175, 55)
    doc.setLineWidth(0.5)
    doc.line(margin, yPosition, pageWidth - margin, yPosition)
    yPosition += 10

    // Contenu
    doc.setTextColor(50, 50, 50)
    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')

    const lines = deliverable.content.split('\n')
    
    for (const line of lines) {
      if (yPosition > pageHeight - margin) {
        doc.addPage()
        yPosition = margin
      }

      if (line.startsWith('# ')) {
        doc.setFontSize(14)
        doc.setFont('helvetica', 'bold')
        doc.setTextColor(212, 175, 55)
        const text = line.replace('# ', '')
        doc.text(text, margin, yPosition)
        yPosition += 8
      } else if (line.startsWith('## ')) {
        doc.setFontSize(12)
        doc.setFont('helvetica', 'bold')
        doc.setTextColor(212, 175, 55)
        const text = line.replace('## ', '')
        doc.text(text, margin, yPosition)
        yPosition += 7
      } else if (line.startsWith('### ')) {
        doc.setFontSize(11)
        doc.setFont('helvetica', 'bold')
        doc.setTextColor(100, 100, 100)
        const text = line.replace('### ', '')
        doc.text(text, margin, yPosition)
        yPosition += 6
      } else if (line.trim()) {
        doc.setFontSize(10)
        doc.setFont('helvetica', 'normal')
        doc.setTextColor(50, 50, 50)
        const splitText = doc.splitTextToSize(line, maxWidth)
        doc.text(splitText, margin, yPosition)
        yPosition += splitText.length * 5
      } else {
        yPosition += 5
      }
    }

    // Pied de page sur toutes les pages
    const totalPages = doc.internal.getNumberOfPages()
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i)
      doc.setFontSize(8)
      doc.setTextColor(150, 150, 150)
      doc.text(
        `Généré par MINDPATH - Page ${i}/${totalPages}`,
        pageWidth / 2,
        pageHeight - 10,
        { align: 'center' }
      )
    }

    doc.save(`${currentProject.value.name}_${type}.pdf`)
    alert('✅ PDF téléchargé avec succès !')
  } catch (error) {
    console.error('Error generating PDF:', error)
    alert('❌ Erreur lors de la génération du PDF')
  }
}

async function downloadAsDOCX(type) {
  const deliverable = getDeliverable(type)
  if (!deliverable) return

  downloadMenuOpen.value = null

  try {
    const children = []

    // En-tête MindPath
    children.push(
      new Paragraph({
        text: 'MINDPATH',
        heading: HeadingLevel.HEADING_1,
        alignment: AlignmentType.CENTER,
        spacing: { after: 200 }
      })
    )

    // Titre du document
    children.push(
      new Paragraph({
        text: getDeliverableTitle(type),
        heading: HeadingLevel.HEADING_2,
        spacing: { after: 100 }
      })
    )

    // Nom du projet
    children.push(
      new Paragraph({
        text: `Projet: ${currentProject.value.name}`,
        spacing: { after: 400 }
      })
    )

    // Contenu
    const lines = deliverable.content.split('\n')
    
    for (const line of lines) {
      if (line.startsWith('# ')) {
        children.push(
          new Paragraph({
            text: line.replace('# ', ''),
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 200, after: 100 }
          })
        )
      } else if (line.startsWith('## ')) {
        children.push(
          new Paragraph({
            text: line.replace('## ', ''),
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 150, after: 100 }
          })
        )
      } else if (line.startsWith('### ')) {
        children.push(
          new Paragraph({
            text: line.replace('### ', ''),
            heading: HeadingLevel.HEADING_3,
            spacing: { before: 100, after: 50 }
          })
        )
      } else if (line.trim()) {
        children.push(
          new Paragraph({
            text: line,
            spacing: { after: 100 }
          })
        )
      } else {
        children.push(new Paragraph({ text: '' }))
      }
    }

    // Pied de page
    children.push(
      new Paragraph({
        text: 'Généré par MINDPATH',
        alignment: AlignmentType.CENTER,
        spacing: { before: 400 }
      })
    )

    const doc = new Document({
      sections: [{
        properties: {},
        children: children
      }]
    })

    const blob = await Packer.toBlob(doc)
    saveAs(blob, `${currentProject.value.name}_${type}.docx`)
    alert('✅ Document Word téléchargé avec succès !')
  } catch (error) {
    console.error('Error generating DOCX:', error)
    alert('❌ Erreur lors de la génération du document Word')
  }
}

async function copyToClipboard(content) {
  try {
    await navigator.clipboard.writeText(content)
    alert('✅ Contenu copié dans le presse-papier !')
  } catch (error) {
    console.error('Error copying to clipboard:', error)
    alert('❌ Erreur lors de la copie')
  }
}
</script>

<style scoped>
.deliverables-view {
  padding: 2rem 0;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 3rem;
}

.page-header h1 {
  font-size: 2.5rem;
  margin-bottom: 0.5rem;
}

/* Alert Card */
.alert-card {
  display: flex;
  gap: 1.5rem;
  padding: 2rem;
  background: rgba(245, 158, 11, 0.1);
  border: 2px solid var(--color-warning);
  border-radius: var(--border-radius-lg);
  margin-bottom: 3rem;
}

.alert-icon {
  font-size: 3rem;
}

.alert-content h3 {
  color: var(--color-warning);
  margin-bottom: 0.5rem;
}

.alert-content p {
  color: var(--color-text-secondary);
  margin-bottom: 1rem;
}

/* Deliverables Grid */
.deliverables-grid {
  display: grid;
  gap: 2rem;
  margin-bottom: 3rem;
}

.deliverable-card {
  background: var(--color-bg-secondary);
}

.deliverable-card .card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.deliverable-content {
  max-height: 600px;
  overflow-y: auto;
  padding: 1.5rem;
  background: var(--color-bg-tertiary);
  border-radius: var(--border-radius-md);
  margin-bottom: 1.5rem;
  line-height: 1.8;
}

.deliverable-content :deep(h1),
.deliverable-content :deep(h2),
.deliverable-content :deep(h3) {
  color: var(--color-gold);
  margin-top: 1.5rem;
  margin-bottom: 1rem;
}

.deliverable-content :deep(h1) {
  font-size: 2rem;
  border-bottom: 2px solid var(--color-gold);
  padding-bottom: 0.5rem;
}

.deliverable-content :deep(h2) {
  font-size: 1.5rem;
}

.deliverable-content :deep(h3) {
  font-size: 1.25rem;
}

.deliverable-content :deep(p) {
  margin-bottom: 1rem;
  color: var(--color-text-secondary);
}

.deliverable-content :deep(ul),
.deliverable-content :deep(ol) {
  margin-left: 1.5rem;
  margin-bottom: 1rem;
  color: var(--color-text-secondary);
}

.deliverable-content :deep(li) {
  margin-bottom: 0.5rem;
}

.deliverable-content :deep(strong) {
  color: var(--color-text-primary);
  font-weight: 600;
}

.deliverable-content :deep(table) {
  width: 100%;
  border-collapse: collapse;
  margin: 1rem 0;
}

.deliverable-content :deep(th),
.deliverable-content :deep(td) {
  padding: 0.75rem;
  border: 1px solid rgba(212, 175, 55, 0.2);
  text-align: left;
}

.deliverable-content :deep(th) {
  background: var(--color-bg-primary);
  color: var(--color-gold);
  font-weight: 600;
}

.deliverable-content :deep(code) {
  background: var(--color-bg-primary);
  padding: 0.2rem 0.4rem;
  border-radius: 4px;
  font-family: 'Courier New', monospace;
  color: var(--color-gold-light);
}

.deliverable-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  align-items: flex-start;
}

.download-group {
  position: relative;
}

.download-menu {
  position: absolute;
  top: 100%;
  left: 0;
  margin-top: 0.5rem;
  background: var(--color-bg-tertiary);
  border: 1px solid var(--color-gold);
  border-radius: var(--border-radius-md);
  box-shadow: var(--shadow-lg);
  z-index: 100;
  min-width: 200px;
  overflow: hidden;
  animation: slideDown 0.2s ease;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.download-option {
  width: 100%;
  padding: 0.875rem 1.25rem;
  background: transparent;
  border: none;
  color: var(--color-text-primary);
  text-align: left;
  cursor: pointer;
  transition: all var(--transition-fast);
  font-size: 0.9375rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.download-option:hover {
  background: var(--color-bg-secondary);
  color: var(--color-gold);
}

.download-option:not(:last-child) {
  border-bottom: 1px solid rgba(212, 175, 55, 0.2);
}

/* Generate All Section */
.generate-all-section {
  text-align: center;
  padding: 3rem 0;
}

.btn-large {
  padding: 1rem 2rem;
  font-size: 1.125rem;
}

/* Responsive */
@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    gap: 1rem;
  }

  .page-header h1 {
    font-size: 2rem;
  }

  .deliverable-card .card-header {
    flex-direction: column;
    gap: 1rem;
  }

  .deliverable-actions {
    flex-direction: column;
  }

  .deliverable-actions button {
    width: 100%;
  }
}
</style>