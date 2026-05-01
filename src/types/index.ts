export type Difficulty = 'easy' | 'medium' | 'hard'
export type Category = 'array' | 'string' | 'math' | 'recursion' | 'linkedlist' | 'tree'
export type ChallengeMode = 'practice' | 'arena' | 'daily'
export type RankFilter = 'today' | 'week' | 'all'

export interface TestCase {
  id: string
  input: any[]
  expected: any
  description?: string
}

export interface Problem {
  id: string
  title: string
  description: string
  inputDescription: string
  outputDescription: string
  difficulty: Difficulty
  category: Category
  testCases: TestCase[]
  initialCode: string
  functionName: string
  hints?: string[]
  createdAt: number
}

export interface UserProfile {
  id: string
  nickname: string
  avatar?: string
  createdAt: number
}

export interface SubmissionDetail {
  problemId: string
  isCorrect: boolean
  passedCount: number
  totalCount: number
  timeSpent: number
  submittedAt: number
  code: string
}

export interface PracticeRecord {
  id: string
  userId: string
  problemId: string
  submissions: SubmissionDetail[]
  bestSubmission?: SubmissionDetail
  createdAt: number
  updatedAt: number
}

export interface ArenaProblemDetail {
  problemId: string
  timeSpent: number
  score: number
  isCorrect: boolean
  passedCount: number
  totalCount: number
  submittedAt?: number
  code?: string
}

export interface ArenaRecord {
  id: string
  userId: string
  mode: 'arena' | 'daily'
  problemIds: string[]
  problems: ArenaProblemDetail[]
  totalScore: number
  totalTime: number
  startedAt: number
  completedAt?: number
  timeLimit: number
}

export interface LeaderboardEntry {
  userId: string
  nickname: string
  totalScore: number
  totalTime: number
  completedProblems: number
  bestScore: number
  lastPlayedAt: number
}

export interface UserStatistics {
  totalSolved: number
  totalAttempted: number
  accuracy: number
  averageTime: number
  difficultyStats: {
    easy: { solved: number; total: number; accuracy: number }
    medium: { solved: number; total: number; accuracy: number }
    hard: { solved: number; total: number; accuracy: number }
  }
  categoryStats: Record<string, { solved: number; total: number; accuracy: number }>
}

export interface CodeExecutionResult {
  success: boolean
  output: any
  error?: string
  isTimeout?: boolean
}

export interface TestCaseResult {
  testCaseId: string
  passed: boolean
  input: any[]
  expected: any
  actual: any
  error?: string
}

export interface SubmissionResult {
  allPassed: boolean
  passedCount: number
  totalCount: number
  results: TestCaseResult[]
  score: number
}
