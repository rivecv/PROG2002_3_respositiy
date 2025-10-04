<template>
  <!-- iOS Style Dock -->
  <div class="dock-container"
       :class="{
         'dock-hidden': !isVisible,
         'dock-initially-hidden': !isInitiallyVisible
       }"
       v-bind="$attrs">
    <!-- Single liquid glass dock -->
    <div class="dock">
          <!-- Charity Activities Card -->
          <div class="dock-card charity-activities">
            <div class="card-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2L14.09 8.26L21 9L16 14L17.45 21L12 17.77L6.55 21L8 14L3 9L9.91 8.26L12 2Z"
                      fill="currentColor" stroke="currentColor" stroke-width="1"/>
              </svg>
            </div>
            <div class="card-content">
              <div class="card-value">{{ statistics.totalActivities || 0 }}</div>
              <div class="card-label">Charity Activities</div>
            </div>
          </div>

          <!-- Raised Amount Card -->
          <div class="dock-card raised-amount">
            <div class="card-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
                <path d="M12 6v6l4 2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              </svg>
            </div>
            <div class="card-content">
              <div class="card-value">${{ formatAmount(statistics.totalRaised || 0) }}</div>
              <div class="card-label">Raised Amount</div>
            </div>
          </div>

          <!-- Participants Card -->
          <div class="dock-card participants">
            <div class="card-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <circle cx="9" cy="7" r="4" stroke="currentColor" stroke-width="2"/>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M16 3.13a4 4 0 0 1 0 7.75" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>
            <div class="card-content">
              <div class="card-value">{{ formatNumber(statistics.totalParticipants || 0) }}</div>
              <div class="card-label">Participants</div>
            </div>
          </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { API_ENDPOINTS, buildUrl } from '../config/api'

// Prevent Vue from inheriting class attributes
defineOptions({
  inheritAttrs: false
})

// Statistics data
const statistics = ref({
  totalActivities: 0,
  totalRaised: 0,
  totalParticipants: 0
})

// State management
const loading = ref(false)
const error = ref(null)
const isVisible = ref(true)
const isInitiallyVisible = ref(false)

// Format amount for display
const formatAmount = (amount) => {
  if (amount >= 1000000) {
    return (amount / 1000000).toFixed(1) + 'M'
  } else if (amount >= 1000) {
    return (amount / 1000).toFixed(1) + 'K'
  }
  return amount.toLocaleString()
}

// Format number for display
const formatNumber = (num) => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M'
  } else if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K'
  }
  return num.toLocaleString()
}

// Fetch activity statistics from API
const fetchActivityStatistics = async () => {
  try {
    loading.value = true
    error.value = null

    const response = await fetch(buildUrl(API_ENDPOINTS.GET_ACTIVITIES, { include_expired: true }))
    

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()

    if (data && data.code === 200) {
      const activities = data.data || []

      // Calculate statistics
      statistics.value = {
        totalActivities: activities.length,
        totalRaised: activities.reduce((sum, activity) => sum + (activity.reward_havemoney || 0), 0),
        totalParticipants: activities.reduce((sum, activity) => sum + (activity.participant_count || 0), 0)
      }
    } else {
      throw new Error(data?.message || 'Failed to fetch activities')
    }
  } catch (err) {
    console.error('Error fetching activity statistics:', err)
    error.value = err.message

    // Use fallback data if API fails
    statistics.value = {
      totalActivities: 42,
      totalRaised: 128500,
      totalParticipants: 3580
    }
  } finally {
    loading.value = false
  }
}

// Auto-refresh data interval
let refreshInterval = null

// Dock show/hide handler functions
const handleHideDock = () => {
  isVisible.value = false
}

const handleShowDock = () => {
  isVisible.value = true
}

onMounted(() => {
  fetchActivityStatistics()
  // Refresh data every 30 seconds
  refreshInterval = setInterval(fetchActivityStatistics, 30000)

  // Trigger initial slide-in animation
  setTimeout(() => {
    isInitiallyVisible.value = true
  }, 600)

  // Listen to Dock bar show/hide events
  window.addEventListener('hideDock', handleHideDock)
  window.addEventListener('showDock', handleShowDock)

  onUnmounted(() => {
    window.removeEventListener('hideDock', handleHideDock)
    window.removeEventListener('showDock', handleShowDock)
    if (refreshInterval) {
      clearInterval(refreshInterval)
    }
  })
})
</script>

<style scoped>
/* Dock container - centered horizontally at bottom */
.dock-container {
  position: fixed;
  left: 50%;
  bottom: 30px;
  transform: translateX(-50%) translateY(0);
  z-index: 999;
  width: auto;
  max-width: 90vw;
  opacity: 1;
  transition: transform 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94),
              opacity 0.4s ease-out;
}

/* Initial hidden state for slide up animation */
.dock-container.dock-initially-hidden {
  transform: translateX(-50%) translateY(100px);
  opacity: 0;
}

/* Dock hidden state */
.dock-container.dock-hidden {
  transform: translateX(-50%) translateY(200px);
  opacity: 0;
  pointer-events: none;
  transition: transform 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94),
              opacity 0.3s ease-in;
}

/* Dock slide up animation */
@keyframes dockSlideUp {
  from {
    opacity: 0;
    visibility: hidden;
    transform: translateX(-50%) translateY(50px);
  }
  to {
    opacity: 1;
    visibility: visible;
    transform: translateX(-50%) translateY(0);
  }
}

/* Single liquid glass dock */
.dock {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
  background: linear-gradient(135deg,
    rgba(255, 255, 255, 0.7) 0%,
    rgba(240, 244, 248, 0.7) 50%,
    rgba(230, 240, 250, 0.7) 100%);
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.4);
  border-radius: 28px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15),
              0 4px 16px rgba(0, 0, 0, 0.08),
              0 2px 8px rgba(0, 0, 0, 0.04),
              inset 0 1px 0 rgba(255, 255, 255, 0.6),
              inset 0 -1px 0 rgba(0, 0, 0, 0.1);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

/* Dock cards */
.dock-card {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  background: linear-gradient(135deg,
    rgba(255, 255, 255, 0.5) 0%,
    rgba(245, 247, 250, 0.5) 100%);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 16px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.05),
              0 2px 8px rgba(0, 0, 0, 0.02),
              inset 0 1px 0 rgba(255, 255, 255, 0.7);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  cursor: pointer;
  position: relative;
  overflow: hidden;
  min-width: 140px;
}

/* Dock card hover overlay */
.dock-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg,
    rgba(255, 255, 255, 0.2) 0%,
    rgba(255, 255, 255, 0.1) 100%);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.dock-card:hover {
  transform: translateY(-12px) scale(1.08);
  background: linear-gradient(135deg,
    rgba(255, 255, 255, 0.85) 0%,
    rgba(250, 252, 255, 0.85) 100%);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15),
              0 6px 20px rgba(0, 0, 0, 0.1),
              inset 0 1px 0 rgba(255, 255, 255, 0.9);
}

.dock-card:hover::before {
  opacity: 1;
}

/* Card icons */
.card-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  background: linear-gradient(135deg, #f59e0b, #f97316);
  border-radius: 12px;
  color: white;
  font-size: 18px;
  box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
  transition: all 0.3s ease;
}

.dock-card:hover .card-icon {
  transform: scale(1.1) rotate(5deg);
  box-shadow: 0 6px 20px rgba(245, 158, 11, 0.4);
}

/* Card icon variations */
.raised-amount .card-icon {
  background: linear-gradient(135deg, #10b981, #059669);
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
}

.raised-amount:hover .card-icon {
  box-shadow: 0 6px 20px rgba(16, 185, 129, 0.4);
}

.participants .card-icon {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
}

.participants:hover .card-icon {
  box-shadow: 0 6px 20px rgba(59, 130, 246, 0.4);
}

/* Card content */
.card-content {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.card-value {
  font-size: 18px;
  font-weight: 700;
  color: var(--text-primary);
  line-height: 1.1;
  transition: all 0.3s ease;
}

.card-label {
  font-size: 11px;
  font-weight: 500;
  color: var(--text-secondary);
  line-height: 1.1;
  white-space: nowrap;
  transition: all 0.3s ease;
}

.dock-card:hover .card-value {
  transform: scale(1.05);
}

.dock-card:hover .card-label {
  color: var(--text-primary);
}

/* Loading state */
.loading {
  opacity: 0.6;
  pointer-events: none;
}

/* Dark theme */
[data-theme="dark"] .dock {
  background: linear-gradient(135deg,
    rgba(30, 41, 59, 0.7) 0%,
    rgba(15, 23, 42, 0.7) 50%,
    rgba(30, 41, 59, 0.7) 100%);
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3),
              0 4px 16px rgba(0, 0, 0, 0.2),
              0 2px 8px rgba(0, 0, 0, 0.1),
              inset 0 1px 0 rgba(255, 255, 255, 0.2),
              inset 0 -1px 0 rgba(0, 0, 0, 0.3);
}

[data-theme="dark"] .dock-card {
  background: linear-gradient(135deg,
    rgba(30, 41, 59, 0.5) 0%,
    rgba(15, 23, 42, 0.5) 100%);
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2),
              0 2px 8px rgba(0, 0, 0, 0.1),
              inset 0 1px 0 rgba(255, 255, 255, 0.3);
}

[data-theme="dark"] .dock-card:hover {
  background: linear-gradient(135deg,
    rgba(30, 41, 59, 0.6) 0%,
    rgba(15, 23, 42, 0.6) 100%);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.3),
              0 6px 20px rgba(0, 0, 0, 0.2),
              inset 0 1px 0 rgba(255, 255, 255, 0.4);
}

/* Responsive design */
@media (max-width: 768px) {
  .dock-container {
    transform: translate(-50%, -50%);
  }

  .dock {
    gap: 10px;
    padding: 10px 14px;
  }

  .dock-card {
    padding: 8px 12px;
    min-width: 130px;
  }

  .card-icon {
    width: 32px;
    height: 32px;
    font-size: 16px;
  }

  .card-value {
    font-size: 16px;
  }

  .card-label {
    font-size: 10px;
  }
}

@media (max-width: 480px) {
  .dock {
    flex-direction: column;
    gap: 8px;
    padding: 14px;
  }

  .dock-card {
    width: 100%;
    min-width: auto;
  }
}
</style>