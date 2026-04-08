import axios from 'axios'

const EZVIZ_API = '/api-ezviz'

export async function getEzvizToken(appKey: string, appSecret: string) {
  const { data } = await axios.post<{
    code: string; msg: string
    data: { accessToken: string; expireTime: number }
  }>(`${EZVIZ_API}/token/get`, new URLSearchParams({ appKey, appSecret }))

  if (data.code !== '200' || !data.data?.accessToken) {
    throw new Error(data.msg || '获取萤石云 Token 失败')
  }
  return data.data.accessToken
}

export function ezvizPtzStart(
  accessToken: string, deviceSerial: string, channelNo: number,
  direction: number, speed = 1,
) {
  return axios.post(`${EZVIZ_API}/device/ptz/start`, new URLSearchParams({
    accessToken, deviceSerial,
    channelNo: String(channelNo),
    direction: String(direction),
    speed: String(speed),
  }))
}

export function ezvizPtzStop(
  accessToken: string, deviceSerial: string, channelNo: number,
  direction?: number,
) {
  const body = new URLSearchParams({ accessToken, deviceSerial, channelNo: String(channelNo) })
  if (direction !== undefined) body.append('direction', String(direction))
  return axios.post(`${EZVIZ_API}/device/ptz/stop`, body)
}
