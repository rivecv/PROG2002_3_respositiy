import { defineStore } from 'pinia'
import { ref, nextTick } from 'vue'
import { API_ENDPOINTS } from '../config/api'

export const useDynamicIslandStore = defineStore('dynamicIsland', () => {
  // Dynamic Island core states
  const isPlayerExpanded = ref(false)
  const isDetailOpen = ref(false)
  const isAnimating = ref(false)

  // Split button related states
  const isSplitButtonVisible = ref(false)
  const showSplitAnimation = ref(false)
  const showMergeAnimation = ref(false)

  // Search states
  const isSearchMode = ref(false)
  const dateQuery = ref('')
  const tagQuery = ref('')
  const addressQuery = ref('')

  // Route states
  const currentDetailId = ref(null)
  const currentEncryptedPosition = ref(null)

  // Action: expand/collapse Dynamic Island
  const togglePlayer = () => {
    if (isAnimating.value) return

    isPlayerExpanded.value = !isPlayerExpanded.value
    // Exit search mode when toggling
    if (!isPlayerExpanded.value) {
      isSearchMode.value = false
    }
  }

  // Action: close player
  const closePlayer = () => {
    if (isAnimating.value) return

    isPlayerExpanded.value = false
    isSearchMode.value = false

    // If closing expanded Dynamic Island in detail mode, show split button again
    if (isDetailOpen.value) {
      showSplitButtonWithAnimation()
    }
  }

  // Action: show split button and play animation
  const showSplitButtonWithAnimation = () => {
    // Prevent duplicate animations
    if (isAnimating.value) {
      console.log('Store: Animation already in progress, skipping split button animation')
      return
    }

    isSplitButtonVisible.value = true
    isAnimating.value = true

    setTimeout(() => {
      if (isSplitButtonVisible.value) { // Ensure button is still visible
        showSplitAnimation.value = true
        setTimeout(() => {
          showSplitAnimation.value = false
          isAnimating.value = false
        }, 400)
      } else {
        isAnimating.value = false
      }
    }, 100)
  }

  // Action: hide split button
  const hideSplitButton = () => {
    isSplitButtonVisible.value = false
    showSplitAnimation.value = false
    showMergeAnimation.value = false
  }

  // Action: handle split button click (merge animation)
  const handleSplitAction = () => {
    if (isAnimating.value) {
      console.log('Store: Animation in progress, ignoring split action')
      return
    }

    if (!isSplitButtonVisible.value) {
      console.log('Store: Split button not visible, ignoring action')
      return
    }

    isAnimating.value = true
    showMergeAnimation.value = true

    // After merge animation completes, expand Dynamic Island and remove button
    setTimeout(() => {
      if (isSplitButtonVisible.value) { // Ensure button is still visible
        showMergeAnimation.value = false
        isPlayerExpanded.value = true

        setTimeout(() => {
          isSplitButtonVisible.value = false
          setTimeout(() => {
            isAnimating.value = false
          }, 50)
        }, 150)
      } else {
        showMergeAnimation.value = false
        isAnimating.value = false
      }
    }, 300)
  }

  // Action: enter detail page
  const enterDetailMode = async (detailId, encryptedPosition = null) => {
    console.log('Store: Entering detail mode:', { detailId, encryptedPosition })

    // Prevent duplicate calls
    if (isAnimating.value) {
      console.log('Store: Animation in progress, skipping duplicate call')
      return
    }

    // Check if already on the same detail page
    if (isDetailOpen.value && currentDetailId.value === detailId) {
      console.log('Store: Already in same detail mode, skipping duplicate animation')
      return
    }

    currentDetailId.value = detailId
    currentEncryptedPosition.value = encryptedPosition
    isDetailOpen.value = true

    console.log('Store: Setting isDetailOpen to true')

    // Reset all related states
    isPlayerExpanded.value = false
    isSplitButtonVisible.value = true
    showSplitAnimation.value = false
    showMergeAnimation.value = false
    isAnimating.value = false
    isSearchMode.value = false

    console.log('Store: States reset - isSplitButtonVisible:', isSplitButtonVisible.value)

    // Wait for DOM update to complete
    await nextTick()

    // Additional delay to ensure elements are fully rendered
    setTimeout(() => {
      console.log('Store: Preparing to trigger split animation, isDetailOpen:', isDetailOpen.value)

      if (isDetailOpen.value) { // Ensure still in detail page
        console.log('Store: Triggering split animation')
        showSplitAnimation.value = true
        isAnimating.value = true

        setTimeout(() => {
          console.log('Store: Ending split animation')
          showSplitAnimation.value = false
          isAnimating.value = false
        }, 400)
      } else {
        console.log('Store: Not in detail mode, skipping animation')
      }
    }, 200) // Reduce delay since nextTick is used
  }

  // Action: leave detail page
  const leaveDetailMode = () => {
    console.log('Leaving detail mode')

    // Trigger close animation
    showSplitAnimation.value = true

    setTimeout(() => {
      // Reset all states
      isDetailOpen.value = false
      isPlayerExpanded.value = false
      isSplitButtonVisible.value = false
      showSplitAnimation.value = false
      showMergeAnimation.value = false
      isAnimating.value = false
      isSearchMode.value = false

      currentDetailId.value = null
      currentEncryptedPosition.value = null
    }, 300)
  }

  // Action: toggle search mode
  const toggleSearchMode = () => {
    isSearchMode.value = !isSearchMode.value
    if (!isSearchMode.value) {
      // Clear search conditions
      dateQuery.value = ''
      tagQuery.value = ''
      addressQuery.value = ''
    }
  }

  // Action: perform search
  const performSearch = async () => {
    // Handle date query, could be Date object or string
    let dateValue = ''
    if (dateQuery.value) {
      if (typeof dateQuery.value === 'string') {
        dateValue = dateQuery.value.trim()
      } else if (dateQuery.value instanceof Date) {
        // If it's a Date object, format to string
        dateValue = dateQuery.value.toISOString().split('T')[0] // YYYY-MM-DD format
      } else {
        // Other types, try to convert to string
        try {
          dateValue = String(dateQuery.value).trim()
        } catch (e) {
          console.warn('Unable to convert date query value to string:', e)
          dateValue = ''
        }
      }
    }
    
    // Handle tag query
    let tagValue = ''
    if (tagQuery.value) {
      try {
        tagValue = String(tagQuery.value).trim()
      } catch (e) {
        console.warn('Unable to convert tag query value to string:', e)
        tagValue = ''
      }
    }
    
    // Handle address query
    let addressValue = ''
    if (addressQuery.value) {
      try {
        addressValue = String(addressQuery.value).trim()
      } catch (e) {
        console.warn('Unable to convert address query value to string:', e)
        addressValue = ''
      }
    }
    
    const searchParams = {
      date: dateValue,
      tag: tagValue,
      address: addressValue
    }

    if (searchParams.date || searchParams.tag || searchParams.address) {
      console.log('Executing search:', searchParams)
      
      // Build API query parameters
      const queryParams = {}
      
      // If there's a date, convert to timestamp
      if (searchParams.date) {
        const date = new Date(searchParams.date)
        if (!isNaN(date.getTime())) {
          queryParams.createtime = Math.floor(date.getTime() / 1000)
        }
      }
      
      // Add tag parameter
      if (searchParams.tag) {
        queryParams.tag = searchParams.tag
      }
      
      // Add address parameter
      if (searchParams.address) {
        queryParams.address = searchParams.address
      }
      
      try {
        // Call search API
        const response = await fetch(`${API_ENDPOINTS.SEARCH_ARTICLES}?${new URLSearchParams(queryParams)}`)
        
        if (response.ok) {
          const data = await response.json()
          console.log('Search results:', data)
          
          // Exit search mode after search completes
          isSearchMode.value = false
          
          // Return search results
          return {
            success: true,
            data: data.data || [],
            params: searchParams
          }
        } else {
          console.error('Search request failed:', response.status)
          return {
            success: false,
            error: 'Search request failed',
            params: searchParams
          }
        }
      } catch (error) {
        console.error('Search error:', error)
        return {
          success: false,
          error: error.message,
          params: searchParams
        }
      }
    }
    return null
  }

  // Action: exit search mode
  const exitSearchMode = () => {
    isSearchMode.value = false
    dateQuery.value = ''
    tagQuery.value = ''
    addressQuery.value = ''
  }

  // Reset all states
  const resetAllStates = () => {
    isPlayerExpanded.value = false
    isDetailOpen.value = false
    isAnimating.value = false
    isSplitButtonVisible.value = false
    showSplitAnimation.value = false
    showMergeAnimation.value = false
    isSearchMode.value = false
    dateQuery.value = ''
    tagQuery.value = ''
    addressQuery.value = ''
    currentDetailId.value = null
    currentEncryptedPosition.value = null
  }

  return {
    // States
    isPlayerExpanded,
    isDetailOpen,
    isAnimating,
    isSplitButtonVisible,
    showSplitAnimation,
    showMergeAnimation,
    isSearchMode,
    dateQuery,
    tagQuery,
    addressQuery,
    currentDetailId,
    currentEncryptedPosition,

    // Actions
    togglePlayer,
    closePlayer,
    showSplitButtonWithAnimation,
    hideSplitButton,
    handleSplitAction,
    enterDetailMode,
    leaveDetailMode,
    toggleSearchMode,
    performSearch,
    exitSearchMode,
    resetAllStates
  }
})