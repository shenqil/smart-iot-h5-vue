/**
 * 用户与企业相关类型：ICompany、IUserInfo，供登录/当前用户等接口与 store 使用。
 */

/** 企业（登录/当前用户接口中的 companies 项） */
export interface ICompany {
  address: string;
  code: string;
  contactEmail: string;
  contactPerson: string;
  contactPhone: string;
  createdAt: number;
  description: string;
  expiredAt: number;
  id: number;
  logo: string;
  name: string;
  properties: string;
  role: string | number;
  status: number;
  updatedAt: number;
}

/** 用户信息（info 字段） */
export interface IUserInfo {
  age: number;
  avatar: string;
  birthday: string;
  createdAt: number;
  description: string;
  email: string;
  gender: string;
  id: number;
  lastLoginAt: number;
  lastLoginIP: string;
  nickname: string;
  phone: string;
  role: string | number;
  status: number;
  updatedAt: number;
  username: string;
}
