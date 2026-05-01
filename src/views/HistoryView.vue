<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useUserStore } from '@/stores/userStore'
import { useProblemStore } from '@/stores/problemStore'
import { useArenaStore } from '@/stores/arenaStore'
import { getUserPracticeRecords, getUserArenaRecords } from '@/utils/storage'
import type { PracticeRecord, ArenaRecord, UserStatistics } from '@/types'

const userStore = useUserStore()
const problemStore = useProblemStore()
const arenaStore = useArenaStore()

const selectedTab = ref<'practice' | 'arena' | 'stats'>('practice')
const practiceRecords = ref<PracticeRecord[]>([])
const arenaRecords = ref<ArenaRecord[]>([])
const stats = ref<UserStatistics | null>(null)

onMounted(() => {
  problemStore.initProblems()
  arenaStore.refreshRecords()
  loadRecords()
})

watch(() => userStore.currentUser, () => {
  loadRecords()
}, { immediate: true })

function loadRecords() {
  if (!userStore.currentUser) return
  
  practiceRecords.value = getUserPracticeRecords(userStore.currentUser.id)
  arenaRecords.value = getUserArenaRecords(userStore.currentUser.id)
  calculateStats()
}

function calculateStats() {
  const solved = new Set<string>()
  const attempted = new Set<string>()
  let totalTime = 0
  let totalSolvedCount = 0
  
  const difficultyStats = {
    easy: { solved: 0, total: 0, accuracy: 0 },
    medium: { solved: 0, total: 0, accuracy: 0 },
    hard: { solved: 0, total: 0, accuracy: 0 }
  }
  
  const categoryStats: Record<string, { solved: number; total: number; accuracy: number }> = {}
  
  const allProblems = problemStore.problems
  const problemMap = new Map(allProblems.map(p => [p.id, p]))
  
  practiceRecords.value.forEach(record => {
    const problem = problemMap.get(record.problemId)
    if (!problem) return
    
    attempted.add(record.problemId)
    difficultyStats[problem.difficulty].total++
    
    if (!categoryStats[problem.category]) {
      categoryStats[problem.category] = { solved: 0, total: 0, accuracy: 0 }
    }
    categoryStats[problem.category].total++
    
    if (record.bestSubmission?.isCorrect) {
      solved.add(record.problemId)
      difficultyStats[problem.difficulty].solved++
      categoryStats[problem.category].solved++
      totalTime += record.bestSubmission.timeSpent
      totalSolvedCount++
    }
  })
  
  arenaRecords.value.forEach(record => {
    record.problems.forEach(p => {
      const problem = problemMap.get(p.problemId)
      if (!problem) return
      
      attempted.add(p.problemId)
      difficultyStats[problem.difficulty].total++
      
      if (!categoryStats[problem.category]) {
        categoryStats[problem.category] = { solved: 0, total: 0, accuracy: 0 }
      }
      categoryStats[problem.category].total++
      
      if (p.isCorrect) {
        solved.add(p.problemId)
        difficultyStats[problem.difficulty].solved++
        categoryStats[problem.category].solved++
        totalTime += p.timeSpent
        totalSolvedCount++
      }
    })
  })
  
  Object.values(difficultyStats).forEach(s => {
    s.accuracy = s.total > 0 ? Math.round((s.solved / s.total) * 100) : 0
  })
  
  Object.values(categoryStats).forEach(s => {
    s.accuracy = s.total > 0 ? Math.round((s.solved / s.total) * 100) : 0
  })
  
  stats.value = {
    totalSolved: solved.size,
    totalAttempted: attempted.size,
    accuracy: attempted.size > 0 ? Math.round((solved.size / attempted.size) * 100) : 0,
    averageTime: totalSolvedCount > 0 ? Math.round(totalTime / totalSolvedCount) : 0,
    difficultyStats,
    categoryStats
  }
}

const tabs = [
  { key: 'practice' as const, label: '练习记录', icon: '📝' },
  { key: 'arena' as const, label: '擂台记录', icon: '⚔️' },
  { key: 'stats' as const, label: '统计数据', icon: '📊' }
]

function formatTime(ms: number): string {
  if (ms < 1000) return `${ms}ms`
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`
  const minutes = Math.floor(ms / 60000)
  const seconds = Math.floor((ms % 60000) / 1000)
  return `${minutes}m ${seconds}s`
}

function formatDate(timestamp: number): string {
  const date = new Date(timestamp)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

function getProblemTitle(problemId: string): string {
  const problem = problemStore.problems.find(p => p.id === problemId)
  return problem?.title || problemId
}

const categoryLabels: Record<string, string> = {
  array: '数组',
  string: '字符串',
  math: '数学',
  recursion: '递归',
  linkedlist: '链表',
  tree: '树'
}
</script>

<template>
  <div class="history-view fade-in">
    <div class="container">
      <div class="page-header">
        <h1 class="page-title">📊 历史记录</h1>
        <p class="page-subtitle">查看你的挑战记录和统计数据</p>
      </div>

      <div class="tabs-section">
        <div class="tabs-row">
          <button 
            v-for="tab in tabs" 
            :key="tab.key"
            class="tab-btn"
            :class="{ active: selectedTab === tab.key }"
            @click="selectedTab = tab.key"
          >
            <span class="tab-icon">{{ tab.icon }}</span>
            <span class="tab-label">{{ tab.label }}</span>
          </button>
        </div>
      </div>

      <div v-show="selectedTab === 'practice'" class="tab-content">
        <div v-if="practiceRecords.length > 0" class="records-list">
          <div 
            v-for="record in practiceRecords.slice().reverse()" 
            :key="record.id"
            class="record-card card"
          >
            <div class="record-header">
              <div class="record-title">
                <span class="problem-id">{{ record.problemId.toUpperCase() }}</span>
                <h3 class="problem-title">{{ getProblemTitle(record.problemId) }}</h3>
              </div>
              <div class="record-status" :class="record.bestSubmission?.isCorrect ? 'success' : 'pending'">
                {{ record.bestSubmission?.isCorrect ? '✓ 已通过' : '○ 未通过' }}
              </div>
            </div>
            
            <div class="record-stats">
              <div class="stat-item">
                <span class="stat-label">提交次数</span>
                <span class="stat-value">{{ record.submissions.length }}</span>
              </div>
              <div v-if="record.bestSubmission" class="stat-item">
                <span class="stat-label">最佳用时</span>
                <span class="stat-value">{{ formatTime(record.bestSubmission.timeSpent) }}</span>
              </div>
              <div v-if="record.bestSubmission" class="stat-item">
                <span class="stat-label">通过用例</span>
                <span class="stat-value">
                  {{ record.bestSubmission.passedCount }}/{{ record.bestSubmission.totalCount }}
                </span>
              </div>
              <div class="stat-item">
                <span class="stat-label">最后更新</span>
                <span class="stat-value">{{ formatDate(record.updatedAt) }}</span>
              </div>
            </div>
          </div>
        </div>
        
        <div v-else class="no-records card">
          <span class="no-records-icon">📝</span>
          <h3 class="no-records-title">暂无练习记录</h3>
          <p class="no-records-desc">还没有进行过任何练习，快去挑战一道题目吧！</p>
          <button class="btn btn-primary mt-4" @click="$router.push('/problems')">
            浏览题库
          </button>
        </div>
      </div>

      <div v-show="selectedTab === 'arena'" class="tab-content">
        <div v-if="arenaRecords.length > 0" class="records-list">
          <div 
            v-for="record in arenaRecords.slice().reverse()" 
            :key="record.id"
            class="record-card card"
            :class="{ 'daily-challenge': record.mode === 'daily' }"
          >
            <div class="record-header">
              <div class="record-title">
                <span class="mode-badge" :class="record.mode === 'daily' ? 'badge-warning' : 'badge-danger'">
                  {{ record.mode === 'daily' ? '🎯 每日挑战' : '⚔️ 限时擂台' }}
                </span>
                <h3 class="score-display">
                  <span class="score">{{ record.totalScore }}</span>
                  <span class="unit">分</span>
                </h3>
              </div>
              <div class="record-time">
                {{ formatTime(record.totalTime) }}
              </div>
            </div>
            
            <div class="problem-breakdown">
              <div 
                v-for="(p, index) in record.problems" 
                :key="p.problemId"
                class="problem-item"
                :class="{ correct: p.isCorrect }"
              >
                <span class="item-index">{{ index + 1 }}.</span>
                <span class="item-title">{{ getProblemTitle(p.problemId) }}</span>
                <span class="item-score">{{ p.score }} 分</span>
                <span class="item-status">{{ p.isCorrect ? '✓' : '✗' }}</span>
              </div>
            </div>
            
            <div class="record-footer">
              <span class="record-date">完成于 {{ formatDate(record.completedAt || record.startedAt) }}</span>
            </div>
          </div>
        </div>
        
        <div v-else class="no-records card">
          <span class="no-records-icon">⚔️</span>
          <h3 class="no-records-title">暂无擂台记录</h3>
          <p class="no-records-desc">还没有参加过任何挑战，快来证明你的实力！</p>
          <button class="btn btn-primary mt-4" @click="$router.push('/arena')">
            开始挑战
          </button>
        </div>
      </div>

      <div v-show="selectedTab === 'stats'" class="tab-content">
        <div v-if="stats" class="stats-grid">
          <div class="summary-card card">
            <h3 class="card-title">总体概览</h3>
            <div class="summary-stats">
              <div class="stat-item">
                <span class="stat-value large">{{ stats.totalSolved }}</span>
                <span class="stat-label">已解决</span>
              </div>
              <div class="stat-item">
                <span class="stat-value large">{{ stats.totalAttempted }}</span>
                <span class="stat-label">已尝试</span>
              </div>
              <div class="stat-item">
                <span class="stat-value large">{{ stats.accuracy }}%</span>
                <span class="stat-label">正确率</span>
              </div>
              <div class="stat-item">
                <span class="stat-value large">{{ formatTime(stats.averageTime) }}</span>
                <span class="stat-label">平均用时</span>
              </div>
            </div>
          </div>

          <div class="difficulty-card card">
            <h3 class="card-title">难度统计</h3>
            <div class="difficulty-stats">
              <div class="diff-row">
                <span class="diff-label badge badge-easy">简单</span>
                <div class="diff-progress">
                  <div class="progress-bar" :style="{ width: `${stats.difficultyStats.easy.accuracy}%` }"></div>
                </div>
                <span class="diff-value">
                  {{ stats.difficultyStats.easy.solved }}/{{ stats.difficultyStats.easy.total }}
                </span>
              </div>
              <div class="diff-row">
                <span class="diff-label badge badge-medium">中等</span>
                <div class="diff-progress">
                  <div class="progress-bar medium" :style="{ width: `${stats.difficultyStats.medium.accuracy}%` }"></div>
                </div>
                <span class="diff-value">
                  {{ stats.difficultyStats.medium.solved }}/{{ stats.difficultyStats.medium.total }}
                </span>
              </div>
              <div class="diff-row">
                <span class="diff-label badge badge-hard">困难</span>
                <div class="diff-progress">
                  <div class="progress-bar hard" :style="{ width: `${stats.difficultyStats.hard.accuracy}%` }"></div>
                </div>
                <span class="diff-value">
                  {{ stats.difficultyStats.hard.solved }}/{{ stats.difficultyStats.hard.total }}
                </span>
              </div>
            </div>
          </div>

          <div class="category-card card">
            <h3 class="card-title">分类统计</h3>
            <div class="category-list">
              <div 
                v-for="(data, category) in stats.categoryStats" 
                :key="category"
                class="category-item"
              >
                <span class="cat-label">{{ categoryLabels[category] || category }}</span>
                <div class="cat-info">
                  <span class="cat-count">{{ data.solved }}/{{ data.total }}</span>
                  <span class="cat-accuracy">{{ data.accuracy }}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div v-else class="no-records card">
          <span class="no-records-icon">📊</span>
          <h3 class="no-records-title">暂无统计数据</h3>
          <p class="no-records-desc">开始挑战题目后，这里会显示你的统计数据</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.page-header {
  margin-bottom: 24px;
}

.page-title {
  font-size: 28px;
  font-weight: 700;
  margin-bottom: 8px;
}

.page-subtitle {
  font-size: 14px;
  color: var(--text-muted);
}

.tabs-section {
  margin-bottom: 24px;
}

.tabs-row {
  display: inline-flex;
  background: var(--bg-secondary);
  border-radius: var(--radius-lg);
  padding: 4px;
}

.tab-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: transparent;
  border: none;
  border-radius: var(--radius);
  font-size: 14px;
  font-weight: 500;
  color: var(--text-secondary);
  transition: var(--transition);
}

.tab-btn:hover {
  color: var(--text-color);
}

.tab-btn.active {
  background: var(--primary-color);
  color: white;
}

.tab-icon {
  font-size: 16px;
}

.records-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.record-card {
  transition: var(--transition);
}

.record-card:hover {
  border-color: var(--primary-color);
}

.record-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.record-title {
  display: flex;
  align-items: center;
  gap: 12px;
}

.problem-id {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-muted);
  background: var(--bg-tertiary);
  padding: 4px 10px;
  border-radius: 4px;
}

.problem-title {
  font-size: 16px;
  font-weight: 600;
}

.record-status {
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 500;
  background: var(--bg-tertiary);
  color: var(--text-muted);
}

.record-status.success {
  background: rgba(16, 185, 129, 0.15);
  color: var(--success-color);
}

.record-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 16px;
  padding-top: 16px;
  border-top: 1px solid var(--border-color);
}

.stat-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-label {
  font-size: 12px;
  color: var(--text-muted);
}

.stat-value {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-color);
}

.stat-value.large {
  font-size: 32px;
}

.no-records {
  text-align: center;
  padding: 60px 24px;
}

.no-records-icon {
  font-size: 48px;
  display: block;
  margin-bottom: 16px;
}

.no-records-title {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 8px;
}

.no-records-desc {
  font-size: 14px;
  color: var(--text-muted);
}

.mode-badge {
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 500;
}

.badge-warning {
  background: rgba(245, 158, 11, 0.2);
  color: var(--warning-color);
}

.badge-danger {
  background: rgba(239, 68, 68, 0.2);
  color: var(--danger-color);
}

.score-display {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.score-display .score {
  font-size: 28px;
  font-weight: 700;
  color: var(--success-color);
}

.score-display .unit {
  font-size: 14px;
  color: var(--text-muted);
}

.record-time {
  font-family: var(--font-mono);
  font-size: 18px;
  font-weight: 600;
  color: var(--text-secondary);
}

.problem-breakdown {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 0;
  border-top: 1px solid var(--border-color);
  border-bottom: 1px solid var(--border-color);
  margin: 12px 0;
}

.problem-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  background: var(--bg-tertiary);
  border-radius: var(--radius);
  border: 1px solid transparent;
}

.problem-item.correct {
  border-color: var(--success-color);
  background: rgba(16, 185, 129, 0.1);
}

.item-index {
  font-size: 13px;
  color: var(--text-muted);
}

.item-title {
  flex: 1;
  font-size: 13px;
  font-weight: 500;
}

.item-score {
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 600;
  color: var(--primary-color);
}

.item-status {
  font-size: 14px;
  font-weight: bold;
}

.problem-item.correct .item-status {
  color: var(--success-color);
}

.record-footer {
  padding-top: 8px;
}

.record-date {
  font-size: 12px;
  color: var(--text-muted);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
}

.card-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 20px;
}

.summary-stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.summary-stats .stat-item {
  text-align: center;
  padding: 16px;
  background: var(--bg-tertiary);
  border-radius: var(--radius);
}

.difficulty-stats {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.diff-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.diff-label {
  min-width: 60px;
}

.diff-progress {
  flex: 1;
  height: 8px;
  background: var(--bg-tertiary);
  border-radius: 4px;
  overflow: hidden;
}

.progress-bar {
  height: 100%;
  background: var(--success-color);
  border-radius: 4px;
  transition: width 0.3s ease;
}

.progress-bar.medium {
  background: var(--warning-color);
}

.progress-bar.hard {
  background: var(--danger-color);
}

.diff-value {
  font-family: var(--font-mono);
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary);
  min-width: 50px;
  text-align: right;
}

.category-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.category-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 12px;
  background: var(--bg-tertiary);
  border-radius: var(--radius);
}

.cat-label {
  font-size: 14px;
  font-weight: 500;
}

.cat-info {
  display: flex;
  gap: 12px;
  font-family: var(--font-mono);
  font-size: 13px;
}

.cat-count {
  color: var(--text-secondary);
}

.cat-accuracy {
  color: var(--success-color);
  font-weight: 600;
}

@media (max-width: 600px) {
  .tabs-row {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    width: 100%;
  }
  
  .tab-btn {
    flex-direction: column;
    padding: 10px 8px;
  }
  
  .record-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .summary-stats {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
