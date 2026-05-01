import type { Problem, UserProfile, PracticeRecord, ArenaRecord } from '@/types'
import { initialProblems } from '@/data/problems'

const STORAGE_KEYS = {
  PROBLEMS: 'coding_arena_problems',
  CURRENT_USER: 'coding_arena_current_user',
  USERS: 'coding_arena_users',
  PRACTICE_RECORDS: 'coding_arena_practice_records',
  ARENA_RECORDS: 'coding_arena_arena_records',
  DAILY_PROBLEM: 'coding_arena_daily_problem'
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

function getItem<T>(key: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(key)
    return item ? JSON.parse(item) : defaultValue
  } catch {
    return defaultValue
  }
}

function setItem<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value))
}

export function initProblems(): Problem[] {
  const stored = getItem<Problem[]>(STORAGE_KEYS.PROBLEMS, [])
  if (stored.length === 0) {
    setItem(STORAGE_KEYS.PROBLEMS, initialProblems)
    return initialProblems
  }
  return stored
}

export function getAllProblems(): Problem[] {
  return getItem<Problem[]>(STORAGE_KEYS.PROBLEMS, initialProblems)
}

export function getProblemById(id: string): Problem | undefined {
  const problems = getAllProblems()
  return problems.find(p => p.id === id)
}

export function addProblem(problem: Omit<Problem, 'id' | 'createdAt'>): Problem {
  const problems = getAllProblems()
  const newProblem: Problem = {
    ...problem,
    id: `p${String(problems.length + 100).padStart(3, '0')}`,
    createdAt: Date.now()
  }
  problems.push(newProblem)
  setItem(STORAGE_KEYS.PROBLEMS, problems)
  return newProblem
}

export function getAllUsers(): UserProfile[] {
  return getItem<UserProfile[]>(STORAGE_KEYS.USERS, [])
}

export function getCurrentUser(): UserProfile | null {
  return getItem<UserProfile | null>(STORAGE_KEYS.CURRENT_USER, null)
}

export function setCurrentUser(user: UserProfile | null): void {
  setItem(STORAGE_KEYS.CURRENT_USER, user)
}

export function createUser(nickname: string): UserProfile {
  const users = getAllUsers()
  const newUser: UserProfile = {
    id: generateId(),
    nickname,
    createdAt: Date.now()
  }
  users.push(newUser)
  setItem(STORAGE_KEYS.USERS, users)
  setCurrentUser(newUser)
  return newUser
}

export function switchUser(userId: string): UserProfile | null {
  const users = getAllUsers()
  const user = users.find(u => u.id === userId)
  if (user) {
    setCurrentUser(user)
  }
  return user || null
}

export function getUserPracticeRecords(userId: string): PracticeRecord[] {
  const allRecords = getItem<PracticeRecord[]>(STORAGE_KEYS.PRACTICE_RECORDS, [])
  return allRecords.filter(r => r.userId === userId)
}

export function getPracticeRecord(userId: string, problemId: string): PracticeRecord | undefined {
  const allRecords = getItem<PracticeRecord[]>(STORAGE_KEYS.PRACTICE_RECORDS, [])
  return allRecords.find(r => r.userId === userId && r.problemId === problemId)
}

export function savePracticeRecord(record: Omit<PracticeRecord, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }): PracticeRecord {
  const allRecords = getItem<PracticeRecord[]>(STORAGE_KEYS.PRACTICE_RECORDS, [])
  const now = Date.now()
  
  if (record.id) {
    const index = allRecords.findIndex(r => r.id === record.id)
    if (index !== -1) {
      allRecords[index] = {
        ...allRecords[index],
        ...record,
        updatedAt: now
      } as PracticeRecord
      setItem(STORAGE_KEYS.PRACTICE_RECORDS, allRecords)
      return allRecords[index]
    }
  }
  
  const newRecord: PracticeRecord = {
    id: generateId(),
    ...record,
    createdAt: now,
    updatedAt: now
  }
  allRecords.push(newRecord)
  setItem(STORAGE_KEYS.PRACTICE_RECORDS, allRecords)
  return newRecord
}

export function getAllArenaRecords(): ArenaRecord[] {
  return getItem<ArenaRecord[]>(STORAGE_KEYS.ARENA_RECORDS, [])
}

export function getUserArenaRecords(userId: string): ArenaRecord[] {
  const allRecords = getAllArenaRecords()
  return allRecords.filter(r => r.userId === userId)
}

export function saveArenaRecord(record: ArenaRecord): ArenaRecord {
  const allRecords = getAllArenaRecords()
  const existingIndex = allRecords.findIndex(r => r.id === record.id)
  
  if (existingIndex !== -1) {
    allRecords[existingIndex] = record
  } else {
    allRecords.push(record)
  }
  
  setItem(STORAGE_KEYS.ARENA_RECORDS, allRecords)
  return record
}

export function getDailyProblem(): { problemId: string; date: string } | null {
  const stored = getItem<{ problemId: string; date: string } | null>(STORAGE_KEYS.DAILY_PROBLEM, null)
  const today = new Date().toDateString()
  
  if (stored && stored.date === today) {
    return stored
  }
  
  const problems = getAllProblems()
  const randomIndex = Math.floor(Math.random() * problems.length)
  const dailyProblem = {
    problemId: problems[randomIndex].id,
    date: today
  }
  
  setItem(STORAGE_KEYS.DAILY_PROBLEM, dailyProblem)
  return dailyProblem
}
