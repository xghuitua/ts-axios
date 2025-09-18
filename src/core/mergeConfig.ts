import { AxiosRequestConfig } from '../types'
import { isPlainObject } from 'lodash'
import { deepMerge } from '../helpers/util'

//定义不同的合并策略
//创建一个空对象，对象里存放策略
const strats = Object.create(null)
//1.默认合并策略：如果第二个参数有值，就用第二个的，否则用第一个的。适用于timeout, params等。
function defaultStrategy(val1: any, val2: any): any {
  return typeof val2 !== 'undefined' ? val2 : val1
}
//2.只取自定义值策略：直接返回第二个参数的值。适用于url, method, data。
function fromVal2Strategy(val2: any): any {
  if (typeof val2 !== 'undefined') {
    return val2
  }
}

//3.复杂对象深度合并策略：递归合并两个对象。专门用于headers。
function deepMergeStrategy(val1: any, val2: any): any {
  if (isPlainObject(val2)) {
    return deepMerge(val1, val2)
  } else if (typeof val2 !== 'undefined') {
    return val2
  } else if (isPlainObject(val1)) {
    return deepMerge(val1)
  } else if (typeof val1 !== 'undefined') {
    return val1
  }
}

const stratKeysFromVal2 = ['url', 'params', 'data']
stratKeysFromVal2.forEach(key => {
  // 只取自定义值策略 stratKeysFromVal2中key的val对应的是策略2函数的返回值
  strats[key] = fromVal2Strategy
})

const stratKeysDeepMerge = ['headers']
stratKeysDeepMerge.forEach(key => {
  strats[key] = deepMergeStrategy
})

// 4. 配置合并函数
export default function mergeConfig(
  config1: AxiosRequestConfig,
  config2?: AxiosRequestConfig
): AxiosRequestConfig {
  if (!config2) {
    config2 = {}
  }
  //定义一个返回的配置对象，承接合并后的结果
  const config = Object.create(null)

  // 先合并config2中的key
  for (let key in config2) {
    mergeField(key)
  }
  //再合并config1中有而config2中没有的key
  for (let key in config1) {
    if (!config2[key]) {
      mergeField(key)
    }
  }

  //策略模式
  function mergeField(key: string) {
    // 根据key选择策略，如果没有特殊策略，使用默认策略
    const strat = strats[key] || defaultStrategy
    config[key] = strat(config1[key], config2![key])
  }
  return config
}
