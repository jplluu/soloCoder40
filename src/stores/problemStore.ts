import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Problem } from '@/types'
import {
  getAllProblems,
  getProblemById,
  addProblem,
  getDailyProblem
} from '@/utils/storage'

export const useProblemStore = defineStore('problem', () => {
  const problems = ref<Problem[]>([])
  const dailyProblem = ref<Problem | null>(null)

  function initProblems() {
    problems.value = getAllProblems()
    
    const dailyInfo = getDailyProblem()
    if (dailyInfo) {
      dailyProblem.value = getProblemById(dailyInfo.problemId) || null
    }
  }

  const easyProblems = computed(() => 
    problems.value.filter(p => p.difficulty === 'easy')
  )

  const mediumProblems = computed(() => 
    problems.value.filter(p => p.difficulty === 'medium')
  )

  const hardProblems = computed(() => 
    problems.value.filter(p => p.difficulty === 'hard')
  )

  function getProblemsByCategory(category: string) {
    return problems.value.filter(p => p.category === category)
  }

  function getProblem(id: string) {
    return getProblemById(id)
  }

  function addNewProblem(problem: Omit<Problem, 'id' | 'createdAt'>) {
    const newProblem = addProblem(problem)
    problems.value = getAllProblems()
    return newProblem
  }

  function getRandomProblems(count: number, difficulty?: Problem['difficulty']): Problem[] {
    let pool = problems.value
    if (difficulty) {
      pool = pool.filter(p => p.difficulty === difficulty)
    }
    
    const shuffled = [...pool].sort(() => Math.random() - 0.5)
    return shuffled.slice(0, Math.min(count, shuffled.length))
  }

  function getMixedRandomProblems(count: number): Problem[] {
    const perDifficulty = Math.ceil(count / 3)
    const easy = getRandomProblems(perDifficulty, 'easy')
    const medium = getRandomProblems(perDifficulty, 'medium')
    const hard = getRandomProblems(perDifficulty, 'hard')
    
    const result = [...easy, ...medium, ...hard].slice(0, count)
    return result.sort(() => Math.random() - 0.5)
  }

  return {
    problems,
    dailyProblem,
    initProblems,
    easyProblems,
    mediumProblems,
    hardProblems,
    getProblemsByCategory,
    getProblem,
    addNewProblem,
    getRandomProblems,
    getMixedRandomProblems
  }
})
