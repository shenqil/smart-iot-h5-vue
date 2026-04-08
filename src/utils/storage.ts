/**
 * 封装 localStorage 的公共操作，便于统一读写与后续扩展（如 SSR、异常处理）。
 */

/** 根据 key 读取 localStorage，异常时返回 null */
export function getItem(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** 写入 localStorage，配额等异常时静默忽略 */
export function setItem(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // 忽略配额等异常，可按需上报
  }
}

/** 删除指定 key，异常时静默忽略 */
export function removeItem(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    // 忽略异常
  }
}
