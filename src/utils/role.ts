/**
 * 角色枚举与映射工具
 * 对应后端 Go 定义：
 * Root: 120, SuperAdmin: 100, Admin: 99, Manager: 98, User: 0
 */

export enum UserRole {
  Root = 120,
  SuperAdmin = 100,
  Admin = 99,
  Manager = 98,
  User = 0,
}

/** 角色名称映射表（用于 UI 展示） */
export const RoleNameMap: Record<number | string, string> = {
  [UserRole.Root]: '系统创始人',
  [UserRole.SuperAdmin]: '超级管理员',
  [UserRole.Admin]: '管理员',
  [UserRole.Manager]: '项目经理',
  [UserRole.User]: '普通用户',
  // 兼容字符串形式的 Key
  'Root': '系统创始人',
  'SuperAdmin': '超级管理员',
  'Admin': '管理员',
  'Manager': '项目经理',
  'User': '普通用户',
}

/**
 * 获取角色展示名称
 * @param role 角色标识（支持数值或字符串）
 * @returns 格式化后的名称
 */
export function getRoleName(role?: string | number): string {
  if (role === undefined || role === null || role === '') return '访客'
  
  // 如果是数值，直接从映射表取
  if (typeof role === 'number' || !isNaN(Number(role))) {
    const numRole = Number(role)
    return RoleNameMap[numRole] || `角色(${numRole})`
  }
  
  // 如果是字符串（如 "SuperAdmin"），从映射表取或原样返回
  return RoleNameMap[role] || role
}
