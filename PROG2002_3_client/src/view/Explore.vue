<template>
  <div class="explore-page" @wheel.prevent="handleWheel" @touchstart="handleTouchStart" @touchmove="handleTouchMove" @touchend="handleTouchEnd">
    <!-- iOS Wallpaper Background -->
    <iOSWallpaper />

    <!-- Desktop Pages Container -->
    <div class="pages-container" ref="pagesContainer">
      <!-- Activity pages (multiple pages) -->
      <div
        v-for="pageNum in getActivityPagesCount()"
        :key="'activity-' + pageNum"
        class="desktop-page"
        :class="{ 'active': currentPage === pageNum - 1 }"
      >
        <div class="folders-grid">
          <Charitycard
            v-for="activity in getActivitiesForPage(pageNum - 1)"
            :key="activity.id"
            :charity-id="activity.id"
            :initial-data="mapActivityToFolder(activity)"
            class="charity-folder-item"
          />
        </div>
      </div>

      <!-- Other content pages -->
      <div
        class="desktop-page"
        :class="{ 'active': currentPage === getOtherPageIndex() }"
      >
        <div class="page-content">
          <h2>其他页面</h2>
          <p>可以添加更多页面内容</p>
        </div>
      </div>

      <!-- Settings page -->
      <div
        class="desktop-page"
        :class="{ 'active': currentPage === getSettingsPageIndex() }"
      >
        <div class="page-content">
          <h2>设置</h2>
          <p>桌面设置选项</p>
        </div>
      </div>
    </div>

    <!-- Page Dots Indicator -->
    <div class="page-dots">
      <div
        v-for="page in getTotalPagesCount()"
        :key="page"
        class="dot"
        :class="{ 'active': currentPage === page - 1 }"
        @click="switchToPage(page - 1)"
      ></div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import iOSWallpaper from '../components/iOSWallpaper.vue'
import Charitycard from '../components/Charitycard.vue'
import { API_ENDPOINTS, API_BASE_URL } from '../config/api'

// Reactive data
const currentPage = ref(0)
const activities = ref([])
const isLoading = ref(true)
const pagesContainer = ref(null)
const touchStartX = ref(0)
const touchStartY = ref(0)
const isScrolling = ref(false)
const ITEMS_PER_PAGE = 4



// Get activities for a specific page
const getActivitiesForPage = (pageIndex) => {
  const start = pageIndex * ITEMS_PER_PAGE
  const end = start + ITEMS_PER_PAGE
  return activities.value.slice(start, end)
}

// Get activities for current page (maintain backward compatibility)
const getCurrentPageActivities = () => {
  return getActivitiesForPage(currentPage.value)
}

// Get the number of activity pages
const getActivityPagesCount = () => {
  return Math.ceil(activities.value.length / ITEMS_PER_PAGE)
}

// Get the index of the other page
const getOtherPageIndex = () => {
  return getActivityPagesCount()
}

// Get the index of the settings page
const getSettingsPageIndex = () => {
  return getActivityPagesCount() + 1
}

// Calculate total pages
const getTotalPagesCount = () => {
  return getActivityPagesCount() + 2
}

// Handle image URL
const getImageUrl = (imagePath) => {
  if (!imagePath) return `https://picsum.photos/seed/charity${Date.now()}/400/300.jpg`

  // 如果已经是完整URL，直接返回
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath
  }

  // Images are stored in the frontend's public directory
  // Vite will automatically map public directory files to the root path

  return imagePath // 直接返回相对路径，如 "/uploads/20251001/xxx.jpg"
}

// Page switching
const switchToPage = (pageIndex) => {
  const maxPage = getTotalPagesCount() - 1
  if (pageIndex >= 0 && pageIndex <= maxPage) {
    currentPage.value = pageIndex
    if (pagesContainer.value) {
      pagesContainer.value.style.transform = `translateX(-${pageIndex * 100}vw)`
    }
  }
}


// Mouse wheel event handling
const handleWheel = (event) => {
  if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
    // Vertical scrolling, convert to horizontal page switching
    event.preventDefault()
    const maxPage = getTotalPagesCount() - 1
    if (event.deltaY > 0) {
      switchToPage(Math.min(currentPage.value + 1, maxPage))
    } else {
      switchToPage(Math.max(currentPage.value - 1, 0))
    }
  }
}

// Touch event handling
const handleTouchStart = (event) => {
  const touch = event.touches[0]
  touchStartX.value = touch.clientX
  touchStartY.value = touch.clientY
  isScrolling.value = false
}

const handleTouchMove = (event) => {
  if (event.touches.length !== 1) return

  const touch = event.touches[0]
  const deltaX = touch.clientX - touchStartX.value
  const deltaY = touch.clientY - touchStartY.value

  // Prevent vertical scrolling
  if (Math.abs(deltaX) > Math.abs(deltaY)) {
    event.preventDefault()

    // Real-time sliding effect
    if (pagesContainer.value) {
      const currentTransform = currentPage.value * -100
      const slidePercent = (deltaX / window.innerWidth) * 100
      pagesContainer.value.style.transform = `translateX(${currentTransform + slidePercent}vw)`
    }
  } else if (Math.abs(deltaY) > 10) {
    isScrolling.value = true
  }
}

const handleTouchEnd = (event) => {
  if (isScrolling.value) return

  const touch = event.changedTouches[0]
  const deltaX = touch.clientX - touchStartX.value
  const swipeThreshold = window.innerWidth * 0.15

  if (Math.abs(deltaX) > swipeThreshold) {
    const maxPage = getTotalPagesCount() - 1
    if (deltaX > 0) {
      switchToPage(Math.max(currentPage.value - 1, 0))
    } else {
      switchToPage(Math.min(currentPage.value + 1, maxPage))
    }
  } else {
    // Return to current page
    switchToPage(currentPage.value)
  }
}

// Convert activity data to folder format
const mapActivityToFolder = (activity) => {
  return {
    id: activity.id,
    name: activity.title || '慈善活动',
    title: activity.subtitle || activity.title || '慈善活动项目',
    description: activity.subtitle || activity.description || '帮助他人，传递温暖',
    image: getImageUrl(activity.background_image || activity.cover_image),
    icon: activity.icon || '❤️',
    raisedAmount: activity.reward_havemoney || 0,
    participants: activity.participant_count || 0,
    daysLeft: calculateDaysLeft(activity.expirationtime),
    goal: activity.goal || 100000,
    badges: generateBadges(activity),
    // Ensure expiration time fields are correctly mapped
    expirationtime: activity.expirationtime,
    expiration_time: activity.expiration_time,
    expire_time: activity.expire_time,
    end_time: activity.end_time,
    deadline: activity.deadline,
    // Map other required fields
    target_amount: activity.target_amount,
    reward_havemoney: activity.reward_havemoney,
    registration_fee: activity.registration_fee,
    participant_count: activity.participant_count
  }
}

// Calculate remaining days
const calculateDaysLeft = (endTime) => {
  if (!endTime) return 30
  const end = new Date(endTime)
  const now = new Date()
  const diffTime = end - now
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  return Math.max(0, diffDays)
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

// Get activity data
const fetchActivities = async () => {
  try {
    isLoading.value = true
    const response = await fetch(API_ENDPOINTS.GET_ACTIVITIES)

    if (response.ok) {
      const data = await response.json()
      if (data && data.code === 200) {
        activities.value = data.data || []
      } else {
        // Use mock data as fallback
        activities.value = getMockActivities()
      }
    } else {
      activities.value = getMockActivities()
    }
  } catch (error) {
    activities.value = getMockActivities()
  } finally {
    isLoading.value = false
  }
}

// Mock data as fallback
const getMockActivities = () => {
  return [
    {
      id: 1,
      title: '教育援助基金',
      description: '为贫困山区的孩子提供教育资源和机会',
      cover_image: 'https://picsum.photos/seed/education/400/300.jpg',
      icon: '📚',
      reward_havemoney: 156000,
      participant_count: 2847,
      end_time: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
      goal: 200000,
      is_hot: true,
      is_official: true
    },
    {
      id: 2,
      title: '医疗救助行动',
      description: '帮助患有重病的儿童获得及时的医疗救治',
      cover_image: 'https://picsum.photos/seed/medical/400/300.jpg',
      icon: '🏥',
      reward_havemoney: 320000,
      participant_count: 5234,
      end_time: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000).toISOString(),
      goal: 500000,
      urgency: 'urgent'
    },
    {
      id: 3,
      title: '环保绿化计划',
      description: '改善城市环境，增加绿色空间',
      cover_image: 'https://picsum.photos/seed/environment/400/300.jpg',
      icon: '🌱',
      reward_havemoney: 89000,
      participant_count: 1234,
      end_time: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      goal: 150000
    },
    {
      id: 4,
      title: '老人关怀服务',
      description: '为空巢老人提供生活照料和精神慰藉',
      cover_image: 'https://picsum.photos/seed/elderly/400/300.jpg',
      icon: '❤️',
      reward_havemoney: 234000,
      participant_count: 3456,
      end_time: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString(),
      goal: 300000,
      is_official: true
    }
  ]
}



// Lifecycle
onMounted(() => {
  fetchActivities()

  // Initialize page position
  nextTick(() => {
    switchToPage(0)
  })

  // Listen to keyboard events
  const handleKeyDown = (event) => {
    const maxPage = getTotalPagesCount() - 1
    if (event.key === 'ArrowLeft') {
      switchToPage(Math.max(currentPage.value - 1, 0))
    } else if (event.key === 'ArrowRight') {
      switchToPage(Math.min(currentPage.value + 1, maxPage))
    }
  }

  window.addEventListener('keydown', handleKeyDown)
  

  onUnmounted(() => {
    window.removeEventListener('keydown', handleKeyDown)
  })
})
</script>

<style scoped>
.explore-page {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  user-select: none;
  -webkit-user-select: none;
  isolation: isolate;
}

/* Pages Container */
.pages-container {
  position: relative;
  width: max-content;
  height: 100vh;
  display: flex;
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  will-change: transform;
}

/* Desktop Pages */
.desktop-page {
  width: 100vw;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

/* Folders Grid */
.folders-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 24px;
  padding: 32px;
  width: 100%;
  max-width: 1400px;
  align-content: start;
}

.charity-folder-item {
  min-height: auto;
}

/* Page Content */
.page-content {
  text-align: center;
  color: var(--text-primary, #1f2937);
}

[data-theme="dark"] .page-content {
  color: var(--text-primary, #f8fafc);
}

.page-content h2 {
  font-size: 2rem;
  font-weight: 600;
  margin-bottom: 16px;
}

.page-content p {
  font-size: 1.1rem;
  opacity: 0.7;
}

/* No Results Message */
.no-results {
  grid-column: 1 / -1;
  text-align: center;
  padding: 60px 20px;
  color: var(--text-primary, #1f2937);
}

[data-theme="dark"] .no-results {
  color: var(--text-primary, #f8fafc);
}

.no-results h3 {
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 12px;
  opacity: 0.8;
}

.no-results p {
  font-size: 1rem;
  opacity: 0.6;
}

/* No Results Message */
.no-results {
  grid-column: 1 / -1;
  text-align: center;
  padding: 60px 20px;
  color: var(--text-primary, #1f2937);
}

[data-theme="dark"] .no-results {
  color: var(--text-primary, #f8fafc);
}

.no-results h3 {
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 12px;
  opacity: 0.8;
}

.no-results p {
  font-size: 1rem;
  opacity: 0.6;
}

/* Page Dots */
.page-dots {
  position: fixed;
  bottom: 160px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 12px;
  z-index: 100;
  padding: 12px 20px;
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 24px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

[data-theme="dark"] .page-dots {
  background: rgba(30, 41, 59, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: rgba(99, 102, 241, 0.3);
  cursor: pointer;
  transition: all 0.3s ease;
}

.dot.active {
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  width: 24px;
  border-radius: 4px;
}

.dot:hover:not(.active) {
  background: rgba(99, 102, 241, 0.6);
  transform: scale(1.2);
}

/* Loading State */
.loading-spinner {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 1000;
}

.loading-spinner::after {
  content: '';
  display: block;
  width: 40px;
  height: 40px;
  border: 4px solid rgba(99, 102, 241, 0.2);
  border-top: 4px solid #6366f1;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* iOS-style animations */
@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateX(20px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.charity-folder-item {
  animation: slideIn 0.5s ease-out backwards;
}

.charity-folder-item:nth-child(1) { animation-delay: 0.1s; }
.charity-folder-item:nth-child(2) { animation-delay: 0.2s; }
.charity-folder-item:nth-child(3) { animation-delay: 0.3s; }
.charity-folder-item:nth-child(4) { animation-delay: 0.4s; }

/* Responsive Design */
@media (max-width: 1024px) {
  .folders-grid {
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 24px;
    padding: 32px;
  }
}

@media (max-width: 768px) {
  .folders-grid {
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 20px;
    padding: 24px;
  }

  .page-dots {
    bottom: 140px;
  }
}

@media (max-width: 480px) {
  .folders-grid {
    grid-template-columns: 1fr;
    gap: 16px;
    padding: 20px;
  }

  .charity-folder-item {
    min-height: 200px;
  }

  .page-dots {
    bottom: 120px;
  }

  .page-content h2 {
    font-size: 1.5rem;
  }

  .page-content p {
    font-size: 1rem;
  }
}

/* Hide scrollbar */
.pages-container::-webkit-scrollbar {
  display: none;
}

.pages-container {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>