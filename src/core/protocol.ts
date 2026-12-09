import type { ThemeDoc } from './ir'

export const PROTOCOL_VERSION = 2

/**
 * A generated page. Static template markup for one framework: `<template>`
 * (and an optional `<style>` block) only — `<script>` is stripped by the
 * sandbox compiler (§6.1 of REQUIREMENTS: 模板编译，不允许副作用脚本).
 */
export interface PagePayload {
  title: string
  sfc: string
  /** Revision identity so compile errors can be matched to what the host pushed. */
  pageId: string
  framework?: string
}

export type HostToPreview =
  | { v: number; type: 'applyTheme'; ir: ThemeDoc; dark?: boolean; framework?: string; preset?: string; animate?: boolean; replay?: number; locale?: string }
  | ({ v: number; type: 'applyPage' } & PagePayload)
  | { v: number; type: 'ping' }

export type PreviewToHost =
  | { v: number; type: 'ready' }
  | { v: number; type: 'compiled'; ok: true; pageId?: string }
  | { v: number; type: 'compileError'; message: string; pageId?: string }
  | { v: number; type: 'pong' }

export function isHostMessage(data: unknown): data is HostToPreview {
  return !!data && typeof data === 'object' && 'type' in data && 'v' in data
}

export function isPreviewMessage(data: unknown): data is PreviewToHost {
  return !!data && typeof data === 'object' && 'type' in data && 'v' in data
}

/** A page id ties a pushed template to the compile result reported back. */
export function newPageId(): string {
  return `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
}
