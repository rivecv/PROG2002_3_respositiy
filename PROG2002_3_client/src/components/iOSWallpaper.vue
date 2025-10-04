<template>
  <div class="ios-wallpaper">
    <!-- Background gradient -->
    <div class="wallpaper-base"></div>

    <!-- Floating colored circles -->
    <div class="wallpaper-blobs">
      <div class="blob blob-1"></div>
      <div class="blob blob-2"></div>
      <div class="blob blob-3"></div>
      <div class="blob blob-4"></div>
      <div class="blob blob-5"></div>
    </div>

    <!-- Optional mesh gradient overlay -->
    <div class="wallpaper-overlay"></div>
  </div>
</template>

<script setup>
// Simple script - all animations handled in CSS
</script>

<style scoped>
.ios-wallpaper {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
}

/* Base background layer */
.wallpaper-base {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #f5f7fa 0%, #e9ecef 100%);
  transition: background 0.5s ease;
}

/* Dark theme base background */
[data-theme="dark"] .wallpaper-base {
  background: linear-gradient(135deg, #1a1f2e 0%, #151922 100%);
}

/* Floating blobs container */
.wallpaper-blobs {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  will-change: transform;
}

/* Blob styles */
.blob {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.6;
  mix-blend-mode: multiply;
  will-change: transform, opacity;
}

/* Light theme blobs */
.blob-1 {
  top: -10%;
  left: -15%;
  width: 400px;
  height: 400px;
  background: linear-gradient(45deg, #ff6b6b, #ff8787);
  animation: blobFloat1 25s infinite alternate ease-in-out;
}

.blob-2 {
  top: 20%;
  right: -10%;
  width: 350px;
  height: 350px;
  background: linear-gradient(45deg, #4ecdc4, #44a8b3);
  animation: blobFloat2 30s infinite alternate ease-in-out;
}

.blob-3 {
  bottom: -5%;
  left: 10%;
  width: 450px;
  height: 450px;
  background: linear-gradient(45deg, #ffe66d, #ffd93d);
  animation: blobFloat3 35s infinite alternate ease-in-out;
}

.blob-4 {
  top: 50%;
  left: 60%;
  width: 380px;
  height: 380px;
  background: linear-gradient(45deg, #a8e6cf, #7fcdbb);
  animation: blobFloat1 28s infinite alternate ease-in-out 2s;
}

.blob-5 {
  top: -20%;
  right: 30%;
  width: 320px;
  height: 320px;
  background: linear-gradient(45deg, #c7ceea, #b2b7e0);
  animation: blobFloat2 32s infinite alternate ease-in-out 4s;
}

/* Dark theme blobs - more muted colors */
[data-theme="dark"] .blob-1 {
  background: linear-gradient(45deg, #e74c3c, #c0392b);
  opacity: 0.4;
}

[data-theme="dark"] .blob-2 {
  background: linear-gradient(45deg, #3498db, #2980b9);
  opacity: 0.4;
}

[data-theme="dark"] .blob-3 {
  background: linear-gradient(45deg, #f39c12, #e67e22);
  opacity: 0.4;
}

[data-theme="dark"] .blob-4 {
  background: linear-gradient(45deg, #2ecc71, #27ae60);
  opacity: 0.4;
}

[data-theme="dark"] .blob-5 {
  background: linear-gradient(45deg, #9b59b6, #8e44ad);
  opacity: 0.4;
}

/* Overlay for additional depth */
.wallpaper-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: radial-gradient(ellipse at center, transparent 0%, rgba(255, 255, 255, 0.1) 100%);
  pointer-events: none;
}

[data-theme="dark"] .wallpaper-overlay {
  background: radial-gradient(ellipse at center, transparent 0%, rgba(0, 0, 0, 0.2) 100%);
}


/* Blob floating animations */
@keyframes blobFloat1 {
  0% {
    transform: translate(0%, 0%) scale(1) rotate(0deg);
  }
  25% {
    transform: translate(25%, -35%) scale(1.3) rotate(15deg);
  }
  50% {
    transform: translate(-20%, 25%) scale(0.8) rotate(-10deg);
  }
  75% {
    transform: translate(35%, 20%) scale(1.2) rotate(20deg);
  }
  100% {
    transform: translate(-30%, -25%) scale(0.9) rotate(-15deg);
  }
}

@keyframes blobFloat2 {
  0% {
    transform: translate(0%, 0%) scale(1) rotate(0deg);
  }
  25% {
    transform: translate(-35%, 20%) scale(0.7) rotate(-25deg);
  }
  50% {
    transform: translate(30%, -25%) scale(1.4) rotate(15deg);
  }
  75% {
    transform: translate(-25%, 40%) scale(0.85) rotate(-20deg);
  }
  100% {
    transform: translate(40%, -30%) scale(1.15) rotate(25deg);
  }
}

@keyframes blobFloat3 {
  0% {
    transform: translate(0%, 0%) scale(1) rotate(0deg);
  }
  25% {
    transform: translate(20%, 35%) scale(1.25) rotate(-20deg);
  }
  50% {
    transform: translate(-40%, -20%) scale(0.75) rotate(25deg);
  }
  75% {
    transform: translate(30%, -35%) scale(1.1) rotate(-25deg);
  }
  100% {
    transform: translate(-35%, 45%) scale(0.85) rotate(20deg);
  }
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .blob {
    filter: blur(60px);
  }

  .blob-1, .blob-3 {
    width: 300px;
    height: 300px;
  }

  .blob-2, .blob-4 {
    width: 250px;
    height: 250px;
  }

  .blob-5 {
    width: 220px;
    height: 220px;
  }
}

@media (max-width: 480px) {
  .blob {
    filter: blur(50px);
  }

  .blob-1, .blob-3 {
    width: 250px;
    height: 250px;
  }

  .blob-2, .blob-4 {
    width: 200px;
    height: 200px;
  }

  .blob-5 {
    width: 180px;
    height: 180px;
  }
}
</style>