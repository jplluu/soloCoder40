<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useProblemStore } from '@/stores/problemStore'
import { useUserStore } from '@/stores/userStore'
import { getPracticeRecord, savePracticeRecord } from '@/utils/storage'
import type { SubmissionDetail, PracticeRecord } from '@/types'
import CodeEditor from '@/components/CodeEditor.vue'

const route = useRoute()
const router = useRouter()
const problemStore = useProblemStore()
const userStore = useUserStore()

const problemId = computed(() => route.params.problemId as string)
const showHints = ref(false)
const startTime = ref(Date.now())
const lastSubmission = ref<SubmissionDetail | null>(null)
const submissionHistory = ref<SubmissionDetail[]>([])

const problem = computed(() => problemStore.getProblem(problemId.value))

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
  loadPracticeRecord()
  startTime.value = Date.now()
})

function loadPracticeRecord() {
  if (!userStore.currentUser) return
  
  const record = getPracticeRecord(userStore.currentUser.id, problemId.value)
  if (record) {
    submissionHistory.value = record.submissions || []
    lastSubmission.value = record.bestSubmission || null
  }
}

function formatTime(ms: number): string {
  if (ms < 1000) return `${ms}ms`
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`
  const minutes = Math.floor(ms / 60000)
  const seconds = Math.floor((ms % 60000) / 1000)
  return `${minutes}m ${seconds}s`
}

function handleSubmit(result: { 
  allPassed: boolean; 
  passedCount: number; 
  totalCount: number; 
  score: number; 
  code: string 
}) {
  const timeSpent = Date.now() - startTime.value
  
  const submission: SubmissionDetail = {
    problemId: problemId.value,
    isCorrect: result.allPassed,
    passedCount: result.passedCount,
    totalCount: result.totalCount,
    timeSpent,
    submittedAt: Date.now(),
    code: result.code
  }
  
  lastSubmission.value = submission
  submissionHistory.value.push(submission)
  
  if (userStore.currentUser) {
    const existingRecord = getPracticeRecord(userStore.currentUser.id, problemId.value)
    
    let bestSubmission = existingRecord?.bestSubmission
    if (!bestSubmission || 
        (submission.isCorrect && !bestSubmission.isCorrect) ||
        (submission.isCorrect && bestSubmission.isCorrect && submission.timeSpent < bestSubmission.timeSpent)) {
      bestSubmission = submission
    }
    
    const practiceRecord: Omit<PracticeRecord, 'id' | 'createdAt' | 'updatedAt'> & { id?: string } = {
      id: existingRecord?.id,
      userId: userStore.currentUser.id,
      problemId: problemId.value,
      submissions: [...(existingRecord?.submissions || []), submission],
      bestSubmission
    }
    
    savePracticeRecord(practiceRecord)
  }
}

function goBack() {
  router.back()
}
</script>

<template>
  <div class="practice-view fade-in" v-if="problem">
    <div class="container">
      <div class="view-header">
        <button class="btn btn-secondary back-btn" @click="goBack">
          ← 返回
        </button>
        <div class="header-info">
          <h1 class="problem-title">
            <span class="problem-id">{{ problem.id.toUpperCase() }}</span>
            {{ problem.title }}
          </h1>
          <div class="problem-meta">
            <span :class="['badge', difficultyColors[problem.difficulty]]">
              {{ difficultyLabels[problem.difficulty] }}
            </span>
            <span :class="['badge', `badge-${problem.category}`]">
              {{ categoryLabels[problem.category] }}
            </span>
            <span class="badge badge-secondary">
              {{ problem.testCases.length }} 个测试用例
            </span>
          </div>
        </div>
      </div>

      <div class="practice-layout">
        <div class="problem-panel">
          <div class="section-card">
            <h3 class="section-title">题目描述</h3>
            <p class="problem-description">{{ problem.description }}</p>
          </div>

          <div class="section-card">
            <h3 class="section-title">输入输出</h3>
            <div class="io-section">
              <div class="io-item">
                <span class="io-label">输入:</span>
                <p class="io-desc">{{ problem.inputDescription }}</p>
              </div>
              <div class="io-item">
                <span class="io-label">输出:</span>
                <p class="io-desc">{{ problem.outputDescription }}</p>
              </div>
            </div>
          </div>

          <div class="section-card">
            <h3 class="section-title">示例测试用例</h3>
            <div class="test-cases-preview">
              <div 
                v-for="(tc, index in problem.testCases.slice(0, 3)" 
                :key="tc.id"
                class="test-case-preview"
              >
                <div class="tc-header">用例 {{ index + 1 }}</div>
                <div class="tc-content">
                  <div class="tc-row">
                    <span class="tc-label">输入:</span>
                    <code class="tc-value">{{ JSON.stringify(tc.input) }}</code>
                  </div>
                  <div class="tc-row">
                    <span class="tc-label">输出:</span>
                    <code class="tc-value expected">{{ JSON.stringify(tc.expected) }}</code>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div v-if="problem.hints && problem.hints.length > 0" class="section-card hints-section">
            <button 
              class="hints-toggle" 
              @click="showHints = !showHints"
            >
              <span>💡 解题提示 ({{ problem.hints.length }})</span>
              <span class="toggle-icon">{{ showHints ? '−' : '+' }}</span>
            </button>
            
            <div v-if="showHints" class="hints-content">
              <div 
                v-for="(hint, index) in problem.hints" 
                :key="index"
                class="hint-item"
              >
                <span class="hint-number">{{ index + 1 }}.</span>
                <p class="hint-text">{{ hint }}</p>
              </div>
            </div>
          </div>

          <div v-if="submissionHistory.length > 0" class="section-card">
            <h3 class="section-title">提交历史 ({{ submissionHistory.length }})</h3>
            <div class="submission-list">
              <div 
                v-for="(sub, index) in submissionHistory.slice().reverse()" 
                :key="index"
                class="submission-item"
                :class="{ success: sub.isCorrect }"
              >
                <div class="sub-status">
                  {{ sub.isCorrect ? '✓ 通过' : '✗ 未通过' }}
                </div>
                <div class="sub-info">
                  <span class="sub-stats">{{ sub.passedCount }}/{{ sub.totalCount }}</span>
                  <span class="sub-time">{{ formatTime(sub.timeSpent) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="editor-panel">
          <CodeEditor
            :initial-code="problem.initialCode"
            :function-name="problem.functionName"
            :test-cases="problem.testCases"
            @submit="handleSubmit"
          />
        </div>
      </div>
    </div>
  </div>

  <div v-else class="container text-center">
    <div class="card p-6">
      <p class="text-secondary">题目不存在或正在加载...</p>
      <button class="btn btn-primary mt-4" @click="goBack">
        返回题库
      </button>
    </div>
  </div>
</template>

<style scoped>
.practice-view {
  padding-bottom: 40px;
}

.view-header {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 24px;
}

.back-btn {
  flex-shrink: 0;
}

.header-info {
  flex: 1;
}

.problem-title {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 24px;
  font-weight: 700;
  margin-bottom: 12px;
}

.problem-id {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-muted);
  background: var(--bg-tertiary);
  padding: 4px 12px;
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

.practice-layout {
  display: grid;
  grid-template-columns: 400px 1fr;
  gap: 24px;
  min-height: 0;
}

.problem-panel {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-height: calc(100vh - 160px);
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

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-secondary);
  margin-bottom: 12px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.problem-description {
  font-size: 14px;
  line-height: 1.7;
  color: var(--text-color);
  white-space: pre-wrap;
}

.io-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.io-item {
  display: flex;
  gap: 8px;
}

.io-label {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-muted);
  min-width: 40px;
}

.io-desc {
  flex: 1;
  font-size: 13px;
  color: var(--text-secondary);
  line-height: 1.5;
}

.test-cases-preview {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.test-case-preview {
  background: var(--bg-tertiary);
  border-radius: var(--radius);
  overflow: hidden;
}

.tc-header {
  padding: 8px 12px;
  background: var(--bg-color);
  font-size: 12px;
  font-weight: 600;
  color: var(--text-muted);
}

.tc-content {
  padding: 12px;
}

.tc-row {
  display: flex;
  gap: 8px;
  margin-bottom: 6px;
}

.tc-row:last-child {
  margin-bottom: 0;
}

.tc-label {
  font-size: 12px;
  color: var(--text-muted);
  min-width: 40px;
}

.tc-value {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--text-color);
  word-break: break-all;
}

.tc-value.expected {
  color: var(--success-color);
}

.hints-section {
  background: rgba(139, 92, 246, 0.05);
  border-color: rgba(139, 92, 246, 0.3);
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

.submission-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.submission-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 12px;
  background: var(--bg-tertiary);
  border-radius: var(--radius);
  border: 1px solid transparent;
}

.submission-item.success {
  border-color: var(--success-color);
  background: rgba(16, 185, 129, 0.1);
}

.sub-status {
  font-size: 13px;
  font-weight: 500;
  color: var(--text-muted);
}

.submission-item.success .sub-status {
  color: var(--success-color);
}

.sub-info {
  display: flex;
  gap: 12px;
  font-size: 12px;
  color: var(--text-muted);
}

.sub-stats {
  font-family: var(--font-mono);
}

.editor-panel {
  min-height: 0;
}

@media (max-width: 1024px) {
  .practice-layout {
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

@media (max-width: 600px) {
  .view-header {
    flex-direction: column;
  }
  
  .problem-title {
    font-size: 20px;
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
