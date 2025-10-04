<template>
  <!-- Search Results Panel -->
  <transition name="panel-fade">
    <div v-if="isVisible" class="search-results-panel show" @click="closeModal">
    <div class="search-results-content" @click.stop>
      <!-- Top Action Bar -->
      <div class="panel-header">
        <div class="search-params" v-if="searchParams && (searchParams.date || searchParams.tag || searchParams.address)">
          <span class="param-tag" v-if="searchParams.date">Date: {{ searchParams.date }}</span>
          <span class="param-tag" v-if="searchParams.tag">Tag: {{ searchParams.tag }}</span>
          <span class="param-tag" v-if="searchParams.address">Location: {{ searchParams.address }}</span>
        </div>
        <div class="header-actions">
          <button class="action-btn zoom-in" @click="zoomIn" title="Zoom In">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"></circle>
              <path d="m21 21-4.35-4.35M11 8v6M8 11h6"></path>
            </svg>
          </button>
          <button class="action-btn zoom-out" @click="zoomOut" title="Zoom Out">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"></circle>
              <path d="m21 21-4.35-4.35M8 11h6"></path>
            </svg>
          </button>
          <button class="action-btn close-panel" @click="closeModal" title="Close">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
      </div>
      
      <!-- Search Results Content -->
      <div class="results-container" ref="resultsContainer" @wheel="handleWheel">
        <div class="results-wrapper" :style="{ transform: `scale(${zoomLevel})` }">
        <!-- Search Results Statistics -->
        <div v-if="searchResults.length > 0" class="search-stats">
          <span>Found {{ searchResults.length }} related activities</span>
          <span v-if="searchMeta.total">Total {{ searchMeta.total }} results</span>
        </div>
        
        <div v-if="searchResults.length === 0" class="no-results">
          <div class="no-results-icon">🔍</div>
          <h4>No matching activities found</h4>
          <p>Please try adjusting your search criteria</p>
        </div>
        
        <div v-else class="results-list">
          <div
            v-for="activity in searchResults"
            :key="activity.id"
            class="search-result-card"
            @click="showNotImplementedMessage"
          >
            <div class="card-image">
              <img :src="getImageUrl(activity.background_image || activity.cover_image)" :alt="activity.title" />
              <div class="image-overlay"></div>
              <div class="activity-status" :class="getStatusClass(activity)">
                {{ getStatusText(activity) }}
              </div>
            </div>
            
            <div class="card-content">
              <div class="card-header">
                <h4 class="activity-title">{{ activity.title || 'Charity Activity' }}</h4>
                <p class="activity-subtitle">{{ activity.subtitle || activity.description || 'Help others, spread warmth' }}</p>
              </div>
              
              <!-- Badges/Tags -->
              <div class="card-badges" v-if="generateBadges(activity).length">
                <span v-for="badge in generateBadges(activity)" :key="badge.id"
                      class="badge" :class="badge.type">
                  {{ badge.text }}
                </span>
              </div>
              
              <div class="card-progress">
                <div class="progress-info">
                  <span class="progress-text">{{ getProgressPercentage(activity) }}% Completed</span>
                  <span class="progress-amount">{{ formatCurrency(activity.reward_havemoney || 0) }} / {{ formatCurrency(activity.target_amount || activity.goal || 100000) }}</span>
                </div>
                <div class="progress-bar">
                  <div class="progress-fill" :style="{ width: getProgressPercentage(activity) + '%' }"></div>
                </div>
              </div>
              
              <div class="card-footer">
                <div class="participants">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>
                  </svg>
                  <span>{{ activity.participant_count || 0 }} Participants</span>
                </div>
                <div class="min-cost">
                  <span class="cost-label">Min Cost:</span>
                  <span class="cost-value">{{ formatCurrency(activity.registration_fee || 0) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        </div>
      </div>
      
      <!-- Bottom Indicator -->
      <div class="panel-indicator">
        <div class="indicator-bar"></div>
      </div>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'

const props = defineProps({
  isVisible: {
    type: Boolean,
    default: false
  },
  searchResults: {
    type: Array,
    default: () => []
  },
  searchParams: {
    type: Object,
    default: () => ({})
  },
  searchMeta: {
    type: Object,
    default: () => ({})
  }
})

const emit = defineEmits(['close'])
const router = useRouter()

// Zoom level
const zoomLevel = ref(1)

// Close modal
const closeModal = () => {
  emit('close')
}

// Zoom in
const zoomIn = () => {
  if (zoomLevel.value < 1.5) {
    zoomLevel.value += 0.1
  }
}

// Zoom out
const zoomOut = () => {
  if (zoomLevel.value > 0.7) {
    zoomLevel.value -= 0.1
  }
}

// Show not implemented feature notification
const showNotImplementedMessage = () => {
  // Create iOS style notification
  const notification = document.createElement('div')
  notification.className = 'ios-notification'
  notification.innerHTML = `
    <div class="notification-content">
      <div class="notification-icon">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
        </svg>
      </div>
      <div class="notification-text">
        <div class="notification-title">Feature Not Available</div>
        <div class="notification-message">The next version is expected to be enabled</div>
      </div>
      <button class="notification-close">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
        </svg>
      </button>
    </div>
  `
  
  // Add styles
  const style = document.createElement('style')
  style.textContent = `
    .ios-notification {
      position: fixed;
      top: -100px;
      left: 50%;
      transform: translateX(-50%);
      width: 90%;
      max-width: 400px;
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border-radius: 12px;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
      z-index: 10000;
      transition: top 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      padding: 12px 16px;
    }
    
    .ios-notification.show {
      top: 80px;
    }
    
    .notification-content {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    
    .notification-icon {
      flex-shrink: 0;
      width: 36px;
      height: 36px;
      background: rgba(255, 149, 0, 0.1);
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #ff9500;
    }
    
    .notification-text {
      flex: 1;
    }
    
    .notification-title {
      font-size: 16px;
      font-weight: 600;
      color: #1d1d1f;
      margin-bottom: 2px;
    }
    
    .notification-message {
      font-size: 14px;
      color: #86868b;
      line-height: 1.4;
    }
    
    .notification-close {
      flex-shrink: 0;
      width: 28px;
      height: 28px;
      background: rgba(0, 0, 0, 0.05);
      border: none;
      border-radius: 6px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      color: #86868b;
      transition: all 0.2s ease;
    }
    
    .notification-close:hover {
      background: rgba(0, 0, 0, 0.1);
    }
    
    /* 深色主题适配 */
    [data-theme="dark"] .ios-notification {
      background: rgba(30, 41, 59, 0.95);
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
    }
    
    [data-theme="dark"] .notification-content {
      color: #f8fafc;
    }
    
    [data-theme="dark"] .notification-icon {
      background: rgba(255, 149, 0, 0.2);
    }
    
    [data-theme="dark"] .notification-title {
      color: #f8fafc;
    }
    
    [data-theme="dark"] .notification-message {
      color: rgba(248, 250, 252, 0.9);
    }
    
    [data-theme="dark"] .notification-close {
      background: rgba(255, 255, 255, 0.1);
    }
    
    [data-theme="dark"] .notification-close:hover {
      background: rgba(255, 255, 255, 0.2);
    }
  `
  
  document.head.appendChild(style)
  document.body.appendChild(notification)
  
  // Show notification
  setTimeout(() => {
    notification.classList.add('show')
  }, 100)
  
  // Close button event
  const closeBtn = notification.querySelector('.notification-close')
  closeBtn.addEventListener('click', () => {
    hideNotification()
  })
  
  // Auto hide
  const hideNotification = () => {
    notification.classList.remove('show')
    setTimeout(() => {
      if (document.body.contains(notification)) {
        document.body.removeChild(notification)
      }
      if (document.head.contains(style)) {
        document.head.removeChild(style)
      }
    }, 300)
  }
  
  setTimeout(hideNotification, 5000)
}

// Get image URL
const getImageUrl = (imagePath) => {
  if (!imagePath) return `https://picsum.photos/seed/charity${Date.now()}/400/300.jpg`
  
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath
  }
  
  return imagePath
}

// Get activity status
const getStatusClass = (activity) => {
  const now = new Date()
  let expirationDate
  
  if (activity.expirationtime) {
    try {
      if (typeof activity.expirationtime === 'number' && activity.expirationtime > 1000000000) {
        expirationDate = new Date(activity.expirationtime * 1000)
      } else if (typeof activity.expirationtime === 'string') {
        if (activity.expirationtime.includes('T')) {
          expirationDate = new Date(activity.expirationtime)
        } else {
          expirationDate = new Date(activity.expirationtime.replace(' ', 'T'))
        }
      }
    } catch (error) {
      console.error('Error parsing expiration date:', error)
    }
  }
  
  if (expirationDate && now > expirationDate) {
    return 'status-expired'
  }
  return 'status-active'
}

// Get status text
const getStatusText = (activity) => {
  return getStatusClass(activity) === 'status-expired' ? 'Ended' : 'Active'
}

// Get progress percentage
const getProgressPercentage = (activity) => {
  const goal = activity.target_amount || activity.goal || 100000
  const raised = activity.reward_havemoney || 0
  return Math.min(Math.round((raised / goal) * 100), 100)
}

// Format currency
const formatCurrency = (amount) => {
  if (amount >= 10000) {
    return (amount / 10000).toFixed(1) + '万'
  } else if (amount >= 1000) {
    return (amount / 1000).toFixed(1) + 'k'
  }
  return amount.toLocaleString()
}

// Generate badges/tags
const generateBadges = (activity) => {
  const badges = []

  if (activity.is_hot) {
    badges.push({ id: 1, type: 'primary', text: 'Hot Project' })
  }

  if (activity.is_official) {
    badges.push({ id: 2, type: 'secondary', text: 'Official' })
  }

  if (activity.urgency === 'urgent') {
    badges.push({ id: 3, type: 'primary', text: 'Urgent Aid' })
  }

  return badges
}

// Container reference
const resultsContainer = ref(null)

// Handle touch events to ensure scrolling works properly
let touchStartY = 0

const handleTouchStart = (event) => {
  touchStartY = event.touches[0].clientY
}

const handleTouchMove = (event) => {
  if (!resultsContainer.value) return
  
  const container = resultsContainer.value
  const { scrollTop, scrollHeight, clientHeight } = container
  const touchY = event.touches[0].clientY
  const touchDiff = touchStartY - touchY
  
  // If already scrolled to top and continue to scroll down, or already scrolled to bottom and continue to scroll up
  // Then don't prevent default behavior, allow page scrolling
  if ((scrollTop === 0 && touchDiff < 0) ||
      (scrollTop + clientHeight >= scrollHeight && touchDiff > 0)) {
    return
  }
  
  // Otherwise prevent page scrolling, only allow scrolling within container
  event.preventDefault()
}

const handleTouchEnd = (event) => {
  // 重置触摸起始位置
  touchStartY = 0
}

// Handle mouse wheel events
const handleWheel = (event) => {
  if (!resultsContainer.value) return
  
  const container = resultsContainer.value
  const { scrollTop, scrollHeight, clientHeight } = container
  const delta = event.deltaY
  
  // Stop event propagation to prevent interception by parent element's event handler
  event.stopPropagation()
  
  // If already scrolled to top and continue to scroll up, or already scrolled to bottom and continue to scroll down
  // Then don't prevent default behavior, allow page scrolling
  if ((scrollTop === 0 && delta < 0) ||
      (scrollTop + clientHeight >= scrollHeight && delta > 0)) {
    return
  }
  
  // Prevent default behavior, manually implement scrolling
  event.preventDefault()
  container.scrollTop += delta
}

// Add touch event listeners after component mount
onMounted(() => {
  if (resultsContainer.value) {
    resultsContainer.value.addEventListener('touchstart', handleTouchStart, { passive: false })
    resultsContainer.value.addEventListener('touchmove', handleTouchMove, { passive: false })
    resultsContainer.value.addEventListener('touchend', handleTouchEnd, { passive: false })
  }
})

// Remove event listeners before component unmount
onBeforeUnmount(() => {
  if (resultsContainer.value) {
    resultsContainer.value.removeEventListener('touchstart', handleTouchStart)
    resultsContainer.value.removeEventListener('touchmove', handleTouchMove)
    resultsContainer.value.removeEventListener('touchend', handleTouchEnd)
  }
})
</script>

<style scoped>
/* Panel fade in/out animation */
.panel-fade-enter-active,
.panel-fade-leave-active {
  transition: all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.panel-fade-enter-from {
  opacity: 0;
  transform: translateY(-50%) translateX(120%) scale(0.9);
}

.panel-fade-leave-to {
  opacity: 0;
  transform: translateY(-50%) translateX(120%) scale(0.9);
}

.search-results-panel {
  position: fixed;
  top: 50%;
  right: 20px;
  transform: translateY(-50%) translateX(0);
  width: 600px;
  max-width: 90vw;
  max-height: 70vh;
  background: var(--bg-primary, #ffffff);
  border-radius: 20px;
  box-shadow:
    0 8px 32px rgba(0, 0, 0, 0.15),
    0 2px 8px rgba(0, 0, 0, 0.1);
  z-index: 1000;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

[data-theme="dark"] .search-results-panel {
  background: var(--bg-primary, #1f2937);
  box-shadow:
    0 8px 32px rgba(0, 0, 0, 0.4),
    0 2px 8px rgba(0, 0, 0, 0.3);
}

.search-results-content {
  display: flex;
  flex-direction: column;
  height: 100%;
  position: relative;
}

/* Top action bar */
.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 12px 16px;
  border-bottom: 1px solid var(--border-color, #e5e7eb);
  flex-shrink: 0;
}

[data-theme="dark"] .panel-header {
  border-bottom-color: var(--border-color, #374151);
}

.search-params {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  flex: 1;
  align-items: flex-start;
}

.header-actions {
  display: flex;
  gap: 6px;
  flex-shrink: 0;
}

.action-btn {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  border: none;
  background: var(--bg-secondary, #f3f4f6);
  color: var(--text-secondary, #6b7280);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.action-btn:hover {
  background: var(--accent-primary, #3b82f6);
  color: white;
  transform: scale(1.05);
}

[data-theme="dark"] .action-btn {
  background: var(--bg-secondary, #374151);
}

.param-tag {
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: white;
  padding: 4px 10px;
  border-radius: 14px;
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.4px;
}

[data-theme="dark"] .param-tag {
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: white;
}

.results-container {
  flex: 1;
  overflow-y: auto;
  padding: 12px 16px 16px;
  /* Ensure normal scrolling */
  -webkit-overflow-scrolling: touch;
  /* Ensure mouse events work properly */
  pointer-events: auto;
  /* Ensure wheel events work properly */
  overscroll-behavior: contain;
}

.results-wrapper {
  transition: transform 0.2s ease;
  transform-origin: center center;
  /* Prevent zoom from affecting scrolling */
  will-change: transform;
}

.search-stats {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  margin-bottom: 12px;
  font-size: 0.875rem;
  color: var(--text-secondary, #6b7280);
  border-bottom: 1px solid var(--border-color, #e5e7eb);
}

[data-theme="dark"] .search-stats {
  color: var(--text-secondary, #9ca3af);
  border-bottom-color: var(--border-color, #374151);
}

.no-results {
  text-align: center;
  padding: 30px 20px;
  color: var(--text-secondary, #6b7280);
}

.no-results-icon {
  font-size: 2rem;
  margin-bottom: 10px;
  opacity: 0.5;
}

.no-results h4 {
  margin: 0 0 6px 0;
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-primary, #1f2937);
}

[data-theme="dark"] .no-results h4 {
  color: var(--text-primary, #f8fafc);
}

.no-results p {
  margin: 0;
  font-size: 0.8rem;
}

/* Bottom indicator */
.panel-indicator {
  position: absolute;
  bottom: 8px;
  left: 50%;
  transform: translateX(-50%);
  width: 30px;
  height: 4px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.indicator-bar {
  width: 30px;
  height: 4px;
  background: var(--text-tertiary, #d1d5db);
  border-radius: 2px;
}

[data-theme="dark"] .indicator-bar {
  background: var(--text-tertiary, #4b5563);
}

.results-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.search-result-card {
  display: flex;
  background: var(--bg-secondary, #f9fafb);
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 1px solid var(--border-color, #e5e7eb);
  position: relative;
}

.search-result-card::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.05);
  opacity: 0;
  transition: opacity 0.2s ease;
  pointer-events: none;
}

.search-result-card:hover::after {
  opacity: 1;
}

[data-theme="dark"] .search-result-card {
  background: var(--bg-secondary, #1f2937);
  border-color: var(--border-color, #374151);
}

.search-result-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
}

.card-image {
  position: relative;
  width: 200px;
  flex-shrink: 0;
}

.card-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.image-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(180deg, transparent 0%, rgba(0, 0, 0, 0.3) 100%);
}

.activity-status {
  position: absolute;
  top: 12px;
  left: 12px;
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.status-active {
  background: rgba(16, 185, 129, 0.9);
  color: white;
}

.status-expired {
  background: rgba(239, 68, 68, 0.9);
  color: white;
}

.card-content {
  flex: 1;
  padding: 16px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.card-header {
  margin-bottom: 8px;
}

.activity-title {
  margin: 0 0 6px 0;
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--text-primary, #1f2937);
  line-height: 1.3;
}

[data-theme="dark"] .activity-title {
  color: var(--text-primary, #f8fafc);
}

.activity-subtitle {
  margin: 0;
  font-size: 0.875rem;
  color: var(--text-secondary, #6b7280);
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-progress {
  margin-bottom: 12px;
}

/* Badges/Tags */
.card-badges {
  display: flex;
  gap: 6px;
  justify-content: flex-start;
  flex-wrap: wrap;
  margin-bottom: 12px;
}

.badge {
  padding: 4px 10px;
  border-radius: 14px;
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.4px;
}

.badge.primary {
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: white;
}

.badge.secondary {
  background: rgba(99, 102, 241, 0.1);
  color: #6366f1;
  border: 1px solid rgba(99, 102, 241, 0.2);
}

[data-theme="dark"] .badge.secondary {
  background: rgba(99, 102, 241, 0.2);
  color: #a5b4fc;
  border: 1px solid rgba(99, 102, 241, 0.3);
}

.progress-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 6px;
  font-size: 0.875rem;
}

.progress-text {
  color: var(--text-secondary, #6b7280);
  font-weight: 500;
}

.progress-amount {
  color: var(--text-primary, #1f2937);
  font-weight: 600;
}

[data-theme="dark"] .progress-amount {
  color: var(--text-primary, #f8fafc);
}

.progress-bar {
  height: 6px;
  background: var(--border-color, #e5e7eb);
  border-radius: 3px;
  overflow: hidden;
}

[data-theme="dark"] .progress-bar {
  background: var(--border-color, #374151);
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #0891b2, #f97316);
  border-radius: 3px;
  transition: width 0.3s ease;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.participants {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--text-secondary, #6b7280);
  font-size: 0.875rem;
}

.min-cost {
  text-align: right;
}

.cost-label {
  display: block;
  font-size: 0.75rem;
  color: var(--text-secondary, #6b7280);
  margin-bottom: 2px;
}

.cost-value {
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-primary, #1f2937);
}

[data-theme="dark"] .cost-value {
  color: var(--text-primary, #f8fafc);
}

/* Responsive Design */
@media (max-width: 768px) {
  .search-results-panel {
    right: 10px;
    left: 10px;
    width: auto;
    max-height: 60vh;
  }
  
  .search-result-card {
    flex-direction: column;
  }
  
  .card-image {
    width: 100%;
    height: 140px;
  }
  
  .card-content {
    padding: 10px;
  }
  
  .card-footer {
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
  }
  
  .min-cost {
    text-align: left;
  }
}

@media (max-width: 480px) {
  .search-results-panel {
    right: 10px;
    left: 10px;
    width: auto;
    max-height: 50vh;
  }
  
  .panel-header {
    padding: 10px 12px;
  }
  
  .results-container {
    padding: 10px 12px 12px;
  }
  
  .action-btn {
    width: 24px;
    height: 24px;
  }
  
  .card-image {
    height: 120px;
  }
  
  .card-content {
    padding: 8px;
  }
}
</style>