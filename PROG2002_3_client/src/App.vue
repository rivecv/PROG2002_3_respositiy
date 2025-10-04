<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue'
import { useRouter } from 'vue-router'
import SearchResultsModal from './components/SearchResultsModal.vue'

const router = useRouter()

// 搜索结果相关
const isSearchModalVisible = ref(false)
const searchResults = ref([])
const searchParams = ref({})
const searchMeta = ref({})

// 关闭搜索模态框
const closeSearchModal = () => {
  isSearchModalVisible.value = false
}

// 处理搜索结果事件
const handleSearchResults = (event) => {
  const { results, params } = event.detail
  console.log('App收到搜索结果:', results, params)
  
  // 处理新的数据结构，提取list数组和元数据
  if (results && typeof results === 'object' && results.list) {
    searchResults.value = results.list
    searchMeta.value = {
      total: results.total,
      page: results.page,
      limit: results.limit
    }
  } else if (Array.isArray(results)) {
    searchResults.value = results
    searchMeta.value = {}
  } else {
    searchResults.value = []
    searchMeta.value = {}
  }
  
  searchParams.value = params
  isSearchModalVisible.value = true
}

const handleLoadingComplete = () => {
  // 设置一个标志，用于在路由导航时识别这是从Loading页面到Home页面的过渡
  window.isLoadingToHomeTransition = true
  
  // 导航到Index页面
  router.push('/index')
}

onMounted(() => {
  // 为loading-complete事件添加监听器
  window.addEventListener('loading-complete', handleLoadingComplete)
  
  // 监听搜索结果事件
  window.addEventListener('searchResults', handleSearchResults)
})

onBeforeUnmount(() => {
  // 清理事件监听器
  window.removeEventListener('loading-complete', handleLoadingComplete)
  window.removeEventListener('searchResults', handleSearchResults)
})
</script>

<template>
  <div id="app">
    <!-- 路由视图 -->
    <router-view v-slot="{ Component }">
      <transition name="fade" mode="out-in">
        <component :is="Component" />
      </transition>
    </router-view>
    
    <!-- 全局搜索结果面板 -->
    <SearchResultsModal
      :is-visible="isSearchModalVisible"
      :search-results="searchResults"
      :search-params="searchParams"
      :search-meta="searchMeta"
      @close="closeSearchModal"
    />
  </div>
</template>

<style scoped>
/* 页面过渡动画 */
.fade-enter-active,
.fade-leave-active {
  transition: all 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.fade-enter-from {
  opacity: 0;
  filter: blur(10px);
  transform: scale(0.95);
}

.fade-leave-to {
  opacity: 0;
  transform: translateX(-100%);
}

/* 缩放过渡动画 */
.scale-enter-active,
.scale-leave-active {
  transition: all 0.5s ease;
}

.scale-enter-from {
  opacity: 0;
  transform: scale(0.9);
}

.scale-leave-to {
  opacity: 0;
  transform: scale(1.1);
}
</style>

<style scoped>
/* 页面过渡动画 */
.fade-enter-active,
.fade-leave-active {
  transition: all 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.fade-enter-from {
  opacity: 0;
  filter: blur(10px);
  transform: scale(0.95);
}

.fade-leave-to {
  opacity: 0;
  transform: translateX(-100%);
}

/* 缩放过渡动画 */
.scale-enter-active,
.scale-leave-active {
  transition: all 0.5s ease;
}

.scale-enter-from {
  opacity: 0;
  transform: scale(0.9);
}

.scale-leave-to {
  opacity: 0;
  transform: scale(1.1);
}

/* 背景特效样式 */
.background-effects {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
}

/* 菱形图案背景 */
.diamond-pattern {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image: 
    linear-gradient(45deg, rgba(59, 130, 246, 0.1) 25%, transparent 25%),
    linear-gradient(-45deg, rgba(59, 130, 246, 0.1) 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, rgba(59, 130, 246, 0.1) 75%),
    linear-gradient(-45deg, transparent 75%, rgba(59, 130, 246, 0.1) 75%);
  background-size: 20px 20px;
  background-position: 0 0, 0 10px, 10px -10px, -10px 0px;
  animation: diamondMove 20s linear infinite;
}

@keyframes diamondMove {
  0% {
    background-position: 0 0, 0 10px, 10px -10px, -10px 0px;
  }
  100% {
    background-position: 0 20px, 0 30px, 10px 10px, -10px 20px;
  }
}

/* 粒子效果 */
.particles-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.particle {
  position: absolute;
  width: 4px;
  height: 4px;
  background: rgba(59, 130, 246, 0.5);
  border-radius: 50%;
  animation: float 15s infinite linear;
}

.particle:nth-child(2n) {
  width: 6px;
  height: 6px;
  background: rgba(16, 185, 129, 0.5);
}

.particle:nth-child(3n) {
  width: 3px;
  height: 3px;
  background: rgba(139, 92, 246, 0.5);
}

@keyframes float {
  0% {
    transform: translateY(0) translateX(0);
    opacity: 0;
  }
  10% {
    opacity: 1;
  }
  90% {
    opacity: 0.5;
  }
  100% {
    transform: translateY(-100vh) translateX(100px);
    opacity: 0;
  }
}

/* 初始化粒子位置 */
.particle:nth-child(1) { top: 10%; left: 10%; animation-delay: 0s; }
.particle:nth-child(2) { top: 20%; left: 20%; animation-delay: 2s; }
.particle:nth-child(3) { top: 30%; left: 30%; animation-delay: 4s; }
.particle:nth-child(4) { top: 40%; left: 40%; animation-delay: 6s; }
.particle:nth-child(5) { top: 50%; left: 50%; animation-delay: 8s; }
.particle:nth-child(6) { top: 60%; left: 60%; animation-delay: 10s; }
.particle:nth-child(7) { top: 70%; left: 70%; animation-delay: 12s; }
.particle:nth-child(8) { top: 80%; left: 80%; animation-delay: 14s; }
.particle:nth-child(9) { top: 90%; left: 90%; animation-delay: 16s; }
.particle:nth-child(10) { top: 10%; left: 90%; animation-delay: 18s; }
.particle:nth-child(11) { top: 20%; left: 80%; animation-delay: 20s; }
.particle:nth-child(12) { top: 30%; left: 70%; animation-delay: 22s; }
.particle:nth-child(13) { top: 40%; left: 60%; animation-delay: 24s; }
.particle:nth-child(14) { top: 50%; left: 50%; animation-delay: 26s; }
.particle:nth-child(15) { top: 60%; left: 40%; animation-delay: 28s; }
.particle:nth-child(16) { top: 70%; left: 30%; animation-delay: 30s; }
.particle:nth-child(17) { top: 80%; left: 20%; animation-delay: 32s; }
.particle:nth-child(18) { top: 90%; left: 10%; animation-delay: 34s; }
.particle:nth-child(19) { top: 10%; left: 50%; animation-delay: 36s; }
.particle:nth-child(20) { top: 20%; left: 40%; animation-delay: 38s; }
.particle:nth-child(21) { top: 30%; left: 30%; animation-delay: 40s; }
.particle:nth-child(22) { top: 40%; left: 20%; animation-delay: 42s; }
.particle:nth-child(23) { top: 50%; left: 10%; animation-delay: 44s; }
.particle:nth-child(24) { top: 60%; left: 20%; animation-delay: 46s; }
.particle:nth-child(25) { top: 70%; left: 30%; animation-delay: 48s; }
.particle:nth-child(26) { top: 80%; left: 40%; animation-delay: 50s; }
.particle:nth-child(27) { top: 90%; left: 50%; animation-delay: 52s; }
.particle:nth-child(28) { top: 10%; left: 60%; animation-delay: 54s; }
.particle:nth-child(29) { top: 20%; left: 70%; animation-delay: 56s; }
.particle:nth-child(30) { top: 30%; left: 80%; animation-delay: 58s; }

/* 光线球 */
.light-orbs {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.light-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(30px);
  opacity: 0.3;
}

.orb-1 {
  width: 200px;
  height: 200px;
  background: radial-gradient(circle, rgba(59, 130, 246, 0.8), transparent 70%);
  top: 20%;
  left: 10%;
  animation: pulse 8s infinite alternate;
}

.orb-2 {
  width: 150px;
  height: 150px;
  background: radial-gradient(circle, rgba(16, 185, 129, 0.8), transparent 70%);
  top: 60%;
  right: 10%;
  animation: pulse 6s infinite alternate-reverse;
}

.orb-3 {
  width: 180px;
  height: 180px;
  background: radial-gradient(circle, rgba(139, 92, 246, 0.8), transparent 70%);
  bottom: 20%;
  left: 30%;
  animation: pulse 10s infinite alternate;
}

@keyframes pulse {
  0% {
    transform: scale(1);
    opacity: 0.3;
  }
  100% {
    transform: scale(1.5);
    opacity: 0.6;
  }
}

/* 浮动光线 */
.floating-rays {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
}

.ray {
  position: absolute;
  background: linear-gradient(to right, transparent, rgba(59, 130, 246, 0.3), transparent);
  height: 2px;
  transform-origin: left center;
}

.ray-1 {
  top: 20%;
  left: 0;
  width: 40%;
  transform: rotate(5deg);
  animation: floatRay 15s infinite linear;
}

.ray-2 {
  top: 50%;
  right: 0;
  width: 30%;
  transform: rotate(-8deg);
  animation: floatRay 20s infinite linear reverse;
}

.ray-3 {
  bottom: 30%;
  left: 10%;
  width: 35%;
  transform: rotate(3deg);
  animation: floatRay 18s infinite linear;
}

@keyframes floatRay {
  0% {
    transform: translateX(-100%) rotate(5deg);
    opacity: 0;
  }
  10% {
    opacity: 0.5;
  }
  90% {
    opacity: 0.5;
  }
  100% {
    transform: translateX(100vw) rotate(5deg);
    opacity: 0;
  }
}

/* 动态光晕 */
.dynamic-halos {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
}

.halo {
  position: absolute;
  border-radius: 50%;
  filter: blur(60px);
  opacity: 0.2;
}

.halo-1 {
  width: 300px;
  height: 300px;
  background: radial-gradient(circle, rgba(59, 130, 246, 0.8), transparent 70%);
  top: 10%;
  right: 10%;
  animation: pulseHalo 12s infinite alternate;
}

.halo-2 {
  width: 250px;
  height: 250px;
  background: radial-gradient(circle, rgba(16, 185, 129, 0.8), transparent 70%);
  bottom: 10%;
  left: 10%;
  animation: pulseHalo 15s infinite alternate-reverse;
}

@keyframes pulseHalo {
  0% {
    transform: scale(1);
    opacity: 0.2;
  }
  100% {
    transform: scale(2);
    opacity: 0.4;
  }
}

/* 移除了全局搜索结果包装器样式，因为现在组件内部处理 */
</style>
