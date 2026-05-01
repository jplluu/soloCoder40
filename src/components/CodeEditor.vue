<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import type { TestCase, TestCaseResult, CodeExecutionResult } from '@/types'
import { runCustomTest, runAllTestCases } from '@/utils/judge'

const props = defineProps<{
  initialCode: string
  functionName: string
  testCases: TestCase[]
  isTimed?: boolean
}>()

const emit = defineEmits<{
  (e: 'submit', result: { allPassed: boolean; passedCount: number; totalCount: number; score: number; code: string }): void
  (e: 'update:code', code: string): void
}>()

const code = ref(props.initialCode)
const customInput = ref('')
const running = ref(false)
const submitting = ref(false)
const testResults = ref<TestCaseResult[]>([])
const customTestResult = ref<CodeExecutionResult | null>(null)
const showResults = ref(false)

watch(code, (newCode) => {
  emit('update:code', newCode)
})

const lineCount = computed(() => {
  return code.value.split('\n').length
})

function getLineNumbers() {
  return Array.from({ length: lineCount.value }, (_, i) => i + 1)
}

function resetCode() {
  code.value = props.initialCode
  testResults.value = []
  customTestResult.value = null
  showResults.value = false
}

function parseCustomInput(input: string): any[] {
  if (!input.trim()) return []
  
  try {
    const parsed = JSON.parse(`[${input}]`)
    return parsed
  } catch {
    return [input]
  }
}

async function runCustom() {
  running.value = true
  customTestResult.value = null
  
  try {
    const args = parseCustomInput(customInput.value)
    customTestResult.value = await runCustomTest(code.value, props.functionName, args, 3000)
  } catch (e: any) {
    customTestResult.value = {
      success: false,
      output: undefined,
      error: e.message || String(e)
    }
  } finally {
    running.value = false
  }
}

async function submitCode() {
  submitting.value = true
  testResults.value = []
  showResults.value = false
  
  try {
    const result = await runAllTestCases(code.value, props.functionName, props.testCases, 3000)
    testResults.value = result.results
    showResults.value = true
    
    emit('submit', {
      allPassed: result.allPassed,
      passedCount: result.passedCount,
      totalCount: result.totalCount,
      score: result.score,
      code: code.value
    })
  } catch (error: any) {
    console.error('[CodeEditor] submitCode error:', error)
    alert('提交出错: ' + (error.message || String(error)))
  } finally {
    submitting.value = false
  }
}

async function runTestCase(index: number) {
  const testCase = props.testCases[index]
  if (!testCase) return
  
  const result = await runCustomTest(
    code.value, 
    props.functionName, 
    testCase.input, 
    3000
  )
  
  const passed = result.success && JSON.stringify(result.output) === JSON.stringify(testCase.expected)
  
  testResults.value[index] = {
    testCaseId: testCase.id,
    passed,
    input: testCase.input,
    expected: testCase.expected,
    actual: result.output,
    error: result.error
  }
}

function handleKeydown(e: KeyboardEvent) {
  const textarea = e.target as HTMLTextAreaElement
  if (e.key === 'Tab') {
    e.preventDefault()
    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    code.value = code.value.substring(0, start) + '  ' + code.value.substring(end)
    textarea.selectionStart = textarea.selectionEnd = start + 2
  }
}

function getResultDisplay(result: CodeExecutionResult): string {
  if (result.success) {
    if (result.output !== undefined) {
      return JSON.stringify(result.output, null, 2)
    }
    return '(无返回值)'
  }
  return `错误: ${result.error || '未知错误'}`
}
</script>

<template>
  <div class="code-editor">
    <div class="editor-header">
      <div class="editor-tabs">
        <span class="tab active">
          <span class="tab-icon">📝</span>
          代码编辑
        </span>
      </div>
      <div class="editor-actions">
        <button class="btn btn-sm btn-secondary" @click="resetCode">
          🔄 重置代码
        </button>
      </div>
    </div>

    <div class="editor-main">
      <div class="code-area">
        <div class="line-numbers">
          <span v-for="num in getLineNumbers()" :key="num" class="line-number">
            {{ num }}
          </span>
        </div>
        <textarea
          v-model="code"
          class="code-textarea"
          spellcheck="false"
          @keydown="handleKeydown"
          :disabled="submitting"
        ></textarea>
      </div>
    </div>

    <div class="editor-footer">
      <div class="test-panel">
        <div class="test-section">
          <h4 class="section-title">自定义测试</h4>
          <div class="custom-input-row">
            <input
              v-model="customInput"
              type="text"
              class="form-input"
              placeholder="输入参数，用逗号分隔 (如: 1, 2, [3,4])"
              @keyup.enter="runCustom"
            />
            <button 
              class="btn btn-secondary" 
              @click="runCustom"
              :disabled="running"
            >
              <span v-if="running" class="spinner"></span>
              <span v-else>▶ 运行</span>
            </button>
          </div>
          
          <div v-if="customTestResult" class="test-output">
            <div class="output-label">输出结果:</div>
            <pre class="output-content" :class="{ error: !customTestResult.success && customTestResult.error }">
{{ getResultDisplay(customTestResult) }}
            </pre>
          </div>
        </div>

        <div class="test-section">
          <h4 class="section-title">测试用例</h4>
          <div class="test-cases-list">
            <div 
              v-for="(tc, index) in testCases" 
              :key="tc.id"
              class="test-case-item"
              :class="{ 
                passed: testResults[index]?.passed,
                failed: testResults[index] && !testResults[index]?.passed
              }"
            >
              <div class="test-case-header">
                <span class="test-case-status">
                  {{ testResults[index] ? (testResults[index].passed ? '✓' : '✗') : '○' }}
                </span>
                <span class="test-case-name">用例 {{ index + 1 }}: {{ tc.description || '测试' }}</span>
                <button 
                  class="btn btn-sm btn-secondary run-single" 
                  @click="runTestCase(index)"
                >
                  运行
                </button>
              </div>
              
              <div v-if="testResults[index]" class="test-case-detail">
                <div class="detail-row">
                  <span class="detail-label">输入:</span>
                  <code class="detail-value">{{ JSON.stringify(tc.input) }}</code>
                </div>
                <div class="detail-row">
                  <span class="detail-label">预期:</span>
                  <code class="detail-value">{{ JSON.stringify(tc.expected) }}</code>
                </div>
                <div class="detail-row">
                  <span class="detail-label">实际:</span>
                  <code class="detail-value actual" :class="{ error: !testResults[index]!.passed }">
                    {{ testResults[index]!.error ? `错误: ${testResults[index]!.error}` : JSON.stringify(testResults[index]!.actual) }}
                  </code>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="submit-area">
        <button 
          class="btn btn-lg btn-success submit-btn"
          @click="submitCode"
          :disabled="submitting"
        >
          <span v-if="submitting" class="spinner"></span>
          <span v-else>🚀 提交答案</span>
        </button>
        
        <div v-if="showResults" class="submit-summary">
          <div class="summary-item" :class="{ pass: testResults.every((r: TestCaseResult) => r.passed) }">
            <span class="summary-icon">
              {{ testResults.every((r: TestCaseResult) => r.passed) ? '🎉' : '❌' }}
            </span>
            <span class="summary-text">
              {{ testResults.every((r: TestCaseResult) => r.passed) ? '全部通过!' : '未通过所有测试' }}
            </span>
          </div>
          <div class="summary-stats">
            通过: {{ testResults.filter((r: TestCaseResult) => r.passed).length }} / {{ testResults.length }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.code-editor {
  background: var(--bg-secondary);
  border-radius: var(--radius-lg);
  border: 1px solid var(--border-color);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  height: 100%;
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
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  background: var(--bg-secondary);
  border-radius: var(--radius);
  font-size: 14px;
  font-weight: 500;
  color: var(--text-secondary);
}

.tab.active {
  background: var(--primary-color);
  color: white;
}

.tab-icon {
  font-size: 14px;
}

.editor-main {
  flex: 1;
  min-height: 300px;
}

.code-area {
  display: flex;
  height: 100%;
}

.line-numbers {
  padding: 16px 8px;
  background: var(--bg-tertiary);
  text-align: right;
  font-family: var(--font-mono);
  font-size: 13px;
  color: var(--text-muted);
  line-height: 1.6;
  user-select: none;
  min-width: 50px;
  border-right: 1px solid var(--border-color);
}

.line-number {
  display: block;
  height: 22px;
}

.code-textarea {
  flex: 1;
  padding: 16px;
  background: var(--bg-secondary);
  border: none;
  font-family: var(--font-mono);
  font-size: 13px;
  line-height: 1.6;
  color: var(--text-color);
  resize: none;
  white-space: pre;
  overflow: auto;
  min-height: 300px;
}

.code-textarea:focus {
  outline: none;
}

.editor-footer {
  border-top: 1px solid var(--border-color);
  background: var(--bg-tertiary);
}

.test-panel {
  padding: 16px;
  max-height: 400px;
  overflow-y: auto;
}

.test-section {
  margin-bottom: 20px;
}

.test-section:last-child {
  margin-bottom: 0;
}

.section-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary);
  margin-bottom: 12px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.custom-input-row {
  display: flex;
  gap: 12px;
}

.custom-input-row .form-input {
  flex: 1;
}

.test-output {
  margin-top: 12px;
  padding: 12px;
  background: var(--bg-secondary);
  border-radius: var(--radius);
  border: 1px solid var(--border-color);
}

.output-label {
  font-size: 12px;
  color: var(--text-muted);
  margin-bottom: 8px;
}

.output-content {
  font-family: var(--font-mono);
  font-size: 13px;
  color: var(--success-color);
  white-space: pre-wrap;
  word-break: break-all;
}

.output-content.error {
  color: var(--danger-color);
}

.test-cases-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.test-case-item {
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius);
  padding: 12px;
}

.test-case-item.passed {
  border-color: var(--success-color);
}

.test-case-item.failed {
  border-color: var(--danger-color);
}

.test-case-header {
  display: flex;
  align-items: center;
  gap: 8px;
}

.test-case-status {
  font-size: 16px;
  font-weight: bold;
  color: var(--text-muted);
}

.test-case-item.passed .test-case-status {
  color: var(--success-color);
}

.test-case-item.failed .test-case-status {
  color: var(--danger-color);
}

.test-case-name {
  flex: 1;
  font-size: 13px;
  font-weight: 500;
}

.run-single {
  font-size: 11px;
  padding: 4px 10px;
}

.test-case-detail {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid var(--border-color);
}

.detail-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-bottom: 6px;
  font-size: 12px;
}

.detail-row:last-child {
  margin-bottom: 0;
}

.detail-label {
  color: var(--text-muted);
  min-width: 40px;
}

.detail-value {
  font-family: var(--font-mono);
  color: var(--text-color);
  word-break: break-all;
}

.detail-value.actual.error {
  color: var(--danger-color);
}

.submit-area {
  padding: 16px;
  border-top: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.submit-btn {
  min-width: 150px;
}

.submit-summary {
  display: flex;
  align-items: center;
  gap: 12px;
}

.summary-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: var(--bg-secondary);
  border-radius: var(--radius);
}

.summary-item.pass {
  background: rgba(16, 185, 129, 0.15);
}

.summary-icon {
  font-size: 20px;
}

.summary-text {
  font-weight: 600;
}

.summary-stats {
  font-size: 14px;
  color: var(--text-secondary);
}

@media (max-width: 768px) {
  .code-textarea {
    font-size: 12px;
  }
  
  .custom-input-row {
    flex-direction: column;
  }
  
  .submit-area {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
