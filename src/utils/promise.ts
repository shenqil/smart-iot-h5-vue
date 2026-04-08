/**
 * Promise 助手工具
 */

/**
 * 将一个异步函数包装为单例执行模式
 * 1. 如果已经有结果，直接返回缓存结果
 * 2. 如果正在执行中，返回当前执行中的 Promise，避免重复请求
 */
export function withSingletonPromise<T>(fn: () => Promise<T>) {
  let cache: T | null = null
  let promise: Promise<T> | null = null

  return async function (): Promise<T> {
    // 1. 如果有缓存，直接返回
    if (cache !== null) {
      return cache
    }

    // 2. 如果正在请求中，返回现有的 Promise
    if (promise) {
      return promise
    }

    // 3. 发起新请求
    promise = fn()
      .then((res) => {
        cache = res
        promise = null // 请求结束，清理引用
        return res
      })
      .catch((err) => {
        promise = null // 报错也需要清理，允许下次重试
        throw err
      })

    return promise
  }
}
