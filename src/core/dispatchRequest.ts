import { AxiosRequestConfig, AxiosPromise, AxiosResponse } from '../types'
import xhr from './xhr'
import { buildURL } from '../helpers/url'
import { flattenHeaders } from '../helpers/headers'
import transform from './transform'
export default function axios(config: AxiosRequestConfig): AxiosPromise {
  // 检测是否需要取消请求（有没有取消请求的标记）
  throwIfCancellationRequested(config)
  // 一.处理config：(具体处理的逻辑在helpers文件夹中)
  // 1.处理url:拼接url并且处理特殊参数（数组、哈希#、已有参数、特殊字符）
  // 2.处理data:如果data是一个普通对象，则将其转为json字符串
  // 3.配置header:(如果没有则)添加，并设置Content-Type字段为application/json（告诉服务器，我发送的是json数据）
  processConfig(config)

  // 二.处理完config后，发送网络请求（调用xhr方法）
  // 三.返回promise对象,再通过transformRequestData函数处理请求结果（把数据从JSON字符串转为对象）
  return xhr(config).then(res => {
    return transformResponseData(res)
  })
}

// 处理config
function processConfig(config: AxiosRequestConfig): void {
  config.url = transformURL(config)
  config.data = transform(config.data, config.headers, config.transformRequest || [])
  config.headers = flattenHeaders(config.headers, config.method!)
}
// 1.处理url
function transformURL(config: AxiosRequestConfig): string {
  const { url, params } = config
  return buildURL(url!, params)
}

//4.处理响应结果数据
function transformResponseData(res: AxiosResponse): AxiosResponse {
  res.data = transform(res.data, res.headers, res.config.transformResponse || [])
  return res
}

function throwIfCancellationRequested(config: AxiosRequestConfig): void {
  if (config.cancelToken) {
    config.cancelToken.throwIfRequested()
  }
}
