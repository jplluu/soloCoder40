<script setup lang="ts">
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/stores/userStore'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const navItems = [
  { name: 'Home', path: '/home', label: '首页', icon: '🏠' },
  { name: 'Problems', path: '/problems', label: '题库', icon: '📚', requiresAuth: true },
  { name: 'Arena', path: '/arena', label: '擂台', icon: '⚔️', requiresAuth: true },
  { name: 'Daily', path: '/daily', label: '每日挑战', icon: '🎯', requiresAuth: true },
  { name: 'Leaderboard', path: '/leaderboard', label: '排行榜', icon: '🏆', requiresAuth: true },
  { name: 'History', path: '/history', label: '历史记录', icon: '📊', requiresAuth: true }
]

const isLoggedIn = computed(() => userStore.hasUser)
const currentUser = computed(() => userStore.currentUser)

const visibleNavItems = computed(() => {
  return navItems.filter(item => {
    if (item.requiresAuth && !isLoggedIn.value) return false
    return true
  })
})

function isActive(path: string): boolean {
  return route.path === path
}

function navigate(path: string) {
  router.push(path)
}

function goToLogin() {
  router.push('/login')
}

function handleLogout() {
  userStore.logout()
  router.push('/home')
}
</script>

<template>
  <nav class="navbar">
    <div class="container navbar-container">
      <div class="navbar-brand" @click="navigate('/home')">
        <span class="logo">💻</span>
        <span class="brand-name">编程挑战擂台</span>
      </div>

      <div class="navbar-nav">
        <div 
          v-for="item in visibleNavItems" 
          :key="item.path"
          class="nav-item"
          :class="{ active: isActive(item.path) }"
          @click="navigate(item.path)"
        >
          <span class="nav-icon">{{ item.icon }}</span>
          <span class="nav-label">{{ item.label }}</span>
        </div>
      </div>

      <div class="navbar-user">
        <template v-if="isLoggedIn && currentUser">
          <div class="user-info">
            <span class="user-avatar">{{ currentUser.nickname.charAt(0) }}</span>
            <span class="user-name">{{ currentUser.nickname }}</span>
          </div>
          <button class="btn btn-sm btn-secondary" @click="handleLogout">
            退出
          </button>
        </template>
        <template v-else>
          <button class="btn btn-sm btn-primary" @click="goToLogin">
            登录/注册
          </button>
        </template>
      </div>
    </div>
  </nav>
</template>

<style scoped>
.navbar {
  background: var(--bg-secondary);
  border-bottom: 1px solid var(--border-color);
  position: sticky;
  top: 0;
  z-index: 100;
}

.navbar-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 64px;
}

.navbar-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
}

.logo {
  font-size: 28px;
}

.brand-name {
  font-size: 20px;
  font-weight: 700;
  background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.navbar-nav {
  display: flex;
  align-items: center;
  gap: 4px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: var(--radius);
  cursor: pointer;
  transition: var(--transition);
  color: var(--text-secondary);
}

.nav-item:hover {
  background: var(--bg-tertiary);
  color: var(--text-color);
}

.nav-item.active {
  background: rgba(99, 102, 241, 0.2);
  color: var(--primary-color);
}

.nav-icon {
  font-size: 16px;
}

.nav-label {
  font-size: 14px;
  font-weight: 500;
}

.navbar-user {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.user-avatar {
  width: 32px;
  height: 32px;
  background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 600;
  color: white;
}

.user-name {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-color);
}

@media (max-width: 900px) {
  .nav-label {
    display: none;
  }
  
  .navbar-nav {
    gap: 2px;
  }
  
  .nav-item {
    padding: 8px 12px;
  }
}

@media (max-width: 600px) {
  .brand-name {
    display: none;
  }
  
  .user-name {
    display: none;
  }
}
</style>
