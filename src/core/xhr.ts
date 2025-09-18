import { AxiosRequestConfig, AxiosPromise, AxiosResponse } from '../types'
import { parseHeaders } from '../helpers/headers'
import { createError } from '../helpers/error'
import { isURLSameOrigin } from '../helpers/url'
import cookie from '../helpers/cookie'
import { isFormData } from '../helpers/util'
export default function xhr(config: AxiosRequestConfig): AxiosPromise {
  return new Promise((resolve, reject) => {
    const {
      data = null,
      url,
      method = 'get',
      headers,
      responseType,
      timeout,
      cancelToken,
      withCredentials,
      xsrfCookieName,
      xsrfHeaderName,
      onDownloadProgress,
      onUploadProgress
    } = config
    const request = new XMLHttpRequest()
    if (responseType) {
      request.responseType = responseType
    }

    //如果有timeout 则设置超时（ms）
    if (timeout) {
      request.timeout = timeout
    }

    //
    if (withCredentials) {
      request.withCredentials = withCredentials
    }

    // 初始化,method要大写
    request.open(method.toUpperCase(), url!, true)

    // 监听表示 XMLHttpRequest 请求的当前状态
    request.onreadystatechange = function handleLoad() {
      if (request.readyState !== 4) {
        return
      }

      //如果返回非200 则返回错误信息
      if (request.status === 0) {
        return
      }

      // readyState 4 表示请求已完成
      //请求完成后，定义响应数据
      const responseHeaders = parseHeaders(request.getAllResponseHeaders())
      const responseData =
        responseType && responseType !== 'text' ? request.response : request.responseText
      const response: AxiosResponse = {
        data: responseData,
        status: request.status,
        statusText: request.statusText,
        headers: responseHeaders,
        config,
        request
      }
      handleResponse(response)
    }

    // 监听网络错误
    request.onerror = function handleError() {
      reject(createError('Network Error', config, null, request))
    }

    // 监听请求超时
    request.ontimeout = function handleTimeout() {
      reject(
        createError(`Timeout of ${config.timeout} ms exceeded`, config, 'ECONNABORTED', request)
      )
    }

    if (onDownloadProgress) {
      request.onprogress = onDownloadProgress
    }
    if (onUploadProgress) {
      request.upload.onprogress = onUploadProgress
    }
    if (isFormData(data)) {
      delete headers['Content-Type']
    }

    if (withCredentials || (isURLSameOrigin(url!) && xsrfCookieName)) {
      const xsrfValue = cookie.read(xsrfCookieName!)
      if (xsrfValue) {
        headers[xsrfHeaderName!] = xsrfValue
      }
    }

    // 设置header
    Object.keys(headers).forEach(name => {
      if (data === null && name.toLowerCase() === 'content-type') {
        delete headers[name]
      } else {
        request.setRequestHeader(name, headers[name])
      }
    })

    if (cancelToken) {
      cancelToken.promise.then(reason => {
        request.abort()
        reject(reason)
      })
    }

    // 发送请求
    request.send(data)

    // 处理响应状态码
    function handleResponse(response: AxiosResponse) {
      if (request.status >= 200 && request.status < 300) {
        resolve(response)
      } else {
        reject(createError(request.statusText, config, null, request, response))
      }
    }
  })
}
