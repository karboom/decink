/** Browser-storage namespace for the studio.
 *
 *  The project used to be called `theme-preview`; the first run after the rename
 *  carries the old keys over so a saved theme, generated pages, chat history and
 *  settings survive. Everything else (locale, side tab, AI endpoint) shares the
 *  same prefix, so one migration covers all of them. */

export const STORAGE_PREFIX = 'decink.'

const LEGACY_PREFIX = 'theme-preview.'

/** Copy `theme-preview.*` keys to `decink.*` once (values already present win). */
export function migrateLegacyStorage(): void {
  if (typeof localStorage === 'undefined') return
  if (localStorage.getItem(`${STORAGE_PREFIX}migrated`) === '1') return

  try {
    // Snapshot the keys first: setItem() while walking by index skips entries.
    const legacy: string[] = []
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key && key.startsWith(LEGACY_PREFIX)) legacy.push(key)
    }
    for (const key of legacy) {
      const next = STORAGE_PREFIX + key.slice(LEGACY_PREFIX.length)
      const value = localStorage.getItem(key)
      if (value !== null && localStorage.getItem(next) === null) localStorage.setItem(next, value)
    }
  } catch {
    /* private mode / quota: nothing worth failing a boot over */
  }
  localStorage.setItem(`${STORAGE_PREFIX}migrated`, '1')
}