import { AxiosRequestConfig, AxiosStatic } from './types'
import Axios from './core/Axios'
import { extend } from './helpers/util'
import defaults from './defaults'
import mergeConfig from './core/mergeConfig'
import CancelToken from './cancel/CancelToken'
import Cancel, { isCancel } from './cancel/Cancel'

function createInstance(config: AxiosRequestConfig): AxiosStatic {
  const context = new Axios(config)
  const instance = Axios.prototype.request.bind(context)
  // 将 Axios 的各种接口（如.get .post等）挂载到 instance 上
  extend(instance, context)
  return instance as AxiosStatic
}

// 创建 axios 实例 可以直接调用 axios.get .post 等方法
const axios = createInstance(defaults)

axios.create = function create(config): AxiosStatic {
  return createInstance(mergeConfig(defaults, config))
}
axios.CancelToken = CancelToken
axios.Cancel = Cancel
axios.isCancel = isCancel

export default axios
