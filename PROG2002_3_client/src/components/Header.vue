<template>
  <!-- iOS style top status bar -->
  <div class="ios-status-bar" v-bind="$attrs">
    <!-- Left side: app name -->
    <div class="status-left">
      <span class="app-name">Charity Center</span>
    </div>

    <div class="status-center"></div>

    <div class="status-right">

      <div class="time-display">{{ currentTime }}</div>
      

      <div class="status-icon">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M5 12.55a11 11 0 0 1 14.08 0M8.53 16.11a6 6 0 0 1 6.95 0M12 20.01h.01"
                stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>


      <div class="status-icon">
        <a href="https://github.com" target="_blank" rel="noopener noreferrer" class="github-link">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.605-.015 2.896-.015 3.286 0 .315.21.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
          </svg>
        </a>
      </div>


      <div class="status-icon">
        <svg width="20" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="2" y="7" width="18" height="10" rx="2" stroke="currentColor" stroke-width="2"/>
          <rect x="20" y="10" width="2" height="4" rx="1" fill="currentColor"/>
          <rect x="4" y="9" width="10" height="6" rx="1" fill="currentColor"/>
        </svg>
      </div>
    </div>
  </div>


  <div class="dynamic-island"
       :class="{
         'compact': !isPlayerExpanded && !isDetailOpen,
         'expanded': isPlayerExpanded,
         'detail-mode': isDetailOpen && !isPlayerExpanded,
         'splitting': showSplitAnimation,
         'merging': showMergeAnimation
       }"
       @click="!isDetailOpen ? togglePlayer() : (isPlayerExpanded ? closePlayer() : closeDetail())">
    <transition name="player-state" mode="out-in">

      <div v-if="!isPlayerExpanded && !isDetailOpen" key="compact" class="compact-player">
        <div class="island-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24">
            <path fill="currentColor" fill-opacity="0" stroke="currentColor" stroke-dasharray="32" stroke-dashoffset="32" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" data-swindex="0" d="M12 3L9.65 8.76L3.44 9.22L8.2 13.24L6.71 19.28L12 16M12 3L14.35 8.76L20.56 9.22L15.8 13.24L17.29 19.28L12 16">
              <animate fill="freeze" attributeName="stroke-dashoffset" dur="0.5s" values="32;0"></animate>
              <animate fill="freeze" attributeName="fill-opacity" begin="0.5s" dur="0.5s" values="0;1"></animate>
              <animate attributeName="d" dur="1.5s" repeatCount="indefinite" values="M12 3L9.65 8.76L3.44 9.22L8.2 13.24L6.71 19.28L12 16M12 3L14.35 8.76L20.56 9.22L15.8 13.24L17.29 19.28L12 16;M12 7L10.82 10.38L7.24 10.45L10.1 12.62L9.06 16.05L12 14M12 7L13.18 10.38L16.76 10.45L13.9 12.62L14.94 16.05L12 14;M12 3L9.65 8.76L3.44 9.22L8.2 13.24L6.71 19.28L12 16M12 3L14.35 8.76L20.56 9.22L15.8 13.24L17.29 19.28L12 16"></animate>
            </path>
          </svg>
        </div>
        <div class="island-text">
          <span class="island-title">Quick Actions</span>
        </div>
      </div>


      <div v-else-if="isDetailOpen && !isPlayerExpanded" key="detail-close" class="detail-close-player">

        <div class="island-bump"
             :class="{
               'splitting': showSplitAnimation,
               'merging': showMergeAnimation
             }"></div>

        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none">
          <path d="M6 18L18 6M6 6l12 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <span>Close</span>
      </div>



      <div v-else key="expanded" class="expanded-player">

        <transition name="search-mode" mode="out-in">
          <div v-if="isSearchMode" class="search-mode" key="search">
            <div class="search-content">
              <div class="search-input-group">
                <!-- Vue DatePicker component -->
                <div class="vue-datepicker-container" @click.stop>
                  <VueDatePicker v-model="dateQuery" :enable-time-picker="false" placeholder="Select date..."
                    format="yyyy-MM-dd" :dark="true" :clearable="true" :close-on-scroll="false" :auto-apply="true"
                    class="custom-datepicker">
                    <template #input-icon>
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24">
                        <g fill="none">
                          <path fill="currentColor" fill-rule="evenodd"
                            d="M7 4.018c-.54.023-.928.074-1.271.19a4 4 0 0 0-2.522 2.52C3 7.349 3 8.115 3 9.649c0 .095 0 .143.013.181a.25.25 0 0 0 .158.158c.038.013.086.013.182.013h17.294c.096 0 .144 0 .182-.013a.25.25 0 0 0 .158-.158C21 9.791 21 9.743 21 9.647c0-1.533 0-2.3-.207-2.918a4 4 0 0 0-2.522-2.522c-.343-.115-.732-.166-1.271-.189V6.5a1.5 1.5 0 0 1-3 0V4h-4v2.5a1.5 1.5 0 1 1-3 0z"
                            clip-rule="evenodd"></path>
                          <path fill="currentColor" fill-opacity=".25"
                            d="M3 11.5c0-.236 0-.354.073-.427C3.146 11 3.264 11 3.5 11h17c.236 0 .354 0 .427.073c.073.073.073.191.073.427v.5c0 3.771 0 5.657-1.172 6.828C18.657 20 16.771 20 13 20h-2c-3.771 0-5.657 0-6.828-1.172C3 17.657 3 15.771 3 12z">
                          </path>
                          <path stroke="currentColor" stroke-linecap="round" d="M8.5 2.5v4m7-4v4"></path>
                        </g>
                      </svg>
                    </template>
                  </VueDatePicker>
                </div>
                <div class="search-row">

                <div class="input-with-icon tag-input">
                  <svg class="input-icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24">
                    <path fill="currentColor"
                      d="M4.728 16.137c-1.545-1.546-2.318-2.318-2.605-3.321c-.288-1.003-.042-2.068.45-4.197l.283-1.228c.413-1.792.62-2.688 1.233-3.302c.614-.613 1.51-.82 3.302-1.233l1.228-.284c2.13-.491 3.194-.737 4.197-.45c1.003.288 1.775 1.061 3.32 2.606l1.83 1.83C20.657 9.248 22 10.592 22 12.262c0 1.671-1.344 3.015-4.033 5.704c-2.69 2.69-4.034 4.034-5.705 4.034c-1.67 0-3.015-1.344-5.704-4.033z"
                      opacity=".5"></path>
                    <path fill="currentColor"
                      d="M10.124 7.271a2.017 2.017 0 1 1-2.853 2.852a2.017 2.017 0 0 1 2.853-2.852m8.927 4.78l-6.979 6.98a.75.75 0 1 1-1.06-1.06l6.979-6.98a.75.75 0 1 1 1.06 1.06">
                    </path>
                  </svg>
                  <input v-model="tagQuery" type="text" placeholder="Enter tag..." class="search-input has-icon"
                    @click.stop />
                </div>

                <div class="input-with-icon address-input">
                  <svg class="input-icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24">
                    <path fill="currentColor"
                      d="M9 13h2v-2.75h2V13h2V8.25l-3-2l-3 2zm3 8.325q-.35 0-.7-.125t-.625-.375Q9.05 19.325 7.8 17.9t-2.087-2.762t-1.275-2.575T4 10.2q0-3.75 2.413-5.975T12 2t5.588 2.225T20 10.2q0 1.125-.437 2.363t-1.275 2.575T16.2 17.9t-2.875 2.925q-.275.25-.625.375t-.7.125">
                    </path>
                  </svg>
                  <input v-model="addressQuery" type="text" placeholder="Enter address..." class="search-input has-icon"
                    @click.stop @keyup.enter="performSearch" />
                </div>
                </div>
              </div>
              <div class="search-side-buttons">
                <button class="back-btn" @click.stop="exitSearchMode">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24">
                    <g fill="none" stroke="currentColor" stroke-dasharray="22" stroke-dashoffset="22"
                      stroke-linecap="round" stroke-width="2" data-swindex="0">
                      <path d="M19 5L5 19">
                        <animate fill="freeze" attributeName="stroke-dashoffset" begin="0.3s" dur="0.3s" values="22;0">
                        </animate>
                      </path>
                      <path d="M5 5L19 19">
                        <animate fill="freeze" attributeName="stroke-dashoffset" dur="0.3s" values="22;0"></animate>
                      </path>
                    </g>
                  </svg>
                </button>
                <button class="search-confirm-btn" @click.stop="performSearch">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24">
                    <g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2" data-swindex="0">
                      <path stroke-dasharray="16" stroke-dashoffset="16" d="M10.5 13.5L3 21">
                        <animate fill="freeze" attributeName="stroke-dashoffset" begin="0.4s" dur="0.2s" values="16;0">
                        </animate>
                      </path>
                      <path stroke-dasharray="40" stroke-dashoffset="40"
                        d="M10.7574 13.2426C8.41421 10.8995 8.41421 7.10051 10.7574 4.75736C13.1005 2.41421 16.8995 2.41421 19.2426 4.75736C21.5858 7.10051 21.5858 10.8995 19.2426 13.2426C16.8995 15.5858 13.1005 15.5858 10.7574 13.2426Z">
                        <animate fill="freeze" attributeName="stroke-dashoffset" dur="0.4s" values="40;0"></animate>
                      </path>
                    </g>
                  </svg>
                </button>
              </div>
            </div>
          </div>

  
          <div v-else class="normal-mode" key="normal">
            <div class="album-cover">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" data-swindex="0"><path stroke-dasharray="64" stroke-dashoffset="64" d="M8 3C8.5 3 10.5 7.5 10.5 8C10.5 9 9 10 8.5 11C8 12 9 13 10 14C10.3943 14.3943 12 16 13 15.5C14 15 15 13.5 16 13.5C16.5 13.5 21 15.5 21 16C21 18 19.5 19.5 18 20C16.5 20.5 15.5 20.5 13.5 20C11.5 19.5 10 19 7.5 16.5C5 14 4.5 12.5 4 10.5C3.5 8.5 3.5 7.5 4 6C4.5 4.5 6 3 8 3Z"><animate fill="freeze" attributeName="stroke-dashoffset" dur="0.6s" values="64;0"></animate><animateTransform attributeName="transform" begin="0.6s;lineMdPhoneCallLoop0.begin+2.6s" dur="0.5s" type="rotate" values="0 12 12;15 12 12;0 12 12;-12 12 12;0 12 12;12 12 12;0 12 12;-15 12 12;0 12 12"></animateTransform></path><path stroke-dasharray="4" stroke-dashoffset="4" d="M14 7.04404C14.6608 7.34734 15.2571 7.76718 15.7624 8.27723M16.956 10C16.6606 9.35636 16.2546 8.77401 15.7624 8.27723" opacity="0"><set id="lineMdPhoneCallLoop0" attributeName="opacity" begin="0.7s;lineMdPhoneCallLoop0.begin+2.7s" to="1"></set><animate fill="freeze" attributeName="stroke-dashoffset" begin="0.7s;lineMdPhoneCallLoop0.begin+2.7s" dur="0.2s" values="4;8"></animate><animate fill="freeze" attributeName="stroke-dashoffset" begin="1.3s;lineMdPhoneCallLoop0.begin+3.3s" dur="0.3s" values="0;4"></animate><set attributeName="opacity" begin="1.6s;lineMdPhoneCallLoop0.begin+3.6s" to="0"></set></path><path stroke-dasharray="10" stroke-dashoffset="10" d="M20.748 9C20.3874 7.59926 19.6571 6.347 18.6672 5.3535M15 3.25203C16.4105 3.61507 17.6704 4.3531 18.6672 5.3535" opacity="0"><set attributeName="opacity" begin="1s;lineMdPhoneCallLoop0.begin+3s" to="1"></set><animate fill="freeze" attributeName="stroke-dashoffset" begin="1s;lineMdPhoneCallLoop0.begin+3s" dur="0.2s" values="10;20"></animate><animate fill="freeze" attributeName="stroke-dashoffset" begin="1.5s;lineMdPhoneCallLoop0.begin+3.5s" dur="0.3s" values="0;10"></animate><set attributeName="opacity" begin="1.8s;lineMdPhoneCallLoop0.begin+3.8s" to="0"></set></path></g></svg>
            </div>
            <div class="song-info">
              <div class="song-title">Charity Platform</div>
              <div class="song-artist">Connecting kindness, spreading hope</div>
            </div>

            <div class="controls">
              <button class="control-btn skip-prev" @click.stop="toggleTheme">
       
                <svg v-if="!isDark" width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" stroke="currentColor" stroke-width="2"
                    stroke-linecap="round" stroke-linejoin="round" />
                </svg>
                <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="12" cy="12" r="5" stroke="currentColor" stroke-width="2"/>
                  <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"
                    stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                </svg>
              </button>
              <button class="control-btn play-pause" @click.stop="showRegistrationNotification">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M3 12h18M3 6h18M3 18h18" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
                </svg>
              </button>
              <button class="control-btn skip-next" @click.stop="search">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" stroke="currentColor" stroke-width="2"
                    stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </button>
            </div>
            </div>
        </transition>
      </div>
    </transition>
  </div>


  <Transition name="split-button" appear>
    <div v-if="isDetailOpen && isSplitButtonVisible"
         class="split-action-button"
         :class="{
           'animating': showSplitAnimation,
           'merging': showMergeAnimation
         }"
         @click.stop="handleSplitAction">
      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2L9.65 7.76L3.44 8.22L8.2 12.24L6.71 18.28L12 15L17.29 18.28L15.8 12.24L20.56 8.22L14.35 7.76L12 2Z"/>
      </svg>
    </div>
  </Transition>

  

  <div v-if="isPlayerExpanded" class="player-backdrop" @click.stop="closePlayer"></div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed, watch, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { isDark, toggleTheme } from '../stores/theme.js'
import { useDynamicIslandStore } from '../stores/dynamicIsland.js'


const currentTime = ref('')
let timeInterval = null

const updateTime = () => {
  const now = new Date()

  const hours = now.getHours().toString().padStart(2, '0')
  const minutes = now.getMinutes().toString().padStart(2, '0')
  currentTime.value = `${hours}:${minutes}`
}


defineOptions({
  inheritAttrs: false
})
import VueDatePicker from '@vuepic/vue-datepicker'
import '@vuepic/vue-datepicker/dist/main.css'


const route = useRoute()
const router = useRouter()
const dynamicIslandStore = useDynamicIslandStore()

const isPlayerExpanded = computed(() => dynamicIslandStore.isPlayerExpanded)
const isDetailOpen = computed(() => dynamicIslandStore.isDetailOpen)
const isSearchMode = computed(() => dynamicIslandStore.isSearchMode)
const dateQuery = computed({
  get: () => dynamicIslandStore.dateQuery,
  set: (value) => dynamicIslandStore.dateQuery = value
})
const tagQuery = computed({
  get: () => dynamicIslandStore.tagQuery,
  set: (value) => dynamicIslandStore.tagQuery = value
})
const addressQuery = computed({
  get: () => dynamicIslandStore.addressQuery,
  set: (value) => dynamicIslandStore.addressQuery = value
})
const showSplitAnimation = computed(() => dynamicIslandStore.showSplitAnimation)
const showMergeAnimation = computed(() => dynamicIslandStore.showMergeAnimation)
const isSplitButtonVisible = computed(() => dynamicIslandStore.isSplitButtonVisible)
const isAnimating = computed(() => dynamicIslandStore.isAnimating)


const togglePlayer = () => dynamicIslandStore.togglePlayer()

const closePlayer = () => {
  dynamicIslandStore.closePlayer()
}


const navigate = (route) => {
  // In a real application, you can use route navigation here
  // router.push(`/${route}`)
}



const expandNav = () => {
  showRegistrationNotification()
}


const showRegistrationNotification = () => {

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
        <div class="notification-message">User registration has not been opened yet and will be enabled in the next version</div>
      </div>
      <button class="notification-close">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <path d="M6 6l12 12M6 18L18 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>
    </div>
  `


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
      backdrop-filter: blur(20px) saturate(180%);
      -webkit-backdrop-filter: blur(20px) saturate(180%);
      border: 1px solid rgba(255, 255, 255, 0.3);
      border-radius: 16px;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
      padding: 16px;
      z-index: 9999;
      transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      opacity: 0;
    }

    .ios-notification.show {
      top: 80px;
      opacity: 1;
    }

    .notification-content {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .notification-icon {
      flex-shrink: 0;
      width: 40px;
      height: 40px;
      background: rgba(255, 149, 0, 0.1);
      border-radius: 50%;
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
      color: #1f2937;
      margin-bottom: 4px;
    }

    .notification-message {
      font-size: 14px;
      color: #6b7280;
      line-height: 1.4;
    }

    .notification-close {
      flex-shrink: 0;
      width: 32px;
      height: 32px;
      background: rgba(0, 0, 0, 0.05);
      border: none;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      color: #6b7280;
      transition: all 0.2s ease;
    }

    .notification-close:hover {
      background: rgba(0, 0, 0, 0.1);
      color: #374151;
    }

    /* Dark theme adaptation */
    [data-theme="dark"] .ios-notification {
      background: rgba(30, 41, 59, 0.95);
      border: 1px solid rgba(255, 255, 255, 0.2);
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
      color: rgba(248, 250, 252, 0.8);
    }

    [data-theme="dark"] .notification-close:hover {
      background: rgba(255, 255, 255, 0.2);
      color: #f8fafc;
    }
  `

  document.head.appendChild(style)
  document.body.appendChild(notification)


  setTimeout(() => {
    notification.classList.add('show')
  }, 100)

  const closeBtn = notification.querySelector('.notification-close')
  closeBtn.addEventListener('click', () => {
    hideNotification()
  })


  const hideNotification = () => {
    notification.classList.remove('show')
    setTimeout(() => {
      if (document.body.contains(notification)) {
        document.body.removeChild(notification)
      }
      if (document.head.contains(style)) {
        document.head.removeChild(style)
      }
    }, 400)
  }

  setTimeout(() => {
    hideNotification()
  }, 5000)
}


const search = () => {
  dynamicIslandStore.toggleSearchMode()
}


const performSearch = async () => {
  const result = await dynamicIslandStore.performSearch()
  
  if (result && result.success) {

    window.dispatchEvent(new CustomEvent('searchResults', {
      detail: {
        results: result.data,
        params: result.params
      }
    }))
    

  } else if (result && !result.success) {

  }
}


const exitSearchMode = () => {
  dynamicIslandStore.exitSearchMode()
}


const handleSplitAction = (event) => {
 
  event.stopPropagation()


  dynamicIslandStore.handleSplitAction()
}


const closeDetail = () => {

  window.dispatchEvent(new CustomEvent('closeDetailAnimation'))


  dynamicIslandStore.leaveDetailMode()


  setTimeout(() => {
    router.push({ name: 'Index' })
  }, 500) 
}


let lastProcessedRoute = null

watch(route, (newRoute, oldRoute) => {

  const routeKey = `${newRoute.name}-${newRoute.params.id}-${newRoute.query.pos}`



  if (lastProcessedRoute === routeKey) {
    return
  }

  lastProcessedRoute = routeKey

  if (newRoute.name === 'CharityDetail') {

    if (oldRoute?.name !== 'CharityDetail') {
    }

    const detailId = newRoute.params.id
    const encryptedPosition = newRoute.query.pos || null

    dynamicIslandStore.enterDetailMode(detailId, encryptedPosition)
  } else if (oldRoute?.name === 'CharityDetail' && newRoute.name !== 'CharityDetail') {

    lastProcessedRoute = null 

  }
}, { immediate: true })



const handleClickOutside = (event) => {
  const dynamicIsland = event.target.closest('.dynamic-island')
  const splitButton = event.target.closest('.split-action-button')
  const detailPage = event.target.closest('.charity-detail-page')



  if (isAnimating.value) {
    return
  }

  
  if (dynamicIsland || splitButton) {
    return
  }

  // 优先处理：如果灵动岛展开，点击空白处只关闭展开的灵动岛
  if (isPlayerExpanded.value) {
    closePlayer()
    return
  }

  // 次级处理：如果在详情页模式下且灵动岛未展开，关闭整个详情页
  if (isDetailOpen.value && !detailPage) {
    closeDetail()
  }
}

// 组件生命周期
onMounted(() => {
  document.addEventListener('click', handleClickOutside)

  // 初始化时间显示
  updateTime()
  // 每秒更新时间
  timeInterval = setInterval(updateTime, 1000)

  // 检查当前路由，如果已经在详情页，使用store处理
  if (route.name === 'CharityDetail') {
    const detailId = route.params.id
    const encryptedPosition = route.query.pos || null
    dynamicIslandStore.enterDetailMode(detailId, encryptedPosition)
  }
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
  // 清理时间更新定时器
  if (timeInterval) {
    clearInterval(timeInterval)
  }
})
</script>

<style scoped>
/* iOS style top status bar - liquid glass style */
.ios-status-bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 64px;
  background: linear-gradient(135deg,
    rgba(245, 247, 250, 0.6) 0%,
    rgba(195, 207, 226, 0.6) 100%);
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1),
              0 2px 8px rgba(0, 0, 0, 0.05),
              inset 0 1px 0 rgba(255, 255, 255, 0.3);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  z-index: 1000;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

/* Left side app name */
.status-left {
  display: flex;
  align-items: center;
  flex: 1;
}

.app-name {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  letter-spacing: -0.5px;
}

/* Center area - reserve space for Dynamic Island */
.status-center {
  flex: 2;
  position: relative;
}

/* Right side status icons */
.status-right {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
  justify-content: flex-end;
}

.time-display {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  letter-spacing: -0.5px;
  font-variant-numeric: tabular-nums;
  /* Use monospace font for time display to prevent jumping */
  margin-right: 12px;
}

/* Dynamic Island - floating independently above the status bar - liquid glass style */
.dynamic-island {
  position: fixed;
  left: 50%;
  top: 20px;
  transform: translateX(-50%);
  background: linear-gradient(135deg,
    rgba(255, 255, 255, 0.8) 0%,
    rgba(240, 244, 248, 0.8) 50%,
    rgba(230, 240, 250, 0.8) 100%);
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 16px 48px rgba(0, 0, 0, 0.12),
              0 4px 16px rgba(0, 0, 0, 0.08),
              0 2px 8px rgba(0, 0, 0, 0.04),
              inset 0 1px 0 rgba(255, 255, 255, 0.6),
              inset 0 -1px 0 rgba(0, 0, 0, 0.1);
  z-index: 2000;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  will-change: width, height, border-radius, top;
}

/* Dynamic Island compact state */
.dynamic-island.compact {
  border-radius: 20px;
  height: 36px;
  width: 140px;
  max-width: 140px;
  padding: 0 16px;
  cursor: pointer;
}

/* Dynamic Island expanded state */
.dynamic-island.expanded {
  border-radius: 16px;
  width: 320px;
  max-width: 320px;
  min-width: 140px;
  height: 120px;
  padding: 16px 20px;
  top: 12px;
}

/* Dynamic Island detail page mode - maintain compact mode style, add close function */
.dynamic-island.detail-mode {
  /* Maintain the same size and position as compact mode */
  border-radius: 20px;
  height: 36px;
  width: 140px;
  max-width: 140px;
  padding: 0 16px;
  top: 20px;
  transform: translateX(-50%);

  /* Display close button content style */
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

/* Detail page close button content style */
.detail-close-player {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 100%;
  height: 100%;
}

/* Dynamic Island split animation state */
.dynamic-island.splitting {
  animation: islandSplitPulse 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

/* Dynamic Island merge animation state */
.dynamic-island.merging {
  animation: islandMergePulse 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

/* Dynamic Island left side bump effect */
.island-bump {
  position: absolute;
  left: -18px;
  top: 50%;
  transform: translateY(-50%);
  width: 0;
  height: 36px;
  background: linear-gradient(135deg,
    rgba(255, 255, 255, 0.8) 0%,
    rgba(240, 244, 248, 0.8) 50%,
    rgba(230, 240, 250, 0.8) 100%);
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 18px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08),
              0 2px 8px rgba(0, 0, 0, 0.04),
              inset 0 1px 0 rgba(255, 255, 255, 0.4);
  z-index: 1999;
  opacity: 0;
  transition: all 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

/* Bump split animation */
.island-bump.splitting {
  animation: islandBumpAnimation 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

/* Bump merge animation */
.island-bump.merging {
  animation: islandBumpMergeAnimation 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

/* Bump in dark mode */
[data-theme="dark"] .island-bump {
  background: linear-gradient(135deg,
    rgba(30, 41, 59, 0.8) 0%,
    rgba(15, 23, 42, 0.8) 50%,
    rgba(30, 41, 59, 0.8) 100%);
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15),
              0 2px 8px rgba(0, 0, 0, 0.08),
              inset 0 1px 0 rgba(255, 255, 255, 0.1);
}

/* Detail page close button hover effect - maintain size and position */
.dynamic-island.detail-mode:hover {
  background: rgba(255, 255, 255, 1);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
}

/* Compact state content */
.compact-player {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
}

.island-icon {
  color: var(--accent-primary);
  display: flex;
  align-items: center;
  justify-content: center;
}

.island-text {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.island-title {
  font-size: 11px;
  font-weight: 500;
  color: var(--text-primary);
  white-space: nowrap;
}

.status-icon {
  color: var(--text-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 6px;
  backdrop-filter: blur(10px);
}

.status-icon:hover {
  color: var(--accent-primary);
  transform: scale(1.1);
  background: rgba(255, 255, 255, 0.2);
}

.github-link {
  color: inherit;
  text-decoration: none;
  transition: all 0.2s ease;
}

.github-link:hover {
  color: var(--accent-primary);
}

/* Dark mode adaptation */
[data-theme="dark"] .ios-status-bar {
  background: linear-gradient(135deg,
    rgba(30, 41, 59, 0.6) 0%,
    rgba(15, 23, 42, 0.6) 50%,
    rgba(30, 41, 59, 0.6) 100%);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3),
              0 2px 8px rgba(0, 0, 0, 0.2),
              inset 0 1px 0 rgba(255, 255, 255, 0.1);
}

[data-theme="dark"] .dynamic-island {
  background: linear-gradient(135deg,
    rgba(30, 41, 59, 0.8) 0%,
    rgba(15, 23, 42, 0.8) 50%,
    rgba(30, 41, 59, 0.8) 100%);
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 16px 48px rgba(0, 0, 0, 0.4),
              0 4px 16px rgba(0, 0, 0, 0.3),
              0 2px 8px rgba(0, 0, 0, 0.2),
              inset 0 1px 0 rgba(255, 255, 255, 0.2),
              inset 0 -1px 0 rgba(0, 0, 0, 0.3);
}

/* Split button in dark mode - consistent with Dynamic Island liquid glass style */
[data-theme="dark"] .split-action-button {
  background: linear-gradient(135deg,
    rgba(30, 41, 59, 0.8) 0%,
    rgba(15, 23, 42, 0.8) 50%,
    rgba(30, 41, 59, 0.8) 100%);
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 16px 48px rgba(0, 0, 0, 0.4),
              0 4px 16px rgba(0, 0, 0, 0.3),
              0 2px 8px rgba(0, 0, 0, 0.2),
              inset 0 1px 0 rgba(255, 255, 255, 0.2),
              inset 0 -1px 0 rgba(0, 0, 0, 0.3);
  color: #f8fafc;
}

[data-theme="dark"] .split-action-button:not(.animating):hover {
  background: linear-gradient(135deg,
    rgba(30, 41, 59, 0.95) 0%,
    rgba(15, 23, 42, 0.95) 50%,
    rgba(30, 41, 59, 0.95) 100%);
  backdrop-filter: blur(25px) saturate(200%);
  -webkit-backdrop-filter: blur(25px) saturate(200%);
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 20px 64px rgba(0, 0, 0, 0.5),
              0 8px 32px rgba(0, 0, 0, 0.4),
              0 4px 16px rgba(0, 0, 0, 0.3),
              inset 0 1px 0 rgba(255, 255, 255, 0.4),
              inset 0 -1px 0 rgba(0, 0, 0, 0.2);
}

/* Detail page close button in dark mode */
[data-theme="dark"] .dynamic-island.detail-mode {
  background: rgba(30, 41, 59, 0.9);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: #f8fafc;
}

[data-theme="dark"] .dynamic-island.detail-mode:hover {
  background: rgba(30, 41, 59, 1);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
}


[data-theme="dark"] .status-icon {
  background: rgba(255, 255, 255, 0.05);
}

[data-theme="dark"] .status-icon:hover {
  background: rgba(255, 255, 255, 0.1);
}

/* Player state transition animation */
.player-state-enter-active,
.player-state-leave-active {
  transition: opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1),
    transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.player-state-enter-from {
  opacity: 0;
  transform: scale(0.95);
}

.player-state-leave-to {
  opacity: 0;
  transform: scale(0.95);
}

/* Split button transition animation */
.split-button-enter-active {
  animation: splitCircleAnimation 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.split-button-leave-active {
  animation: splitCircleAnimation 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94) reverse;
}


/* Search mode transition animation */
.search-mode-enter-active,
.search-mode-leave-active {
  transition: all 0.3s ease;
}

.search-mode-enter-from {
  opacity: 0;
  transform: translateY(20px);
}

.search-mode-leave-to {
  opacity: 0;
  transform: translateY(-20px);
}

.header-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
}


/* Dynamic Island style - expanded state */
.dynamic-island.expanded {
  top: 12px;
  border-radius: 30px;
  width: 90%;
  max-width: 480px;
  min-width: 160px;
  height: 100px;
  padding: 10px 18px;
  box-shadow: 0 16px 48px rgba(0, 0, 0, 0.4), 
              0 0 0 1px rgba(255, 255, 255, 0.08),
              inset 0 1px 0 rgba(255, 255, 255, 0.1);
  /* Enhanced shadow and inner glow effect for expanded state */
  backdrop-filter: blur(24px) saturate(200%);
  /* Enhanced blur effect when expanded */
  -webkit-backdrop-filter: blur(24px) saturate(200%);
  overflow: visible;
  /* Allow date picker popup to display */
}

/* Compact state */
.compact-player {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 0 16px;
  width: 100%;
}

/* Split small circular action button - liquid glass style, completely consistent with Dynamic Island */
.split-action-button {
  position: fixed;
  left: 50%;
  top: 20px;
  /* Initial position: start from outside the left edge of Dynamic Island */
  transform: translateX(-88px) translateY(0) scale(0);
  width: 36px;
  height: 36px;
  border-radius: 50%;
  /* Completely match Dynamic Island liquid glass style */
  background: linear-gradient(135deg,
    rgba(255, 255, 255, 0.8) 0%,
    rgba(240, 244, 248, 0.8) 50%,
    rgba(230, 240, 250, 0.8) 100%);
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 16px 48px rgba(0, 0, 0, 0.12),
              0 4px 16px rgba(0, 0, 0, 0.08),
              0 2px 8px rgba(0, 0, 0, 0.04),
              inset 0 1px 0 rgba(255, 255, 255, 0.6),
              inset 0 -1px 0 rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-primary);
  pointer-events: auto;
  cursor: pointer;
  opacity: 0;
  z-index: 2000;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  /* Set transform origin to right center, so it splits from the left */
  transform-origin: right center;
  /* Add gloss effect */
  position: relative;
  overflow: hidden;
}

/* Split animation state */
.split-action-button.animating {
  animation: splitCircleAnimation 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94) !important;
  opacity: 1 !important;
}

/* Merge animation state */
.split-action-button.merging {
  animation: mergeCircleAnimation 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94) !important;
  opacity: 1 !important;
}

/* Button state - remove merged display: none, use opacity to control display */

/* Liquid gloss effect */
.split-action-button::before {
  content: '';
  position: absolute;
  top: 10%;
  left: 10%;
  width: 30%;
  height: 30%;
  background: radial-gradient(circle,
    rgba(255, 255, 255, 0.8) 0%,
    rgba(255, 255, 255, 0.4) 50%,
    transparent 100%);
  border-radius: 50%;
  filter: blur(1px);
  z-index: 1;
}

/* Stable state after split */
.split-action-button:not(.animating) {
  opacity: 1;
  transform: translateX(-130px) translateY(0) scale(1);
}

/* Hover effect - enhanced liquid glass style */
.split-action-button:not(.animating):hover {
  transform: translateX(-130px) translateY(-2px) scale(1.05);
  background: linear-gradient(135deg,
    rgba(255, 255, 255, 0.95) 0%,
    rgba(245, 247, 250, 0.95) 50%,
    rgba(235, 245, 255, 0.95) 100%);
  backdrop-filter: blur(25px) saturate(200%);
  -webkit-backdrop-filter: blur(25px) saturate(200%);
  border: 1px solid rgba(255, 255, 255, 0.4);
  box-shadow: 0 20px 64px rgba(0, 0, 0, 0.15),
              0 8px 32px rgba(0, 0, 0, 0.1),
              0 4px 16px rgba(0, 0, 0, 0.08),
              inset 0 1px 0 rgba(255, 255, 255, 0.8),
              inset 0 -1px 0 rgba(0, 0, 0, 0.05);
}


/* Cell division animation - separate from Dynamic Island bump */
@keyframes splitCircleAnimation {
  0% {
    opacity: 0;
    /* Start from outside the left edge of Dynamic Island, attached to the island */
    transform: translateX(-88px) translateY(0) scale(0);
  }
  20% {
    opacity: 0.6;
    /* Small bump, slightly expanding outward */
    transform: translateX(-92px) translateY(0) scale(0.3);
  }
  40% {
    opacity: 0.9;
    /* Bump grows larger, starting to separate */
    transform: translateX(-100px) translateY(0) scale(0.6);
  }
  60% {
    opacity: 1;
    /* Continue separating and moving */
    transform: translateX(-115px) translateY(0) scale(0.8);
  }
  80% {
    opacity: 1;
    /* Approaching final position */
    transform: translateX(-125px) translateY(0) scale(0.95);
  }
  100% {
    opacity: 1;
    /* Completely separated, reached final position */
    transform: translateX(-130px) translateY(0) scale(1);
  }
}

/* Dynamic Island bump animation */
@keyframes islandBumpAnimation {
  0% {
    /* Normal state, no bump */
    width: 0;
    opacity: 0;
  }
  20% {
    /* Start producing small bump */
    width: 8px;
    opacity: 0.6;
  }
  40% {
    /* Bump grows larger, corresponding to button starting to separate */
    width: 20px;
    opacity: 0.9;
  }
  60% {
    /* Bump starts to shrink, button continues to separate */
    width: 12px;
    opacity: 0.7;
  }
  80% {
    /* Bump about to disappear */
    width: 4px;
    opacity: 0.3;
  }
  100% {
    /* Bump completely disappeared, button completely separated */
    width: 0;
    opacity: 0;
  }
}

/* Circular button merge animation - merge into Dynamic Island */
@keyframes mergeCircleAnimation {
  0% {
    opacity: 1;
    /* Start from final position */
    transform: translateX(-130px) translateY(0) scale(1);
  }
  20% {
    opacity: 1;
    /* Move towards Dynamic Island */
    transform: translateX(-115px) translateY(0) scale(0.9);
  }
  40% {
    opacity: 0.95;
    /* Continue getting closer to Dynamic Island */
    transform: translateX(-105px) translateY(0) scale(0.8);
  }
  60% {
    opacity: 0.8;
    /* About to merge into Dynamic Island */
    transform: translateX(-95px) translateY(0) scale(0.6);
  }
  80% {
    opacity: 0.5;
    /* Almost completely merged */
    transform: translateX(-88px) translateY(0) scale(0.3);
  }
  95% {
    opacity: 0.1;
    /* Almost completely merged */
    transform: translateX(-88px) translateY(0) scale(0.1);
  }
  100% {
    opacity: 0;
    /* Completely merged into Dynamic Island */
    transform: translateX(-88px) translateY(0) scale(0);
  }
}

/* Bump merge animation - receive button */
@keyframes islandBumpMergeAnimation {
  0% {
    /* Normal state, no bump */
    width: 0;
    opacity: 0;
  }
  25% {
    /* Start producing receiving bump */
    width: 6px;
    opacity: 0.5;
  }
  50% {
    /* Bump grows larger, preparing to receive */
    width: 16px;
    opacity: 0.8;
  }
  75% {
    /* Reception complete, starting to shrink */
    width: 8px;
    opacity: 0.5;
  }
  100% {
    /* Completely received, return to calm */
    width: 0;
    opacity: 0;
  }
}


/* Dynamic Island close animation - merge back from split state */
@keyframes islandCloseMerge {
  0% {
    transform: translateX(80px) scale(1);
    width: 100px;
  }
  50% {
    transform: translateX(40px) scale(1.05);
    width: 120px;
  }
  100% {
    transform: translateX(-50%) scale(1);
    width: 140px;
  }
}

/* Dynamic Island pulse effect during split animation */
@keyframes islandSplitPulse {
  0% {
    transform: translateX(-50%) scale(1);
  }
  50% {
    transform: translateX(-50%) scale(1.05);
  }
  100% {
    transform: translateX(-50%) scale(1);
  }
}

/* Dynamic Island pulse effect during merge animation */
@keyframes islandMergePulse {
  0% {
    transform: translateX(-50%) scale(1);
  }
  50% {
    transform: translateX(-50%) scale(1.08);
  }
  100% {
    transform: translateX(-50%) scale(1);
  }
}

/* Heart icon style */
.heart-icon {
  color: var(--text-primary);
  opacity: 0.9;
  transition: all 0.3s ease;
  cursor: pointer;
  display: flex;
  justify-content: center;
  align-items: center;
}

.heart-icon:hover {
  color: var(--accent-primary);
  animation: heartbeat 1s ease-in-out;
  transform: scale(1.2);
}

/* Heartbeat animation effect */
@keyframes heartbeat {
  0% {
    transform: scale(1);
  }

  14% {
    transform: scale(1.1);
  }

  28% {
    transform: scale(1);
  }

  42% {
    transform: scale(1.1);
  }

  70% {
    transform: scale(1);
  }
}

.dots-icon {
  color: var(--text-primary);
  opacity: 0.7;
  transition: opacity 0.2s ease;
  font-size: 10px;
}

/* Expanded state - navigation bar layout */
.expanded-player {
  display: flex;
  flex-direction: column;
  justify-content: center;
  width: 100%;
  height: 100%;
}

/* Search mode style */
.search-mode {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  position: relative;
}

.search-content {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  gap: 10px;
}

.search-input-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
  align-items: center;
  justify-content: center;
  flex-grow: 1;
}

/* Second row: display Tag and address side by side */
.search-row {
  display: flex;
  gap: 8px;
  width: 100%;
}

.search-row .input-with-icon {
  flex: 1;
}

.search-side-buttons {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 0 4px;
}

.search-input {
  background: var(--bg-tertiary);
  border: 1px solid var(--border-primary);
  color: var(--text-primary);
  padding: 10px 14px;
  font-size: 13px;
  outline: none;
  border-radius: 18px;
  width: 100%;
  box-sizing: border-box;
  transition: all 0.2s ease;
}

.search-input::placeholder {
  color: var(--text-tertiary);
}

.search-input:focus {
  background: var(--bg-primary);
  border-color: var(--accent-primary);
  transform: scale(1.02);
}

/* Common: display icon inside input box */
.input-with-icon {
  position: relative;
  width: 100%;
}

.input-with-icon .input-icon {
  position: absolute;
  left: 10px;
  top: 50%;
  transform: translateY(-50%);
  width: 18px;
  height: 18px;
  color: rgba(255, 255, 255, 0.85);
  pointer-events: none;
}

.search-input.has-icon {
  padding-left: 36px;
  /* Reserve space for left icon, consistent with date picker */
}

.input-with-icon:focus-within .input-icon {
  color: rgba(255, 255, 255, 0.95);
}

/* Vue DatePicker custom styles */
.vue-datepicker-container {
  width: 100%;
}

.custom-datepicker {
  width: 100%;
}

/* Override vue-datepicker default styles to match Dynamic Island design */
:deep(.dp__input_wrap) {
  background: var(--bg-tertiary) !important;
  border: 1px solid var(--border-primary) !important;
  border-radius: 16px !important;
  transition: all 0.2s ease !important;
}

:deep(.dp__input) {
  background: transparent !important;
  border: none !important;
  color: var(--text-primary) !important;
  /* Reserve space for left calendar icon and right clear/arrow icons */
  padding: 8px 36px !important;
  padding-left: 36px !important;
  padding-right: 36px !important;
  font-size: 12px !important;
  outline: none !important;
  border-radius: 16px !important;
}

/* Fine-tune left icon position and visual style to avoid overlapping with placeholder */
:deep(.dp__input_icon) {
  left: 12px;
  width: 16px !important;
  height: 16px !important;
  color: var(--text-secondary) !important;
}

:deep(.dp__input::placeholder) {
  color: var(--text-tertiary) !important;
}

:deep(.dp__input_wrap:hover) {
  background: var(--bg-primary) !important;
  border-color: var(--accent-primary) !important;
}

:deep(.dp__input_wrap:focus-within) {
  background: var(--bg-primary) !important;
  border-color: var(--accent-primary) !important;
  transform: scale(1.01) !important;
}

/* Date picker popup layer style */
:deep(.dp__menu) {
  background: rgba(30, 30, 30, 0.95) !important;
  backdrop-filter: blur(20px) !important;
  border: 1px solid rgba(255, 255, 255, 0.1) !important;
  border-radius: 16px !important;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3) !important;
  z-index: 99999 !important;
}

:deep(.dp__calendar_header) {
  color: white !important;
}

:deep(.dp__calendar_header_item) {
  color: rgba(255, 255, 255, 0.8) !important;
}

:deep(.dp__cell_inner) {
  color: white !important;
  border-radius: 8px !important;
}

:deep(.dp__cell_inner:hover) {
  background: rgba(255, 255, 255, 0.1) !important;
}

:deep(.dp__active_date) {
  background: #f59e0b !important;
  color: white !important;
}

:deep(.dp__today) {
  border: 1px solid #f59e0b !important;
}

.search-confirm-btn {
  background: var(--accent-primary);
  border: none;
  color: var(--bg-primary);
  cursor: pointer;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.search-confirm-btn:hover {
  background: var(--accent-secondary);
  transform: scale(1.05);
}

.search-confirm-btn svg {
  display: block;
  color: var(--bg-primary);
}

.back-btn {
  background: var(--bg-tertiary);
  border: 1px solid var(--border-primary);
  color: var(--text-primary);
  cursor: pointer;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.back-btn:hover {
  background: var(--bg-primary);
  border-color: var(--accent-primary);
  transform: scale(1.05);
}

.back-btn svg {
  width: 16px;
  height: 16px;
  display: block;
  color: var(--text-primary);
}

/* Normal mode style */
.normal-mode {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
  height: 100%;
}

/* Navigation icon */
.album-cover {
  position: absolute;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f59e0b;
  animation: pulse 2s infinite;
  /* Ensure SVG icon is completely within container */
  padding: 8px;
  box-sizing: border-box;
}

/* Pulse animation effect */
@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(245, 158, 11, 0.7);
  }

  70% {
    box-shadow: 0 0 0 10px rgba(245, 158, 11, 0);
  }

  100% {
    box-shadow: 0 0 0 0 rgba(245, 158, 11, 0);
  }
}

.song-info {
  margin-left: 50px;
  margin-top: 10px;
}

.song-title {
  color: var(--text-primary);
  font-size: 14px;
  font-weight: 600;
  line-height: 1.2;
}

.song-artist {
  color: #a1a1aa;
  font-size: 12px;
  line-height: 1.2;
}

/* Navigation links */
.nav-links {
  display: flex;
  gap: 12px;
  margin-top: 4px;
}

.nav-btn {
  background: transparent;
  border: none;
  color: var(--text-primary);
  cursor: pointer;
  font-size: 12px;
  padding: 4px 8px;
  border-radius: 12px;
  transition: all 0.2s ease;
  position: relative;
  overflow: hidden;
}

.nav-btn::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 0;
  height: 2px;
  background: var(--accent-primary);
  transition: width 0.3s ease;
}

.nav-btn:hover {
  color: var(--accent-primary);
  transform: translateY(-1px);
}

.nav-btn:hover::after {
  width: 100%;
}

/* Control buttons */
.controls {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  margin-top: 4px;
}

.control-btn {
  background: transparent;
  border: none;
  color: var(--text-primary);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px;
  border-radius: 50%;
  transition: all 0.2s ease;
}

.control-btn:hover {
  background: var(--accent-hover);
  transform: scale(1.1);
}

.control-btn:focus {
  outline: none;
  box-shadow: 0 0 0 2px var(--accent-primary);
}

.control-btn:active {
  outline: none;
}

.play-pause {
  background: var(--accent-primary);
  color: var(--bg-primary);
  width: 36px;
  height: 36px;
  padding: 0;
}

.play-pause:hover {
  background: var(--accent-hover);
  transform: scale(1.05);
}




/* Background mask layer */
.player-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  z-index: 1999;
  background: transparent;
}

/* Responsive design */
@media (max-width: 768px) {
  .dynamic-island.expanded {
    width: 95%;
    height: 110px;
    padding: 10px 16px;
    top: 50px;
  }

  .album-cover {
    width: 50px;
    height: 50px;
    top: -15px;
    left: 16px;
  }

  .song-info {
    margin-left: 60px;
    margin-top: 8px;
  }

  .song-title {
    font-size: 13px;
  }

  .song-artist {
    font-size: 11px;
  }

  .controls {
    gap: 12px;
  }

  .control-btn {
    padding: 6px;
  }

  .play-pause {
    width: 32px;
    height: 32px;
  }

  .search-input-group {
    gap: 6px;
  }
}
</style>