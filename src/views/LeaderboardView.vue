<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useArenaStore } from '@/stores/arenaStore'
import { useUserStore } from '@/stores/userStore'
import type { RankFilter, ArenaRecord } from '@/types'

const arenaStore = useArenaStore()
const userStore = useUserStore()

const selectedFilter = ref<RankFilter>('all')

onMounted(() => {
  arenaStore.refreshRecords()
})

const filterOptions = [
  { value: 'today' as const, label: '今日' },
  { value: 'week' as const, label: '本周' },
  { value: 'all' as const, label: '全部' }
]

const leaderboard = computed(() => {
  const records = arenaStore.getLeaderboard(selectedFilter.value)
  return records.slice(0, 100)
})

const medals = ['🥇', '🥈', '🥉']

function getMedal(index: number): string {
  if (index < 3) {
    return medals[index]
  }
  return ''
}

function getRankStyle(index: number): string {
  if (index === 0) return 'rank-gold'
  if (index === 1) return 'rank-silver'
  if (index === 2) return 'rank-bronze'
  return ''
}

function formatTime(ms: number): string {
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`
  const minutes = Math.floor(ms / 60000)
  const seconds = Math.floor((ms % 60000) / 1000)
  return `${minutes}m ${seconds}s`
}

function formatDate(timestamp: number): string {
  const date = new Date(timestamp)
  return date.toLocaleDateString('zh-CN', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const currentUserId = computed(() => userStore.currentUser?.id)

function isCurrentUser(record: ArenaRecord): boolean {
  return record.userId === currentUserId.value
}
</script>

<template>
  <div class="leaderboard-view fade-in">
    <div class="container">
      <div class="page-header">
        <h1 class="page-title">🏆 排行榜</h1>
        <p class="page-subtitle">查看所有玩家的挑战成绩排名</p>
      </div>

      <div class="filters-section card">
        <div class="filters-row">
          <span class="filter-label">时间范围:</span>
          <div class="filter-tabs">
            <button 
              v-for="opt in filterOptions" 
              :key="opt.value"
              class="filter-tab"
              :class="{ active: selectedFilter === opt.value }"
              @click="selectedFilter = opt.value"
            >
              {{ opt.label }}
            </button>
          </div>
        </div>
      </div>

      <div v-if="leaderboard.length > 0" class="leaderboard-content">
        <div class="top-three">
          <div 
            v-for="(record, index) in leaderboard.slice(0, 3)" 
            :key="record.id"
            class="podium-item"
            :class="`podium-${index + 1}`"
          >
            <div class="podium-medal">{{ getMedal(index) }}</div>
            <div class="podium-avatar">
              <span>{{ getNickname(record).charAt(0) }}</span>
            </div>
            <div class="podium-info">
              <h3 class="podium-name">{{ getNickname(record) }}</h3>
              <div class="podium-score">
                <span class="score">{{ record.totalScore }}</span>
                <span class="unit">分</span>
              </div>
              <div class="podium-time">{{ formatTime(record.totalTime) }}</div>
            </div>
          </div>
        </div>

        <div class="leaderboard-table card">
          <div class="table-header">
            <div class="col col-rank">排名</div>
            <div class="col col-player">玩家</div>
            <div class="col col-score">得分</div>
            <div class="col col-time">耗时</div>
            <div class="col col-date">完成时间</div>
          </div>
          
          <div class="table-body">
            <div 
              v-for="(record, index) in leaderboard" 
              :key="record.id"
              class="table-row"
              :class="{ 'is-current': isCurrentUser(record) }"
            >
              <div class="col col-rank" :class="getRankStyle(index)">
                <span v-if="index < 3" class="medal">{{ getMedal(index) }}</span>
                <span v-else class="rank-number">{{ index + 1 }}</span>
              </div>
              <div class="col col-player">
                <div class="player-info">
                  <div class="player-avatar">
                    {{ getNickname(record).charAt(0) }}
                  </div>
                  <div class="player-detail">
                    <span class="player-name">{{ getNickname(record) }}</span>
                    <span class="player-mode badge" :class="record.mode === 'daily' ? 'badge-warning' : 'badge-danger'">
                      {{ record.mode === 'daily' ? '每日挑战' : '限时擂台' }}
                    </span>
                  </div>
                </div>
              </div>
              <div class="col col-score">
                <span class="score-value">{{ record.totalScore }}</span>
              </div>
              <div class="col col-time">
                <span class="time-value">{{ formatTime(record.totalTime) }}</span>
              </div>
              <div class="col col-date">
                <span class="date-value" v-if="record.completedAt">
                  {{ formatDate(record.completedAt) }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="no-records card">
        <span class="no-records-icon">🏆</span>
        <h3 class="no-records-title">暂无挑战记录</h3>
        <p class="no-records-desc">
          还没有玩家完成挑战，快来成为第一个吧！
        </p>
        <div class="no-records-actions">
          <button class="btn btn-primary" @click="$router.push('/arena')">
            ⚔️ 开始挑战
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
// 辅助函数
function getNickname(record: any): string {
  const users = JSON.parse(localStorage.getItem('coding_arena_users') || '[]')
  const user = users.find((u: any) => u.id === record.userId)
  return user?.nickname || '未知用户'
}
</script>

<style scoped>
.page-header {
  margin-bottom: 24px;
  text-align: center;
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
  align-items: center;
  gap: 16px;
}

.filter-label {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-secondary);
}

.filter-tabs {
  display: flex;
  gap: 8px;
}

.filter-tab {
  padding: 8px 20px;
  background: var(--bg-tertiary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius);
  font-size: 14px;
  font-weight: 500;
  color: var(--text-secondary);
  transition: var(--transition);
}

.filter-tab:hover {
  color: var(--text-color);
}

.filter-tab.active {
  background: var(--primary-color);
  border-color: var(--primary-color);
  color: white;
}

.top-three {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-bottom: 32px;
}

.podium-item {
  background: var(--bg-secondary);
  border: 2px solid var(--border-color);
  border-radius: var(--radius-lg);
  padding: 24px;
  text-align: center;
  position: relative;
  overflow: hidden;
}

.podium-item::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
}

.podium-1::before {
  background: linear-gradient(90deg, #fbbf24, #f59e0b);
}

.podium-2::before {
  background: linear-gradient(90deg, #9ca3af, #6b7280);
}

.podium-3::before {
  background: linear-gradient(90deg, #d97706, #b45309);
}

.podium-medal {
  font-size: 48px;
  margin-bottom: 12px;
}

.podium-avatar {
  width: 64px;
  height: 64px;
  background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  font-weight: 600;
  color: white;
  margin: 0 auto 12px;
}

.podium-name {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 8px;
}

.podium-score {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 4px;
  margin-bottom: 4px;
}

.podium-score .score {
  font-size: 32px;
  font-weight: 700;
  color: var(--success-color);
}

.podium-score .unit {
  font-size: 14px;
  color: var(--text-muted);
}

.podium-time {
  font-size: 13px;
  color: var(--text-muted);
}

.leaderboard-table {
  overflow: hidden;
}

.table-header {
  display: grid;
  grid-template-columns: 80px 1fr 100px 100px 140px;
  gap: 16px;
  padding: 12px 16px;
  background: var(--bg-tertiary);
  font-size: 12px;
  font-weight: 600;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.table-body {
  display: flex;
  flex-direction: column;
}

.table-row {
  display: grid;
  grid-template-columns: 80px 1fr 100px 100px 140px;
  gap: 16px;
  padding: 14px 16px;
  align-items: center;
  border-bottom: 1px solid var(--border-color);
  transition: var(--transition);
}

.table-row:hover {
  background: rgba(99, 102, 241, 0.05);
}

.table-row.is-current {
  background: rgba(99, 102, 241, 0.1);
  border-left: 3px solid var(--primary-color);
}

.table-row:last-child {
  border-bottom: none;
}

.col-rank {
  display: flex;
  align-items: center;
  justify-content: center;
}

.medal {
  font-size: 24px;
}

.rank-number {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-muted);
}

.rank-gold .rank-number { color: #f59e0b; }
.rank-silver .rank-number { color: #6b7280; }
.rank-bronze .rank-number { color: #b45309; }

.player-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.player-avatar {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 600;
  color: white;
  flex-shrink: 0;
}

.player-detail {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.player-name {
  font-size: 14px;
  font-weight: 500;
}

.player-mode {
  font-size: 11px;
}

.badge-warning {
  background: rgba(245, 158, 11, 0.2);
  color: var(--warning-color);
}

.badge-danger {
  background: rgba(239, 68, 68, 0.2);
  color: var(--danger-color);
}

.score-value {
  font-size: 16px;
  font-weight: 700;
  color: var(--success-color);
}

.time-value,
.date-value {
  font-size: 13px;
  color: var(--text-secondary);
}

.no-records {
  text-align: center;
  padding: 60px 24px;
}

.no-records-icon {
  font-size: 64px;
  display: block;
  margin-bottom: 20px;
}

.no-records-title {
  font-size: 20px;
  font-weight: 600;
  margin-bottom: 8px;
}

.no-records-desc {
  font-size: 14px;
  color: var(--text-muted);
  margin-bottom: 24px;
}

@media (max-width: 768px) {
  .top-three {
    grid-template-columns: 1fr;
  }
  
  .table-header,
  .table-row {
    grid-template-columns: 60px 1fr 80px 80px;
  }
  
  .col-date {
    display: none;
  }
}
</style>
