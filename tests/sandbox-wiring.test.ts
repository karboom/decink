// Structural guard for the frame-registry wiring.
//
// Adding a framework is a three-line change (adapter file + one line in the
// registry + one html entry). The html entry is the one that fails silently:
// the studio resolves it through `capabilities.sandbox` at runtime, so a typo
// shows up as a blank iframe instead of a build error. These assertions turn
// that into a test failure.

import { existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { adapterList } from '../src/adapter'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')

describe('sandbox wiring', () => {
  it('every adapter points at a sandbox entry that exists', () => {
    for (const adapter of adapterList) {
      const file = resolve(ROOT, adapter.capabilities.sandbox)
      expect(existsSync(file), `${adapter.id} → ${adapter.capabilities.sandbox}`).toBe(true)
    }
  })

  it('adapter ids are unique', () => {
    const ids = adapterList.map((a) => a.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('each control declares a support level for its own adapter', () => {
    // ControlPanel and the docs matrix look up `support[<own id>]`; falling back
    // to "native" would quietly claim support a framework does not have.
    for (const adapter of adapterList) {
      for (const control of adapter.capabilities.controls) {
        expect(control.support[adapter.id], `${adapter.id} · ${control.key}`).toBeTruthy()
      }
    }
  })

  it('every adapter belongs to a known runtime family', () => {
    // The top-bar picker sections by runtime and needs a brand mark per family;
    // an unknown value would silently fall into the Vue group.
    const families = new Set(['vue', 'react'])
    for (const adapter of adapterList) {
      const runtime = adapter.capabilities.runtime ?? 'vue'
      expect(families.has(runtime), `${adapter.id} · ${runtime}`).toBe(true)
    }
    for (const family of families) {
      expect(adapterList.some((a) => (a.capabilities.runtime ?? 'vue') === family), family).toBe(true)
    }
  })

  it('declared presets are real view ids', () => {
    const known = new Set(['gallery', 'custom', 'login', 'dashboard', 'list', 'chat', 'feed', 'shop', 'pricing', 'approval'])
    for (const adapter of adapterList) {
      for (const id of adapter.capabilities.presets ?? []) {
        expect(known.has(id), `${adapter.id} · ${id}`).toBe(true)
      }
    }
  })
})
