import type { TestCase, TestCaseResult, SubmissionResult, CodeExecutionResult } from '@/types'

function normalizeOutput(value: any): string {
  if (value === undefined || value === null) {
    return String(value)
  }
  if (typeof value === 'string') {
    return value.trim()
  }
  if (Array.isArray(value)) {
    return JSON.stringify(value.map(normalizeOutput))
  }
  if (typeof value === 'object') {
    return JSON.stringify(
      Object.fromEntries(
        Object.entries(value).map(([k, v]) => [k, normalizeOutput(v)])
      )
    )
  }
  return String(value)
}

function deepEqual(a: any, b: any): boolean {
  if (a === b) return true
  
  if (typeof a !== typeof b) return false
  
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false
    for (let i = 0; i < a.length; i++) {
      if (!deepEqual(a[i], b[i])) return false
    }
    return true
  }
  
  if (typeof a === 'object' && a !== null && b !== null) {
    const keysA = Object.keys(a)
    const keysB = Object.keys(b)
    if (keysA.length !== keysB.length) return false
    for (const key of keysA) {
      if (!keysB.includes(key) || !deepEqual(a[key], b[key])) return false
    }
    return true
  }
  
  return normalizeOutput(a) === normalizeOutput(b)
}

async function executeCodeWithTimeout(
  code: string,
  functionName: string,
  args: any[],
  timeout: number = 2000
): Promise<CodeExecutionResult> {
  return new Promise((resolve) => {
    const timeoutId = setTimeout(() => {
      resolve({
        success: false,
        output: undefined,
        error: '执行超时',
        isTimeout: true
      })
    }, timeout)

    try {
      const wrappedCode = `
        ${code}
        try {
          if (typeof ${functionName} !== 'function') {
            throw new Error('函数 "${functionName}" 未定义，请检查函数名是否正确');
          }
          const result = ${functionName}(...__args__);
          __resultCallback__({ success: true, output: result });
        } catch (e) {
          __resultCallback__({ success: false, output: undefined, error: e.message || String(e) });
        }
      `

      let callbackCalled = false
      const callback = (result: CodeExecutionResult) => {
        if (!callbackCalled) {
          callbackCalled = true
          clearTimeout(timeoutId)
          resolve(result)
        }
      }

      const fn = new Function(
        '__args__',
        '__resultCallback__',
        wrappedCode
      )

      fn(args, callback)
    } catch (e: any) {
      clearTimeout(timeoutId)
      resolve({
        success: false,
        output: undefined,
        error: e.message || String(e)
      })
    }
  })
}

function parseTreeInput(input: any[]): any {
  if (!input || input.length === 0 || input[0] === null || input[0] === undefined) {
    return null
  }
  
  const values = Array.isArray(input[0]) ? input[0] : input
  
  if (values.length === 0 || values[0] === null || values[0] === undefined) {
    return null
  }
  
  const nodes: (any | null)[] = values.map((val: any) => 
    val === null ? null : { val, left: null, right: null }
  )
  
  let rootIndex = 0
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i]
    if (node === null) continue
    
    const leftIndex = 2 * i + 1
    const rightIndex = 2 * i + 2
    
    if (leftIndex < nodes.length) {
      node.left = nodes[leftIndex]
    }
    if (rightIndex < nodes.length) {
      node.right = nodes[rightIndex]
    }
  }
  
  return nodes[rootIndex]
}

function adaptInputForFunction(functionName: string, input: any[]): any[] {
  if (functionName === 'inorderTraversal') {
    return [parseTreeInput(input)]
  }
  return input
}

export async function runSingleTestCase(
  code: string,
  functionName: string,
  testCase: TestCase,
  timeout: number = 2000
): Promise<TestCaseResult> {
  try {
    const adaptedInput = adaptInputForFunction(functionName, testCase.input)
    const result = await executeCodeWithTimeout(code, functionName, adaptedInput, timeout)
    
    if (result.isTimeout) {
      return {
        testCaseId: testCase.id,
        passed: false,
        input: testCase.input,
        expected: testCase.expected,
        actual: undefined,
        error: result.error
      }
    }
    
    if (!result.success) {
      return {
        testCaseId: testCase.id,
        passed: false,
        input: testCase.input,
        expected: testCase.expected,
        actual: result.output,
        error: result.error
      }
    }
    
    const passed = deepEqual(result.output, testCase.expected)
    
    return {
      testCaseId: testCase.id,
      passed,
      input: testCase.input,
      expected: testCase.expected,
      actual: result.output
    }
  } catch (e: any) {
    return {
      testCaseId: testCase.id,
      passed: false,
      input: testCase.input,
      expected: testCase.expected,
      actual: undefined,
      error: e.message || String(e)
    }
  }
}

export async function runAllTestCases(
  code: string,
  functionName: string,
  testCases: TestCase[],
  timeout: number = 2000
): Promise<SubmissionResult> {
  const results: TestCaseResult[] = []
  
  for (const testCase of testCases) {
    const result = await runSingleTestCase(code, functionName, testCase, timeout)
    results.push(result)
  }
  
  const passedCount = results.filter(r => r.passed).length
  const allPassed = passedCount === testCases.length
  const score = allPassed ? 100 : 0
  
  return {
    allPassed,
    passedCount,
    totalCount: testCases.length,
    results,
    score
  }
}

export async function runCustomTest(
  code: string,
  functionName: string,
  customInput: any[],
  timeout: number = 2000
): Promise<CodeExecutionResult> {
  const adaptedInput = adaptInputForFunction(functionName, customInput)
  return executeCodeWithTimeout(code, functionName, adaptedInput, timeout)
}

export function calculateScoreWithTime(
  baseScore: number,
  timeSpent: number,
  maxTimeBonus: number = 50
): number {
  const minutes = timeSpent / 1000 / 60
  
  if (minutes <= 1) {
    return baseScore + maxTimeBonus
  }
  
  const bonusFactor = Math.max(0, 1 - (minutes - 1) / 14)
  const timeBonus = Math.floor(maxTimeBonus * bonusFactor)
  
  return baseScore + timeBonus
}
