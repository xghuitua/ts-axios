const toString = Object.prototype.toString

//判断是不是一个date类型
export function isDate(val: any): val is Date {
  //
  return toString.call(val) === '[object Date]'
}

// //判断是不是一个对象
// export function isObject(val: any): val is Object {
//   return val !== null && typeof val === 'object'
// }

//判断是不是一个普通对象
export function isPlainObject(val: any): val is Object {
  return toString.call(val) === '[object Object]'
}

export function isFormData(val: any): val is FormData {
  return typeof val !== 'undefined' && val instanceof FormData
}

//通用的对象属性合并工具
//把 from 对象的属性 “复制” 到 to 对象中，最终返回一个同时包含 to 和 from 所有属性的合并对象
export function extend<T, U>(to: T, from: U): T & U {
  for (const key in from) {
    ;(to as T & U)[key] = from[key] as any
  }
  return to as T & U
}

// 递归合并对象
export function deepMerge(...objs: any[]): any {
  const result = Object.create(null)
  objs.forEach(obj => {
    if (obj) {
      Object.keys(obj).forEach(key => {
        const val = obj[key]
        if (isPlainObject(val)) {
          if (isPlainObject(result[key])) {
            result[key] = deepMerge(result[key], val)
          } else {
            result[key] = deepMerge(val)
          }
        } else {
          result[key] = val
        }
      })
    }
  })
  return result
}
