<template>
  <div class="charity-detail-page">
    <!-- iOS style top notification -->
    <div class="ios-notification" :class="{ 'show': showNotification }" v-if="notificationMessage">
      <div class="notification-content">
        <div class="notification-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
          </svg>
        </div>
        <div class="notification-text">
          <div class="notification-title">{{ notificationTitle }}</div>
          <div class="notification-message">{{ notificationMessage }}</div>
        </div>
        <button class="notification-close" @click="hideNotification">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
          </svg>
        </button>
      </div>
    </div>

    <!-- Donation form modal -->
    <div class="donation-modal" v-if="showDonationForm" @click.self="closeDonationForm">
      <div class="donation-form-container" @click.stop>
        <div class="form-header">
          <h2>Make a Donation</h2>
          <button class="close-btn" @click="closeDonationForm">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
            </svg>
          </button>
        </div>
        
        <form @submit.prevent="submitDonation" class="donation-form">
          <!-- Payment method selection -->
          <div class="form-group">
            <label class="form-label">Payment Method</label>
            <div class="payment-methods">
              <div class="payment-option"
                   v-for="method in paymentMethods"
                   :key="method.id"
                   :class="{ 'selected': donationForm.paymentMethod === method.id }"
                   @click="donationForm.paymentMethod = method.id">
                <div class="payment-icon" v-html="method.icon">
                </div>
                <span class="payment-name">{{ method.name }}</span>
              </div>
            </div>
          </div>

          <!-- Name input -->
          <div class="form-group">
            <label for="donorName" class="form-label">Your Name</label>
            <input
              type="text"
              id="donorName"
              v-model="donationForm.donorName"
              class="form-input"
              :class="{ 'error': formErrors.donorName }"
              placeholder="Enter your full name"
              @blur="validateDonorName"
            />
            <div class="form-error" v-if="formErrors.donorName">{{ formErrors.donorName }}</div>
          </div>

          <!-- Donation amount -->
          <div class="form-group">
            <label for="donationAmount" class="form-label">Donation Amount ({{ charityData?.currency_type || 'USD' }})</label>
            <div class="amount-input-container">
              <input
                type="number"
                id="donationAmount"
                v-model.number="donationForm.amount"
                class="form-input"
                :class="{ 'error': formErrors.amount }"
                :min="minDonationAmount"
                step="0.01"
                placeholder="Enter amount"
                @blur="validateAmount"
              />
              <div class="amount-presets">
                <button
                  type="button"
                  class="preset-btn"
                  v-for="preset in amountPresets"
                  :key="preset"
                  @click="setDonationAmount(preset)"
                >
                  {{ preset }}
                </button>
              </div>
            </div>
            <div class="form-error" v-if="formErrors.amount">{{ formErrors.amount }}</div>
            <div class="form-hint">Minimum amount: {{ charityData?.currency_type || 'USD' }}{{ minDonationAmount.toFixed(2) }}</div>
          </div>

          <!-- Donation type -->
          <div class="form-group">
            <label class="form-label">Donation Type</label>
            <div class="donation-types">
              <label class="radio-option">
                <input
                  type="radio"
                  v-model="donationForm.type"
                  value="default"
                  class="radio-input"
                />
                <span class="radio-label">Default Donation ({{ charityData?.currency_type || 'USD' }}{{ parseFloat(charityData?.registration_fee || 0).toFixed(2) }})</span>
              </label>
              <label class="radio-option">
                <input
                  type="radio"
                  v-model="donationForm.type"
                  value="custom"
                  class="radio-input"
                />
                <span class="radio-label">Custom Amount</span>
              </label>
            </div>
          </div>

          <!-- Submit button -->
          <div class="form-actions">
            <button type="button" class="btn-secondary" @click="closeDonationForm">
              Cancel
            </button>
            <button type="submit" class="btn-primary" :disabled="isSubmitting">
              <span v-if="isSubmitting" class="loading-spinner"></span>
              {{ isSubmitting ? 'Processing...' : 'Donate Now' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Activity detail container -->
    <div class="charity-info" :class="{ 'closing': isClosing }" :style="infoStyle">
  
      <!-- Detail content -->
      <div class="info-content" v-if="!isClosing && charityData">
        <!-- Background image -->
        <div class="info-background" v-if="charityData.image">
          <img :src="charityData.image" :alt="charityData.name" />
          <div class="background-overlay"></div>
        </div>

        <!-- Activity status banner -->
        <div class="activity-status-banner" v-if="activityStatus" :class="activityStatus.class">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" class="status-icon">
            <path :d="activityStatus.icon"/>
          </svg>
          <span class="status-text">{{ activityStatus.text }}</span>
        </div>

        <!-- Main information -->
        <div class="info-main">
          <!-- Header information -->
          <div class="info-header">
            <div class="charity-icon" v-if="charityData.icon">
              {{ charityData.icon }}
            </div>
            <h1 class="charity-name">{{ charityData.title || charityData.name || 'Charity Activity' }}</h1>
            <p class="charity-description">{{ charityData.subtitle || charityData.description || 'Helping others, spreading warmth' }}</p>

          </div>

          <!-- Location and tag information - merged to the same row -->
          <div class="location-tags-row">
            <!-- Location information card -->
            <div class="info-card location-card" v-if="charityData.location">
              <div class="card-content">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" class="card-icon">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                </svg>
                <span class="card-text">{{ charityData.location }}</span>
              </div>
            </div>

            <!-- Tag information card -->
            <div class="info-card tags-card" v-if="charityData.tags && charityData.tags.length">
              <div class="card-content">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" class="card-icon">
                  <path d="M21.41 11.58l-9-9C12.05 2.22 11.55 2 11 2H4c-1.1 0-2 .9-2 2v7c0 .55.22 1.05.59 1.42l9 9c.36.36.86.58 1.41.58.55 0 1.05-.22 1.41-.59l7-7c.37-.36.59-.86.59-1.41 0-.55-.23-1.06-.59-1.42zM5.5 7C4.67 7 4 6.33 4 5.5S4.67 4 5.5 4 7 4.67 7 5.5 6.33 7 5.5 7z"/>
                </svg>
                <div class="tags-container">
                  <span v-for="tag in charityData.tags" :key="tag" class="tag-item">
                    {{ tag }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- Default donation amount - moved to top for immediate viewing -->
          <div class="donation-section prominent">
            <div class="donation-header">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" class="donation-icon">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1.41 16.09V20h-2.67v-1.93c-1.71-.36-3.16-1.46-3.27-3.4h1.96c.1.81.45 1.61 1.67 1.61 1.16 0 1.6-.64 1.6-1.46 0-.84-.68-1.22-1.88-1.64-1.64-.56-3.36-1.28-3.36-3.31 0-1.72 1.19-2.96 2.88-3.29V5h2.67v1.71c1.68.39 2.66 1.56 2.72 3.05h-1.96c-.05-.6-.38-1.42-1.44-1.42-1.03 0-1.47.52-1.47 1.28 0 .73.63 1.11 1.78 1.54 1.68.59 3.46 1.21 3.46 3.43 0 1.82-1.32 3.11-3.19 3.5z"/>
              </svg>
              <h3>Suggested Donation</h3>
            </div>
            <div class="donation-amount" :class="{ 'free-activity': !charityData.registration_fee }">
              <span v-if="charityData.registration_fee" class="amount-value large">
                {{ charityData.currency_type || 'USD' }}{{ parseFloat(charityData.registration_fee).toFixed(2) }}
              </span>
              <span v-else class="free-badge large">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                </svg>
                Free Activity
              </span>
            </div>
            <p class="donation-description" v-if="charityData.registration_fee">
              This is the default donation amount for this activity
            </p>
            <p class="donation-description" v-else>
              Choose any amount to donate, or register for free with no donation required
            </p>
          </div>


          <!-- Statistics data -->
          <div class="info-stats">
            <div class="stat-card">
              <div class="stat-value">{{ formatNumber(charityData.reward_havemoney || 0) }}</div>
              <div class="stat-label">Raised</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">{{ formatNumber(charityData.participant_count || 0) }}</div>
              <div class="stat-label">Participants</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">{{ calculateDaysLeft(charityData.expirationtime) }}</div>
              <div class="stat-label">{{ isActivityExpired(charityData.expirationtime) ? 'Days Expired' : 'Days Left' }}</div>
            </div>
          </div>

          <!-- Progress bar -->
          <div class="progress-section">
            <div class="progress-header">
              <span class="progress-label">Progress</span>
              <span class="progress-percentage">{{ progressPercentage }}%</span>
            </div>
            <div class="progress-bar">
              <div class="progress-fill" :style="{ width: `${progressPercentage}%` }"></div>
            </div>
            <div class="progress-info">
              <span class="raised">Raised {{ charityData.currency_type || 'USD' }}{{ formatNumber(charityData.reward_havemoney || 0) }}</span>
              <span class="goal">Goal {{ charityData.currency_type || 'USD' }}{{ formatNumber(charityData.target_amount || 100000) }}</span>
            </div>
          </div>

          <!-- Project details -->
          <div class="info-details">
            <div class="details-header">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" class="details-icon">
                <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20M10,19L12,15H9V10H15V15L13,19H10Z"/>
              </svg>
              <h3>Activity Details</h3>
            </div>
            <div class="details-content" v-if="charityData.description" v-html="charityData.description"></div>
            <div class="details-content" v-else>No activity details available</div>
          </div>

          <!-- Action buttons -->
          <div class="info-actions">
            <button class="action-btn primary" @click="handleDonate">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1.41 16.09V20h-2.67v-1.93c-1.71-.36-3.16-1.46-3.27-3.4h1.96c.1.81.45 1.61 1.67 1.61 1.16 0 1.6-.64 1.6-1.46 0-.84-.68-1.22-1.88-1.64-1.64-.56-3.36-1.28-3.36-3.31 0-1.72 1.19-2.96 2.88-3.29V5h2.67v1.71c1.68.39 2.66 1.56 2.72 3.05h-1.96c-.05-.6-.38-1.42-1.44-1.42-1.03 0-1.47.52-1.47 1.28 0 .73.63 1.11 1.78 1.54 1.68.59 3.46 1.21 3.46 3.43 0 1.82-1.32 3.11-3.19 3.5z"/>
              </svg>
              Donate Now
            </button>
            <button class="action-btn secondary" @click="handleShare">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92 1.61 0 2.92-1.31 2.92-2.92s-1.31-2.92-2.92-2.92z"/>
              </svg>
              Share Activity
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { API_ENDPOINTS } from '../config/api'
import { decryptPosition } from '../utils/crypto'

const props = defineProps({
  id: {
    type: [String, Number],
    required: true
  },
  encryptedPosition: {
    type: String,
    default: null
  }
})

// 解密位置信息
const position = ref({ x: 0, y: 0, width: 0, height: 0 })

const router = useRouter()
const isClosing = ref(false)
const infoStyle = ref({})
const charityData = ref(null)
const isLoading = ref(true)

// 计算进度百分比
const progressPercentage = computed(() => {
  if (!charityData.value) return 0
  const goal = charityData.value.target_amount || 100000
  const raised = charityData.value.reward_havemoney || 0
  return Math.min(Math.round((raised / goal) * 100), 100)
})

// Check if activity has expired
const isActivityExpired = (expirationTime) => {
  if (!expirationTime) return false

  try {
    // 如果是字符串格式，转换为日期对象
    const expirationDate = typeof expirationTime === 'string'
      ? new Date(expirationTime)
      : new Date(expirationTime * 1000)

    const now = new Date()
    return now > expirationDate
  } catch (error) {
    console.error('Error checking activity expiration:', error)
    return false
  }
}

// Get activity status
const activityStatus = computed(() => {
  if (!charityData.value) return null

  const expirationTime = charityData.value.expirationtime
  if (!expirationTime) return null

  const isExpired = isActivityExpired(expirationTime)

  if (isExpired) {
    return {
      text: 'Activity Expired',
      class: 'status-expired',
      icon: 'M12.876 12.881a3 3 0 0 0 4.243 4.243m.588-3.42a3 3 0 0 0-1.437-1.423M13 17.5V22l2-1.5l2 1.5v-4.5M10 19H5a2 2 0 0 1-2-2V7c0-1.1.9-2 2-2m4 0h10a2 2 0 0 1 2 2v10M6 9h3m4 0h5M6 12h3m-3 3h2M3 3l18 18' // Expired certificate icon
    }
  } else {
    return {
      text: 'Activity Active',
      class: 'status-active',
      icon: 'M4 6h16v2H4zm2-4h12v2H6zm14 8H4a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2m-5 7h-2v2h-2v-2H9v-2h2v-2h2v2h2Z' // First aid kit icon
    }
  }
})

// Calculate remaining days
const calculateDaysLeft = (expirationTime) => {
  if (!expirationTime) return 30

  try {
    // 如果是字符串格式，转换为日期对象
    const expirationDate = typeof expirationTime === 'string'
      ? new Date(expirationTime)
      : new Date(expirationTime * 1000)

    const now = new Date()
    const diffTime = expirationDate - now
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    
    // If expired, return "-"
    if (diffDays < 0) {
      return "-"
    }
    
    return diffDays
  } catch (error) {
    console.error('Error calculating days left:', error)
    return 30
  }
}

// Number formatting
const formatNumber = (num) => {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + '万'
  } else if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'k'
  }
  return num.toLocaleString()
}

// Set expand animation
const setExpandAnimation = () => {

  // Decrypt position information
  if (props.encryptedPosition) {
    try {
      position.value = decryptPosition(props.encryptedPosition)
      console.log('Decrypted position:', position.value)
      console.log('Decrypted position type:', typeof position.value)
      console.log('Decrypted position keys:', Object.keys(position.value))
    } catch (error) {
      position.value = { x: 0, y: 0, width: 300, height: 200 }
    }
  } else {
    position.value = { x: 0, y: 0, width: 300, height: 200 }
  }

  // Validate and correct position information
  let safePosition = {
    x: position.value.x || 0,
    y: position.value.y || 0,
    width: Math.max(position.value.width || 300, 200), // Ensure minimum width
    height: Math.max(position.value.height || 200, 150) // Ensure minimum height
  }


  // Stricter position validation
  const isValidPosition = (
    typeof safePosition.x === 'number' &&
    typeof safePosition.y === 'number' &&
    typeof safePosition.width === 'number' &&
    typeof safePosition.height === 'number' &&
    safePosition.width > 0 &&
    safePosition.height > 0 &&
    !isNaN(safePosition.x) &&
    !isNaN(safePosition.y)
  )

  let initialPosition = safePosition

  if (!isValidPosition) {
    initialPosition = {
      x: window.innerWidth / 2 - 150,
      y: window.innerHeight / 2 - 100 + 80, // 考虑header高度
      width: 300,
      height: 200
    }
  } else {
    // Ensure position is within reasonable screen range
    const margin = 50 // Screen edge margin
    if (safePosition.x < -margin || safePosition.x > window.innerWidth + margin ||
        safePosition.y < -margin || safePosition.y > window.innerHeight + margin) {
      initialPosition = {
        x: window.innerWidth / 2 - safePosition.width / 2,
        y: window.innerHeight / 2 - safePosition.height / 2 + 80, // 考虑header高度
        width: safePosition.width,
        height: safePosition.height
      }
    }
  }


  // Set initial position and size - use original position, no forced correction
  infoStyle.value = {
    position: 'fixed',
    left: `${initialPosition.x}px`,
    top: `${initialPosition.y}px`,
    width: `${initialPosition.width}px`,
    height: `${initialPosition.height}px`,
    zIndex: 50, /* Lower than header (1000) but higher than most elements */
    transition: 'none', /* Remove transition initially */
    borderRadius: '16px',
    backgroundColor: 'var(--bg-primary, white)',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
    opacity: '0' /* Start invisible */
  }


  // Ensure initial position is completely set before starting animation
  requestAnimationFrame(() => {
    infoStyle.value = {
      ...infoStyle.value,
      opacity: '1', /* Make visible */
      transition: 'opacity 0.1s ease-in' /* Fade in */
    }

    // Then expand to fullscreen
    setTimeout(() => {
      infoStyle.value = {
        position: 'fixed',
        left: '0px',
        top: '0px', /* Start from body top */
        width: '100vw',
        height: '100vh', /* Full screen height */
        zIndex: 50, /* Lower than header (1000) */
        borderRadius: '0px',
        backgroundColor: 'var(--bg-primary, white)',
        boxShadow: 'none',
        opacity: '1',
        transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)'
      }
    }, 150) /* Short delay after fade in */
  })

  }

// Close detail page - now handled by Header's Dynamic Island
// This function is kept as a backup, but actually uses Header's closeDetail function
const goBack = () => {
  isClosing.value = true


  // Use decrypted position information
  const safePosition = {
    x: position.value.x || 0,
    y: position.value.y || 0,
    width: position.value.width || 300,
    height: position.value.height || 200
  }


  // Shrink back to original position
  infoStyle.value = {
    ...infoStyle.value,
    left: `${safePosition.x}px`,
    top: `${safePosition.y}px`,
    width: `${safePosition.width}px`,
    height: `${safePosition.height}px`,
    borderRadius: '16px'
  }

  // Return to Index page
  setTimeout(() => {
    router.replace({ name: 'Index' })
  }, 400)
}

// Get charity data
const fetchCharityData = async () => {
  try {
    isLoading.value = true
    const response = await fetch(`${API_ENDPOINTS.GET_ACTIVITIES}`)

    if (response.ok) {
      const data = await response.json()
      if (data && data.code === 200) {
        const activities = data.data || []
        const activity = activities.find(a => a.id == props.id)

        if (activity) {
          charityData.value = {
            // Basic information
            id: activity.id,
            title: activity.title || 'Charity Activity',
            subtitle: activity.subtitle || 'Helping others, spreading warmth',
            description: activity.description || '',

            // Media information
            image: getImageUrl(activity.background_image || activity.cover_image),

            // Location and tags
            location: activity.location || '',
            tags: activity.tags || [],

            // Statistics data
            target_amount: activity.target_amount || 100000,
            reward_havemoney: activity.reward_havemoney || 0,
            participant_count: activity.participant_count || 0,

            // Time information
            expirationtime: activity.expirationtime,
            createtime: activity.createtime,

            // Other information
            currency_type: activity.currency_type || 'USD',
            status: activity.status,
            registration_fee: activity.registration_fee
          }
        }
      }
    }
  } catch (error) {
    // Use mock data as fallback
    charityData.value = getMockCharityData()
  } finally {
    isLoading.value = false
  }
}

// Handle image URL
const getImageUrl = (imagePath) => {
  if (!imagePath) return `https://picsum.photos/seed/charity${Date.now()}/400/300.jpg`

  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath
  }

  return imagePath
}


// Generate badges
const generateBadges = (activity) => {
  const badges = []

  if (activity.is_hot) {
    badges.push({ id: 1, type: 'primary', text: '热门项目' })
  }

  if (activity.is_official) {
    badges.push({ id: 2, type: 'secondary', text: '官方认证' })
  }

  if (activity.urgency === 'urgent') {
    badges.push({ id: 3, type: 'primary', text: '紧急援助' })
  }

  return badges
}

// Mock data
const getMockCharityData = () => {
  return {
    id: props.id,
    name: '教育援助基金',
    title: '为贫困山区的孩子提供教育资源和机会',
    description: '帮助山区的孩子获得更好的教育，改变他们的命运',
    image: 'https://picsum.photos/seed/education/400/300.jpg',
    icon: '📚',
    raisedAmount: 156000,
    participants: 2847,
    daysLeft: 15,
    goal: 200000,
    badges: [
      { id: 1, type: 'primary', text: '热门项目' },
      { id: 2, type: 'secondary', text: '官方认证' }
    ]
  }
}

// Notification related state
const showNotification = ref(false)
const notificationTitle = ref('')
const notificationMessage = ref('')
const notificationTimeout = ref(null)

// Donation form related state
const showDonationForm = ref(false)
const isSubmitting = ref(false)
const donationForm = ref({
  paymentMethod: 'credit',
  donorName: '',
  amount: 0,
  type: 'default' // 'default' or 'custom'
})

// Form validation errors
const formErrors = ref({
  donorName: '',
  amount: ''
})

// Payment method options
const paymentMethods = ref([
  {
    id: 'credit',
    name: 'VISA Card',
    icon: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="21.33" viewBox="0 0 576 512"><path fill="currentColor" d="M470.1 231.3s7.6 37.2 9.3 45H446c3.3-8.9 16-43.5 16-43.5c-.2.3 3.3-9.1 5.3-14.9zM576 80v352c0 26.5-21.5 48-48 48H48c-26.5 0-48-21.5-48-48V80c0-26.5 21.5-48 48-48h480c26.5 0 48 21.5 48 48M152.5 331.2L215.7 176h-42.5l-39.3 106l-4.3-21.5l-14-71.4c-2.3-9.9-9.4-12.7-18.2-13.1H32.7l-.7 3.1c15.8 4 29.9 9.8 42.2 17.1l35.8 135zm94.4.2L272.1 176h-40.2l-25.1 155.4zm139.9-50.8c.2-17.7-10.6-31.2-33.7-42.3c-14.1-7.1-22.7-11.9-22.7-19.2c.2-6.6 7.3-13.4 23.1-13.4c13.1-.3 22.7 2.8 29.9 5.9l3.6 1.7l5.5-33.6c-7.9-3.1-20.5-6.6-36-6.6c-39.7 0-67.6 21.2-67.8 51.4c-.3 22.3 20 34.7 35.2 42.2c15.5 7.6 20.8 12.6 20.8 19.3c-.2 10.4-12.6 15.2-24.1 15.2c-16 0-24.6-2.5-37.7-8.3l-5.3-2.5l-5.6 34.9c9.4 4.3 26.8 8.1 44.8 8.3c42.2.1 69.7-20.8 70-53M528 331.4L495.6 176h-31.1c-9.6 0-16.9 2.8-21 12.9l-59.7 142.5H426s6.9-19.2 8.4-23.3H486c1.2 5.5 4.8 23.3 4.8 23.3z"></path></svg>'
  },
  {
    id: 'debit',
    name: 'Amazon Pay',
    icon: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="21.33" viewBox="0 0 576 512"><path fill="currentColor" d="M124.7 201.8c.1-11.8 0-23.5 0-35.3v-35.3c0-1.3.4-2 1.4-2.7c11.5-8 24.1-12.1 38.2-11.1c12.5.9 22.7 7 28.1 21.7c3.3 8.9 4.1 18.2 4.1 27.7c0 8.7-.7 17.3-3.4 25.6c-5.7 17.8-18.7 24.7-35.7 23.9c-11.7-.5-21.9-5-31.4-11.7c-.9-.8-1.4-1.6-1.3-2.8m154.9 14.6c4.6 1.8 9.3 2 14.1 1.5c11.6-1.2 21.9-5.7 31.3-12.5c.9-.6 1.3-1.3 1.3-2.5c-.1-3.9 0-7.9 0-11.8c0-4-.1-8 0-12c0-1.4-.4-2-1.8-2.2c-7-.9-13.9-2.2-20.9-2.9c-7-.6-14-.3-20.8 1.9c-6.7 2.2-11.7 6.2-13.7 13.1c-1.6 5.4-1.6 10.8.1 16.2c1.6 5.5 5.2 9.2 10.4 11.2M576 80v352c0 26.5-21.5 48-48 48H48c-26.5 0-48-21.5-48-48V80c0-26.5 21.5-48 48-48h480c26.5 0 48 21.5 48 48m-207.5 23.9c.4 1.7.9 3.4 1.6 5.1c16.5 40.6 32.9 81.3 49.5 121.9c1.4 3.5 1.7 6.4.2 9.9c-2.8 6.2-4.9 12.6-7.8 18.7c-2.6 5.5-6.7 9.5-12.7 11.2c-4.2 1.1-8.5 1.3-12.9.9c-2.1-.2-4.2-.7-6.3-.8c-2.8-.2-4.2 1.1-4.3 4c-.1 2.8-.1 5.6 0 8.3c.1 4.6 1.6 6.7 6.2 7.5c4.7.8 9.4 1.6 14.2 1.7c14.3.3 25.7-5.4 33.1-17.9c2.9-4.9 5.6-10.1 7.7-15.4c19.8-50.1 39.5-100.3 59.2-150.5c.6-1.5 1.1-3 1.3-4.6c.4-2.4-.7-3.6-3.1-3.7c-5.6-.1-11.1 0-16.7 0c-3.1 0-5.3 1.4-6.4 4.3c-.4 1.1-.9 2.3-1.3 3.4l-29.1 83.7c-2.1 6.1-4.2 12.1-6.5 18.6c-.4-.9-.6-1.4-.8-1.9c-10.8-29.9-21.6-59.9-32.4-89.8c-1.7-4.7-3.5-9.5-5.3-14.2c-.9-2.5-2.7-4-5.4-4c-6.4-.1-12.8-.2-19.2-.1c-2.2 0-3.3 1.6-2.8 3.7V242.4 206c1.7 11.7 7.6 20.8 18 26.6c9.9 5.5 20.7 6.2 31.7 4.6c12.7-1.9 23.9-7.3 33.8-15.5c.4-.3.8-.6 1.4-1c.5 3.2.9 6.2 1.5 9.2c.5 2.6 2.1 4.3 4.5 4.4c4.6.1 9.1.1 13.7 0c2.3-.1 3.8-1.6 4-3.9c.1-.8.1-1.6.1-2.3v-88.8c0-3.6-.2-7.2-.7-10.8c-1.6-10.8-6.2-19.7-15.9-25.4c-5.6-3.3-11.8-5-18.2-5.9c-3-.4-6-.7-9.1-1.1h-10c-.8.1-1.6.3-2.5.3c-8.2.4-16.3 1.4-24.2 3.5c-5.1 1.3-10 3.2-15 4.9c-3 1-4.5 3.2-4.4 6.5c.1 2.8-.1 5.6 0 8.3c.1 4.1 1.8 5.2 5.7 4.1c6.5-1.7 13.1-3.5 19.7-4.8c10.3-1.9 20.7-2.7 31.1-1.2c5.4.8 10.5 2.4 14.1 7c3.1 4 4.2 8.8 4.4 13.7c.3 6.9.2 13.9.3 20.8c0 .4-.1.7-.2 1.2c-.4 0-.8 0-1.1-.1c-8.8-2.1-17.7-3.6-26.8-4.1c-9.5-.5-18.9.1-27.9 3.2c-10.8 3.8-19.5 10.3-24.6 20.8c-4.1 8.3-4.6 17-3.4 25.8M98.7 106.9v175.3c0 .8 0 1.7.1 2.5c.2 2.5 1.7 4.1 4.1 4.2c5.9.1 11.8.1 17.7 0c2.5 0 4-1.7 4.1-4.1c.1-.8.1-1.7.1-2.5v-60.7c.9.7 1.4 1.2 1.9 1.6c15 12.5 32.2 16.6 51.1 12.9c17.1-3.4 28.9-13.9 36.7-29.2c5.8-11.6 8.3-24.1 8.7-37c.5-14.3-1-28.4-6.8-41.7c-7.1-16.4-18.9-27.3-36.7-30.9c-2.7-.6-5.5-.8-8.2-1.2h-7c-1.2.2-2.4.3-3.6.5c-11.7 1.4-22.3 5.8-31.8 12.7c-2 1.4-3.9 3-5.9 4.5c-.1-.5-.3-.8-.4-1.2c-.4-2.3-.7-4.6-1.1-6.9c-.6-3.9-2.5-5.5-6.4-5.6h-9.7c-5.9-.1-6.9 1-6.9 6.8M493.6 339c-2.7-.7-5.1 0-7.6 1c-43.9 18.4-89.5 30.2-136.8 35.8c-14.5 1.7-29.1 2.8-43.7 3.2c-26.6.7-53.2-.8-79.6-4.3c-17.8-2.4-35.5-5.7-53-9.9c-37-8.9-72.7-21.7-106.7-38.8c-8.8-4.4-17.4-9.3-26.1-14c-3.8-2.1-6.2-1.5-8.2 2.1v1.7c1.2 1.6 2.2 3.4 3.7 4.8c36 32.2 76.6 56.5 122 72.9c21.9 7.9 44.4 13.7 67.3 17.5c14 2.3 28 3.8 42.2 4.5c3 .1 6 .2 9 .4c.7 0 1.4.2 2.1.3h17.7c.7-.1 1.4-.3 2.1-.3c14.9-.4 29.8-1.8 44.6-4c21.4-3.2 42.4-8.1 62.9-14.7c29.6-9.6 57.7-22.4 83.4-40.1c2.8-1.9 5.7-3.8 8-6.2c4.3-4.4 2.3-10.4-3.3-11.9m50.4-27.7c-.8-4.2-4-5.8-7.6-7c-5.7-1.9-11.6-2.8-17.6-3.3c-11-.9-22-.4-32.8 1.6c-12 2.2-23.4 6.1-33.5 13.1c-1.2.8-2.4 1.8-3.1 3c-.6.9-.7 2.3-.5 3.4c.3 1.3 1.7 1.6 3 1.5c.6 0 1.2 0 1.8-.1l19.5-2.1c9.6-.9 19.2-1.5 28.8-.8c4.1.3 8.1 1.2 12 2.2c4.3 1.1 6.2 4.4 6.4 8.7c.3 6.7-1.2 13.1-2.9 19.5c-3.5 12.9-8.3 25.4-13.3 37.8c-.3.8-.7 1.7-.8 2.5c-.4 2.5 1 4 3.4 3.5c1.4-.3 3-1.1 4-2.1c3.7-3.6 7.5-7.2 10.6-11.2c10.7-13.8 17-29.6 20.7-46.6c.7-3 1.2-6.1 1.7-9.1c.2-4.7.2-9.6.2-14.5"></path></svg>'
  },
  {
    id: 'paypal',
    name: 'Apple Pay',
    icon: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="19.2" viewBox="0 0 640 512"><path fill="currentColor" d="M116.9 158.5c-7.5 8.9-19.5 15.9-31.5 14.9c-1.5-12 4.4-24.8 11.3-32.6c7.5-9.1 20.6-15.6 31.3-16.1c1.2 12.4-3.7 24.7-11.1 33.8m10.9 17.2c-17.4-1-32.3 9.9-40.5 9.9c-8.4 0-21-9.4-34.8-9.1c-17.9.3-34.5 10.4-43.6 26.5c-18.8 32.3-4.9 80 13.3 106.3c8.9 13 19.5 27.3 33.5 26.8c13.3-.5 18.5-8.6 34.5-8.6c16.1 0 20.8 8.6 34.8 8.4c14.5-.3 23.6-13 32.5-26c10.1-14.8 14.3-29.1 14.5-29.9c-.3-.3-28-10.9-28.3-42.9c-.3-26.8 21.9-39.5 22.9-40.3c-12.5-18.6-32-20.6-38.8-21.1m100.4-36.2v194.9h30.3v-66.6h41.9c38.3 0 65.1-26.3 65.1-64.3s-26.4-64-64.1-64zm30.3 25.5h34.9c26.3 0 41.3 14 41.3 38.6s-15 38.8-41.4 38.8h-34.8zm162.2 170.9c19 0 36.6-9.6 44.6-24.9h.6v23.4h28v-97c0-28.1-22.5-46.3-57.1-46.3c-32.1 0-55.9 18.4-56.8 43.6h27.3c2.3-12 13.4-19.9 28.6-19.9c18.5 0 28.9 8.6 28.9 24.5v10.8l-37.8 2.3c-35.1 2.1-54.1 16.5-54.1 41.5c.1 25.2 19.7 42 47.8 42m8.2-23.1c-16.1 0-26.4-7.8-26.4-19.6c0-12.3 9.9-19.4 28.8-20.5l33.6-2.1v11c0 18.2-15.5 31.2-36 31.2m102.5 74.6c29.5 0 43.4-11.3 55.5-45.4L640 193h-30.8l-35.6 115.1h-.6L537.4 193h-31.6L557 334.9l-2.8 8.6c-4.6 14.6-12.1 20.3-25.5 20.3c-2.4 0-7-.3-8.9-.5v23.4c1.8.4 9.3.7 11.6.7"></path></svg>'
  },
  {
    id: 'alipay',
    name: 'Alipay',
    icon: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="27.43" viewBox="0 0 448 512"><path fill="currentColor" d="M377.74 32H70.26C31.41 32 0 63.41 0 102.26v307.48C0 448.59 31.41 480 70.26 480h307.48c38.52 0 69.76-31.08 70.26-69.6c-45.96-25.62-110.59-60.34-171.6-88.44c-32.07 43.97-84.14 81-148.62 81c-70.59 0-93.73-45.3-97.04-76.37c-3.97-39.01 14.88-81.5 99.52-81.5c35.38 0 79.35 10.25 127.13 24.96c16.53-30.09 26.45-60.34 26.45-60.34h-178.2v-16.7h92.08v-31.24H88.28v-19.01h109.44V92.34h50.92v50.42h109.44v19.01H248.63v31.24h88.77s-15.21 46.62-38.35 90.92c48.93 16.7 100.01 36.04 148.62 52.74V102.26C447.83 63.57 416.43 32 377.74 32M47.28 322.95c.99 20.17 10.25 53.73 69.93 53.73c52.07 0 92.58-39.68 117.87-72.9c-44.63-18.68-84.48-31.41-109.44-31.41c-67.45 0-79.35 33.06-78.36 50.58"></path></svg>'
  },
  {
    id: 'wechat',
    name: 'WeChat Pay',
    icon: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path fill="currentColor" d="M9.271 14.669a.66.66 0 0 1-.88-.269l-.043-.095l-1.818-3.998a.5.5 0 0 1 0-.146a.327.327 0 0 1 .335-.327a.3.3 0 0 1 .196.066l2.18 1.527a1 1 0 0 0 .546.167a.9.9 0 0 0 .342-.066l10.047-4.5a10.73 10.73 0 0 0-8.171-3.526C6.479 3.502 2 7.232 2 11.87a7.83 7.83 0 0 0 3.46 6.296a.66.66 0 0 1 .24.727l-.45 1.701a1 1 0 0 0-.051.24a.327.327 0 0 0 .334.334a.4.4 0 0 0 .19-.058l2.18-1.265c.16-.098.343-.151.53-.152q.15 0 .292.043c1.062.3 2.16.452 3.264.45c5.525 0 10.011-3.729 10.011-8.33a7.23 7.23 0 0 0-1.098-3.883L9.351 14.625z"></path></svg>'
  }
])

// Calculate minimum donation amount
const minDonationAmount = computed(() => {
  return parseFloat(charityData.value?.registration_fee || 0) || 50
})

// Amount preset options
const amountPresets = computed(() => {
  const base = minDonationAmount.value
  return [
    base,
    base * 2,
    base * 5,
    base * 10
  ]
})

// Show notification
const showExpiredNotification = () => {
  notificationTitle.value = 'Fundraising Closed'
  notificationMessage.value = 'The fundraising channel for this charity event has been closed. Please keep an eye out as we will continue to launch more! Subscribe to our YouTube channel for updates.'
  showNotification.value = true
  
  // Clear previous timer
  if (notificationTimeout.value) {
    clearTimeout(notificationTimeout.value)
  }
  
  // Auto hide notification after 5 seconds
  notificationTimeout.value = setTimeout(() => {
    hideNotification()
  }, 5000)
}

// Hide notification
const hideNotification = () => {
  showNotification.value = false
  if (notificationTimeout.value) {
    clearTimeout(notificationTimeout.value)
    notificationTimeout.value = null
  }
}

// Donation handling
const handleDonate = () => {
  
  // Check if activity has expired
  if (charityData.value && isActivityExpired(charityData.value.expirationtime)) {
    showExpiredNotification()
    return
  }
  
  // Show donation form
  showDonationForm.value = true
  
  // Initialize form data
  donationForm.value = {
    paymentMethod: 'credit',
    donorName: '',
    amount: minDonationAmount.value,
    type: 'default'
  }
  
  // Clear form errors
  formErrors.value = {
    donorName: '',
    amount: ''
  }
}

// Close donation form
const closeDonationForm = () => {
  showDonationForm.value = false
  // Clear form errors
  formErrors.value = {
    donorName: '',
    amount: ''
  }
}

// Validate donor name
const validateDonorName = () => {
  if (!donationForm.value.donorName.trim()) {
    formErrors.value.donorName = 'Please enter your name'
    return false
  } else {
    formErrors.value.donorName = ''
    return true
  }
}

// Validate donation amount
const validateAmount = () => {
  if (!donationForm.value.amount || donationForm.value.amount <= 0) {
    formErrors.value.amount = 'Please enter a valid donation amount'
    return false
  } else if (donationForm.value.amount < minDonationAmount.value) {
    formErrors.value.amount = `Minimum donation amount is ${charityData.value?.currency_type || 'USD'}${minDonationAmount.value.toFixed(2)}`
    return false
  } else {
    formErrors.value.amount = ''
    return true
  }
}

// Set donation amount
const setDonationAmount = (amount) => {
  donationForm.value.amount = amount
  donationForm.value.type = 'custom'
  // Clear amount validation error
  formErrors.value.amount = ''
}

// Submit donation
const submitDonation = async () => {
  if (!charityData.value) return
  
  // Validate form
  const isNameValid = validateDonorName()
  const isAmountValid = validateAmount()
  
  if (!isNameValid || !isAmountValid) {
    return
  }
  
  try {
    isSubmitting.value = true
    
    // Call API to register participant
    const response = await fetch(API_ENDPOINTS.REGISTER_PARTICIPANT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        activity_id: charityData.value.id
      })
    })
    
    if (response.ok) {
      const result = await response.json()
      
      // Update local data
      if (result.code === 200 && result.data) {
        charityData.value.participant_count = result.data.participant_count
        charityData.value.reward_havemoney = result.data.reward_havemoney
      }
      
      // Show success notification
      notificationTitle.value = 'Donation Successful'
      notificationMessage.value = `Thank you ${donationForm.value.donorName} for your generous donation of ${charityData.value.currency_type || 'USD'}${donationForm.value.amount.toFixed(2)}!`
      showNotification.value = true
      
      // Auto hide notification after 5 seconds
      setTimeout(() => {
        hideNotification()
      }, 5000)
      
      // Close form
      closeDonationForm()
    } else {
      throw new Error('Failed to process donation')
    }
  } catch (error) {
    alert('Failed to process donation. Please try again.')
  } finally {
    isSubmitting.value = false
  }
}

// Share handling
const handleShare = () => {
  // Implement share logic
}

// Close animation handling
const handleCloseAnimation = () => {

  if (isClosing.value) {
    return
  }

  isClosing.value = true


  // Use decrypted position information
  const safePosition = {
    x: position.value.x || 0,
    y: position.value.y || 0,
    width: position.value.width || 300,
    height: position.value.height || 200
  }


  // First fade out
  infoStyle.value = {
    ...infoStyle.value,
    opacity: '0',
    transition: 'opacity 0.2s ease-out'
  }

  // Then shrink back to original position
  setTimeout(() => {
    infoStyle.value = {
      position: 'fixed',
      left: `${safePosition.x}px`,
      top: `${safePosition.y}px`,
      width: `${safePosition.width}px`,
      height: `${safePosition.height}px`,
      zIndex: 50, /* Keep below header during animation */
      borderRadius: '16px',
      backgroundColor: 'var(--bg-primary, white)',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
      opacity: '0',
      transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)'
    }

  }, 200)
}

// Keyboard event handling
const handleKeyDown = (event) => {
  if (event.key === 'Escape') {
    handleCloseAnimation()
  }
}

onMounted(() => {
  fetchCharityData()
  setExpandAnimation()
  window.addEventListener('keydown', handleKeyDown)
  window.addEventListener('closeDetailAnimation', handleCloseAnimation)

  // Trigger Dock hide event
  window.dispatchEvent(new CustomEvent('hideDock'))
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown)
  window.removeEventListener('closeDetailAnimation', handleCloseAnimation)
  
  // Clear notification timer
  if (notificationTimeout.value) {
    clearTimeout(notificationTimeout.value)
  }

  // Trigger Dock show event
  window.dispatchEvent(new CustomEvent('showDock'))
})
</script>

<style scoped>
/* iOS style top notification */
.ios-notification {
  position: fixed;
  top: -100px;
  left: 50%;
  transform: translateX(-50%);
  width: 90%;
  max-width: 400px;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  border: 1px solid rgba(0, 0, 0, 0.1);
  border-radius: 20px;
  padding: 16px;
  z-index: 3000;
  transition: top 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
}

.ios-notification.show {
  top: 80px; /* 显示在状态栏下方 */
}

.notification-content {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  color: #1a202c;
}

.notification-icon {
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  background: rgba(255, 149, 0, 0.15);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ff9500;
}

.notification-text {
  flex: 1;
  min-width: 0;
}

.notification-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 4px;
  line-height: 1.2;
  color: #1a202c;
}

.notification-message {
  font-size: 14px;
  opacity: 0.8;
  line-height: 1.4;
  color: #2d3748;
}

.notification-close {
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  background: rgba(0, 0, 0, 0.05);
  border: none;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(0, 0, 0, 0.6);
  cursor: pointer;
  transition: all 0.2s ease;
}

.notification-close:hover {
  background: rgba(0, 0, 0, 0.1);
  color: rgba(0, 0, 0, 0.8);
}

/* 深色主题适配 */
[data-theme="dark"] .ios-notification {
  background: rgba(30, 41, 59, 0.95);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
}

[data-theme="dark"] .notification-content {
  color: #f8fafc;
}

[data-theme="dark"] .notification-icon {
  background: rgba(255, 149, 0, 0.2);
  color: #ff9500;
}

[data-theme="dark"] .notification-title {
  color: #f8fafc;
}

[data-theme="dark"] .notification-message {
  color: rgba(248, 250, 252, 0.9);
  opacity: 1;
}

[data-theme="dark"] .notification-close {
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.7);
}

[data-theme="dark"] .notification-close:hover {
  background: rgba(255, 255, 255, 0.2);
  color: rgba(255, 255, 255, 0.9);
}

/* Activity status banner */
.activity-status-banner {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 24px;
  margin: 20px auto 32px;
  max-width: 800px;
  border-radius: 24px;
  font-size: 16px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  transition: all 0.3s ease;
  z-index: 10;
}

.activity-status-banner:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
}

.status-icon {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}

.status-text {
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
  box-shadow: 0 6px 24px rgba(16, 185, 129, 0.4);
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
  box-shadow: 0 6px 24px rgba(239, 68, 68, 0.4);
}

/* Dark theme adaptation */
[data-theme="dark"] .status-active {
  background: linear-gradient(135deg,
    rgba(16, 185, 129, 0.8),
    rgba(5, 150, 105, 0.8));
  border: 1px solid rgba(16, 185, 129, 0.2);
}

[data-theme="dark"] .status-expired {
  background: linear-gradient(135deg,
    rgba(239, 68, 68, 0.8),
    rgba(220, 38, 38, 0.8));
  border: 1px solid rgba(239, 68, 68, 0.2);
}

.charity-detail-page {
  position: fixed;
  /* Position and size will be set dynamically by JavaScript */
  background: var(--bg-primary, white);
  color: var(--text-primary, #1a202c);
  z-index: 50; /* Lower than header (1000) and dynamic island (2000) */
  overflow: hidden;
  /* Hide scrollbars */
  scrollbar-width: none; /* Firefox */
  -ms-overflow-style: none; /* IE and Edge */
}

/* Hide scrollbars for webkit browsers */
.charity-detail-page::-webkit-scrollbar {
  display: none;
}

[data-theme="dark"] .charity-detail-page {
  background: var(--bg-primary, #0f172a);
  color: var(--text-primary, #f8fafc);
}

.charity-info {
  width: 100%;
  height: 100%;
  overflow: hidden;
  position: relative;
  background: inherit;
}


/* Detail content */
.info-content {
  width: 100%;
  height: 100%;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
}

/* Background image */
.info-background {
  position: relative;
  width: 100%;
  max-width: 800px; /* Match content area maximum width */
  margin: -80px auto 0; /* Center display, start from below header */
  height: calc(60vh + 80px); /* Add header height */
  overflow: hidden;
  border-radius: 0 0 16px 16px; /* Bottom rounded corners, consistent with content area */
}

.info-background img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center; /* Ensure image is centered */
}

.background-overlay {
  position: absolute;
  bottom: -80px; /* Adjust for header overlay */
  left: 0;
  right: 0;
  height: 280px; /* Extend to cover transition area */
  background: linear-gradient(to top, rgba(0,0,0,0.6), transparent);
  border-radius: 0 0 16px 16px; /* 匹配背景图片的圆角 */
}

/* Main information */
.info-main {
  padding: 32px;
  padding-top: 112px; /* 32px + 80px header height */
  margin-top: -120px;
  position: relative;
  z-index: 2;
  max-width: 800px; /* Limit content area maximum width */
  margin-left: auto; /* Center alignment */
  margin-right: auto; /* Center alignment */
  width: 90%; /* Leave some margin on small screens */
  min-width: 320px; /* Minimum width to ensure readability */
}

.info-header {
  text-align: center;
  margin-bottom: 32px;
}

.charity-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.charity-name {
  font-size: 28px;
  font-weight: 700;
  margin: 0 0 12px 0;
  color: var(--text-primary, inherit);
}

.charity-description {
  font-size: 16px;
  opacity: var(--text-secondary-opacity, 0.8);
  margin: 0;
  line-height: 1.5;
  color: var(--text-secondary, inherit);
}

/* Location and tag information row */
.location-tags-row {
  display: flex;
  gap: 16px;
  margin-bottom: 32px;
  justify-content: center;
  flex-wrap: wrap;
}

/* Information card basic style */
.info-card {
  flex: 1;
  min-width: 200px;
  max-width: 400px;
  padding: 16px;
  background: var(--bg-secondary, rgba(0,0,0,0.02));
  border-radius: 16px;
  border: 1px solid var(--border-primary, rgba(0,0,0,0.1));
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: all 0.2s ease;
}

.info-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.card-content {
  display: flex;
  align-items: center;
  gap: 8px;
}

.card-icon {
  color: var(--accent-primary, #0891b2);
  flex-shrink: 0;
}

.card-text {
  font-weight: 500;
  color: var(--text-secondary, inherit);
  font-size: 14px;
}

/* Location card specific style */
.location-card {
  background: linear-gradient(135deg,
    rgba(8, 145, 178, 0.05),
    rgba(8, 145, 178, 0.02));
  border-color: rgba(8, 145, 178, 0.2);
}

.location-card:hover {
  background: linear-gradient(135deg,
    rgba(8, 145, 178, 0.08),
    rgba(8, 145, 178, 0.04));
  box-shadow: 0 4px 16px rgba(8, 145, 178, 0.15);
}

/* Tag card specific style */
.tags-card {
  background: linear-gradient(135deg,
    rgba(16, 185, 129, 0.05),
    rgba(16, 185, 129, 0.02));
  border-color: rgba(16, 185, 129, 0.2);
}

.tags-card:hover {
  background: linear-gradient(135deg,
    rgba(16, 185, 129, 0.08),
    rgba(16, 185, 129, 0.04));
  box-shadow: 0 4px 16px rgba(16, 185, 129, 0.15);
}

.tags-container {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.tag-item {
  padding: 4px 8px;
  background: linear-gradient(135deg, #0891b2, #0d9488);
  color: white;
  border-radius: 8px;
  font-size: 11px;
  font-weight: 500;
  transition: all 0.2s ease;
}

.tag-item:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 6px rgba(8, 145, 178, 0.3);
}

/* Location information */
.location-info {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 16px;
  padding: 8px 16px;
  background: var(--bg-tertiary, rgba(0,0,0,0.05));
  border: 1px solid var(--border-primary, rgba(0,0,0,0.1));
  border-radius: 20px;
  color: var(--text-secondary, inherit);
  font-size: 14px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
}

.location-icon {
  color: var(--accent-primary, #0891b2);
}

.location-text {
  font-weight: 500;
}

/* Tag area */
.tags-section {
  margin-bottom: 32px;
  padding: 24px;
  background: var(--bg-secondary, rgba(0,0,0,0.02));
  border-radius: 16px;
  border: 1px solid var(--border-primary, rgba(0,0,0,0.1));
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.tags-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
}

.tags-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary, inherit);
}

.tags-icon {
  color: var(--accent-primary, #0891b2);
}

.tags-container {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag-item {
  padding: 6px 12px;
  background: linear-gradient(135deg, #0891b2, #0d9488);
  color: white;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  transition: all 0.2s ease;
}

.tag-item:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(8, 145, 178, 0.3);
}

/* Statistics data */
.info-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 32px;
}

.stat-card {
  text-align: center;
  padding: 20px;
  background: var(--bg-secondary, rgba(0,0,0,0.02));
  border-radius: 16px;
  border: 1px solid var(--border-primary, rgba(0,0,0,0.1));
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: all 0.2s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  margin-bottom: 8px;
  color: var(--text-primary, inherit);
}

.stat-label {
  font-size: 14px;
  opacity: var(--text-secondary-opacity, 0.7);
  color: var(--text-secondary, inherit);
}

/* Progress bar */
.progress-section {
  margin-bottom: 32px;
  padding: 24px;
  background: var(--bg-secondary, rgba(0,0,0,0.02));
  border-radius: 16px;
  border: 1px solid var(--border-primary, rgba(0,0,0,0.1));
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.progress-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.progress-label {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary, inherit);
}

.progress-percentage {
  font-size: 16px;
  font-weight: 700;
  color: var(--accent-color, #0891b2);
}

.progress-bar {
  width: 100%;
  height: 8px;
  background: var(--progress-bar-bg, rgba(0, 0, 0, 0.1));
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 12px;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--accent-color, #0891b2), var(--accent-color-secondary, #f97316));
  border-radius: 4px;
  transition: width 0.6s cubic-bezier(0.4, 0, 0.2, 1);
}

.progress-info {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  opacity: var(--text-secondary-opacity, 0.7);
}

.raised {
  color: var(--success-color, #10b981);
}

.goal {
  color: var(--text-secondary, inherit);
}

/* Donation amount area */
.donation-section {
  margin-bottom: 32px;
  padding: 24px;
  background: var(--bg-secondary, rgba(0,0,0,0.02));
  border-radius: 16px;
  border: 1px solid var(--border-primary, rgba(0,0,0,0.1));
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  text-align: center;
}

.donation-header {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-bottom: 20px;
}

.donation-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary, inherit);
}

.donation-icon {
  color: var(--accent-primary, #0891b2);
}

.donation-amount {
  margin-bottom: 16px;
  min-height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.amount-value {
  font-size: 32px;
  font-weight: 700;
  color: var(--accent-color, #0891b2);
  background: linear-gradient(135deg, #0891b2, #f97316);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.amount-value.large {
  font-size: 40px;
  font-weight: 800;
  text-shadow: 0 2px 4px rgba(8, 145, 178, 0.1);
}

.free-activity .free-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  background: linear-gradient(135deg, #10b981, #059669);
  color: white;
  border-radius: 24px;
  font-size: 18px;
  font-weight: 600;
  box-shadow: 0 4px 16px rgba(16, 185, 129, 0.3);
}

.free-activity .free-badge.large {
  padding: 16px 32px;
  font-size: 22px;
  font-weight: 700;
  box-shadow: 0 6px 20px rgba(16, 185, 129, 0.4);
}

/* Prominent donation area */
.donation-section.prominent {
  background: linear-gradient(135deg,
    rgba(8, 145, 178, 0.05),
    rgba(249, 115, 22, 0.05));
  border: 2px solid var(--accent-color, #0891b2);
  box-shadow: 0 8px 32px rgba(8, 145, 178, 0.15);
  position: relative;
  overflow: hidden;
}

.donation-section.prominent::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #0891b2, #f97316);
  animation: shimmer 3s ease-in-out infinite;
}

@keyframes shimmer {
  0%, 100% { opacity: 0.7; }
  50% { opacity: 1; }
}

.donation-description {
  margin: 0;
  font-size: 14px;
  color: var(--text-secondary, inherit);
  opacity: var(--text-secondary-opacity, 0.7);
  line-height: 1.4;
}

/* Badges */
.info-badges {
  display: flex;
  gap: 8px;
  justify-content: center;
  flex-wrap: wrap;
  margin-bottom: 32px;
}

.badge {
  padding: 6px 12px;
  border-radius: 16px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.4px;
}

.badge.primary {
  background: linear-gradient(135deg, #0891b2, #f97316);
  color: white;
}

.badge.secondary {
  background: rgba(8, 145, 178, 0.1);
  color: #0891b2;
  border: 1px solid rgba(8, 145, 178, 0.2);
}

/* Detailed information */
.info-details {
  margin-bottom: 32px;
  padding: 24px;
  background: var(--bg-secondary, rgba(0,0,0,0.02));
  border-radius: 16px;
  border: 1px solid var(--border-primary, rgba(0,0,0,0.1));
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.details-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 20px;
}

.details-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary, inherit);
}

.details-icon {
  color: var(--accent-primary, #0891b2);
}

.details-content {
  line-height: 1.6;
  color: var(--text-secondary, inherit);
  font-size: 15px;
}

/* 支持富文本内容 */
.details-content p {
  margin-bottom: 12px;
  line-height: 1.6;
}

.details-content p:last-child {
  margin-bottom: 0;
}

.details-content span {
  display: inline;
}

/* Action buttons */
.info-actions {
  display: flex;
  gap: 16px;
  margin-top: 32px;
}

.action-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 16px 24px;
  border-radius: 16px;
  font-size: 16px;
  font-weight: 600;
  border: none;
  cursor: pointer;
  transition: all 0.3s ease;
}

.action-btn.primary {
  background: linear-gradient(135deg, #0891b2, #f97316);
  color: white;
  box-shadow: 0 4px 16px rgba(8, 145, 178, 0.3);
}

.action-btn.primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(8, 145, 178, 0.4);
}

.action-btn.secondary {
  background: rgba(255, 255, 255, 0.8);
  color: #0891b2;
  border: 1px solid rgba(8, 145, 178, 0.2);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.action-btn.secondary:hover {
  background: rgba(255, 255, 255, 0.9);
  transform: translateY(-1px);
}


/* Close animation */
.closing {
  animation: closeInfo 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

@keyframes closeInfo {
  0% {
    opacity: 1;
  }
  100% {
    opacity: 1;
  }
}

/* Responsive design */
@media (max-width: 1200px) {
  .info-main {
    max-width: 700px;
    width: 85%;
  }

  .info-background {
    max-width: 700px;
  }
}

@media (max-width: 768px) {
  .info-main {
    padding: 24px;
    max-width: 600px;
    width: 90%;
    min-width: 300px;
  }

  .info-background {
    max-width: 600px;
  }

  .info-stats {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .location-tags-row {
    flex-direction: column;
    align-items: center;
  }

  .info-card {
    width: 100%;
    max-width: none;
  }

  .info-actions {
    flex-direction: column;
  }

  .charity-name {
    font-size: 24px;
  }
}

@media (max-width: 480px) {
  .info-main {
    padding: 20px;
    max-width: none;
    width: 95%;
    min-width: 280px;
  }

  .info-background {
    max-width: none;
    width: 95%;
  }

  .progress-section {
    padding: 20px;
  }

  .charity-name {
    font-size: 20px;
  }
}

/* Extra large screen adaptation */
@media (min-width: 1400px) {
  .info-main {
    max-width: 900px;
    width: 80%;
  }

  .info-background {
    max-width: 900px;
  }
}

/* Light mode specific styles */
[data-theme="light"] .tags-section,
[data-theme=""] .tags-section {
  background: #f8fafc;
  border-color: #e2e8f0;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06);
}

[data-theme="light"] .stat-card,
[data-theme=""] .stat-card {
  background: #ffffff;
  border-color: #e2e8f0;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06);
}

[data-theme="light"] .stat-card:hover,
[data-theme=""] .stat-card:hover {
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1), 0 2px 4px rgba(0, 0, 0, 0.06);
}

[data-theme="light"] .progress-section,
[data-theme=""] .progress-section {
  background: #f8fafc;
  border-color: #e2e8f0;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06);
}

[data-theme="light"] .info-details,
[data-theme=""] .info-details {
  background: #f8fafc;
  border-color: #e2e8f0;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06);
}

[data-theme="light"] .location-info,
[data-theme=""] .location-info {
  background: #f1f5f9;
  border-color: #e2e8f0;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}

[data-theme="light"] .donation-section,
[data-theme=""] .donation-section {
  background: #f8fafc;
  border-color: #e2e8f0;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06);
}

[data-theme="light"] .donation-section.prominent,
[data-theme=""] .donation-section.prominent {
  background: linear-gradient(135deg,
    rgba(8, 145, 178, 0.03),
    rgba(249, 115, 22, 0.03));
  border-color: #0891b2;
  box-shadow: 0 8px 32px rgba(8, 145, 178, 0.08);
}

/* Donation form modal */
.donation-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 4000;
  padding: 0;
  overflow: hidden;
  touch-action: none;
  overscroll-behavior: contain;
  scrollbar-width: none; /* Firefox */
  -ms-overflow-style: none; /* IE and Edge */
}

.donation-modal::-webkit-scrollbar {
  display: none; /* Webkit browsers */
}

.donation-form-container {
  background: var(--bg-primary, white);
  border-radius: 20px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  width: 90%;
  max-width: 500px;
  min-width: 320px;
  max-height: 90vh;
  overflow-y: auto;
  overflow-x: hidden;
  touch-action: pan-y;
  animation: modalSlideIn 0.3s ease-out;
  position: relative;
  margin: 0;
  overscroll-behavior: contain;
  scrollbar-width: none; /* Firefox */
  -ms-overflow-style: none; /* IE and Edge */
  box-sizing: border-box;
}

.donation-form-container::-webkit-scrollbar {
  display: none; /* Webkit browsers */
}

@keyframes modalSlideIn {
  from {
    opacity: 0;
    transform: translate(-50%, -50%) scale(0.9);
  }
  to {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
}

.form-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24px 24px 20px;
  border-bottom: 1px solid var(--border-primary, rgba(0,0,0,0.1));
}

.form-header h2 {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  color: var(--text-primary, inherit);
}

.close-btn {
  background: none;
  border: none;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary, inherit);
  cursor: pointer;
  transition: all 0.2s ease;
}

.close-btn:hover {
  background: var(--bg-tertiary, rgba(0,0,0,0.05));
  color: var(--text-primary, inherit);
}

.donation-form {
  padding: 24px;
}

.form-group {
  margin-bottom: 24px;
}

.form-label {
  display: block;
  margin-bottom: 8px;
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary, inherit);
}

.payment-methods {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
  gap: 12px;
}

.payment-option {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16px 12px;
  border: 2px solid var(--border-primary, rgba(0,0,0,0.1));
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.payment-option:hover {
  border-color: var(--accent-primary, #0891b2);
  background: var(--bg-secondary, rgba(0,0,0,0.02));
}

.payment-option.selected {
  border-color: var(--accent-primary, #0891b2);
  background: rgba(8, 145, 178, 0.1);
}

.payment-icon {
  width: 32px;
  height: 32px;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-tertiary, rgba(0,0,0,0.05));
  border-radius: 8px;
}

.payment-name {
  font-size: 12px;
  font-weight: 500;
  color: var(--text-secondary, inherit);
  text-align: center;
}

.form-input {
  width: 100%;
  max-width: 400px;
  padding: 12px 16px;
  border: 2px solid var(--border-primary, rgba(0,0,0,0.1));
  border-radius: 12px;
  font-size: 16px;
  background: var(--bg-primary, white);
  color: var(--text-primary, inherit);
  transition: all 0.2s ease;
  display: block;
}

.form-input:focus {
  outline: none;
  border-color: var(--accent-primary, #0891b2);
  box-shadow: 0 0 0 3px rgba(8, 145, 178, 0.1);
}

.form-input.error {
  border-color: #ef4444;
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
}

.form-error {
  margin-top: 6px;
  font-size: 14px;
  color: #ef4444;
  font-weight: 500;
}

.amount-input-container {
  position: relative;
  max-width: 400px;
  padding: 0;
}

.amount-presets {
  display: flex;
  gap: 8px;
  margin-top: 12px;
  overflow-x: auto;
  padding-bottom: 4px;
  scrollbar-width: none; /* Firefox */
  -ms-overflow-style: none; /* IE and Edge */
  overscroll-behavior-x: contain;
  touch-action: pan-x;
  max-width: 400px;
  margin: 12px auto 0;
}

.amount-presets::-webkit-scrollbar {
  display: none; /* Webkit browsers */
}

.preset-btn {
  padding: 8px 12px;
  background: var(--bg-secondary, rgba(0,0,0,0.02));
  border: 1px solid var(--border-primary, rgba(0,0,0,0.1));
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  color: var(--text-secondary, inherit);
  cursor: pointer;
  transition: all 0.2s ease;
}

.preset-btn:hover {
  background: var(--accent-primary, #0891b2);
  color: white;
  border-color: var(--accent-primary, #0891b2);
}

.form-hint {
  margin-top: 8px;
  font-size: 14px;
  color: var(--text-secondary, inherit);
  opacity: 0.7;
}

.donation-types {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.radio-option {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
}

.radio-input {
  width: 20px;
  height: 20px;
  accent-color: var(--accent-primary, #0891b2);
}

.radio-label {
  font-size: 16px;
  color: var(--text-primary, inherit);
}

.form-actions {
  display: flex;
  gap: 12px;
  margin-top: 32px;
}

.btn-primary, .btn-secondary {
  flex: 1;
  padding: 14px 20px;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.btn-primary {
  background: linear-gradient(135deg, #0891b2, #f97316);
  color: white;
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(8, 145, 178, 0.4);
}

.btn-primary:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.btn-secondary {
  background: var(--bg-secondary, rgba(0,0,0,0.02));
  color: var(--text-primary, inherit);
  border: 1px solid var(--border-primary, rgba(0,0,0,0.1));
}

.btn-secondary:hover {
  background: var(--bg-tertiary, rgba(0,0,0,0.05));
}

.loading-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top: 2px solid white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* Dark theme adaptation */
[data-theme="dark"] .donation-form-container {
  background: var(--bg-primary, #1e293b);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

[data-theme="dark"] .form-input {
  background: var(--bg-secondary, rgba(255, 255, 255, 0.05));
  border-color: rgba(255, 255, 255, 0.1);
  color: var(--text-primary, #f8fafc);
}

[data-theme="dark"] .payment-option {
  border-color: rgba(255, 255, 255, 0.1);
}

[data-theme="dark"] .payment-option:hover {
  border-color: var(--accent-primary, #0891b2);
  background: rgba(255, 255, 255, 0.05);
}

[data-theme="dark"] .payment-option.selected {
  background: rgba(8, 145, 178, 0.2);
}

[data-theme="dark"] .preset-btn {
  background: rgba(255, 255, 255, 0.05);
  border-color: rgba(255, 255, 255, 0.1);
}

[data-theme="dark"] .btn-secondary {
  background: rgba(255, 255, 255, 0.05);
  border-color: rgba(255, 255, 255, 0.1);
  color: var(--text-primary, #f8fafc);
}

[data-theme="dark"] .btn-secondary:hover {
  background: rgba(255, 255, 255, 0.1);
}

/* Responsive design */
@media (max-width: 600px) {
  .donation-modal {
    padding: 16px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  
  .donation-form-container {
    width: 90%;
    min-width: 300px;
    max-width: calc(100% - 32px);
    max-height: 85vh;
    margin: 0;
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
  }
  
  .payment-methods {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .form-actions {
    flex-direction: column;
  }
}

@media (max-height: 700px) {
  .donation-form-container {
    max-height: 95vh;
  }
}

/* Ensure form is centered on all devices */
@media (min-width: 601px) {
  .donation-form-container {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    margin: 0;
    width: 90%;
    min-width: 400px;
  }
}
</style>