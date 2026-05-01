<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useProblemStore } from '@/stores/problemStore'
import { useArenaStore } from '@/stores/arenaStore'
import { useUserStore } from '@/stores/userStore'
import CodeEditor from '@/components/CodeEditor.vue'

const problemStore = useProblemStore()
const arenaStore = useArenaStore()
const userStore = useUserStore()

const showHints = ref(false)
const startTime = ref(Date.now())
const lastSubmission = ref<{ passed: boolean; score: number; time: number } | null>(null)

const today = computed(() => new Date().toDateString())

const dailyProblem = computed(() => {
  return problemStore.dailyProblem
})

function formatTime(ms: number): string {
  if (ms < 1000) return `${ms}ms`
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`
  const minutes = Math.floor(ms / 60000)
  const seconds = Math.floor((ms % 60000) / 1000)
  return `${minutes}m ${seconds}s`
}

const difficultyColors: Record<string, string> = {
  easy: 'badge-easy',
  medium: 'badge-medium',
  hard: 'badge-hard'
}

const difficultyLabels: Record<string, string> = {
  easy: '简单',
  medium: '中等',
  hard: '困难'
}

const categoryLabels: Record<string, string> = {
  array: '数组',
  string: '字符串',
  math: '数学',
  recursion: '递归',
  linkedlist: '链表',
  tree: '树'
}

onMounted(() => {
  problemStore.initProblems()
  startTime.value = Date.now()
})

async function handleSubmit(result: { 
  allPassed: boolean; 
  passedCount: number; 
  totalCount: number; 
  score: number; 
  code: string 
}) {
  const timeSpent = Date.now() - startTime.value
  
  lastSubmission.value = {
    passed: result.allPassed,
    score: result.allPassed ? result.score : 0,
    time: timeSpent
  }
  
  if (result.allPassed && userStore.currentUser && dailyProblem.value) {
    arenaStore.startArena(
      userStore.currentUser.id,
      [dailyProblem.value.id],
      'daily',
      60 * 60 * 1000
    )
    
    arenaStore.submitProblem(
      dailyProblem.value.id,
      result.allPassed,
      result.passedCount,
      result.totalCount,
      result.code
    )
    
    arenaStore.completeArena()
  }
}
</script>

<template>
  <div class="daily-view fade-in">
    <div class="container">
      <div class="page-header">
        <h1 class="page-title">🎯 每日挑战</h1>
        <p class="page-subtitle">今天的精选题目，挑战你的编程能力</p>
        <span class="date-badge">{{ today }}</span>
      </div>

      <div v-if="dailyProblem" class="daily-layout">
        <div class="problem-panel">
          <div class="section-card">
            <div class="problem-header">
              <h3 class="problem-title">
                <span class="problem-id">{{ dailyProblem.id.toUpperCase() }}</span>
                {{ dailyProblem.title }}
              </h3>
              <div class="problem-meta">
                <span :class="['badge', difficultyColors[dailyProblem.difficulty]]">
                  {{ difficultyLabels[dailyProblem.difficulty] }}
                </span>
                <span :class="['badge', `badge-${dailyProblem.category}`]">
                  {{ categoryLabels[dailyProblem.category] }}
                </span>
                <span class="badge badge-secondary">
                  {{ dailyProblem.testCases.length }} 个用例
                </span>
              </div>
            </div>

            <div class="problem-body">
              <div class="section">
                <h4 class="section-label">题目描述</h4>
                <p class="problem-description">{{ dailyProblem.description }}</p>
              </div>

              <div class="section">
                <h4 class="section-label">输入输出</h4>
                <div class="io-block">
                  <div class="io-row">
                    <span class="io-label">输入:</span>
                    <p class="io-text">{{ dailyProblem.inputDescription }}</p>
                  </div>
                  <div class="io-row">
                    <span class="io-label">输出:</span>
                    <p class="io-text">{{ dailyProblem.outputDescription }}</p>
                  </div>
                </div>
              </div>

              <div v-if="dailyProblem.hints && dailyProblem.hints.length > 0" class="section">
                <button 
                  class="hints-toggle" 
                  @click="showHints = !showHints"
                >
                  <span>💡 解题提示 ({{ dailyProblem.hints.length }})</span>
                  <span class="toggle-icon">{{ showHints ? '−' : '+' }}</span>
                </button>
                
                <div v-if="showHints" class="hints-content">
                  <div 
                    v-for="(hint, index) in dailyProblem.hints" 
                    :key="index"
                    class="hint-item"
                  >
                    <span class="hint-number">{{ index + 1 }}.</span>
                    <p class="hint-text">{{ hint }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div v-if="lastSubmission" class="section-card result-card" :class="{ success: lastSubmission.passed }">
            <h4 class="section-label">提交结果</h4>
            <div class="result-content">
              <div class="result-status">
                <span class="status-icon">{{ lastSubmission.passed ? '🎉' : '❌' }}</span>
                <span class="status-text">
                  {{ lastSubmission.passed ? '恭喜！全部通过！' : '未通过所有测试用例' }}
                </span>
              </div>
              <div class="result-stats">
                <div class="stat">
                  <span class="stat-label">得分</span>
                  <span class="stat-value score">{{ lastSubmission.score }}</span>
                </div>
                <div class="stat">
                  <span class="stat-label">耗时</span>
                  <span class="stat-value">{{ formatTime(lastSubmission.time) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="editor-panel">
          <CodeEditor
            :initial-code="dailyProblem.initialCode"
            :function-name="dailyProblem.functionName"
            :test-cases="dailyProblem.testCases"
            @submit="handleSubmit"
          />
        </div>
      </div>

      <div v-else class="no-problem card">
        <span class="no-problem-icon">🔍</span>
        <h3 class="no-problem-title">题目加载中...</h3>
        <p class="no-problem-desc">请稍候，正在为您准备今日题目</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.page-header {
  margin-bottom: 24px;
  text-align: center;
}

.page-title {
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 8px;
}

.page-subtitle {
  font-size: 14px;
  color: var(--text-muted);
  margin-bottom: 12px;
}

.date-badge {
  display: inline-block;
  padding: 6px 16px;
  background: rgba(99, 102, 241, 0.15);
  border: 1px solid rgba(99, 102, 241, 0.3);
  border-radius: 20px;
  font-size: 13px;
  color: var(--primary-color);
  font-weight: 500;
}

.daily-layout {
  display: grid;
  grid-template-columns: 400px 1fr;
  gap: 24px;
}

.problem-panel {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-height: calc(100vh - 200px);
  overflow-y: auto;
  padding-right: 8px;
}

.problem-panel::-webkit-scrollbar {
  width: 6px;
}

.problem-panel::-webkit-scrollbar-track {
  background: var(--bg-tertiary);
  border-radius: 3px;
}

.problem-panel::-webkit-scrollbar-thumb {
  background: var(--text-muted);
  border-radius: 3px;
}

.section-card {
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  padding: 20px;
}

.problem-header {
  margin-bottom: 20px;
}

.problem-title {
  font-size: 20px;
  font-weight: 600;
  margin-bottom: 12px;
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

.problem-meta {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.badge-secondary {
  background: var(--bg-tertiary);
  color: var(--text-secondary);
}

.problem-body {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.section {
  padding-bottom: 16px;
  border-bottom: 1px solid var(--border-color);
}

.section:last-child {
  padding-bottom: 0;
  border-bottom: none;
}

.section-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 8px;
}

.problem-description {
  font-size: 14px;
  line-height: 1.7;
  color: var(--text-color);
  white-space: pre-wrap;
}

.io-block {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.io-row {
  display: flex;
  gap: 8px;
}

.io-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-muted);
  min-width: 40px;
}

.io-text {
  flex: 1;
  font-size: 13px;
  color: var(--text-secondary);
  line-height: 1.5;
}

.hints-toggle {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: transparent;
  border: none;
  padding: 0;
  cursor: pointer;
  color: var(--secondary-color);
  font-size: 14px;
  font-weight: 600;
}

.toggle-icon {
  font-size: 18px;
  color: var(--text-muted);
}

.hints-content {
  margin-top: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.hint-item {
  display: flex;
  gap: 8px;
}

.hint-number {
  font-size: 13px;
  font-weight: 600;
  color: var(--secondary-color);
}

.hint-text {
  font-size: 13px;
  color: var(--text-secondary);
  line-height: 1.5;
}

.result-card {
  border: 2px solid var(--border-color);
}

.result-card.success {
  border-color: var(--success-color);
  background: rgba(16, 185, 129, 0.05);
}

.result-content {
  text-align: center;
}

.result-status {
  margin-bottom: 16px;
}

.status-icon {
  font-size: 32px;
  display: block;
  margin-bottom: 8px;
}

.status-text {
  font-size: 16px;
  font-weight: 600;
}

.result-card.success .status-text {
  color: var(--success-color);
}

.result-stats {
  display: flex;
  justify-content: center;
  gap: 32px;
}

.stat {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stat-label {
  font-size: 12px;
  color: var(--text-muted);
  margin-bottom: 4px;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: var(--text-color);
}

.stat-value.score {
  color: var(--success-color);
}

.editor-panel {
  min-height: 0;
}

.no-problem {
  text-align: center;
  padding: 60px 24px;
}

.no-problem-icon {
  font-size: 48px;
  display: block;
  margin-bottom: 16px;
}

.no-problem-title {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 8px;
}

.no-problem-desc {
  font-size: 14px;
  color: var(--text-muted);
}

@media (max-width: 1024px) {
  .daily-layout {
    grid-template-columns: 1fr;
  }
  
  .problem-panel {
    max-height: none;
    order: 2;
  }
  
  .editor-panel {
    order: 1;
  }
}
</style>
