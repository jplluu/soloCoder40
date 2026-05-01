<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useProblemStore } from '@/stores/problemStore'
import { useArenaStore } from '@/stores/arenaStore'
import { useUserStore } from '@/stores/userStore'
import type { Difficulty } from '@/types'

const router = useRouter()
const problemStore = useProblemStore()
const arenaStore = useArenaStore()
const userStore = useUserStore()

const selectedMode = ref<'random' | 'difficulty'>('random')
const selectedDifficulty = ref<Difficulty | 'mixed'>('mixed')
const customProblemIds = ref<string[]>([])

onMounted(() => {
  problemStore.initProblems()
})

const problems = computed(() => problemStore.problems)

const problemOptions = computed(() => {
  if (selectedDifficulty.value === 'mixed') return problems.value
  return problems.value.filter(p => p.difficulty === selectedDifficulty.value)
})

const difficultyOptions = [
  { value: 'mixed' as const, label: '混合难度', desc: '随机抽取简单、中等、困难各1道' },
  { value: 'easy' as const, label: '简单', desc: '全部抽取简单题目' },
  { value: 'medium' as const, label: '中等', desc: '全部抽取中等题目' },
  { value: 'hard' as const, label: '困难', desc: '全部抽取困难题目' }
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

function toggleProblemSelection(problemId: string) {
  const index = customProblemIds.value.indexOf(problemId)
  if (index === -1) {
    if (customProblemIds.value.length < 3) {
      customProblemIds.value.push(problemId)
    }
  } else {
    customProblemIds.value.splice(index, 1)
  }
}

function startArena() {
  if (!userStore.currentUser) {
    router.push('/login')
    return
  }

  let problemIds: string[]
  
  if (selectedMode.value === 'random') {
    if (selectedDifficulty.value === 'mixed') {
      const selected = problemStore.getMixedRandomProblems(3)
      problemIds = selected.map(p => p.id)
    } else {
      const selected = problemStore.getRandomProblems(3, selectedDifficulty.value)
      problemIds = selected.map(p => p.id)
    }
  } else {
    if (customProblemIds.value.length < 1) {
      alert('请至少选择1道题目')
      return
    }
    problemIds = [...customProblemIds.value]
  }

  if (problemIds.length === 0) {
    alert('没有可用的题目')
    return
  }

  arenaStore.startArena(
    userStore.currentUser.id,
    problemIds,
    'arena',
    15 * 60 * 1000
  )

  router.push('/arena/playing')
}
</script>

<template>
  <div class="arena-view fade-in">
    <div class="container">
      <div class="page-header">
        <h1 class="page-title">⚔️ 限时擂台</h1>
        <p class="page-subtitle">15分钟限时挑战，与他人竞争排名</p>
      </div>

      <div class="arena-rules card">
        <h3 class="rules-title">📋 挑战规则</h3>
        <div class="rules-grid">
          <div class="rule-item">
            <span class="rule-icon">⏱️</span>
            <div class="rule-content">
              <h4>限时挑战</h4>
              <p>每场限时15分钟，完成所有题目提交</p>
            </div>
          </div>
          <div class="rule-item">
            <span class="rule-icon">📝</span>
            <div class="rule-content">
              <h4>3道题目</h4>
              <p>系统随机抽取或手动选择3道题目</p>
            </div>
          </div>
          <div class="rule-item">
            <span class="rule-icon">🏆</span>
            <div class="rule-content">
              <h4>得分规则</h4>
              <p>基础分100分，耗时越短奖励越高（最高150分/题）</p>
            </div>
          </div>
          <div class="rule-item">
            <span class="rule-icon">📊</span>
            <div class="rule-content">
              <h4>排名依据</h4>
              <p>按总分降序，同分按总耗时升序排列</p>
            </div>
          </div>
        </div>
      </div>

      <div class="mode-selection card">
        <h3 class="section-title">选择模式</h3>
        <div class="mode-tabs">
          <button 
            class="mode-tab" 
            :class="{ active: selectedMode === 'random' }"
            @click="selectedMode = 'random'"
          >
            🎲 随机抽题
          </button>
          <button 
            class="mode-tab" 
            :class="{ active: selectedMode === 'difficulty' }"
            @click="selectedMode = 'difficulty'"
          >
            🎯 自选题目
          </button>
        </div>

        <div class="mode-content">
          <div v-if="selectedMode === 'random'" class="random-settings">
            <h4 class="settings-label">选择难度</h4>
            <div class="difficulty-grid">
              <div 
                v-for="opt in difficultyOptions" 
                :key="opt.value"
                class="difficulty-option"
                :class="{ active: selectedDifficulty === opt.value }"
                @click="selectedDifficulty = opt.value"
              >
                <h5 class="diff-label">{{ opt.label }}</h5>
                <p class="diff-desc">{{ opt.desc }}</p>
              </div>
            </div>
          </div>

          <div v-else class="custom-selection">
            <h4 class="settings-label">
              选择题目 (已选 {{ customProblemIds.length }}/3)
            </h4>
            
            <div class="problem-selection-grid">
              <div 
                v-for="problem in problemOptions" 
                :key="problem.id"
                class="problem-option"
                :class="{ 
                  selected: customProblemIds.includes(problem.id),
                  disabled: !customProblemIds.includes(problem.id) && customProblemIds.length >= 3
                }"
                @click="toggleProblemSelection(problem.id)"
              >
                <div class="option-header">
                  <span class="option-id">{{ problem.id.toUpperCase() }}</span>
                  <span :class="['badge', difficultyColors[problem.difficulty]]">
                    {{ difficultyLabels[problem.difficulty] }}
                  </span>
                </div>
                <h5 class="option-title">{{ problem.title }}</h5>
                <span :class="['badge', `badge-${problem.category}`]">
                  {{ categoryLabels[problem.category] }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div class="start-section">
          <button 
            class="btn btn-lg btn-danger start-btn"
            @click="startArena"
          >
            ⚔️ 开始挑战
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

.arena-rules {
  margin-bottom: 24px;
}

.rules-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 20px;
}

.rules-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
}

.rule-item {
  display: flex;
  gap: 12px;
  padding: 16px;
  background: var(--bg-tertiary);
  border-radius: var(--radius);
}

.rule-icon {
  font-size: 28px;
  flex-shrink: 0;
}

.rule-content h4 {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 4px;
}

.rule-content p {
  font-size: 12px;
  color: var(--text-muted);
  line-height: 1.5;
}

.mode-selection {
  margin-bottom: 24px;
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-secondary);
  margin-bottom: 16px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.mode-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 24px;
}

.mode-tab {
  padding: 12px 24px;
  background: var(--bg-tertiary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius);
  font-size: 14px;
  font-weight: 500;
  color: var(--text-secondary);
  transition: var(--transition);
}

.mode-tab:hover {
  color: var(--text-color);
}

.mode-tab.active {
  background: var(--primary-color);
  border-color: var(--primary-color);
  color: white;
}

.settings-label {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 16px;
  color: var(--text-secondary);
}

.difficulty-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
}

.difficulty-option {
  padding: 20px;
  background: var(--bg-tertiary);
  border: 2px solid transparent;
  border-radius: var(--radius);
  cursor: pointer;
  transition: var(--transition);
}

.difficulty-option:hover {
  border-color: var(--primary-color);
}

.difficulty-option.active {
  background: rgba(99, 102, 241, 0.15);
  border-color: var(--primary-color);
}

.diff-label {
  font-size: 15px;
  font-weight: 600;
  margin-bottom: 4px;
}

.diff-desc {
  font-size: 12px;
  color: var(--text-muted);
}

.problem-selection-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 12px;
  max-height: 400px;
  overflow-y: auto;
  padding-right: 8px;
}

.problem-option {
  padding: 16px;
  background: var(--bg-tertiary);
  border: 2px solid transparent;
  border-radius: var(--radius);
  cursor: pointer;
  transition: var(--transition);
}

.problem-option:hover:not(.disabled) {
  border-color: var(--primary-color);
}

.problem-option.selected {
  background: rgba(99, 102, 241, 0.15);
  border-color: var(--primary-color);
}

.problem-option.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.option-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.option-id {
  font-size: 11px;
  font-weight: 600;
  color: var(--text-muted);
}

.option-title {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 8px;
}

.start-section {
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1px solid var(--border-color);
  display: flex;
  justify-content: center;
}

.start-btn {
  min-width: 200px;
  font-size: 16px;
}

@media (max-width: 600px) {
  .mode-tabs {
    flex-direction: column;
  }
  
  .mode-tab {
    text-align: center;
  }
  
  .problem-selection-grid {
    grid-template-columns: 1fr;
  }
}
</style>
