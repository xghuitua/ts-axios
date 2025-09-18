import { isDate, isPlainObject } from './util'

interface URLOrigin {
  protocol: string
  host: string
}
function encode(val: string): string {
  // 对参数进行转换 转换为url编码
  return encodeURIComponent(val)
    .replace(/%40/g, '@')
    .replace(/%3A/gi, ':')
    .replace(/%24/g, '$')
    .replace(/%2C/g, ',')
    .replace(/%20/g, '+')
    .replace(/%5B/g, '[')
    .replace(/%5D/g, ']')
}

//拼接params 参数的辅助函数
export function buildURL(url: string, params?: any) {
  if (!params) return url
  //定义一个键值对数组，将params对象中的键值对添加到数组中，再转换为字符串
  const parts: string[] = []
  //取出params对象中的key 并且遍历
  Object.keys(params).forEach(key => {
    const val = params[key]
    //判断val是否为null或者undefined 返回
    if (val === null || typeof val === 'undefined') return
    let values = []
    if (Array.isArray(val)) {
      values = val
      key += '[]'
    } else {
      //如果不是数组，就规范为数组
      values = [val]
    }
    values.forEach(val => {
      if (isDate(val)) {
        //判断val是否为Date类型
        val = val.toISOString()
      } else if (isPlainObject(val)) {
        //判断val是否为对象
        val = JSON.stringify(val)
      }
      //添加键值对(对特殊字符进行编码)
      parts.push(`${encode(key)}=${encode(val)}`)
    })
  })
  let serializedParams = parts.join('&')
  //拼接参数
  if (serializedParams) {
    const markIndex = url.indexOf('#')
    //判断url中是否有哈希标识#
    if (markIndex !== -1) {
      url = url.slice(0, markIndex)
    }
    //添加参数 如果已经存在参数（判断有没有问号），则添加“&”，否则添加“？”
    url += (url.indexOf('?') === -1 ? '?' : '&') + serializedParams
  }
  return url
}

export function isURLSameOrigin(requestURL: string): boolean {
  const parsedOrigin = resolveURL(requestURL)
  return (
    parsedOrigin.protocol === currentOrigin.protocol && parsedOrigin.host === currentOrigin.host
  )
}
const urlParsingNode = document.createElement('a')
const currentOrigin = resolveURL(window.location.href)

function resolveURL(url: string): URLOrigin {
  urlParsingNode.setAttribute('href', url)
  const { protocol, host } = urlParsingNode
  return {
    protocol,
    host
  }
}
