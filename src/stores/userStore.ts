import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { UserProfile } from '@/types'
import {
  getAllUsers,
  getCurrentUser,
  setCurrentUser,
  createUser,
  switchUser
} from '@/utils/storage'

export const useUserStore = defineStore('user', () => {
  const currentUser = ref<UserProfile | null>(getCurrentUser())
  const users = ref<UserProfile[]>(getAllUsers())

  const hasUser = computed(() => currentUser.value !== null)

  function refreshUsers() {
    users.value = getAllUsers()
    currentUser.value = getCurrentUser()
  }

  function registerUser(nickname: string): UserProfile {
    const user = createUser(nickname)
    refreshUsers()
    return user
  }

  function switchToUser(userId: string): UserProfile | null {
    const user = switchUser(userId)
    if (user) {
      currentUser.value = user
    }
    return user
  }

  function logout() {
    setCurrentUser(null)
    currentUser.value = null
  }

  return {
    currentUser,
    users,
    hasUser,
    refreshUsers,
    registerUser,
    switchToUser,
    logout
  }
})
