<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useProblemStore } from '@/stores/problemStore'
import type { Difficulty, Category } from '@/types'

const router = useRouter()
const problemStore = useProblemStore()

const searchQuery = ref('')
const selectedDifficulty = ref<Difficulty | 'all'>('all')
const selectedCategory = ref<Category | 'all'>('all')

onMounted(() => {
  problemStore.initProblems()
})

const problems = computed(() => problemStore.problems)

const filteredProblems = computed(() => {
  let result = problems.value
  
  if (searchQuery.value.trim()) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(p => 
      p.title.toLowerCase().includes(query) ||
      p.description.toLowerCase().includes(query) ||
      p.id.toLowerCase().includes(query)
    )
  }
  
  if (selectedDifficulty.value !== 'all') {
    result = result.filter(p => p.difficulty === selectedDifficulty.value)
  }
  
  if (selectedCategory.value !== 'all') {
    result = result.filter(p => p.category === selectedCategory.value)
  }
  
  return result
})

const difficultyOptions = [
  { value: 'all', label: '全部难度' },
  { value: 'easy', label: '简单' },
  { value: 'medium', label: '中等' },
  { value: 'hard', label: '困难' }
]

const categoryOptions = [
  { value: 'all', label: '全部分类' },
  { value: 'array', label: '数组' },
  { value: 'string', label: '字符串' },
  { value: 'math', label: '数学' },
  { value: 'recursion', label: '递归' },
  { value: 'linkedlist', label: '链表' },
  { value: 'tree', label: '树' }
]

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

function goToPractice(problemId: string) {
  router.push(`/practice/${problemId}`)
}

function clearFilters() {
  searchQuery.value = ''
  selectedDifficulty.value = 'all'
  selectedCategory.value = 'all'
}
</script>

<template>
  <div class="problems-view fade-in">
    <div class="container">
      <div class="page-header">
        <h1 class="page-title">📚 题库</h1>
        <p class="page-subtitle">选择一道题目开始练习</p>
      </div>

      <div class="filters-section card">
        <div class="filters-row">
          <div class="search-input-wrapper">
            <span class="search-icon">🔍</span>
            <input
              v-model="searchQuery"
              type="text"
              class="form-input search-input"
              placeholder="搜索题目 ID、标题或描述..."
            />
          </div>
          
          <select 
            v-model="selectedDifficulty" 
            class="form-input filter-select"
          >
            <option v-for="opt in difficultyOptions" :key="opt.value" :value="opt.value">
              {{ opt.label }}
            </option>
          </select>
          
          <select 
            v-model="selectedCategory" 
            class="form-input filter-select"
          >
            <option v-for="opt in categoryOptions" :key="opt.value" :value="opt.value">
              {{ opt.label }}
            </option>
          </select>
          
          <button class="btn btn-secondary" @click="clearFilters">
            🗑️ 清除
          </button>
        </div>
        
        <div class="filters-stats">
          共找到 <span class="highlight">{{ filteredProblems.length }}</span> 道题目
        </div>
      </div>

      <div class="problems-list">
        <template v-if="filteredProblems.length > 0">
          <div 
            v-for="problem in filteredProblems" 
            :key="problem.id"
            class="problem-item card"
            @click="goToPractice(problem.id)"
          >
            <div class="problem-main">
              <div class="problem-left">
                <span class="problem-id">{{ problem.id.toUpperCase() }}</span>
                <h3 class="problem-title">{{ problem.title }}</h3>
              </div>
              
              <div class="problem-right">
                <div class="problem-badges">
                  <span :class="['badge', difficultyColors[problem.difficulty]]">
                    {{ difficultyLabels[problem.difficulty] }}
                  </span>
                  <span :class="['badge', `badge-${problem.category}`]">
                    {{ categoryLabels[problem.category] }}
                  </span>
                  <span class="badge badge-secondary">
                    {{ problem.testCases.length }} 个用例
                  </span>
                </div>
                <span class="problem-arrow">→</span>
              </div>
            </div>
            
            <p class="problem-desc">
              {{ problem.description.substring(0, 120) }}{{ problem.description.length > 120 ? '...' : '' }}
            </p>
            
            <div v-if="problem.hints && problem.hints.length > 0" class="problem-hints">
              <span class="hint-icon">💡</span>
              <span class="hint-text">包含 {{ problem.hints.length }} 个解题提示</span>
            </div>
          </div>
        </template>
        
        <div v-else class="no-results card">
          <span class="no-results-icon">🔍</span>
          <h3 class="no-results-title">未找到匹配的题目</h3>
          <p class="no-results-desc">尝试调整搜索条件或清除筛选器</p>
          <button class="btn btn-primary mt-4" @click="clearFilters">
            清除筛选条件
          </button>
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

.filters-section {
  margin-bottom: 24px;
}

.filters-row {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  align-items: center;
}

.search-input-wrapper {
  flex: 1;
  min-width: 250px;
  position: relative;
}

.search-icon {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 14px;
  color: var(--text-muted);
}

.search-input {
  padding-left: 42px !important;
}

.filter-select {
  min-width: 140px;
  cursor: pointer;
}

.filters-stats {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid var(--border-color);
  font-size: 14px;
  color: var(--text-secondary);
}

.highlight {
  color: var(--primary-color);
  font-weight: 600;
}

.problems-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.problem-item {
  cursor: pointer;
  transition: var(--transition);
}

.problem-item:hover {
  border-color: var(--primary-color);
  transform: translateX(4px);
}

.problem-main {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 12px;
}

.problem-left {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
}

.problem-id {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-muted);
  background: var(--bg-tertiary);
  padding: 4px 10px;
  border-radius: 4px;
  text-transform: uppercase;
}

.problem-title {
  font-size: 16px;
  font-weight: 600;
}

.problem-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.problem-badges {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.badge-secondary {
  background: var(--bg-tertiary);
  color: var(--text-secondary);
}

.problem-arrow {
  font-size: 18px;
  color: var(--text-muted);
  transition: var(--transition);
}

.problem-item:hover .problem-arrow {
  color: var(--primary-color);
  transform: translateX(4px);
}

.problem-desc {
  font-size: 13px;
  color: var(--text-secondary);
  line-height: 1.5;
  margin-bottom: 12px;
}

.problem-hints {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: rgba(139, 92, 246, 0.1);
  border-radius: var(--radius);
  font-size: 12px;
  color: var(--secondary-color);
}

.no-results {
  text-align: center;
  padding: 48px 24px;
}

.no-results-icon {
  font-size: 48px;
  display: block;
  margin-bottom: 16px;
}

.no-results-title {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 8px;
}

.no-results-desc {
  font-size: 14px;
  color: var(--text-muted);
}

@media (max-width: 768px) {
  .filters-row {
    flex-direction: column;
    align-items: stretch;
  }
  
  .search-input-wrapper {
    min-width: auto;
  }
  
  .filter-select {
    width: 100%;
  }
  
  .problem-main {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .problem-right {
    width: 100%;
    justify-content: space-between;
  }
  
  .problem-badges {
    justify-content: flex-start;
  }
}
</style>
