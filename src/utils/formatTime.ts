/**
 * 将 Unix 时间戳（秒）格式化为 YYYY-MM-DD HH:mm:ss 字符串。
 * @param ts       Unix 时间戳（秒），null / undefined / 0 均返回 fallback
 * @param fallback 当 ts 无效时的占位字符串，默认 '---- --:--:--'
 */
export function formatTimestamp(ts: number | null | undefined, fallback = '---- --:--:--'): string {
  if (!ts) return fallback
  const d = new Date(ts * 1000)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}
