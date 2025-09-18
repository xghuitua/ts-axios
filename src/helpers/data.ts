import { isPlainObject } from './util'

//将请求data转换为json格式
export function transformRequest(data: any): any {
  // 判断data是否为对象
  if (isPlainObject(data)) {
    return JSON.stringify(data)
  }
  return data
}

// 将响应数据转换为JS对象
export function transformResponse(data: any): any {
  if (typeof data === 'string') {
    try {
      data = JSON.parse(data)
    } catch (e) {
      // do nothing
    }
  }
  return data
}
