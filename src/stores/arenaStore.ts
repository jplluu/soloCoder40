import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { ArenaRecord, ArenaProblemDetail } from '@/types'
import { getAllArenaRecords, saveArenaRecord } from '@/utils/storage'
import { calculateScoreWithTime } from '@/utils/judge'

export const useArenaStore = defineStore('arena', () => {
  const arenaRecords = ref<ArenaRecord[]>(getAllArenaRecords())
  const currentArena = ref<ArenaRecord | null>(null)
  const currentProblemIndex = ref(0)
  const timerRefs = ref<Map<string, { start: number; elapsed: number }>>(new Map())

  function refreshRecords() {
    arenaRecords.value = getAllArenaRecords()
  }

  function startArena(
    userId: string,
    problemIds: string[],
    mode: 'arena' | 'daily' = 'arena',
    timeLimit: number = 15 * 60 * 1000
  ): ArenaRecord {
    const problems: ArenaProblemDetail[] = problemIds.map(id => ({
      problemId: id,
      timeSpent: 0,
      score: 0,
      isCorrect: false,
      passedCount: 0,
      totalCount: 0
    }))

    const arena: ArenaRecord = {
      id: `arena-${Date.now()}`,
      userId,
      mode,
      problemIds,
      problems,
      totalScore: 0,
      totalTime: 0,
      startedAt: Date.now(),
      timeLimit
    }

    currentArena.value = arena
    currentProblemIndex.value = 0
    timerRefs.value = new Map()

    problemIds.forEach(id => {
      timerRefs.value.set(id, { start: Date.now(), elapsed: 0 })
    })

    return arena
  }

  function getCurrentProblem(): ArenaProblemDetail | null {
    if (!currentArena.value || currentProblemIndex.value >= currentArena.value.problems.length) {
      return null
    }
    return currentArena.value.problems[currentProblemIndex.value]
  }

  function getProblemTimeSpent(problemId: string): number {
    const timer = timerRefs.value.get(problemId)
    if (!timer) return 0
    return Date.now() - timer.start + timer.elapsed
  }

  function getTotalTimeSpent(): number {
    if (!currentArena.value) return 0
    return Date.now() - currentArena.value.startedAt
  }

  function getRemainingTime(): number {
    if (!currentArena.value) return 0
    return Math.max(0, currentArena.value.timeLimit - getTotalTimeSpent())
  }

  function switchToProblem(index: number): boolean {
    if (!currentArena.value || index < 0 || index >= currentArena.value.problems.length) {
      return false
    }
    currentProblemIndex.value = index
    return true
  }

  function submitProblem(
    problemId: string,
    isCorrect: boolean,
    passedCount: number,
    totalCount: number,
    code: string
  ): number {
    if (!currentArena.value) return 0

    const timeSpent = getProblemTimeSpent(problemId)
    let score = 0

    if (isCorrect) {
      const baseScore = 100
      score = calculateScoreWithTime(baseScore, timeSpent)
    }

    const problemIndex = currentArena.value.problemIds.indexOf(problemId)
    if (problemIndex !== -1) {
      currentArena.value.problems[problemIndex] = {
        ...currentArena.value.problems[problemIndex],
        timeSpent,
        score,
        isCorrect,
        passedCount,
        totalCount,
        submittedAt: Date.now(),
        code
      }
    }

    return score
  }

  function isTimeUp(): boolean {
    return getRemainingTime() <= 0
  }

  function completeArena(): ArenaRecord | null {
    if (!currentArena.value) return null

    const totalScore = currentArena.value.problems.reduce((sum, p) => sum + p.score, 0)
    const totalTime = currentArena.value.problems.reduce((sum, p) => sum + p.timeSpent, 0)

    currentArena.value.totalScore = totalScore
    currentArena.value.totalTime = totalTime
    currentArena.value.completedAt = Date.now()

    saveArenaRecord(currentArena.value)
    refreshRecords()

    const result = currentArena.value
    currentArena.value = null
    currentProblemIndex.value = 0
    timerRefs.value.clear()

    return result
  }

  function getLeaderboard(filter: 'today' | 'week' | 'all' = 'all'): ArenaRecord[] {
    const todayStart = new Date().setHours(0, 0, 0, 0)
    const weekStart = todayStart - 7 * 24 * 60 * 60 * 1000

    let filtered = arenaRecords.value

    if (filter === 'today') {
      filtered = filtered.filter(r => r.completedAt && r.completedAt >= todayStart)
    } else if (filter === 'week') {
      filtered = filtered.filter(r => r.completedAt && r.completedAt >= weekStart)
    }

    return filtered
      .filter(r => r.completedAt !== undefined)
      .sort((a, b) => {
        if (b.totalScore !== a.totalScore) {
          return b.totalScore - a.totalScore
        }
        return a.totalTime - b.totalTime
      })
  }

  return {
    arenaRecords,
    currentArena,
    currentProblemIndex,
    refreshRecords,
    startArena,
    getCurrentProblem,
    getProblemTimeSpent,
    getTotalTimeSpent,
    getRemainingTime,
    switchToProblem,
    submitProblem,
    isTimeUp,
    completeArena,
    getLeaderboard
  }
})
