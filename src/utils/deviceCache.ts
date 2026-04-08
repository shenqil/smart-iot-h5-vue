/**
 * 设备上下文本地缓存（localStorage）
 *
 * 按「当前公司」维度缓存用户选中的「园区 code」。
 * 按「当前园区」维度缓存用户选中的「设备名称」。
 */
import { getItem, setItem, removeItem } from "./storage";

const KEY_PREFIX_SITE = "smart_iot_device_site_";
const KEY_PREFIX_DEVICE_BY_TYPES = "smart_iot_device_by_types_";

/** 当前公司对应的园区 code 的 localStorage key */
function siteKey(companyId: number): string {
  return `${KEY_PREFIX_SITE}${companyId}`;
}

/** 当前园区下特定类型组合对应的设备名称的 localStorage key */
function deviceTypesKey(siteCode: string, typesStr: string): string {
  return `${KEY_PREFIX_DEVICE_BY_TYPES}${siteCode}_${typesStr}`;
}

/**
 * 读取当前公司下缓存的「选中园区 code」
 * @param companyId 当前公司 ID，为 null 时直接返回 null
 * @returns 园区 code，未设置或为空时返回 null
 */
export function getCachedSiteCode(companyId: number | null): string | null {
  if (companyId == null) return null;
  const v = getItem(siteKey(companyId));
  return v === null || v === "" ? null : v;
}

/**
 * 写入当前公司下「选中园区 code」到 localStorage
 * @param companyId 当前公司 ID，为 null 不写入
 * @param code 园区 code，为 null 或空字符串时删除该 key
 */
export function setCachedSiteCode(companyId: number | null, code: string | null): void {
  if (companyId == null) return;
  if (code == null || code === "") {
    removeItem(siteKey(companyId));
  } else {
    setItem(siteKey(companyId), code);
  }
}

/**
 * 读取当前园区下缓存的「选中设备名称」（按类型过滤）
 * @param siteCode 当前园区 code
 * @param types 类型数组
 */
export function getCachedDeviceNameByTypes(siteCode: string | null, types: string[]): string | null {
  if (siteCode == null || !types.length) return null;
  const typesStr = [...types].sort().join(',');
  return getItem(deviceTypesKey(siteCode, typesStr));
}

/**
 * 写入当前园区下「选中设备名称」（按类型过滤）到 localStorage
 * @param siteCode 当前园区 code
 * @param types 类型数组
 * @param name 设备名称
 */
export function setCachedDeviceNameByTypes(siteCode: string | null, types: string[], name: string | null): void {
  if (siteCode == null || !types.length) return;
  const typesStr = [...types].sort().join(',');
  if (name == null || name === "") {
    removeItem(deviceTypesKey(siteCode, typesStr));
  } else {
    setItem(deviceTypesKey(siteCode, typesStr), name);
  }
}
