// The React sandboxes import `core/**` and `adapter/**` directly instead of
// going through a transport layer: that only works while those two trees stay
// free of any UI runtime. One `import { ref } from 'vue'` — or a stray React
// import in an adapter — would silently pull a second runtime into the host
// bundle and into every sandbox. This test holds that line.

import { readFileSync, readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')

/** Any static or dynamic import of a UI runtime. */
const RUNTIME_IMPORT = /(?:from\s*|import\s*\(\s*)['"](?:vue|react|react-dom|react\/jsx-runtime)(?:\/[^'"]*)?['"]/

/** Walk a directory (no `recursive: true` — that needs a newer Node than CI may pin). */
function sources(dir: string, extensions: string[]): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) return sources(full, extensions)
    return extensions.some((ext) => entry.name.endsWith(ext)) ? [full] : []
  })
}

const relative = (file: string) => file.slice(ROOT.length + 1)

describe('runtime isolation', () => {
  for (const dir of ['src/core', 'src/adapter']) {
    it(`${dir} stays framework-neutral`, () => {
      const offenders = sources(resolve(ROOT, dir), ['.ts'])
        .filter((file) => RUNTIME_IMPORT.test(readFileSync(file, 'utf8')))
        .map(relative)
      expect(offenders).toEqual([])
    })
  }

  it('src/preview-react never imports Vue', () => {
    const offenders = sources(resolve(ROOT, 'src/preview-react'), ['.ts', '.tsx'])
      .filter((file) => /from\s*['"]vue['"]/.test(readFileSync(file, 'utf8')))
      .map(relative)
    expect(offenders).toEqual([])
  })

  it('the translation dictionary has no imports at all', () => {
    // The React sandbox reads it in an opaque origin, where both Vue's `ref`
    // and `storage.ts` (localStorage) would throw.
    const source = readFileSync(resolve(ROOT, 'src/i18n/dict.ts'), 'utf8')
    expect(source).not.toMatch(/^\s*import\s/m)
  })
})
