/**
 * Cookie 操作工具
 */
const Cookie = {
  set(name: string, value: string, days: number = 30) {
    const expires = new Date()
    expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000)
    document.cookie = `${name}=${encodeURIComponent(value)};expires=${expires.toUTCString()};path=/;SameSite=Lax`
  },

  get(name: string): string | null {
    const nameEQ = name + '='
    for (const part of document.cookie.split(';')) {
      const c = part.trimStart()
      if (c.startsWith(nameEQ)) return decodeURIComponent(c.substring(nameEQ.length))
    }
    return null
  },

  remove(name: string) {
    this.set(name, '', -1)
  },
}

export default Cookie
