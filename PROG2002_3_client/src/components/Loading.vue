<template>
  <div class="loading-container" :style="backgroundStyle">

    <div class="diamond-pattern"></div>
    <div class="particles-container">
      <div v-for="i in 20" :key="'particle-'+i" class="particle"></div>
    </div>
    <div class="light-orbs">
      <div class="light-orb light-orb-1"></div>
      <div class="light-orb light-orb-2"></div>
      <div class="light-orb light-orb-3"></div>
    </div>

    <div class="floating-rays">
      <div class="ray ray-1"></div>
      <div class="ray ray-2"></div>
      <div class="ray ray-3"></div>
    </div>

    <div class="dynamic-halos">
      <div class="halo halo-1"></div>
      <div class="halo halo-2"></div>
    </div>

    <div class="loading-content">
      <div class="text-container">
  
        <h1 class="loading-text">
          <span v-for="(char, index) in displayedText" :key="index" class="char" :style="{ '--char-index': index }">
            {{ char === ' ' ? '\u00A0' : char }}
          </span>
        </h1>
      </div>
    </div>
    
    <div v-if="isLoadingComplete" class="zipper-container">
      <div class="zipper-hint">{{ zipperHint }}</div>

      <div class="zipper-top">
        <div class="zipper-teeth">
          <div v-for="i in 20" :key="'top-'+i" class="zipper-tooth" :class="{ opened: i <= openedTeeth }"></div>
        </div>
      </div>

      <div class="zipper-track">
        <div 
          ref="sliderRef" 
          class="zipper-pull"
          :style="{ transform: `translateX(${sliderPosition}%)` }"
          @mousedown="handleMouseDown"
          @touchstart="handleTouchStart"
        >
          <div class="zipper-tab"></div>
          <div class="zipper-collar"></div>
        </div>
      </div>
      

      <div class="zipper-bottom">
        <div class="zipper-teeth">
          <div v-for="i in 20" :key="'bottom-'+i" class="zipper-tooth" :class="{ opened: i <= openedTeeth }"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick, computed } from 'vue'
import { gsap } from 'gsap'

const isLoadingComplete = ref(false)
const sliderRef = ref(null)
const sliderPosition = ref(0)
const isSliding = ref(false)
const openedTeeth = ref(0) 

const zipperHints = [
  "Pull to unlock",
  "Drag to open",
  "Slide to proceed",
  "Unlock the zipper",
  "Pull the tab",
  "Open the lock",
  "Swipe to continue",
  "Drag the slider",
  "Almost there! Keep pulling",
  "You're doing great!",
  "Just a little more!"
]

const charityTexts = [
  "Join charity activities",
  "Make a difference today",
  "Help those in need",
  "Be the change you want to see",
  "Charity begins with you",
  "Together we can help",
  "Support our cause",
  "Give back to community",
  "Spread kindness everywhere",
  "Your donation matters"
]


const zipperHint = ref(zipperHints[Math.floor(Math.random() * zipperHints.length)])

const hintAnimationActive = ref(false)

const currentTextIndex = ref(0)
const slideCounter = ref(0)

const displayedText = ref(charityTexts[0])
const fullText = ref(charityTexts[0])


const backgroundColors = [
  'bg-gradient-to-br from-blue-50 to-indigo-50',
  'bg-gradient-to-br from-purple-50 to-pink-50',
  'bg-gradient-to-br from-green-50 to-teal-50',
  'bg-gradient-to-br from-yellow-50 to-orange-50',
  'bg-gradient-to-br from-red-50 to-rose-50'
]

const currentCharityText = computed(() => {
  return charityTexts[currentTextIndex.value]
})


const backgroundStyle = computed(() => {
  const bgClass = backgroundColors[currentTextIndex.value % backgroundColors.length]

  if (bgClass.includes('blue')) {
    return { background: 'linear-gradient(to bottom right, #eff6ff, #e0e7ff)' }
  } else if (bgClass.includes('purple')) {
    return { background: 'linear-gradient(to bottom right, #f3e8ff, #fce7f3)' }
  } else if (bgClass.includes('green')) {
    return { background: 'linear-gradient(to bottom right, #ecfdf5, #d1fae5)' }
  } else if (bgClass.includes('yellow')) {
    return { background: 'linear-gradient(to bottom right, #fffbeb, #ffedd5)' }
  } else {
    return { background: 'linear-gradient(to bottom right, #fee2e2, #ffe4e6)' }
  }
})


const getNextCharityText = () => {
  slideCounter.value++

  if (slideCounter.value % 3 === 0) {
    const newIndex = (currentTextIndex.value + 1) % charityTexts.length
    currentTextIndex.value = newIndex
    return true
  }
  return false
}

const typewriterAnimation = (text, duration = 2) => {

  displayedText.value = text
  fullText.value = text
  

  nextTick(() => {
    const chars = text.split('')

    chars.forEach((char, index) => {
      const charElement = document.querySelector(`.char:nth-child(${index + 1})`)
      if (charElement && char !== ' ') {
        gsap.fromTo(charElement, {
          opacity: 0,
          y: 10,
          scale: 0.9
        }, {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.3,
          ease: 'elastic.out(1, 0.5)',
          delay: index * 0.1 
        })
      }
    })
  })
  
  return Promise.resolve() 
}


const animateText = () => {

  gsap.set('.loading-text', { opacity: 1 })
  

  typewriterAnimation(currentCharityText.value).then(() => {

    const chars = document.querySelectorAll('.char')
    chars.forEach((char, index) => {
      if (char.textContent.trim()) {
        gsap.to(char, {
          duration: 0.3,
          color: '#6366f1',
          ease: 'power2.out',
          delay: index * 0.1,
          yoyo: true,
          repeat: 1
        })
      }
    })

    setTimeout(() => {
      isLoadingComplete.value = true
      nextTick(() => {
        animateZipperHint()
      })
    }, 1200)
  })
}

const animateZipperHint = () => {
  gsap.fromTo('.zipper-hint', {
    opacity: 0,
    y: 10
  }, {
    duration: 0.8,
    opacity: 1,
    y: 0,
    ease: "power2.out"
  })
  
  gsap.fromTo(['.zipper-top', '.zipper-bottom'], {
    opacity: 0,
    scaleX: 0.9
  }, {
    duration: 0.8,
    opacity: 1,
    scaleX: 1,
    delay: 0.2,
    ease: "power2.out"
  })
  
  gsap.fromTo('.zipper-track', {
    opacity: 0,
    y: 10
  }, {
    duration: 0.8,
    opacity: 1,
    y: 0,
    delay: 0.4,
    ease: "power2.out"
  })
  

  startHintPulseAnimation()
}


const startHintPulseAnimation = () => {
  if (hintAnimationActive.value) return
  
  hintAnimationActive.value = true

  gsap.to('.zipper-hint', {
    scale: 1.05,
    color: '#6366f1',
    duration: 1.2,
    ease: "power2.inOut",
    yoyo: true,
    repeat: -1,
    onComplete: () => {
      hintAnimationActive.value = false
    }
  })
}


const updateHintBasedOnProgress = (position) => {

  if (position > 70) {

    const encouragingHints = [
      "Almost there! Keep pulling",
      "You're doing great!",
      "Just a little more!"
    ]
    if (Math.random() > 0.7) {
      zipperHint.value = encouragingHints[Math.floor(Math.random() * encouragingHints.length)]
    }
  } else if (position > 30 && position < 70) {

    if (Math.random() > 0.85) {
      const middleHints = [
        "Keep going!",
        "You're making progress",
        "Don't stop now"
      ]
      zipperHint.value = middleHints[Math.floor(Math.random() * middleHints.length)]
    }
  }
}

const handleMouseDown = (e) => {
  isSliding.value = true
  document.addEventListener('mousemove', handleMouseMove)
  document.addEventListener('mouseup', handleMouseUp)
}

const handleTouchStart = (e) => {
  isSliding.value = true
  document.addEventListener('touchmove', handleTouchMove)
  document.addEventListener('touchend', handleTouchEnd)
}

const handleMouseMove = (e) => {
  if (isSliding.value && sliderRef.value) {
    const slideBar = sliderRef.value.parentElement
    const rect = slideBar.getBoundingClientRect()
    const sliderWidth = sliderRef.value.offsetWidth

    const slideableWidth = rect.width - sliderWidth

    const position = ((e.clientX - rect.left - sliderWidth/2) / slideableWidth) * 100
    updateSliderPosition(position)
  }
}

const handleTouchMove = (e) => {
  if (isSliding.value && sliderRef.value) {
    const slideBar = sliderRef.value.parentElement
    const rect = slideBar.getBoundingClientRect()
    const sliderWidth = sliderRef.value.offsetWidth

    const slideableWidth = rect.width - sliderWidth

    const touch = e.touches[0]
    const position = ((touch.clientX - rect.left - sliderWidth/2) / slideableWidth) * 100
    updateSliderPosition(position)
  }
}

const updateSliderPosition = (position) => {
  const clampedPosition = Math.max(0, Math.min(100, position))

  gsap.to(sliderPosition, {
    value: clampedPosition,
    duration: 0.05, 
    ease: "power1.out",
    overwrite: true,
    onUpdate: () => {

      openedTeeth.value = Math.floor((sliderPosition.value / 100) * 20)
    }
  })
  

  if (clampedPosition > 10 && clampedPosition < 90) {
    updateHintBasedOnProgress(clampedPosition)
  }

  if (clampedPosition > 30 && clampedPosition < 70 && Math.random() > 0.95) {
    const didChange = getNextCharityText()
    if (didChange) {

      gsap.to('.loading-text', {
        opacity: 0,
        duration: 0.3,
        onComplete: () => {
          typewriterAnimation(currentCharityText.value)
          

          gsap.fromTo('.loading-container', {
            opacity: 0.8
          }, {
            opacity: 1,
            duration: 0.5
          })
        }
      })
    }
  }

  if (clampedPosition >= 100) {
    completeSliding()
  }
}

const handleMouseUp = () => {
  handleSlideEnd()
}

const handleTouchEnd = () => {
  handleSlideEnd()
}

const handleSlideEnd = () => {
  if (isSliding.value) {
    isSliding.value = false
    

    if (sliderPosition.value < 100) {

      gsap.to(sliderPosition, {
        value: 0,
        duration: 0.4,
        ease: "power3.out", 
        onUpdate: () => {

          openedTeeth.value = Math.floor((sliderPosition.value / 100) * 20)
        },
        onComplete: () => {

          openedTeeth.value = 0
        }
      })
    }
    
    document.removeEventListener('mousemove', handleMouseMove)
    document.removeEventListener('mouseup', handleMouseUp)
    document.removeEventListener('touchmove', handleTouchMove)
    document.removeEventListener('touchend', handleTouchEnd)
  }
}

const completeSliding = () => {

  gsap.to('.zipper-container', {
    opacity: 0,
    duration: 0.3,
    onComplete: () => {

      const event = new CustomEvent('loading-complete')
      window.dispatchEvent(event)
    }
  })
}


const animateParticles = () => {
  const particles = document.querySelectorAll('.particle')
  particles.forEach((particle, index) => {
    const randomX = Math.random() * 100
    const randomY = Math.random() * 100
    const randomDuration = 20 + Math.random() * 30
    const randomDelay = Math.random() * 5
    
    gsap.fromTo(particle, {
      x: `${randomX}%`,
      y: `${randomY}%`,
      opacity: 0,
      scale: 0
    }, {
      x: `${Math.random() * 100}%`,
      y: `${Math.random() * 100}%`,
      opacity: 0.6,
      scale: 1,
      duration: randomDuration,
      delay: randomDelay,
      ease: 'linear',
      repeat: -1,
      yoyo: true
    })
  })
}


const animateLightOrbs = () => {
  const orbs = document.querySelectorAll('.light-orb')
  orbs.forEach((orb, index) => {
    const randomDuration = 4 + Math.random() * 3
    const randomDelay = Math.random() * 2
    
    gsap.fromTo(orb, {
      scale: 1,
      opacity: 0.5
    }, {
      scale: 1.2,
      opacity: 0.8,
      duration: randomDuration,
      delay: randomDelay,
      ease: 'easeInOut',
      yoyo: true,
      repeat: -1
    })
  })
}

const animateFloatingRays = () => {

  gsap.to('.floating-rays', {
    opacity: 1,
    duration: 1,
    delay: 0.5
  })
}


const animateDynamicHalos = () => {

  gsap.fromTo('.dynamic-halos', {
    opacity: 0
  }, {
    opacity: 1,
    duration: 2,
    ease: 'power2.out'
  })
}

onMounted(() => {

  nextTick(() => {
    animateText()
    animateParticles()
    animateLightOrbs()
    animateFloatingRays()
    animateDynamicHalos()
  })
})

onUnmounted(() => {
  document.removeEventListener('mousemove', handleMouseMove)
  document.removeEventListener('mouseup', handleMouseUp)
  document.removeEventListener('touchmove', handleTouchMove)
  document.removeEventListener('touchend', handleTouchEnd)
})
</script>

<style scoped>
.loading-container {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: white;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  overflow: hidden;
  z-index: 1000;
  transition: background 0.5s ease-in-out;
}

.diamond-pattern {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image: radial-gradient(#6366f1 1px, transparent 1px);
  background-size: 30px 30px;
  background-position: 0 0, 0 15px, 15px -15px, -15px 0px;
  opacity: 0.5;
  z-index: 0;
  animation: diamondMove 20s linear infinite;
}

@keyframes diamondMove {
  0% {
    background-position: 0 0, 0 15px, 15px -15px, -15px 0px;
  }
  100% {
    background-position: 30px 30px, 30px 45px, 45px 15px, 15px 30px;
  }
}

.particles-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
}

.particle {
  position: absolute;
  width: 8px;
  height: 8px;
  background: radial-gradient(circle, rgba(99, 102, 241, 1) 0%, rgba(99, 102, 241, 0.6) 70%);
  border-radius: 50%;
  filter: blur(2px);
  opacity: 0.8;
}

.light-orbs {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
}

.light-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(60px);
  opacity: 0.5;
}

.light-orb-1 {
  width: 300px;
  height: 300px;
  top: 10%;
  left: 15%;
  background: rgba(244, 114, 182, 0.2);
}

.light-orb-2 {
  width: 400px;
  height: 400px;
  bottom: 10%;
  right: 15%;
  background: rgba(59, 130, 246, 0.2);
}

.light-orb-3 {
  width: 250px;
  height: 250px;
  top: 50%;
  right: 25%;
  background: rgba(34, 197, 94, 0.2);
}


.floating-rays {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
}

.ray {
  position: absolute;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.1), transparent);
  height: 1px;
  transform-origin: left center;
  animation: floatRay 8s infinite linear;
}

.ray-1 {
  top: 20%;
  left: -10%;
  width: 40%;
  animation-delay: 0s;
  transform: rotate(30deg);
}

.ray-2 {
  top: 60%;
  right: -10%;
  width: 30%;
  animation-delay: 2s;
  transform: rotate(-20deg);
}

.ray-3 {
  top: 40%;
  left: -5%;
  width: 35%;
  animation-delay: 4s;
  transform: rotate(10deg);
}

@keyframes floatRay {
  0% {
    transform: translateX(0) rotate(0deg);
    opacity: 0;
  }
  10% {
    opacity: 0.3;
  }
  90% {
    opacity: 0.3;
  }
  100% {
    transform: translateX(300%) rotate(0deg);
    opacity: 0;
  }
}

.dynamic-halos {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
}

.halo {
  position: absolute;
  border-radius: 50%;
  filter: blur(40px);
  opacity: 0.2;
  animation: pulseHalo 6s infinite ease-in-out;
}

.halo-1 {
  width: 200px;
  height: 200px;
  top: 30%;
  left: 20%;
  background: rgba(99, 102, 241, 0.6);
  animation-delay: 0s;
}

.halo-2 {
  width: 300px;
  height: 300px;
  bottom: 20%;
  right: 30%;
  background: rgba(236, 72, 153, 0.6);
  animation-delay: 3s;
}

@keyframes pulseHalo {
  0% {
    transform: scale(0.8);
    opacity: 0.1;
  }
  50% {
    transform: scale(1.2);
    opacity: 0.3;
  }
  100% {
    transform: scale(0.8);
    opacity: 0.1;
  }
}

.loading-content {
  text-align: center;
  z-index: 1;
  position: relative;
}

.text-container {
  margin-bottom: 4rem;
  perspective: 1000px;
  position: relative;
  z-index: 2;
}

.loading-text {
  font-size: 3.5rem;
  font-weight: 500;
  letter-spacing: 3px;
  color: #333;
  text-shadow: 2px 2px 4px rgba(0,0,0,0.05);
  padding: 1rem 2rem;
  background: rgba(255, 255, 255, 0.8);
  border-radius: 10px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.05);
  backdrop-filter: blur(5px);
  display: inline-flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 2px;
  position: relative;
  z-index: 2;
}

.char {
  display: inline-block;
  min-width: 12px;
  text-align: center;
  transform-origin: center;
  will-change: transform, opacity;
  position: relative;
  z-index: 3;
  color: inherit;
}


.zipper-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  z-index: 1;
  width: 80%;
  max-width: 300px;
}

.zipper-hint {
  font-size: 1.2rem;
  color: #666;
  font-weight: 500;
  letter-spacing: 1px;
  margin-bottom: 0.5rem;
  text-align: center;
  text-shadow: 0 1px 2px rgba(0,0,0,0.1);
  transition: color 0.3s ease;
  animation: glowHint 2s ease-in-out infinite alternate;
}

@keyframes glowHint {
  from {
    text-shadow: 0 1px 2px rgba(0,0,0,0.1);
  }
  to {
    text-shadow: 0 1px 8px rgba(99, 102, 241, 0.4);
    color: #4f46e5;
  }
}


.zipper-top {
  width: 100%;
  height: 12px;
  background: linear-gradient(90deg, #e6e6e6 0%, #f5f5f5 50%, #e6e6e6 100%);
  border-radius: 6px 6px 0 0;
  position: relative;
  overflow: hidden;
  box-shadow: inset 0 -2px 4px rgba(0,0,0,0.1);
  border-bottom: 1px solid #ddd;
}


.zipper-bottom {
  width: 100%;
  height: 12px;
  background: linear-gradient(90deg, #e6e6e6 0%, #f5f5f5 50%, #e6e6e6 100%);
  border-radius: 0 0 6px 6px;
  position: relative;
  overflow: hidden;
  box-shadow: inset 0 2px 4px rgba(0,0,0,0.1);
  border-top: 1px solid #ddd;
}

.zipper-teeth {
  display: flex;
  width: 100%;
  height: 100%;
}

.zipper-tooth {
  flex: 1;
  height: 100%;
  background: linear-gradient(135deg, #2a2a2a 0%, #444 50%, #2a2a2a 100%);
  margin: 0 2px;
  border-radius: 1px;
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  opacity: 1;
  transform: scaleY(1);
  position: relative;
  z-index: 1;
}

.zipper-tooth::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 60%;
  height: 60%;
  transform: translate(-50%, -50%);
  background: rgba(255, 255, 255, 0.15);
  border-radius: 1px;
}

.zipper-tooth.opened {
  opacity: 0.15;
  transform: scaleY(0.3) translateY(8px);
  background: linear-gradient(135deg, #555 0%, #777 50%, #555 100%);
}

.zipper-track {
  width: 100%;
  height: 24px;
  background: linear-gradient(180deg, #d9d9d9 0%, #e6e6e6 50%, #d9d9d9 100%);
  position: relative;
  overflow: hidden;
  border-left: 1px solid #ccc;
  border-right: 1px solid #ccc;
  box-shadow: inset 0 1px 3px rgba(0,0,0,0.1);
}


.zipper-track::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 0;
  width: 100%;
  height: 1px;
  background: rgba(0,0,0,0.1);
  transform: translateY(-50%);
}


.zipper-pull {
  position: absolute;
  top: 50%;
  left: 0;
  transform: translateY(-50%);
  width: 36px;
  height: 48px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  cursor: grab;
  user-select: none;
  will-change: transform;
  z-index: 2;
  transition: transform 0.1s ease;
}

.zipper-pull:active {
  cursor: grabbing;
  transform: translateY(-50%) scale(1.05);
}

.zipper-collar {
  width: 36px;
  height: 18px;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  border-radius: 4px;
  box-shadow: 0 3px 8px rgba(0,0,0,0.25);
  position: relative;
  overflow: hidden;
}

.zipper-collar::before {
  content: '';
  position: absolute;
  top: 2px;
  right: 3px;
  width: 12px;
  height: 6px;
  background: rgba(255, 255, 255, 0.4);
  border-radius: 3px;
  transform: rotate(-15deg);
}


.zipper-tab {
  width: 18px;
  height: 24px;
  background: linear-gradient(135deg, #f5576c 0%, #f093fb 100%);
  border-radius: 4px 4px 0 0;
  margin-bottom: 2px;
  box-shadow: 0 -3px 8px rgba(0,0,0,0.15);
  position: relative;
  overflow: hidden;
}

.zipper-tab::before {
  content: '';
  position: absolute;
  top: 3px;
  left: 3px;
  right: 3px;
  height: 3px;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 2px;
}

.zipper-pull::before {
  content: '';
  position: absolute;
  top: 24px;
  width: 10px;
  height: 12px;
  background: rgba(0,0,0,0.1);
  border-radius: 2px;
  z-index: -1;
}

@media (max-width: 768px) {
  .loading-text {
    font-size: 2.5rem;
  }
  
  .zipper-container {
    width: 90%;
  }
  
  .light-orb-1 {
    width: 200px;
    height: 200px;
  }
  
  .light-orb-2 {
    width: 250px;
    height: 250px;
  }
  
  .light-orb-3 {
    width: 150px;
    height: 150px;
  }
}

@media (max-width: 480px) {
  .loading-text {
    font-size: 2rem;
    padding: 0.8rem 1.5rem;
  }
  

  .zipper-tooth {
    margin: 0 1px;
  }
  
  .zipper-pull {
    width: 25px;
    height: 35px;
  }
  
  .zipper-collar {
    width: 25px;
    height: 12px;
  }
  
  .zipper-tab {
    width: 12px;
    height: 18px;
  }
}
</style>