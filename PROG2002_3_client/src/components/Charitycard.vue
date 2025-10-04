<template>
  <div class="charity-folder-container"
       ref="cardContainerRef"
       :data-charity-id="folderData.id || charityId">
    <!-- Charity Folder Card -->
    <div class="charity-folder"
         :class="{
           'loading': isLoading,
           'dark-theme': isDark
         }"
         @click="handleCardClick"
         @mouseenter="onHover"
         @mouseleave="onLeave">

      <!-- Folder Background Layer -->
      <div class="folder-backdrop"></div>

      <!-- Folder Content -->
      <div class="folder-content">
        <!-- Activity Status Badge -->
        <div class="activity-status-badge" v-if="statusBadge" :class="statusBadge.class">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
            <path :d="statusBadge.icon"/>
          </svg>
          <span>{{ statusBadge.text }}</span>
        </div>

        <!-- Folder Tab -->
        <div class="folder-tab">
          <div class="tab-glow"></div>
          <div class="tab-content">
            <div class="folder-icon">
              <svg v-if="!isLoading" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M10 4H4c-1.11 0-2 .89-2 2v12c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2h-8l-2-2z"/>
              </svg>
              <div v-else class="loading-spinner"></div>
            </div>
            <h3 class="folder-title">{{ folderData.name || 'Charity Event' }}</h3>
          </div>
        </div>

        <!-- Folder Main Content -->
        <div class="folder-body">
          <!-- Background Image Area -->
          <div class="folder-background" v-if="folderData.image">
            <img :src="folderData.image" :alt="folderData.name" />
            <div class="image-overlay"></div>
          </div>

          <!-- Main Information Area -->
          <div class="folder-info">


            <!-- Short Description -->
            <p class="charity-description">{{ folderData.description || 'Help others, spread warmth' }}</p>

            <!-- Statistics Data -->
            <div class="charity-stats">
              <div class="stat-item">
                <div class="stat-value">{{ formatNumber(folderData.reward_havemoney || folderData.raisedAmount || 0) }}</div>
                <div class="stat-label">Raised</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">{{ formatNumber(folderData.participant_count || folderData.participants || 0) }}</div>
                <div class="stat-label">Participants</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">{{ calculateDaysLeft }}</div>
                <div class="stat-label">{{ activityStatus === 'expired' ? 'Days Expired' : 'Days Left' }}</div>
              </div>
            </div>

            <!-- Progress Bar -->
            <div class="progress-section">
              <div class="progress-bar">
                <div class="progress-fill" :style="{ width: `${progressPercentage}%` }"></div>
                <div class="progress-glow"></div>
              </div>
              <div class="progress-text">{{ progressPercentage }}% Completed</div>
            </div>

            <!-- Badges (if any) -->
            <div class="folder-badges" v-if="folderData.badges && folderData.badges.length">
              <span v-for="badge in folderData.badges" :key="badge.id"
                    class="badge" :class="badge.type">
                {{ badge.text }}
              </span>
            </div>
          </div>
        </div>

        <!-- Folder Bottom Shadow -->
        <div class="folder-shadow"></div>
      </div>

      </div>

    <!-- Expanded State Background Overlay
    <div v-if="isExpanded" class="folder-backdrop-overlay" @click="closeExpand"></div> -->
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { encryptPosition } from '../utils/crypto'

const props = defineProps({
  // Can pass charity project ID or complete data
  charityId: {
    type: [String, Number],
    default: null
  },
  initialData: {
    type: Object,
    default: () => ({})
  }
})

const router = useRouter()
const emit = defineEmits(['openDetail'])

// Component ref
const cardContainerRef = ref(null)

// Reactive data
const isLoading = ref(false)
const folderData = ref({
  name: 'Charity Activity Folder',
  title: 'Charity Action',
  description: 'Every act of kindness can create beauty',
  image: '',
  icon: '',
  raisedAmount: 0,
  participants: 0,
  daysLeft: 30,
  badges: [],
  // Map API data fields to component fields
  ...props.initialData,
  // Ensure key fields returned by API are mapped
  expirationtime: props.initialData?.expirationtime,
  expiration_time: props.initialData?.expiration_time,
  expire_time: props.initialData?.expire_time,
  end_time: props.initialData?.end_time,
  deadline: props.initialData?.deadline,
  // Map other required fields
  target_amount: props.initialData?.target_amount,
  reward_havemoney: props.initialData?.reward_havemoney,
  registration_fee: props.initialData?.registration_fee,
  participant_count: props.initialData?.participant_count
})

// Watch props.initialData changes, update folderData
watch(() => props.initialData, (newData) => {
  if (newData) {
    // Ensure expiration time fields are set correctly
    const updatedData = {
      ...folderData.value,
      ...newData,
      // Ensure expiration time fields are updated correctly
      expirationtime: newData.expirationtime,
      expiration_time: newData.expiration_time,
      expire_time: newData.expire_time,
      end_time: newData.end_time,
      deadline: newData.deadline
    }
    
    folderData.value = updatedData
  }
}, { deep: true, immediate: true })

// Theme detection
const isDark = ref(document.documentElement.getAttribute('data-theme') === 'dark')

// Watch theme changes
const updateTheme = () => {
  isDark.value = document.documentElement.getAttribute('data-theme') === 'dark'
}

// Calculate progress percentage
const progressPercentage = computed(() => {
  // Use field names returned by API
  const goal = folderData.value.target_amount || folderData.value.goal || 100000
  const raised = folderData.value.reward_havemoney || folderData.value.raisedAmount || 0
  return Math.min(Math.round((raised / goal) * 100), 100)
})

// Check activity status
const activityStatus = computed(() => {
  // Try multiple possible field names to find expiration time
  const expirationTime = folderData.value.expirationtime ||
                        folderData.value.expiration_time ||
                        folderData.value.expire_time ||
                        folderData.value.end_time ||
                        folderData.value.deadline

  if (!expirationTime) {
    return 'unknown' // Unknown status
  }

  const now = new Date()
  let expirationDate

  // Try parsing different date formats
  try {
    // If it's a Unix timestamp (seconds)
    if (typeof expirationTime === 'number' && expirationTime > 1000000000) {
      expirationDate = new Date(expirationTime * 1000)
    }
    // If it's a string format date
    else if (typeof expirationTime === 'string') {
      // Try ISO format (2025-10-01T22:15:57)
      if (expirationTime.includes('T')) {
        expirationDate = new Date(expirationTime)
      }
      // Try MySQL format (2025-10-01 22:15:57)
      else {
        expirationDate = new Date(expirationTime.replace(' ', 'T'))
      }
    } else {
      expirationDate = new Date(expirationTime)
    }
  } catch (error) {
    return 'unknown'
  }

  // Check if date is valid
  if (isNaN(expirationDate.getTime())) {
    return 'unknown'
  }

  if (now > expirationDate) {
    return 'expired' // Expired
  } else {
    return 'active' // Active
  }
})

// Get status badge information
const statusBadge = computed(() => {
  switch (activityStatus.value) {
    case 'expired':
      return {
        text: 'Expired',
        class: 'status-expired',
        icon: 'M12.876 12.881a3 3 0 0 0 4.243 4.243m.588-3.42a3 3 0 0 0-1.437-1.423M13 17.5V22l2-1.5l2 1.5v-4.5M10 19H5a2 2 0 0 1-2-2V7c0-1.1.9-2 2-2m4 0h10a2 2 0 0 1 2 2v10M6 9h3m4 0h5M6 12h3m-3 3h2M3 3l18 18' // Expired certificate icon
      }
    case 'active':
      return {
        text: 'Active',
        class: 'status-active',
        icon: 'M4 6h16v2H4zm2-4h12v2H6zm14 8H4a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2m-5 7h-2v2h-2v-2H9v-2h2v-2h2v2h2Z' // First aid kit icon
      }
    default:
      return null
  }
})

// Calculate remaining days
const calculateDaysLeft = computed(() => {
  // Try multiple possible field names to find expiration time
  const expirationTime = folderData.value.expirationtime ||
                        folderData.value.expiration_time ||
                        folderData.value.expire_time ||
                        folderData.value.end_time ||
                        folderData.value.deadline

  if (!expirationTime) {
    return 30 // Default value
  }

  const now = new Date()
  let expirationDate

  // Try parsing different date formats
  try {
    // If it's a Unix timestamp (seconds)
    if (typeof expirationTime === 'number' && expirationTime > 1000000000) {
      expirationDate = new Date(expirationTime * 1000)
    }
    // If it's a string format date
    else if (typeof expirationTime === 'string') {
      // Try ISO format (2025-10-01T22:15:57)
      if (expirationTime.includes('T')) {
        expirationDate = new Date(expirationTime)
      }
      // Try MySQL format (2025-10-01 22:15:57)
      else {
        expirationDate = new Date(expirationTime.replace(' ', 'T'))
      }
    } else {
      expirationDate = new Date(expirationTime)
    }
  } catch (error) {
    return 30
  }

  // Calculate days difference
  const diffTime = expirationDate - now
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  
  // If expired, return "-" to indicate expired
  if (diffDays < 0) {
    return "-"
  }
  
  return diffDays
})

// Number formatting
const formatNumber = (num) => {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + '万'
  } else if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'k'
  }
  return num.toLocaleString()
}

// Get card position information
const getCardPosition = () => {
  // Prioritize using ref to get current component's DOM element
  if (cardContainerRef.value) {
    const rect = cardContainerRef.value.getBoundingClientRect()

    // Verify rect validity
    if (rect.width === 0 || rect.height === 0) {
      return getFallbackPosition()
    }

    // Consider page scroll position
    const scrollX = window.pageXOffset || document.documentElement.scrollLeft
    const scrollY = window.pageYOffset || document.documentElement.scrollTop

    const position = {
      x: rect.left + scrollX,
      y: rect.top + scrollY,
      width: rect.width,
      height: rect.height
    }

    // Temporarily remove position validity check, directly return calculated position
    return position
  }

  // Fallback: use querySelector to find current component
  const currentCardId = folderData.value?.id || props.charityId

  if (currentCardId) {
    const specificCard = document.querySelector(`[data-charity-id="${currentCardId}"]`)
    if (specificCard) {
      const rect = specificCard.getBoundingClientRect()

      if (rect.width > 0 && rect.height > 0) {
        const scrollX = window.pageXOffset || document.documentElement.scrollLeft
        const scrollY = window.pageYOffset || document.documentElement.scrollTop

        const position = {
          x: rect.left + scrollX,
          y: rect.top + scrollY,
          width: rect.width,
          height: rect.height
        }
        return position
      }
    }
  }

  // General fallback: use querySelector
  const cardElement = document.querySelector('.charity-folder-container')

  if (cardElement) {
    const rect = cardElement.getBoundingClientRect()

    // Verify rect validity
    if (rect.width === 0 || rect.height === 0) {
      return getFallbackPosition()
    }

    // Consider page scroll position
    const scrollX = window.pageXOffset || document.documentElement.scrollLeft
    const scrollY = window.pageYOffset || document.documentElement.scrollTop

    const position = {
      x: rect.left + scrollX,
      y: rect.top + scrollY,
      width: rect.width,
      height: rect.height
    }

    return position
  }

  // Final fallback - use reasonable position near screen center
  return getFallbackPosition()
}

// Get fallback position
const getFallbackPosition = () => {
  // Try to find current component's DOM element through specific data attribute or ID
  const currentCardId = folderData.value?.id || props.charityId

  if (currentCardId) {
    // Try to find card with specific ID
    const specificCard = document.querySelector(`[data-charity-id="${currentCardId}"]`)
    if (specificCard) {
      const rect = specificCard.getBoundingClientRect()
      const scrollX = window.pageXOffset || document.documentElement.scrollLeft
      const scrollY = window.pageYOffset || document.documentElement.scrollTop

      return {
        x: rect.left + scrollX,
        y: rect.top + scrollY,
        width: rect.width,
        height: rect.height
      }
    }
  }

  // Try to get all charity card elements
  const allCards = document.querySelectorAll('.charity-folder-container, .charity-card')

  if (allCards.length > 0) {
    // Use position of first visible card
    for (let i = 0; i < allCards.length; i++) {
      const card = allCards[i]
      const rect = card.getBoundingClientRect()

      if (rect.width > 0 && rect.height > 0) {
        const scrollX = window.pageXOffset || document.documentElement.scrollLeft
        const scrollY = window.pageYOffset || document.documentElement.scrollTop

        const position = {
          x: rect.left + scrollX,
          y: rect.top + scrollY,
          width: rect.width,
          height: rect.height
        }

        return position
      }
    }
  }

  // Final fallback - use reasonable position near screen center
  const fallbackPosition = {
    x: window.innerWidth / 2 - 150,
    y: window.innerHeight / 2 - 100 + 80, // Consider header height
    width: 300,
    height: 200
  }
  return fallbackPosition
}

// Handle card click, open details
const handleCardClick = () => {
  if (!isLoading.value) {
    // Immediately try to get position
    const immediatePosition = getCardPosition()

    // Add delay to ensure DOM is fully rendered and state is stable
    setTimeout(() => {
      const position = getCardPosition()
      const charityId = folderData.value.id || props.charityId

      // Verify position validity
      if (!position || position.width === 0 || position.height === 0) {
        return
      }

      // Encrypt position information
      const encryptedPosition = encryptPosition(position)

      // Use route replacement to show details within current page, without triggering page navigation
      router.replace({
        name: 'CharityDetail',
        params: { id: charityId },
        query: {
          pos: encryptedPosition  // Use encrypted parameter name and value
        }
      })
    }, 200) // Increase delay time to ensure DOM stability
  }
}

// Hover effect
const onHover = () => {
  // Can add hover animation
}

const onLeave = () => {
  // Can add leave animation
}


// Watch folderData changes
watch(folderData, (newData) => {
  // Watch for changes but don't log in production
}, { deep: true })

// Lifecycle
onMounted(() => {
  // Remove fetchCharityData() call because backend doesn't provide API for individual activity details
  // All necessary data is already passed through props.initialData

  // Listen to theme change events
  window.addEventListener('themeChanged', updateTheme)

  // Listen to DOM attribute changes
  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      if (mutation.type === 'attributes' && mutation.attributeName === 'data-theme') {
        updateTheme()
      }
    })
  })

  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme']
  })

  // Cleanup function
  onUnmounted(() => {
    window.removeEventListener('themeChanged', updateTheme)
    observer.disconnect()
  })
})
</script>

<style scoped>
.charity-folder-container {
  position: relative;
  width: 100%;
  max-width: 400px;
  margin: 0 auto;
  perspective: 1000px;
}

.charity-folder {
  position: relative;
  width: 100%;
  min-height: 240px;
  height: auto;
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  transform-style: preserve-3d;
  border-radius: 16px;
  overflow: visible;
}

.charity-folder:hover {
  transform: translateY(-4px) rotateX(2deg);
}

.charity-folder.expanded {
  height: auto;
  min-height: 500px;
  transform: scale(1.02) translateY(-8px);
  z-index: 100;
}

.charity-folder.loading {
  pointer-events: none;
}

/* Folder background */
.folder-backdrop {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg,
    rgba(255, 255, 255, 0.5) 0%,
    rgba(240, 244, 248, 0.5) 50%,
    rgba(230, 240, 250, 0.5) 100%);
  backdrop-filter: blur(10px) saturate(100%);
  -webkit-backdrop-filter: blur(10px) saturate(100%);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 16px;
  box-shadow:
    0 4px 16px rgba(0, 0, 0, 0.08),
    0 2px 8px rgba(0, 0, 0, 0.04),
    inset 0 1px 0 rgba(255, 255, 255, 0.4);
  transition: all 0.3s ease;
}

.dark-theme .folder-backdrop {
  background: linear-gradient(135deg,
    rgba(30, 41, 59, 0.4) 0%,
    rgba(15, 23, 42, 0.4) 50%,
    rgba(30, 41, 59, 0.4) 100%);
  backdrop-filter: blur(10px) saturate(100%);
  -webkit-backdrop-filter: blur(10px) saturate(100%);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow:
    0 4px 16px rgba(0, 0, 0, 0.15),
    0 2px 8px rgba(0, 0, 0, 0.08),
    inset 0 1px 0 rgba(255, 255, 255, 0.08);
}

.dark-theme .charity-folder:hover .folder-backdrop {
  background: linear-gradient(135deg,
    rgba(30, 41, 59, 0.6) 0%,
    rgba(15, 23, 42, 0.6) 50%,
    rgba(30, 41, 59, 0.6) 100%);
  backdrop-filter: blur(25px) saturate(180%);
  -webkit-backdrop-filter: blur(25px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow:
    0 12px 40px rgba(0, 0, 0, 0.3),
    0 6px 20px rgba(0, 0, 0, 0.2),
    0 2px 8px rgba(0, 0, 0, 0.1),
    inset 0 1px 0 rgba(255, 255, 255, 0.4),
    inset 0 -1px 0 rgba(0, 0, 0, 0.2);
}

.dark-theme .charity-folder.expanded .folder-backdrop {
  background: linear-gradient(135deg,
    rgba(30, 41, 59, 0.92) 0%,
    rgba(15, 23, 42, 0.92) 50%,
    rgba(30, 41, 59, 0.92) 100%);
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow:
    0 16px 64px rgba(0, 0, 0, 0.4),
    0 8px 32px rgba(0, 0, 0, 0.3),
    0 4px 16px rgba(0, 0, 0, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.3);
}


.charity-folder:not(.dark-theme):hover .folder-backdrop {
  background: linear-gradient(135deg,
    rgba(255, 255, 255, 0.8) 0%,
    rgba(240, 244, 248, 0.8) 50%,
    rgba(230, 240, 250, 0.8) 100%);
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.4);
  box-shadow:
    0 8px 32px rgba(0, 0, 0, 0.12),
    0 4px 16px rgba(0, 0, 0, 0.08),
    0 2px 8px rgba(0, 0, 0, 0.04),
    inset 0 1px 0 rgba(255, 255, 255, 0.6),
    inset 0 -1px 0 rgba(0, 0, 0, 0.1);
}

.dark-theme .charity-folder:hover .folder-backdrop {
  background: linear-gradient(135deg,
    rgba(30, 41, 59, 0.6) 0%,
    rgba(15, 23, 42, 0.6) 50%,
    rgba(30, 41, 59, 0.6) 100%);
  backdrop-filter: blur(25px) saturate(180%);
  -webkit-backdrop-filter: blur(25px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow:
    0 12px 40px rgba(0, 0, 0, 0.3),
    0 6px 20px rgba(0, 0, 0, 0.2),
    0 2px 8px rgba(0, 0, 0, 0.1),
    inset 0 1px 0 rgba(255, 255, 255, 0.4),
    inset 0 -1px 0 rgba(0, 0, 0, 0.2);
}

.charity-folder.expanded .folder-backdrop {
  background: linear-gradient(135deg,
    rgba(255, 255, 255, 0.92) 0%,
    rgba(240, 244, 248, 0.92) 50%,
    rgba(230, 240, 250, 0.92) 100%);
  backdrop-filter: blur(8px) saturate(120%);
  -webkit-backdrop-filter: blur(8px) saturate(120%);
  border: 1px solid rgba(255, 255, 255, 0.6);
  box-shadow:
    0 16px 64px rgba(0, 0, 0, 0.15),
    0 8px 32px rgba(0, 0, 0, 0.1),
    0 4px 16px rgba(0, 0, 0, 0.08),
    inset 0 1px 0 rgba(255, 255, 255, 0.7);
}

/* Folder content */
.folder-content {
  position: relative;
  height: 100%;
  display: flex;
  flex-direction: column;
  z-index: 2;
}

/* Activity status badge */
.activity-status-badge {
  position: absolute;
  top: 8px;
  right: 8px;
  z-index: 15;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  transition: all 0.3s ease;
  max-width: 70px; /* Limit maximum width to avoid being too long */
}

.activity-status-badge:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.activity-status-badge svg {
  width: 12px;
  height: 12px;
  flex-shrink: 0;
}

.activity-status-badge span {
  white-space: nowrap;
}

/* Activity status styles */
.status-active {
  background: linear-gradient(135deg,
    rgba(16, 185, 129, 0.9),
    rgba(5, 150, 105, 0.9));
  color: white;
  border: 1px solid rgba(16, 185, 129, 0.3);
}

.status-active:hover {
  background: linear-gradient(135deg,
    rgba(16, 185, 129, 1),
    rgba(5, 150, 105, 1));
  box-shadow: 0 4px 16px rgba(16, 185, 129, 0.4);
}

.status-expired {
  background: linear-gradient(135deg,
    rgba(239, 68, 68, 0.9),
    rgba(220, 38, 38, 0.9));
  color: white;
  border: 1px solid rgba(239, 68, 68, 0.3);
}

.status-expired:hover {
  background: linear-gradient(135deg,
    rgba(239, 68, 68, 1),
    rgba(220, 38, 38, 1));
  box-shadow: 0 4px 16px rgba(239, 68, 68, 0.4);
}

/* Dark theme adaptation */
.dark-theme .status-active {
  background: linear-gradient(135deg,
    rgba(16, 185, 129, 0.8),
    rgba(5, 150, 105, 0.8));
  border: 1px solid rgba(16, 185, 129, 0.2);
}

.dark-theme .status-expired {
  background: linear-gradient(135deg,
    rgba(239, 68, 68, 0.8),
    rgba(220, 38, 38, 0.8));
  border: 1px solid rgba(239, 68, 68, 0.2);
}

@supports (-webkit-backdrop-filter: none) or (backdrop-filter: none) {
  .folder-content {
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    text-rendering: optimizeLegibility;
  }
}

/* Folder tab */
.folder-tab {
  position: relative;
  background: linear-gradient(135deg,
    rgba(255, 255, 255, 0.9) 0%,
    rgba(245, 247, 250, 0.9) 100%);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.5);
  border-radius: 16px 16px 0 0;
  padding: 12px 16px;
  margin: 0 0;
  margin-top: -8px;
  box-shadow:
    0 4px 16px rgba(0, 0, 0, 0.08),
    inset 0 1px 0 rgba(255, 255, 255, 0.8);
  z-index: 10;
}

.dark-theme .folder-tab {
  background: linear-gradient(135deg,
    rgba(30, 41, 59, 0.9) 0%,
    rgba(15, 23, 42, 0.9) 100%);
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow:
    0 4px 16px rgba(0, 0, 0, 0.15),
    inset 0 1px 0 rgba(255, 255, 255, 0.1);
}

.tab-glow {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(90deg,
    transparent,
    rgba(99, 102, 241, 0.6),
    transparent);
  border-radius: 12px 12px 0 0;
  animation: tabGlow 3s ease-in-out infinite;
}

@keyframes tabGlow {
  0%, 100% { opacity: 0.3; }
  50% { opacity: 1; }
}

.tab-content {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 12px;
  min-height: 32px;
}

.folder-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  background: linear-gradient(135deg, #0891b2, #f97316);
  color: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(8, 145, 178, 0.3);
}

.loading-spinner {
  width: 20px;
  height: 20px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top: 2px solid white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.folder-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary, #1f2937);
  margin: 0;
  padding-right: 80px; /* Reserve space for status badge */
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 100%;
}

.dark-theme .folder-title {
  color: var(--text-primary, #f8fafc);
}

/* Folder main body */
.folder-body {
  flex: 1;
  padding: 16px;
  padding-top: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.folder-background {
  position: relative;
  width: 100%;
  height: 150px;
  border-radius: 12px;
  overflow: hidden;
  background: linear-gradient(135deg, #f3f4f6, #e5e7eb);
}

.dark-theme .folder-background {
  background: linear-gradient(135deg, #374151, #1f2937);
}

.folder-background img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.charity-folder:hover .folder-background img {
  transform: scale(1.05);
}

.image-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(180deg,
    transparent 0%,
    rgba(0, 0, 0, 0.3) 100%);
}

.charity-icon {
  position: absolute;
  top: -16px;
  left: 20px;
  width: 40px;
  height: 40px;
  background: white;
  border-radius: 12px;
  padding: 6px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
  border: 2px solid rgba(255, 255, 255, 0.8);
}

.icon-emoji {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
}

.folder-info {
  text-align: center;
}

.charity-title {
  font-size: 16px;
  font-weight: 700;
  color: var(--text-primary, #1f2937);
  margin: 0 0 6px 0;
  line-height: 1.3;
}

.dark-theme .charity-title {
  color: var(--text-primary, #f8fafc);
}

.charity-description {
  font-size: 13px;
  font-weight: 500;
  color: var(--text-primary, #1f2937);
  margin: 0 0 12px 0;
  line-height: 1.4;
  text-align: center;
}

.dark-theme .charity-description {
  color: var(--text-primary, #f8fafc);
}

/* Statistics data */
.charity-stats {
  display: flex;
  justify-content: space-around;
  margin-bottom: 10px;
}

.stat-item {
  text-align: center;
}

.stat-value {
  font-size: 14px;
  font-weight: 700;
  color: var(--text-primary, #1f2937);
  margin-bottom: 2px;
}

.dark-theme .stat-value {
  color: var(--text-primary, #f8fafc);
}

.stat-label {
  font-size: 11px;
  color: var(--text-secondary, #6b7280);
  font-weight: 500;
}

.dark-theme .stat-label {
  color: var(--text-secondary, #9ca3af);
}

/* Progress bar */
.progress-section {
  margin-bottom: 8px;
}

.progress-bar {
  position: relative;
  width: 100%;
  height: 8px;
  background: rgba(0, 0, 0, 0.1);
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 6px;
}

.dark-theme .progress-bar {
  background: rgba(255, 255, 255, 0.1);
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #0891b2, #f97316);
  border-radius: 4px;
  transition: width 0.6s cubic-bezier(0.4, 0, 0.2, 1);
}

.progress-glow {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(90deg,
    transparent,
    rgba(255, 255, 255, 0.4),
    transparent);
  animation: progressGlow 2s linear infinite;
  border-radius: 4px;
}

@keyframes progressGlow {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
}

.progress-text {
  font-size: 11px;
  color: var(--text-secondary, #6b7280);
  text-align: center;
  font-weight: 500;
}

.dark-theme .progress-text {
  color: var(--text-secondary, #9ca3af);
}

/* Badges */
.folder-badges {
  display: flex;
  gap: 6px;
  justify-content: center;
  flex-wrap: wrap;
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

/* Action buttons */
.folder-actions {
  position: absolute;
  bottom: 20px;
  left: 20px;
  right: 20px;
  display: flex;
  gap: 12px;
  opacity: 0;
  transform: translateY(20px);
  transition: all 0.3s ease;
}

.charity-folder.expanded .folder-actions {
  opacity: 1;
  transform: translateY(0);
}

.action-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 16px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 600;
  border: none;
  cursor: pointer;
  transition: all 0.3s ease;
}

.action-btn.primary {
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: white;
  box-shadow: 0 4px 16px rgba(99, 102, 241, 0.3);
}

.action-btn.primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(99, 102, 241, 0.4);
}

.action-btn.secondary {
  background: rgba(255, 255, 255, 0.8);
  color: #6366f1;
  border: 1px solid rgba(99, 102, 241, 0.2);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.action-btn.secondary:hover {
  background: rgba(255, 255, 255, 0.9);
  transform: translateY(-1px);
}

/* Folder shadow */
.folder-shadow {
  position: absolute;
  bottom: -4px;
  left: 12px;
  right: 12px;
  height: 12px;
  background: radial-gradient(ellipse at center,
    rgba(0, 0, 0, 0.08) 0%,
    transparent 70%);
  border-radius: 50%;
  filter: blur(6px);
  z-index: 1;
}

/* Background overlay */
.folder-backdrop-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(2px);
  -webkit-backdrop-filter: blur(2px);
  z-index: 99;
  opacity: 0;
  animation: fadeIn 0.3s ease forwards;
}

@keyframes fadeIn {
  to { opacity: 1; }
}

/* Responsive design */
@media (max-width: 768px) {
  .charity-folder {
    max-width: 100%;
    margin: 0 16px;
  }

  .charity-folder.expanded {
    margin: 0 8px;
  }

  .folder-tab {
    padding: 10px 12px;
  }

  .folder-title {
    font-size: 14px;
  }

  .charity-title {
    font-size: 18px;
  }

  .charity-stats {
    gap: 16px;
  }

  .folder-actions {
    bottom: 16px;
    left: 16px;
    right: 16px;
  }

  .action-btn {
    padding: 10px 12px;
    font-size: 13px;
  }
}

@media (max-width: 480px) {
  .folder-tab {
    margin: 0 4px;
    padding: 8px 10px;
  }

  .folder-body {
    padding: 12px;
  }

  .charity-stats {
    flex-direction: column;
    gap: 12px;
  }

  .folder-actions {
    flex-direction: column;
    bottom: 12px;
    left: 12px;
    right: 12px;
  }
}
</style>