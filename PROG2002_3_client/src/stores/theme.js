import { ref, watch } from 'vue'

// 主题状态
const isDark = ref(false)

// 获取初始主题
const getInitialTheme = () => {
  const savedTheme = localStorage.getItem('theme')
  if (savedTheme) {
    return savedTheme === 'dark'
  }
  // 如果没有保存的主题，检查系统偏好
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

// 初始化主题
isDark.value = getInitialTheme()

// 应用主题到DOM
const applyTheme = (dark) => {
  const root = document.documentElement
  if (dark) {
    root.setAttribute('data-theme', 'dark')
  } else {
    root.removeAttribute('data-theme')
  }
  // 保存到localStorage
  localStorage.setItem('theme', dark ? 'dark' : 'light')
}

// 切换主题
const toggleTheme = () => {
  isDark.value = !isDark.value
}

// 设置主题
const setTheme = (dark) => {
  isDark.value = dark
}

// 监听主题变化并应用
watch(isDark, (newTheme) => {
  applyTheme(newTheme)
}, { immediate: true })

// 监听系统主题变化
if (window.matchMedia) {
  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
  mediaQuery.addEventListener('change', (e) => {
    // 只有在没有用户手动设置时才跟随系统主题
    if (!localStorage.getItem('theme')) {
      setTheme(e.matches)
    }
  })
}

// 初始应用主题
applyTheme(isDark.value)

export { isDark, toggleTheme, setTheme }