<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/userStore'
import { useProblemStore } from '@/stores/problemStore'

const router = useRouter()
const userStore = useUserStore()
const problemStore = useProblemStore()

onMounted(() => {
  problemStore.initProblems()
})

const hasUser = computed(() => userStore.hasUser)
const problems = computed(() => problemStore.problems)

const easyCount = computed(() => problemStore.easyProblems.length)
const mediumCount = computed(() => problemStore.mediumProblems.length)
const hardCount = computed(() => problemStore.hardProblems.length)

const quickActions = [
  {
    icon: '📚',
    title: '题库练习',
    description: '浏览所有题目，自由选择练习',
    path: '/problems',
    color: 'primary'
  },
  {
    icon: '⚔️',
    title: '限时擂台',
    description: '15分钟限时挑战，与他人竞争排名',
    path: '/arena',
    color: 'danger'
  },
  {
    icon: '🎯',
    title: '每日挑战',
    description: '每天一道精选题目，挑战自我',
    path: '/daily',
    color: 'warning'
  },
  {
    icon: '🏆',
    title: '排行榜',
    description: '查看所有玩家的成绩排名',
    path: '/leaderboard',
    color: 'success'
  }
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

function navigate(path: string) {
  if (path !== '/home' && !hasUser.value) {
    router.push({ path: '/login', query: { redirect: path } })
  } else {
    router.push(path)
  }
}
</script>

<template>
  <div class="home-view fade-in">
    <div class="container">
      <section class="hero-section">
        <div class="hero-content">
          <h1 class="hero-title">
            <span class="hero-icon">💻</span>
            编程挑战擂台
          </h1>
          <p class="hero-subtitle">
            算法竞技，智力比拼。在限时挑战中展现你的编程实力！
          </p>
          
          <div class="hero-stats">
            <div class="stat-card">
              <span class="stat-icon">📝</span>
              <span class="stat-value">{{ problems.length }}</span>
              <span class="stat-label">题目总数</span>
            </div>
            <div class="stat-card">
              <span class="stat-icon success">🟢</span>
              <span class="stat-value">{{ easyCount }}</span>
              <span class="stat-label">简单</span>
            </div>
            <div class="stat-card">
              <span class="stat-icon warning">🟡</span>
              <span class="stat-value">{{ mediumCount }}</span>
              <span class="stat-label">中等</span>
            </div>
            <div class="stat-card">
              <span class="stat-icon danger">🔴</span>
              <span class="stat-value">{{ hardCount }}</span>
              <span class="stat-label">困难</span>
            </div>
          </div>

          <div class="hero-actions">
            <template v-if="hasUser">
              <button class="btn btn-lg btn-primary" @click="navigate('/arena')">
                ⚔️ 开始挑战
              </button>
              <button class="btn btn-lg btn-secondary" @click="navigate('/problems')">
                📚 浏览题库
              </button>
            </template>
            <template v-else>
              <button class="btn btn-lg btn-primary" @click="navigate('/login')">
                🚀 立即开始
              </button>
            </template>
          </div>
        </div>
      </section>

      <section class="quick-actions-section">
        <h2 class="section-title">快速入口</h2>
        <div class="actions-grid">
          <div 
            v-for="action in quickActions" 
            :key="action.path"
            class="action-card"
            @click="navigate(action.path)"
          >
            <div class="action-icon">{{ action.icon }}</div>
            <h3 class="action-title">{{ action.title }}</h3>
            <p class="action-desc">{{ action.description }}</p>
            <span class="action-arrow">→</span>
          </div>
        </div>
      </section>

      <section class="featured-problems-section">
        <div class="section-header">
          <h2 class="section-title">精选题目</h2>
          <button class="btn btn-secondary" @click="navigate('/problems')">
            查看全部 →
          </button>
        </div>
        
        <div class="problems-grid">
          <div 
            v-for="problem in problems.slice(0, 6)" 
            :key="problem.id"
            class="problem-card"
            @click="navigate(`/practice/${problem.id}`)"
          >
            <div class="problem-header">
              <span class="problem-id">{{ problem.id.toUpperCase() }}</span>
              <span :class="['badge', difficultyColors[problem.difficulty]]">
                {{ difficultyLabels[problem.difficulty] }}
              </span>
            </div>
            <h3 class="problem-title">{{ problem.title }}</h3>
            <p class="problem-desc">{{ problem.description.substring(0, 80) }}...</p>
            <div class="problem-tags">
              <span :class="['badge', `badge-${problem.category}`]">
                {{ categoryLabels[problem.category] }}
              </span>
              <span class="badge badge-secondary">{{ problem.testCases.length }} 个用例</span>
            </div>
          </div>
        </div>
      </section>

      <section class="rules-section">
        <div class="card">
          <h2 class="section-title">游戏规则</h2>
          <div class="rules-grid">
            <div class="rule-item">
              <div class="rule-icon">🎯</div>
              <h3>单人练习</h3>
              <p>自由选择题目，不限时，可多次提交。系统将反馈正确性和通过测试用例比例。不记录排名。</p>
            </div>
            <div class="rule-item">
              <div class="rule-icon">⚔️</div>
              <h3>限时擂台</h3>
              <p>每场15分钟，系统随机抽取3道题目。每题得分根据解题耗时和正确性计算，按总分排名。</p>
            </div>
            <div class="rule-item">
              <div class="rule-icon">📆</div>
              <h3>每日挑战</h3>
              <p>每天一道精选题目，所有用户可参与。记录当日最佳成绩，生成日排名榜。</p>
            </div>
            <div class="rule-item">
              <div class="rule-icon">🏆</div>
              <h3>计分规则</h3>
              <p>全部通过测试用例得基础分100分。耗时越短，额外奖励分越高（最高50分）。</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.home-view {
  padding-bottom: 40px;
}

.hero-section {
  text-align: center;
  padding: 40px 0 60px;
}

.hero-content {
  max-width: 800px;
  margin: 0 auto;
}

.hero-title {
  font-size: 48px;
  font-weight: 800;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
}

.hero-icon {
  font-size: 48px;
}

.hero-subtitle {
  font-size: 18px;
  color: var(--text-secondary);
  margin-bottom: 40px;
}

.hero-stats {
  display: flex;
  justify-content: center;
  gap: 24px;
  margin-bottom: 40px;
  flex-wrap: wrap;
}

.stat-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px 32px;
  background: var(--bg-secondary);
  border-radius: var(--radius-lg);
  border: 1px solid var(--border-color);
  min-width: 100px;
}

.stat-icon {
  font-size: 24px;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 32px;
  font-weight: 700;
  color: var(--primary-color);
}

.stat-label {
  font-size: 13px;
  color: var(--text-muted);
  margin-top: 4px;
}

.hero-actions {
  display: flex;
  justify-content: center;
  gap: 16px;
  flex-wrap: wrap;
}

.quick-actions-section {
  margin-bottom: 48px;
}

.section-title {
  font-size: 24px;
  font-weight: 700;
  margin-bottom: 24px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.actions-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 20px;
}

.action-card {
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  padding: 24px;
  cursor: pointer;
  transition: var(--transition);
  position: relative;
  overflow: hidden;
}

.action-card:hover {
  border-color: var(--primary-color);
  transform: translateY(-4px);
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.3);
}

.action-icon {
  font-size: 36px;
  margin-bottom: 12px;
}

.action-title {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 8px;
}

.action-desc {
  font-size: 14px;
  color: var(--text-secondary);
  line-height: 1.5;
}

.action-arrow {
  position: absolute;
  top: 24px;
  right: 24px;
  font-size: 20px;
  color: var(--text-muted);
  transition: var(--transition);
}

.action-card:hover .action-arrow {
  color: var(--primary-color);
  transform: translateX(4px);
}

.featured-problems-section {
  margin-bottom: 48px;
}

.problems-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 20px;
}

.problem-card {
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  padding: 20px;
  cursor: pointer;
  transition: var(--transition);
}

.problem-card:hover {
  border-color: var(--primary-color);
  transform: translateY(-2px);
}

.problem-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.problem-id {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-muted);
  text-transform: uppercase;
}

.problem-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 8px;
}

.problem-desc {
  font-size: 13px;
  color: var(--text-secondary);
  line-height: 1.5;
  margin-bottom: 16px;
}

.problem-tags {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.badge-secondary {
  background: var(--bg-tertiary);
  color: var(--text-secondary);
}

.rules-section {
  margin-bottom: 48px;
}

.rules-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 24px;
}

.rule-item {
  text-align: center;
  padding: 16px;
}

.rule-icon {
  font-size: 40px;
  margin-bottom: 12px;
}

.rule-item h3 {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 8px;
}

.rule-item p {
  font-size: 13px;
  color: var(--text-secondary);
  line-height: 1.6;
}

@media (max-width: 768px) {
  .hero-title {
    font-size: 32px;
    flex-direction: column;
    gap: 8px;
  }
  
  .hero-icon {
    font-size: 40px;
  }
  
  .hero-stats {
    gap: 12px;
  }
  
  .stat-card {
    padding: 16px 20px;
  }
  
  .stat-value {
    font-size: 24px;
  }
  
  .actions-grid {
    grid-template-columns: 1fr;
  }
  
  .problems-grid {
    grid-template-columns: 1fr;
  }
}
</style>
