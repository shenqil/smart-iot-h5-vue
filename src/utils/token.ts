/**
 * 登录态与当前企业：token 基于 Cookie，currentCompanyId 基于 localStorage。
 */
import { getItem, setItem, removeItem } from "./storage";
import Cookie from "./cookie";

const TOKEN_KEY = "smart_iot_token";
const CURRENT_COMPANY_ID_KEY = "smart_iot_current_company_id";

/** 获取当前登录 token，无则返回空字符串 */
export function getToken(): string {
  return Cookie.get(TOKEN_KEY) ?? "";
}

/** 写入 token 到 Cookie，有效期 30 天 */
export function setToken(token: string): void {
  Cookie.set(TOKEN_KEY, token, 30);
}

/** 清除 token Cookie */
export function clearToken(): void {
  Cookie.remove(TOKEN_KEY);
}

/** 是否已登录（存在非空 token） */
export function isAuthed(): boolean {
  return Boolean(getToken());
}

/** 获取当前选中的企业 id，无效或未设置时返回 null */
export function getCurrentCompanyId(): number | null {
  const raw = getItem(CURRENT_COMPANY_ID_KEY);
  if (raw === null || raw === "") return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
}

/** 设置当前选中的企业 id 并持久化 */
export function setCurrentCompanyId(id: number): void {
  setItem(CURRENT_COMPANY_ID_KEY, String(id));
}

/** 清除当前企业 id 缓存 */
export function clearCurrentCompanyId(): void {
  removeItem(CURRENT_COMPANY_ID_KEY);
}
