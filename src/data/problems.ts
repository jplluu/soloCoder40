import type { Problem } from '@/types'

export const initialProblems: Problem[] = [
  {
    id: 'p001',
    title: '两数之和',
    description: '给定一个整数数组 nums 和一个整数目标值 target，请你在该数组中找出和为目标值 target 的那两个整数，并返回它们的数组下标。你可以假设每种输入只会对应一个答案。但是，数组中同一个元素在答案里不能重复出现。',
    inputDescription: '输入：整数数组 nums，整数 target。nums.length >= 2',
    outputDescription: '输出：两个整数组成的数组，分别是两个数的下标。按从小到大顺序返回。',
    difficulty: 'easy',
    category: 'array',
    testCases: [
      { id: 'tc001-1', input: [[2, 7, 11, 15], 9], expected: [0, 1], description: '基础测试' },
      { id: 'tc001-2', input: [[3, 2, 4], 6], expected: [1, 2], description: '相同数字' },
      { id: 'tc001-3', input: [[3, 3], 6], expected: [0, 1], description: '两个相同数' },
      { id: 'tc001-4', input: [[1, 2, 3, 4, 5], 9], expected: [3, 4], description: '末尾测试' }
    ],
    initialCode: `function twoSum(nums, target) {
  // 在这里编写你的代码
  // nums: 整数数组
  // target: 目标值
  // 返回两个下标组成的数组
  
}`,
    functionName: 'twoSum',
    hints: [
      '提示1：可以使用暴力法，两层循环检查所有组合',
      '提示2：考虑使用哈希表来优化查找速度',
      '提示3：遍历时检查 target - nums[i] 是否已经在哈希表中'
    ],
    createdAt: Date.now()
  },
  {
    id: 'p002',
    title: '反转字符串',
    description: '编写一个函数，其作用是将输入的字符串反转过来。',
    inputDescription: '输入：一个字符串 s',
    outputDescription: '输出：反转后的字符串',
    difficulty: 'easy',
    category: 'string',
    testCases: [
      { id: 'tc002-1', input: ['hello'], expected: 'olleh', description: '基础测试' },
      { id: 'tc002-2', input: ['JavaScript'], expected: 'tpircSavaJ', description: '混合大小写' },
      { id: 'tc002-3', input: ['a'], expected: 'a', description: '单个字符' },
      { id: 'tc002-4', input: ['12345'], expected: '54321', description: '数字字符串' }
    ],
    initialCode: `function reverseString(s) {
  // 在这里编写你的代码
  // s: 输入字符串
  // 返回反转后的字符串
  
}`,
    functionName: 'reverseString',
    hints: [
      '提示1：可以将字符串转为数组，反转后再转回字符串',
      '提示2：也可以使用双指针法，首尾交换',
      '提示3：JavaScript中字符串有 split、reverse、join 方法'
    ],
    createdAt: Date.now()
  },
  {
    id: 'p003',
    title: '斐波那契数列',
    description: '斐波那契数，通常用 F(n) 表示，形成的序列称为斐波那契数列。该数列由 0 和 1 开始，后面的每一项数字都是前面两项数字的和。也就是：F(0) = 0, F(1) = 1, F(n) = F(n - 1) + F(n - 2)，其中 n > 1。给定 n，计算 F(n)。',
    inputDescription: '输入：一个非负整数 n (0 <= n <= 30)',
    outputDescription: '输出：斐波那契数 F(n)',
    difficulty: 'easy',
    category: 'recursion',
    testCases: [
      { id: 'tc003-1', input: [2], expected: 1, description: 'F(2)=1' },
      { id: 'tc003-2', input: [3], expected: 2, description: 'F(3)=2' },
      { id: 'tc003-3', input: [4], expected: 3, description: 'F(4)=3' },
      { id: 'tc003-4', input: [0], expected: 0, description: 'F(0)=0' },
      { id: 'tc003-5', input: [10], expected: 55, description: 'F(10)=55' }
    ],
    initialCode: `function fib(n) {
  // 在这里编写你的代码
  // n: 非负整数
  // 返回斐波那契数 F(n)
  
}`,
    functionName: 'fib',
    hints: [
      '提示1：可以使用递归，但要注意性能问题',
      '提示2：迭代法可能更高效，避免重复计算',
      '提示3：可以用数组存储已计算的结果'
    ],
    createdAt: Date.now()
  },
  {
    id: 'p004',
    title: '回文数',
    description: '给你一个整数 x，如果 x 是一个回文整数，返回 true；否则，返回 false。回文数是指正序（从左向右）和倒序（从右向左）读都是一样的整数。',
    inputDescription: '输入：一个整数 x',
    outputDescription: '输出：布尔值，表示是否为回文数',
    difficulty: 'easy',
    category: 'math',
    testCases: [
      { id: 'tc004-1', input: [121], expected: true, description: '正回文数' },
      { id: 'tc004-2', input: [-121], expected: false, description: '负数' },
      { id: 'tc004-3', input: [10], expected: false, description: '末尾为0' },
      { id: 'tc004-4', input: [0], expected: true, description: '零' },
      { id: 'tc004-5', input: [12321], expected: true, description: '奇数位回文' }
    ],
    initialCode: `function isPalindrome(x) {
  // 在这里编写你的代码
  // x: 整数
  // 返回布尔值，表示是否为回文数
  
}`,
    functionName: 'isPalindrome',
    hints: [
      '提示1：负数不可能是回文数',
      '提示2：可以将数字转为字符串，然后比较反转后的结果',
      '提示3：也可以直接反转数字的后半部分进行比较'
    ],
    createdAt: Date.now()
  },
  {
    id: 'p005',
    title: '最长公共前缀',
    description: '编写一个函数来查找字符串数组中的最长公共前缀。如果不存在公共前缀，返回空字符串 ""。',
    inputDescription: '输入：一个字符串数组 strs',
    outputDescription: '输出：最长公共前缀字符串',
    difficulty: 'easy',
    category: 'string',
    testCases: [
      { id: 'tc005-1', input: [['flower', 'flow', 'flight']], expected: 'fl', description: '基础测试' },
      { id: 'tc005-2', input: [['dog', 'racecar', 'car']], expected: '', description: '无公共前缀' },
      { id: 'tc005-3', input: [['a']], expected: 'a', description: '单个字符串' },
      { id: 'tc005-4', input: [['ab', 'a']], expected: 'a', description: '前缀是完整字符串' }
    ],
    initialCode: `function longestCommonPrefix(strs) {
  // 在这里编写你的代码
  // strs: 字符串数组
  // 返回最长公共前缀
  
}`,
    functionName: 'longestCommonPrefix',
    hints: [
      '提示1：可以以第一个字符串为基准，逐个字符与其他字符串比较',
      '提示2：遇到不匹配或字符串结束时停止',
      '提示3：注意处理空数组或单个元素的边界情况'
    ],
    createdAt: Date.now()
  },
  {
    id: 'p006',
    title: '有效的括号',
    description: '给定一个只包括 \'(\', \')\', \'{\', \'}\', \'[\', \']\' 的字符串 s，判断字符串是否有效。有效字符串需满足：左括号必须用相同类型的右括号闭合；左括号必须以正确的顺序闭合；每个右括号都有一个对应的相同类型的左括号。',
    inputDescription: '输入：一个只包含括号的字符串 s',
    outputDescription: '输出：布尔值，表示括号是否有效',
    difficulty: 'medium',
    category: 'string',
    testCases: [
      { id: 'tc006-1', input: ['()'], expected: true, description: '简单有效' },
      { id: 'tc006-2', input: ['()[]{}'], expected: true, description: '多种括号' },
      { id: 'tc006-3', input: ['(]'], expected: false, description: '不匹配' },
      { id: 'tc006-4', input: ['([])'], expected: true, description: '嵌套有效' },
      { id: 'tc006-5', input: [')('], expected: false, description: '顺序错误' },
      { id: 'tc006-6', input: ['{[]}'], expected: true, description: '多层嵌套' }
    ],
    initialCode: `function isValid(s) {
  // 在这里编写你的代码
  // s: 括号字符串
  // 返回布尔值，表示括号是否有效
  
}`,
    functionName: 'isValid',
    hints: [
      '提示1：使用栈结构是经典解法',
      '提示2：遇到左括号入栈，遇到右括号检查栈顶是否匹配',
      '提示3：可以使用 Map 存储括号对应关系'
    ],
    createdAt: Date.now()
  },
  {
    id: 'p007',
    title: '合并两个有序数组',
    description: '给你两个按非递减顺序排列的整数数组 nums1 和 nums2，另有两个整数 m 和 n，分别表示 nums1 和 nums2 中的元素数目。请你合并 nums2 到 nums1 中，使合并后的数组同样按非递减顺序排列。注意：最终，合并后数组不应由函数返回，而是存储在数组 nums1 中。为了应对这种情况，nums1 的初始长度为 m + n，其中前 m 个元素表示应合并的元素，后 n 个元素为 0，应忽略。nums2 的长度为 n。',
    inputDescription: '输入：nums1（长度 m+n），m（nums1有效元素数），nums2，n（nums2元素数）',
    outputDescription: '输出：合并后的数组 nums1（按非递减顺序）',
    difficulty: 'medium',
    category: 'array',
    testCases: [
      { id: 'tc007-1', input: [[1, 2, 3, 0, 0, 0], 3, [2, 5, 6], 3], expected: [1, 2, 2, 3, 5, 6], description: '基础测试' },
      { id: 'tc007-2', input: [[1], 1, [], 0], expected: [1], description: 'nums2为空' },
      { id: 'tc007-3', input: [[0], 0, [1], 1], expected: [1], description: 'nums1为空' },
      { id: 'tc007-4', input: [[2, 0], 1, [1], 1], expected: [1, 2], description: 'nums2元素更小' }
    ],
    initialCode: `function merge(nums1, m, nums2, n) {
  // 在这里编写你的代码
  // nums1: 目标数组（长度 m+n）
  // m: nums1 中有效元素数量
  // nums2: 源数组
  // n: nums2 中元素数量
  // 直接修改 nums1，无需返回值
  
}`,
    functionName: 'merge',
    hints: [
      '提示1：可以从后往前合并，避免覆盖未处理的元素',
      '提示2：使用双指针分别指向两个数组的末尾',
      '提示3：将较大的元素放入 nums1 的末尾'
    ],
    createdAt: Date.now()
  },
  {
    id: 'p008',
    title: '最大子数组和',
    description: '给你一个整数数组 nums，请你找出一个具有最大和的连续子数组（子数组最少包含一个元素），返回其最大和。子数组是数组中的一个连续部分。',
    inputDescription: '输入：一个整数数组 nums（长度 >= 1）',
    outputDescription: '输出：连续子数组的最大和',
    difficulty: 'medium',
    category: 'array',
    testCases: [
      { id: 'tc008-1', input: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], expected: 6, description: '经典测试（[4,-1,2,1]）' },
      { id: 'tc008-2', input: [[1]], expected: 1, description: '单个元素' },
      { id: 'tc008-3', input: [[5, 4, -1, 7, 8]], expected: 23, description: '全部元素' },
      { id: 'tc008-4', input: [[-1]], expected: -1, description: '全负数' },
      { id: 'tc008-5', input: [[-2, -1]], expected: -1, description: '两个负数' }
    ],
    initialCode: `function maxSubArray(nums) {
  // 在这里编写你的代码
  // nums: 整数数组
  // 返回最大子数组和
  
}`,
    functionName: 'maxSubArray',
    hints: [
      '提示1：这是经典的 Kadane 算法问题',
      '提示2：维护当前子数组和，如果当前和为负则重新开始',
      '提示3：同时维护全局最大值'
    ],
    createdAt: Date.now()
  },
  {
    id: 'p009',
    title: '爬楼梯',
    description: '假设你正在爬楼梯。需要 n 阶你才能到达楼顶。每次你可以爬 1 或 2 个台阶。你有多少种不同的方法可以爬到楼顶呢？',
    inputDescription: '输入：一个正整数 n（1 <= n <= 45）',
    outputDescription: '输出：爬到楼顶的不同方法数',
    difficulty: 'medium',
    category: 'recursion',
    testCases: [
      { id: 'tc009-1', input: [2], expected: 2, description: 'n=2' },
      { id: 'tc009-2', input: [3], expected: 3, description: 'n=3' },
      { id: 'tc009-3', input: [4], expected: 5, description: 'n=4' },
      { id: 'tc009-4', input: [1], expected: 1, description: 'n=1' },
      { id: 'tc009-5', input: [5], expected: 8, description: 'n=5' }
    ],
    initialCode: `function climbStairs(n) {
  // 在这里编写你的代码
  // n: 台阶数
  // 返回不同方法数
  
}`,
    functionName: 'climbStairs',
    hints: [
      '提示1：这实际上是斐波那契数列问题',
      '提示2：到达第 n 阶的方法数 = 到达第 n-1 阶 + 到达第 n-2 阶',
      '提示3：使用迭代或动态规划，避免递归超时'
    ],
    createdAt: Date.now()
  },
  {
    id: 'p010',
    title: '接雨水',
    description: '给定 n 个非负整数表示每个宽度为 1 的柱子的高度图，计算按此排列的柱子，下雨之后能接多少雨水。',
    inputDescription: '输入：一个非负整数数组 height，每个元素表示柱子高度',
    outputDescription: '输出：能接的雨水总量',
    difficulty: 'hard',
    category: 'array',
    testCases: [
      { id: 'tc010-1', input: [[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]], expected: 6, description: '经典测试' },
      { id: 'tc010-2', input: [[4, 2, 0, 3, 2, 5]], expected: 9, description: '另一个测试' },
      { id: 'tc010-3', input: [[2, 0, 3]], expected: 2, description: '简单测试' },
      { id: 'tc010-4', input: [[1, 2, 3, 4]], expected: 0, description: '递增无法接水' },
      { id: 'tc010-5', input: [[4, 3, 2, 1]], expected: 0, description: '递减无法接水' }
    ],
    initialCode: `function trap(height) {
  // 在这里编写你的代码
  // height: 柱子高度数组
  // 返回能接的雨水总量
  
}`,
    functionName: 'trap',
    hints: [
      '提示1：每个位置能接的水量 = min(左边最大高度, 右边最大高度) - 当前高度',
      '提示2：可以用双指针法优化空间复杂度',
      '提示3：也可以预先计算每个位置左右的最大高度'
    ],
    createdAt: Date.now()
  },
  {
    id: 'p011',
    title: '买卖股票的最佳时机',
    description: '给定一个数组 prices，它的第 i 个元素 prices[i] 表示一支给定股票第 i 天的价格。你只能选择某一天买入这只股票，并选择在未来的某一个不同的日子卖出该股票。设计一个算法来计算你所能获取的最大利润。返回你可以从这笔交易中获取的最大利润。如果你不能获取任何利润，返回 0。',
    inputDescription: '输入：一个整数数组 prices，表示每天的股票价格',
    outputDescription: '输出：最大利润，无法获利返回 0',
    difficulty: 'medium',
    category: 'array',
    testCases: [
      { id: 'tc011-1', input: [[7, 1, 5, 3, 6, 4]], expected: 5, description: '买入1卖出6' },
      { id: 'tc011-2', input: [[7, 6, 4, 3, 1]], expected: 0, description: '无法获利' },
      { id: 'tc011-3', input: [[2, 4, 1]], expected: 2, description: '买入2卖出4' },
      { id: 'tc011-4', input: [[1, 2]], expected: 1, description: '简单测试' }
    ],
    initialCode: `function maxProfit(prices) {
  // 在这里编写你的代码
  // prices: 每天的股票价格
  // 返回最大利润，无法获利返回 0
  
}`,
    functionName: 'maxProfit',
    hints: [
      '提示1：需要找到最小买入价和之后的最大卖出价',
      '提示2：遍历一次，维护当前最小价格和最大利润',
      '提示3：如果当前价格比最小价低，更新最小价；否则计算利润并更新最大利润'
    ],
    createdAt: Date.now()
  },
  {
    id: 'p012',
    title: '二叉树的中序遍历',
    description: '给定一个二叉树的根节点 root，返回它的中序遍历结果。二叉树节点定义：{ val: number, left: TreeNode | null, right: TreeNode | null }',
    inputDescription: '输入：二叉树的根节点 root（用数组表示，如 [1, null, 2, 3] 表示节点1的右子节点是2，2的左子节点是3）',
    outputDescription: '输出：中序遍历结果数组',
    difficulty: 'medium',
    category: 'tree',
    testCases: [
      { id: 'tc012-1', input: [[1, null, 2, 3]], expected: [1, 3, 2], description: '基础测试' },
      { id: 'tc012-2', input: [[]], expected: [], description: '空树' },
      { id: 'tc012-3', input: [[1]], expected: [1], description: '单节点' },
      { id: 'tc012-4', input: [[1, 2, 3, 4, 5]], expected: [4, 2, 5, 1, 3], description: '完全二叉树' }
    ],
    initialCode: `function inorderTraversal(root) {
  // 在这里编写你的代码
  // root: 二叉树节点对象或 null
  // 返回中序遍历结果数组
  // 节点结构：{ val: number, left: TreeNode | null, right: TreeNode | null }
  
}`,
    functionName: 'inorderTraversal',
    hints: [
      '提示1：中序遍历顺序是：左-根-右',
      '提示2：可以用递归或迭代（栈）实现',
      '提示3：递归方法：先递归左子树，然后访问根，最后递归右子树'
    ],
    createdAt: Date.now()
  }
]
