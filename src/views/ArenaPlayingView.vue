<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useProblemStore } from '@/stores/problemStore'
import { useArenaStore } from '@/stores/arenaStore'
import CodeEditor from '@/components/CodeEditor.vue'
import type { Problem } from '@/types'

const router = useRouter()
const problemStore = useProblemStore()
const arenaStore = useArenaStore()

const showConfirmEnd = ref(false)
const showResult = ref(false)
const submitting = ref(false)
const timerInterval = ref<number | null>(null)
const remainingTime = ref(15 * 60 * 1000)
const codeMap = ref<Record<string, string>>({})
const problemStartTimes = ref<Record<string, number>>({})

const currentArena = computed(() => arenaStore.currentArena)
const currentProblemIndex = computed(() => arenaStore.currentProblemIndex)
const problems = computed(() => problemStore.problems)

const currentProblem = computed((): Problem | undefined => {
  if (!currentArena.value) return undefined
  const problemId = currentArena.value.problemIds[currentProblemIndex.value]
  return problems.value.find(p => p.id === problemId)
})

const currentProblemDetail = computed(() => {
  if (!currentArena.value) return undefined
  return currentArena.value.problems[currentProblemIndex.value]
})

const allProblemsSubmitted = computed(() => {
  if (!currentArena.value) return false
  return currentArena.value.problems.every(p => p.submittedAt !== undefined)
})

const formattedTime = computed(() => {
  const ms = remainingTime.value
  if (ms <= 0) return '00:00'
  
  const totalSeconds = Math.ceil(ms / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
})

const isTimeCritical = computed(() => {
  return remainingTime.value <= 60 * 1000
})

function startTimer() {
  if (timerInterval.value) return
  
  timerInterval.value = window.setInterval(() => {
    if (currentArena.value) {
      remainingTime.value = arenaStore.getRemainingTime()
      
      if (remainingTime.value <= 0) {
        stopTimer()
        endArena()
      }
    }
  }, 1000)
}

function stopTimer() {
  if (timerInterval.value) {
    clearInterval(timerInterval.value)
    timerInterval.value = null
  }
}

onMounted(() => {
  problemStore.initProblems()
  
  if (!currentArena.value) {
    router.push('/arena')
    return
  }
  
  remainingTime.value = arenaStore.getRemainingTime()
  
  currentArena.value.problemIds.forEach((id) => {
    const problem = problems.value.find(p => p.id === id)
    if (problem) {
      codeMap.value[id] = problem.initialCode
    }
    problemStartTimes.value[id] = Date.now()
  })
  
  startTimer()
})

onUnmounted(() => {
  stopTimer()
})

function switchProblem(index: number) {
  arenaStore.switchToProblem(index)
}

function handleSubmit(result: { 
  allPassed: boolean; 
  passedCount: number; 
  totalCount: number; 
  score: number; 
  code: string 
}) {
  if (!currentArena.value || !currentProblem.value) return
  
  const problemId = currentProblem.value.id
  
  arenaStore.submitProblem(
    problemId,
    result.allPassed,
    result.passedCount,
    result.totalCount,
    result.code
  )
}

async function submitCurrentProblem() {
  // 此函数保留用于外部按钮，但实际提交逻辑由handleSubmit处理
}

function confirmEndArena() {
  showConfirmEnd.value = true
}

function cancelEnd() {
  showConfirmEnd.value = false
}

function endArena() {
  showConfirmEnd.value = false
  stopTimer()
  
  const result = arenaStore.completeArena()
  if (result) {
    showResult.value = true
  }
}

function goToLeaderboard() {
  router.push('/leaderboard')
}

function goBack() {
  router.push('/arena')
}

const difficultyLabels: Record<string, string> = {
  easy: '简单',
  medium: '中等',
  hard: '困难'
}

const difficultyColors: Record<string, string> = {
  easy: 'badge-easy',
  medium: 'badge-medium',
  hard: 'badge-hard'
}
</script>

<template>
  <div class="arena-playing-view fade-in" v-if="currentArena">
    <div class="arena-header">
      <div class="container header-content">
        <div class="header-left">
          <span class="arena-icon">⚔️</span>
          <div class="arena-info">
            <h2 class="arena-title">限时擂台挑战</h2>
            <span class="arena-subtitle">
              题目 {{ currentProblemIndex + 1 }} / {{ currentArena.problemIds.length }}
            </span>
          </div>
        </div>
        
        <div class="header-center">
          <div class="timer-display" :class="{ critical: isTimeCritical }">
            <span class="timer-icon">⏱️</span>
            <span class="timer-value">{{ formattedTime }}</span>
          </div>
        </div>
        
        <div class="header-right">
          <button 
            class="btn btn-secondary"
            @click="confirmEndArena"
            :disabled="submitting"
          >
            结束挑战
          </button>
        </div>
      </div>
    </div>

    <div class="problem-nav">
      <div class="container">
        <div class="nav-list">
          <div 
            v-for="(problemId, index) in currentArena.problemIds" 
            :key="problemId"
            class="nav-item"
            :class="{ 
              active: index === currentProblemIndex,
              submitted: currentArena.problems[index]?.submittedAt,
              correct: currentArena.problems[index]?.isCorrect
            }"
            @click="switchProblem(index)"
          >
            <span class="nav-number">{{ index + 1 }}</span>
            <span class="nav-status">
              {{ currentArena.problems[index]?.submittedAt 
                ? (currentArena.problems[index]?.isCorrect ? '✓' : '✗')
                : '○'
              }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <div class="arena-main">
      <div class="container main-layout">
        <div class="problem-panel">
          <div v-if="currentProblem" class="section-card">
            <div class="problem-header">
              <h3 class="problem-title">{{ currentProblem.title }}</h3>
              <div class="problem-meta">
                <span :class="['badge', difficultyColors[currentProblem.difficulty]]">
                  {{ difficultyLabels[currentProblem.difficulty] }}
                </span>
                <span class="badge badge-secondary">
                  {{ currentProblem.testCases.length }} 个用例
                </span>
              </div>
            </div>
            
            <div class="problem-body">
              <div class="section">
                <h4 class="section-label">题目描述</h4>
                <p class="problem-description">{{ currentProblem.description }}</p>
              </div>
              
              <div class="section">
                <h4 class="section-label">输入输出</h4>
                <div class="io-block">
                  <div class="io-row">
                    <span class="io-label">输入:</span>
                    <p class="io-text">{{ currentProblem.inputDescription }}</p>
                  </div>
                  <div class="io-row">
                    <span class="io-label">输出:</span>
                    <p class="io-text">{{ currentProblem.outputDescription }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div v-if="currentProblemDetail" class="section-card score-card">
            <h4 class="section-label">当前得分</h4>
            <div class="score-display">
              <span class="score-value" :class="{ has: currentProblemDetail.score > 0 }">
                {{ currentProblemDetail.score || '-' }}
              </span>
              <span class="score-label">分</span>
            </div>
            <div v-if="currentProblemDetail.submittedAt" class="score-detail">
              <div class="detail-row">
                <span>通过用例:</span>
                <strong>{{ currentProblemDetail.passedCount }}/{{ currentProblemDetail.totalCount }}</strong>
              </div>
              <div class="detail-row">
                <span>耗时:</span>
                <strong>{{ (currentProblemDetail.timeSpent / 1000).toFixed(1) }}s</strong>
              </div>
            </div>
          </div>
        </div>

        <div class="editor-panel">
          <div v-if="currentProblem" class="editor-wrapper">
            <div class="editor-header">
              <div class="editor-tabs">
                <span class="tab active">代码编辑器</span>
              </div>
              <div class="editor-actions">
                <button 
                  class="btn btn-lg btn-success submit-btn"
                  @click="submitCurrentProblem"
                  :disabled="submitting || !!currentProblemDetail?.submittedAt"
                >
                  <span v-if="submitting" class="spinner"></span>
                  <span v-else-if="!!currentProblemDetail?.submittedAt">已提交</span>
                  <span v-else>🚀 提交答案</span>
                </button>
              </div>
            </div>
            
            <template v-if="currentProblem">
              <CodeEditor
                :initial-code="codeMap[currentProblem.id] || currentProblem.initialCode"
                :function-name="currentProblem.functionName"
                :test-cases="currentProblem.testCases"
                @update:code="(code: string) => codeMap[currentProblem!.id] = code"
                @submit="handleSubmit"
              />
            </template>
          </div>
        </div>
      </div>
    </div>

    <div v-if="showConfirmEnd" class="modal-overlay" @click.self="cancelEnd">
      <div class="modal">
        <div class="modal-header">
          <h3 class="modal-title">确认结束挑战？</h3>
        </div>
        <div class="modal-body">
          <p v-if="!allProblemsSubmitted" class="warning-text">
            ⚠️ 你还有题目未提交，结束后将无法继续答题。
          </p>
          <p>确定要结束本次挑战吗？</p>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="cancelEnd">取消</button>
          <button class="btn btn-danger" @click="endArena">结束挑战</button>
        </div>
      </div>
    </div>

    <div v-if="showResult && currentArena" class="modal-overlay">
      <div class="modal result-modal">
        <div class="result-header">
          <span class="result-icon">🏆</span>
          <h2 class="result-title">挑战完成！</h2>
        </div>
        
        <div class="result-scores">
          <div class="total-score">
            <span class="score-label">总得分</span>
            <span class="score-value">{{ currentArena.totalScore }}</span>
          </div>
          <div class="total-time">
            <span class="time-label">总耗时</span>
            <span class="time-value">{{ (currentArena.totalTime / 1000).toFixed(1) }}s</span>
          </div>
        </div>
        
        <div class="result-breakdown">
          <h4 class="breakdown-title">每题详情</h4>
          <div class="breakdown-list">
            <div 
              v-for="(problem, index) in currentArena.problems" 
              :key="problem.problemId"
              class="breakdown-item"
              :class="{ correct: problem.isCorrect }"
            >
              <span class="item-index">{{ index + 1 }}.</span>
              <span class="item-status">{{ problem.isCorrect ? '✓ 通过' : '✗ 未通过' }}</span>
              <span class="item-score">{{ problem.score }} 分</span>
              <span class="item-time">{{ (problem.timeSpent / 1000).toFixed(1) }}s</span>
            </div>
          </div>
        </div>
        
        <div class="result-actions">
          <button class="btn btn-secondary" @click="goBack">返回擂台</button>
          <button class="btn btn-primary" @click="goToLeaderboard">查看排行榜</button>
        </div>
      </div>
    </div>
  </div>

  <div v-else class="container text-center">
    <div class="card p-6">
      <p class="text-secondary">没有进行中的挑战</p>
      <button class="btn btn-primary mt-4" @click="goBack">
        开始新挑战
      </button>
    </div>
  </div>
</template>

<style scoped>
.arena-playing-view {
  height: calc(100vh - 64px);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.arena-header {
  background: var(--bg-secondary);
  border-bottom: 1px solid var(--border-color);
  padding: 12px 0;
  flex-shrink: 0;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.arena-icon {
  font-size: 28px;
}

.arena-info h2 {
  font-size: 16px;
  font-weight: 600;
}

.arena-subtitle {
  font-size: 12px;
  color: var(--text-muted);
}

.header-center {
  display: flex;
  align-items: center;
  justify-content: center;
}

.timer-display {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 20px;
  background: var(--bg-tertiary);
  border-radius: var(--radius-lg);
  border: 2px solid var(--border-color);
}

.timer-display.critical {
  border-color: var(--danger-color);
  background: rgba(239, 68, 68, 0.15);
  animation: pulse 1s infinite;
}

.timer-icon {
  font-size: 20px;
}

.timer-value {
  font-family: var(--font-mono);
  font-size: 28px;
  font-weight: 700;
  color: var(--text-color);
}

.timer-display.critical .timer-value {
  color: var(--danger-color);
}

.problem-nav {
  background: var(--bg-tertiary);
  border-bottom: 1px solid var(--border-color);
  padding: 12px 0;
  flex-shrink: 0;
}

.nav-list {
  display: flex;
  gap: 8px;
  justify-content: center;
}

.nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  background: var(--bg-secondary);
  border: 2px solid var(--border-color);
  border-radius: var(--radius);
  cursor: pointer;
  transition: var(--transition);
}

.nav-item:hover {
  border-color: var(--primary-color);
}

.nav-item.active {
  border-color: var(--primary-color);
  background: rgba(99, 102, 241, 0.15);
}

.nav-item.submitted {
  border-color: var(--warning-color);
}

.nav-item.correct {
  border-color: var(--success-color);
  background: rgba(16, 185, 129, 0.15);
}

.nav-number {
  font-size: 14px;
  font-weight: 600;
}

.nav-status {
  font-size: 16px;
  font-weight: bold;
}

.nav-item.correct .nav-status {
  color: var(--success-color);
}

.arena-main {
  flex: 1;
  overflow: hidden;
}

.main-layout {
  display: grid;
  grid-template-columns: 380px 1fr;
  gap: 24px;
  height: calc(100vh - 200px);
  padding: 24px 0;
}

.problem-panel {
  display: flex;
  flex-direction: column;
  gap: 16px;
  height: 100%;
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
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
}

.problem-title {
  font-size: 18px;
  font-weight: 600;
}

.problem-meta {
  display: flex;
  gap: 8px;
}

.badge-secondary {
  background: var(--bg-tertiary);
  color: var(--text-secondary);
}

.section {
  margin-bottom: 20px;
}

.section:last-child {
  margin-bottom: 0;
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
  font-size: 13px;
  line-height: 1.7;
  color: var(--text-color);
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

.score-card {
  text-align: center;
}

.score-display {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 4px;
  margin: 16px 0;
}

.score-value {
  font-size: 48px;
  font-weight: 700;
  color: var(--text-muted);
}

.score-value.has {
  color: var(--success-color);
}

.score-label {
  font-size: 16px;
  color: var(--text-muted);
}

.score-detail {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 12px;
  border-top: 1px solid var(--border-color);
}

.detail-row {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  color: var(--text-secondary);
}

.editor-panel {
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.editor-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  overflow: hidden;
}

.editor-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: var(--bg-tertiary);
  border-bottom: 1px solid var(--border-color);
}

.editor-tabs {
  display: flex;
  gap: 8px;
}

.tab {
  padding: 8px 16px;
  background: var(--bg-secondary);
  border-radius: var(--radius);
  font-size: 13px;
  font-weight: 500;
}

.tab.active {
  background: var(--primary-color);
  color: white;
}

.submit-btn {
  min-width: 140px;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn 0.2s ease-out;
}

.modal {
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  padding: 24px;
  min-width: 400px;
  max-width: 90vw;
  animation: fadeIn 0.2s ease-out;
}

.modal-header {
  margin-bottom: 16px;
}

.modal-title {
  font-size: 18px;
  font-weight: 600;
}

.modal-body {
  margin-bottom: 24px;
  color: var(--text-secondary);
}

.warning-text {
  color: var(--warning-color);
  margin-bottom: 12px;
  font-weight: 500;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.result-modal {
  min-width: 500px;
  text-align: center;
}

.result-header {
  margin-bottom: 24px;
}

.result-icon {
  font-size: 48px;
  display: block;
  margin-bottom: 12px;
}

.result-title {
  font-size: 24px;
  font-weight: 700;
}

.result-scores {
  display: flex;
  justify-content: center;
  gap: 48px;
  margin-bottom: 24px;
  padding: 20px;
  background: var(--bg-tertiary);
  border-radius: var(--radius);
}

.total-score,
.total-time {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.score-label,
.time-label {
  font-size: 12px;
  color: var(--text-muted);
  margin-bottom: 4px;
}

.score-value {
  font-size: 36px;
  font-weight: 700;
  color: var(--success-color);
}

.time-value {
  font-size: 20px;
  font-weight: 600;
  color: var(--text-color);
}

.result-breakdown {
  text-align: left;
  margin-bottom: 24px;
}

.breakdown-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-secondary);
  margin-bottom: 12px;
}

.breakdown-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.breakdown-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  background: var(--bg-tertiary);
  border-radius: var(--radius);
  border: 1px solid transparent;
}

.breakdown-item.correct {
  border-color: var(--success-color);
  background: rgba(16, 185, 129, 0.1);
}

.item-index {
  color: var(--text-muted);
}

.item-status {
  flex: 1;
  font-weight: 500;
}

.breakdown-item.correct .item-status {
  color: var(--success-color);
}

.item-score {
  font-family: var(--font-mono);
  font-weight: 600;
  min-width: 60px;
  text-align: right;
}

.item-time {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--text-muted);
  min-width: 50px;
  text-align: right;
}

.result-actions {
  display: flex;
  justify-content: center;
  gap: 12px;
}

@media (max-width: 1024px) {
  .main-layout {
    grid-template-columns: 1fr;
    height: auto;
    overflow-y: auto;
  }
  
  .problem-panel {
    height: auto;
    max-height: 400px;
  }
}

@media (max-width: 600px) {
  .header-content {
    flex-direction: column;
    gap: 12px;
  }
  
  .arena-playing-view {
    height: auto;
    min-height: calc(100vh - 64px);
  }
  
  .modal {
    min-width: auto;
    width: calc(100vw - 32px);
  }
}
</style>
