import { deepMerge, isPlainObject } from '../helpers/util'

//函数方法：把传入的header中的字段都转为大写
function normalizeHeadersName(headers: any, normalizedName: string): void {
  if (!headers) {
    return
  }
  Object.keys(headers).forEach(name => {
    if (name !== normalizedName && (name = name.toUpperCase()) === normalizedName) {
      headers[normalizedName] = headers[name]
      delete headers[name]
    }
  })
}

//处理headers
export function processHeaders(headers: any, data: any): any {
  //转换为大写字母
  normalizeHeadersName(headers, 'Content-Type')

  //判断data是否为普通对象
  if (isPlainObject(data)) {
    if (headers && !headers['Content-Type']) {
      //判断headers是否存在Content-Type字段 如果不存在则添加
      //设置Content-Type字段为application/json（告诉服务器，我发送的是json数据）
      headers['Content-Type'] = 'application/json;charset=utf-8'
    }
  }
  return headers
}

//把服务器返回的headers字段转为对象形式
export function parseHeaders(headers: string): any {
  //创建一个空对象
  let parsed = Object.create(null)
  if (!headers) {
    return parsed
  }
  //遍历每一行的头信息,把头信息转为对象
  headers.split('\r\n').forEach(line => {
    let [key, val] = line.split(':')
    key = key.trim().toLowerCase()
    if (!key) {
      return
    }
    if (val) {
      val = val.trim()
    }
    parsed[key] = val
  })
  return parsed
}

export function flattenHeaders(headers: any, format: any, prefix?: any) {
  if (!headers) {
    return headers
  }
  headers = deepMerge(headers.common, headers[format], headers)
  const methodsToDelete = ['delete', 'get', 'head', 'options', 'post', 'put', 'patch', 'common']
  methodsToDelete.forEach(method => {
    delete headers[method]
  })
  return headers
}
