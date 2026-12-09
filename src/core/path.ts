// Tiny dotted-path get/set/delete helpers used by control panel + sanitizer.

export type PathObj = Record<string, unknown>

export function getPath(obj: PathObj, path: string): unknown {
  return path.split('.').reduce<unknown>((acc, key) => {
    if (acc && typeof acc === 'object') return (acc as PathObj)[key]
    return undefined
  }, obj)
}

export function setPath<T extends PathObj>(obj: T, path: string, value: unknown): T {
  const keys = path.split('.')
  const root: PathObj = { ...obj }
  let cur: PathObj = root
  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i]
    const next = cur[key]
    cur[key] = next && typeof next === 'object' ? { ...(next as PathObj) } : {}
    cur = cur[key] as PathObj
  }
  cur[keys[keys.length - 1]] = value
  return root as T
}

/**
 * Normalize a model patch that uses dotted keys — `{"colors.primary": "#8b5cf6"}`
 * — into the nested shape the sanitizer walks. Plain values pass through.
 */
export function expandDotted(obj: PathObj): PathObj {
  let out: PathObj = {}
  for (const [key, value] of Object.entries(obj)) {
    const nested = value && typeof value === 'object' && !Array.isArray(value)
      ? expandDotted(value as PathObj)
      : value
    out = key.includes('.') ? setPath(out, key, nested) : { ...out, [key]: nested }
  }
  return out
}