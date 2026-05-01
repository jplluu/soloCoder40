<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useProblemStore } from '@/stores/problemStore'
import type { Difficulty, Category, TestCase } from '@/types'

const problemStore = useProblemStore()

const showAddForm = ref(false)
const adminPassword = ref('')
const isAuthenticated = ref(false)

const newProblem = reactive({
  title: '',
  description: '',
  inputDescription: '',
  outputDescription: '',
  difficulty: 'easy' as Difficulty,
  category: 'array' as Category,
  initialCode: '',
  functionName: '',
  hints: [] as string[],
  testCases: [
    { id: 'tc1', input: [], expected: '', description: '' }
  ] as TestCase[]
})

const difficultyOptions = [
  { value: 'easy' as const, label: '简单' },
  { value: 'medium' as const, label: '中等' },
  { value: 'hard' as const, label: '困难' }
]

const categoryOptions = [
  { value: 'array' as const, label: '数组' },
  { value: 'string' as const, label: '字符串' },
  { value: 'math' as const, label: '数学' },
  { value: 'recursion' as const, label: '递归' },
  { value: 'linkedlist' as const, label: '链表' },
  { value: 'tree' as const, label: '树' }
]

onMounted(() => {
  problemStore.initProblems()
})

function authenticate() {
  if (adminPassword.value === 'admin123') {
    isAuthenticated.value = true
  }
}

function resetForm() {
  newProblem.title = ''
  newProblem.description = ''
  newProblem.inputDescription = ''
  newProblem.outputDescription = ''
  newProblem.difficulty = 'easy'
  newProblem.category = 'array'
  newProblem.initialCode = ''
  newProblem.functionName = ''
  newProblem.hints = []
  newProblem.testCases = [
    { id: `tc${Date.now()}`, input: [], expected: '', description: '' }
  ]
}

function addTestCase() {
  newProblem.testCases.push({
    id: `tc${newProblem.testCases.length + 1}`,
    input: [],
    expected: '',
    description: ''
  })
}

function removeTestCase(index: number) {
  if (newProblem.testCases.length > 1) {
    newProblem.testCases.splice(index, 1)
  }
}

function addHint() {
  newProblem.hints.push('')
}

function removeHint(index: number) {
  newProblem.hints.splice(index, 1)
}

function parseInput(inputStr: string): any[] {
  if (!inputStr.trim()) return []
  try {
    return JSON.parse(`[${inputStr}]`)
  } catch {
    return [inputStr]
  }
}

function parseExpected(expectedStr: string): any {
  if (!expectedStr.trim()) return ''
  try {
    return JSON.parse(expectedStr)
  } catch {
    return expectedStr
  }
}

function submitProblem() {
  if (!newProblem.title.trim()) {
    alert('请输入题目标题')
    return
  }
  if (!newProblem.description.trim()) {
    alert('请输入题目描述')
    return
  }
  if (!newProblem.functionName.trim()) {
    alert('请输入函数名')
    return
  }
  if (!newProblem.initialCode.trim()) {
    alert('请输入初始代码模板')
    return
  }
  
  const validTestCases = newProblem.testCases.filter(tc => 
    tc.expected !== '' && tc.description !== ''
  )
  
  if (validTestCases.length < 3) {
    alert('至少需要3组有效测试用例')
    return
  }
  
  const problem = {
    title: newProblem.title.trim(),
    description: newProblem.description.trim(),
    inputDescription: newProblem.inputDescription.trim() || '输入参数',
    outputDescription: newProblem.outputDescription.trim() || '返回结果',
    difficulty: newProblem.difficulty,
    category: newProblem.category,
    initialCode: newProblem.initialCode,
    functionName: newProblem.functionName.trim(),
    hints: newProblem.hints.filter(h => h.trim()),
    testCases: validTestCases.map((tc, i) => ({
      id: `tc${i + 1}`,
      input: parseInput(tc.input as unknown as string),
      expected: parseExpected(tc.expected as unknown as string),
      description: tc.description
    }))
  }
  
  problemStore.addNewProblem(problem)
  alert('题目添加成功！')
  resetForm()
  showAddForm.value = false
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
</script>

<template>
  <div class="admin-view fade-in">
    <div class="container">
      <div class="page-header">
        <h1 class="page-title">🔧 管理员 - 题库管理</h1>
        <p class="page-subtitle">添加新题目到题库</p>
      </div>

      <div v-if="!isAuthenticated" class="auth-section card">
        <h3 class="section-title">管理员认证</h3>
        <div class="auth-form">
          <input
            v-model="adminPassword"
            type="password"
            class="form-input"
            placeholder="输入管理员密码"
            @keyup.enter="authenticate"
          />
          <button class="btn btn-primary" @click="authenticate">
            验证
          </button>
        </div>
        <p class="hint-text">提示：默认密码为 "admin123"</p>
      </div>

      <div v-else>
        <div class="actions-section">
          <button 
            class="btn btn-lg btn-primary"
            @click="showAddForm = !showAddForm"
          >
            {{ showAddForm ? '✕ 取消添加' : '➕ 添加新题目' }}
          </button>
        </div>

        <div v-if="showAddForm" class="form-section card">
          <h3 class="section-title">📝 添加新题目</h3>
          
          <div class="form-grid">
            <div class="form-group full-width">
              <label class="form-label">题目标题 *</label>
              <input
                v-model="newProblem.title"
                type="text"
                class="form-input"
                placeholder="例如：两数之和"
              />
            </div>

            <div class="form-group">
              <label class="form-label">难度 *</label>
              <select v-model="newProblem.difficulty" class="form-input">
                <option v-for="opt in difficultyOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">分类 *</label>
              <select v-model="newProblem.category" class="form-input">
                <option v-for="opt in categoryOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </option>
              </select>
            </div>

            <div class="form-group full-width">
              <label class="form-label">函数名 *</label>
              <input
                v-model="newProblem.functionName"
                type="text"
                class="form-input"
                placeholder="例如：twoSum"
              />
            </div>

            <div class="form-group full-width">
              <label class="form-label">题目描述 *</label>
              <textarea
                v-model="newProblem.description"
                class="form-input form-textarea"
                rows="4"
                placeholder="详细描述题目内容..."
              ></textarea>
            </div>

            <div class="form-group">
              <label class="form-label">输入说明</label>
              <input
                v-model="newProblem.inputDescription"
                type="text"
                class="form-input"
                placeholder="例如：整数数组 nums，整数 target"
              />
            </div>

            <div class="form-group">
              <label class="form-label">输出说明</label>
              <input
                v-model="newProblem.outputDescription"
                type="text"
                class="form-input"
                placeholder="例如：两个下标组成的数组"
              />
            </div>

            <div class="form-group full-width">
              <label class="form-label">初始代码模板 *</label>
              <textarea
                v-model="newProblem.initialCode"
                class="form-input form-textarea"
                rows="6"
                placeholder="function twoSum(nums, target) {&#10;  // 在这里编写代码&#10;}"
                style="font-family: var(--font-mono);"
              ></textarea>
            </div>

            <div class="form-group full-width test-cases-section">
              <div class="section-header">
                <label class="form-label">测试用例 * (至少3个)</label>
                <button class="btn btn-sm btn-secondary" @click="addTestCase">
                  ➕ 添加用例
                </button>
              </div>
              
              <div 
                v-for="(tc, index) in newProblem.testCases" 
                :key="index"
                class="test-case-item"
              >
                <div class="tc-header">
                  <span class="tc-number">用例 {{ index + 1 }}</span>
                  <button 
                    v-if="newProblem.testCases.length > 1"
                    class="btn btn-sm btn-danger"
                    @click="removeTestCase(index)"
                  >
                    删除
                  </button>
                </div>
                <div class="tc-inputs">
                  <input
                    v-model="tc.description"
                    type="text"
                    class="form-input"
                    placeholder="用例描述 (如：基础测试)"
                  />
                  <input
                    :value="tc.input as unknown as string"
                    @input="tc.input = ($event.target as HTMLInputElement).value as any"
                    type="text"
                    class="form-input"
                    placeholder="输入 (用逗号分隔，如：[1,2,3], 6)"
                  />
                  <input
                    :value="tc.expected as unknown as string"
                    @input="tc.expected = ($event.target as HTMLInputElement).value as any"
                    type="text"
                    class="form-input"
                    placeholder="期望输出 (如：[0,1])"
                  />
                </div>
              </div>
            </div>

            <div class="form-group full-width hints-section">
              <div class="section-header">
                <label class="form-label">解题提示 (可选)</label>
                <button class="btn btn-sm btn-secondary" @click="addHint">
                  ➕ 添加提示
                </button>
              </div>
              
              <div 
                v-for="(_hint, index) in newProblem.hints" 
                :key="index"
                class="hint-item"
              >
                <input
                  v-model="newProblem.hints[index]"
                  type="text"
                  class="form-input"
                  :placeholder="`提示 ${index + 1}`"
                />
                <button class="btn btn-sm btn-danger" @click="removeHint(index)">
                  删除
                </button>
              </div>
            </div>
          </div>

          <div class="form-actions">
            <button class="btn btn-secondary" @click="resetForm">
              重置
            </button>
            <button class="btn btn-lg btn-success" @click="submitProblem">
              ✅ 提交题目
            </button>
          </div>
        </div>

        <div class="problems-list-section">
          <h3 class="section-title">📚 当前题库 ({{ problemStore.problems.length }} 道)</h3>
          <div class="problems-grid">
            <div 
              v-for="problem in problemStore.problems" 
              :key="problem.id"
              class="problem-card card"
            >
              <div class="card-header">
                <span class="problem-id">{{ problem.id.toUpperCase() }}</span>
                <div class="badges">
                  <span class="badge" :class="`badge-${problem.difficulty}`">
                    {{ difficultyLabels[problem.difficulty] }}
                  </span>
                  <span class="badge" :class="`badge-${problem.category}`">
                    {{ categoryLabels[problem.category] }}
                  </span>
                </div>
              </div>
              <h4 class="problem-title">{{ problem.title }}</h4>
              <div class="problem-info">
                <span>📝 {{ problem.testCases.length }} 个测试用例</span>
                <span>🔧 函数: {{ problem.functionName }}</span>
              </div>
            </div>
          </div>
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

.auth-section {
  max-width: 500px;
  margin: 0 auto;
  text-align: center;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 20px;
}

.auth-form {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.auth-form .form-input {
  flex: 1;
}

.hint-text {
  font-size: 12px;
  color: var(--text-muted);
}

.actions-section {
  margin-bottom: 24px;
}

.form-section {
  margin-bottom: 32px;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.full-width {
  grid-column: 1 / -1;
}

.form-group {
  margin-bottom: 0;
}

.test-cases-section,
.hints-section {
  border: 1px solid var(--border-color);
  border-radius: var(--radius);
  padding: 16px;
  background: var(--bg-tertiary);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.section-header .form-label {
  margin-bottom: 0;
}

.test-case-item {
  background: var(--bg-secondary);
  border-radius: var(--radius);
  padding: 12px;
  margin-bottom: 12px;
}

.test-case-item:last-child {
  margin-bottom: 0;
}

.tc-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.tc-number {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary);
}

.tc-inputs {
  display: grid;
  grid-template-columns: 1fr 1.5fr 1fr;
  gap: 8px;
}

.hint-item {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
}

.hint-item:last-child {
  margin-bottom: 0;
}

.hint-item .form-input {
  flex: 1;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid var(--border-color);
}

.problems-list-section {
  margin-top: 32px;
}

.problems-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 16px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.problem-id {
  font-size: 11px;
  font-weight: 600;
  color: var(--text-muted);
  background: var(--bg-tertiary);
  padding: 3px 8px;
  border-radius: 4px;
}

.badges {
  display: flex;
  gap: 6px;
}

.problem-title {
  font-size: 15px;
  font-weight: 600;
  margin-bottom: 8px;
}

.problem-info {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: var(--text-muted);
}

@media (max-width: 768px) {
  .form-grid {
    grid-template-columns: 1fr;
  }
  
  .tc-inputs {
    grid-template-columns: 1fr;
  }
  
  .auth-form {
    flex-direction: column;
  }
}
</style>
