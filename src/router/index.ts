import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/home'
  },
  {
    path: '/home',
    name: 'Home',
    component: () => import('@/views/HomeView.vue')
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/LoginView.vue')
  },
  {
    path: '/problems',
    name: 'Problems',
    component: () => import('@/views/ProblemsView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/practice/:problemId',
    name: 'Practice',
    component: () => import('@/views/PracticeView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/arena',
    name: 'Arena',
    component: () => import('@/views/ArenaView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/arena/playing',
    name: 'ArenaPlaying',
    component: () => import('@/views/ArenaPlayingView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/daily',
    name: 'Daily',
    component: () => import('@/views/DailyView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/leaderboard',
    name: 'Leaderboard',
    component: () => import('@/views/LeaderboardView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/history',
    name: 'History',
    component: () => import('@/views/HistoryView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/admin/problems',
    name: 'AdminProblems',
    component: () => import('@/views/AdminProblemsView.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, _from, next) => {
  const currentUser = localStorage.getItem('coding_arena_current_user')
  
  if (to.meta.requiresAuth && !currentUser) {
    next({ name: 'Login', query: { redirect: to.fullPath } })
  } else {
    next()
  }
})

export default router
