<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/stores/userStore'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const mode = ref<'login' | 'register'>('login')
const nickname = ref('')
const error = ref('')

const users = computed(() => userStore.users)

const redirectPath = computed(() => {
  return route.query.redirect as string || '/home'
})

function switchMode(newMode: 'login' | 'register') {
  mode.value = newMode
  error.value = ''
}

function handleRegister() {
  error.value = ''
  
  if (!nickname.value.trim()) {
    error.value = '请输入昵称'
    return
  }
  
  if (nickname.value.trim().length < 2) {
    error.value = '昵称至少需要2个字符'
    return
  }
  
  const existingUser = users.value.find(u => 
    u.nickname.toLowerCase() === nickname.value.trim().toLowerCase()
  )
  
  if (existingUser) {
    error.value = '该昵称已存在，请选择其他昵称'
    return
  }
  
  userStore.registerUser(nickname.value.trim())
  router.push(redirectPath.value)
}

function handleLogin(user: { id: string; nickname: string }) {
  error.value = ''
  userStore.switchToUser(user.id)
  router.push(redirectPath.value)
}
</script>

<template>
  <div class="login-view fade-in">
    <div class="container">
      <div class="login-container">
        <div class="login-header">
          <span class="login-icon">💻</span>
          <h1 class="login-title">编程挑战擂台</h1>
          <p class="login-subtitle">开始你的算法竞技之旅</p>
        </div>

        <div class="mode-tabs">
          <button 
            class="mode-tab" 
            :class="{ active: mode === 'login' }"
            @click="switchMode('login')"
          >
            选择账号
          </button>
          <button 
            class="mode-tab" 
            :class="{ active: mode === 'register' }"
            @click="switchMode('register')"
          >
            新建账号
          </button>
        </div>

        <div class="login-content">
          <div v-if="mode === 'login'" class="login-section">
            <template v-if="users.length > 0">
              <h3 class="section-label">选择你的账号</h3>
              <div class="user-list">
                <div 
                  v-for="user in users" 
                  :key="user.id"
                  class="user-item"
                  @click="handleLogin(user)"
                >
                  <div class="user-avatar">{{ user.nickname.charAt(0) }}</div>
                  <span class="user-name">{{ user.nickname }}</span>
                  <span class="user-arrow">→</span>
                </div>
              </div>
            </template>
            
            <div v-else class="no-users">
              <span class="no-users-icon">👤</span>
              <p>暂无账号，请先创建一个新账号</p>
              <button class="btn btn-primary mt-4" @click="switchMode('register')">
                创建账号
              </button>
            </div>
          </div>

          <div v-if="mode === 'register'" class="register-section">
            <h3 class="section-label">创建新账号</h3>
            
            <form @submit.prevent="handleRegister">
              <div class="form-group">
                <label class="form-label">昵称</label>
                <input 
                  v-model="nickname"
                  type="text" 
                  class="form-input"
                  placeholder="输入你的昵称 (至少2个字符)"
                  @keyup.enter="handleRegister"
                  autocomplete="off"
                />
              </div>

              <div v-if="error" class="error-message">
                ⚠️ {{ error }}
              </div>

              <button type="submit" class="btn btn-lg btn-primary w-full">
                🚀 创建并开始
              </button>
            </form>
          </div>
        </div>

        <div class="login-footer">
          <p>💡 提示：支持创建多个账号，各自独立保存成绩记录</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.login-view {
  min-height: calc(100vh - 120px);
  display: flex;
  align-items: center;
  justify-content: center;
}

.login-container {
  max-width: 480px;
  width: 100%;
}

.login-header {
  text-align: center;
  margin-bottom: 32px;
}

.login-icon {
  font-size: 56px;
  display: block;
  margin-bottom: 16px;
}

.login-title {
  font-size: 28px;
  font-weight: 800;
  background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 8px;
}

.login-subtitle {
  font-size: 14px;
  color: var(--text-muted);
}

.mode-tabs {
  display: flex;
  background: var(--bg-secondary);
  border-radius: var(--radius);
  padding: 4px;
  margin-bottom: 24px;
}

.mode-tab {
  flex: 1;
  padding: 12px 16px;
  background: transparent;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  color: var(--text-muted);
  transition: var(--transition);
}

.mode-tab:hover {
  color: var(--text-color);
}

.mode-tab.active {
  background: var(--primary-color);
  color: white;
}

.login-content {
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  padding: 24px;
}

.section-label {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-secondary);
  margin-bottom: 16px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.user-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.user-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  background: var(--bg-tertiary);
  border-radius: var(--radius);
  cursor: pointer;
  transition: var(--transition);
}

.user-item:hover {
  background: var(--bg-color);
  transform: translateX(4px);
}

.user-avatar {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  font-weight: 600;
  color: white;
}

.user-name {
  flex: 1;
  font-size: 15px;
  font-weight: 500;
}

.user-arrow {
  font-size: 18px;
  color: var(--text-muted);
  transition: var(--transition);
}

.user-item:hover .user-arrow {
  color: var(--primary-color);
}

.no-users {
  text-align: center;
  padding: 24px;
}

.no-users-icon {
  font-size: 48px;
  display: block;
  margin-bottom: 16px;
}

.no-users p {
  color: var(--text-muted);
  margin-bottom: 16px;
}

.error-message {
  padding: 12px 16px;
  background: rgba(239, 68, 68, 0.15);
  border: 1px solid rgba(239, 68, 68, 0.3);
  border-radius: var(--radius);
  color: var(--danger-color);
  font-size: 13px;
  margin-bottom: 16px;
}

.w-full {
  width: 100%;
}

.login-footer {
  text-align: center;
  margin-top: 24px;
  padding: 16px;
  background: var(--bg-secondary);
  border-radius: var(--radius);
  border: 1px solid var(--border-color);
}

.login-footer p {
  font-size: 13px;
  color: var(--text-muted);
}

@media (max-width: 480px) {
  .login-view {
    padding: 0 16px;
  }
  
  .login-header {
    margin-bottom: 24px;
  }
  
  .login-title {
    font-size: 24px;
  }
}
</style>
