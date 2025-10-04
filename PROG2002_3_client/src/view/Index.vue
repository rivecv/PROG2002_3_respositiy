<template>
  <div class="min-h-screen text-gray-900 relative love-theme" style="background: #ffffff;">
    <!-- Header component -->
    <Header class="content-layer" />

    <!-- Main content area -->
    <main class="flex-grow content-layer" style="padding-top: 100px; padding-bottom: 120px;">
      <Explore />
    </main>

    <!-- iOS style Dock bar -->
    <Dock />

    <!-- Detail page overlay -->
    <CharityDetail v-if="$route.name === 'CharityDetail'"
                   :id="$route.params.id"
                   :encrypted-position="$route.query.pos" />
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import Header from '../components/Header.vue'
import Explore from './Explore.vue'
import Dock from '../components/Dock.vue'
import CharityDetail from './CharityDetail.vue'

const route = useRoute()

// Watch route changes to control Dock show/hide
watch(route, (newRoute) => {
  if (newRoute.name === 'CharityDetail') {
    // Enter detail page, hide Dock
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent('hideDock'))
    }, 300)
  } else {
    // Leave detail page, show Dock
    window.dispatchEvent(new CustomEvent('showDock'))
  }
})
</script>

<style scoped>
/* Content layer styles */
.content-layer {
  position: relative;
}
</style>