// Pure string surgery shared by both page compilers.
//
// `src/preview/page-compiler.ts` (Vue runtime compiler) and
// `src/preview-react/page-compiler.tsx` (React AST interpreter) consume the
// same SFC-ish payload from the host, so the source splitting happens once,
// framework-free. This file must stay free of any UI runtime import: the React
// sandbox bundles it directly (`tests/isolation.test.ts` guards the boundary).

/** Upper bound for a generated page (REQUIREMENTS §6.1: 注入内容做大小上限). */
export const MAX_PAGE_SOURCE = 160_000

function stripBlock(source: string, tag: string, content: string[]): string {
  const open = new RegExp(`<${tag}(\\s[^>]*)?>`, 'gi')
  const close = new RegExp(`</${tag}>`, 'gi')
  let out = ''
  let cursor = 0
  let m: RegExpExecArray | null
  while ((m = open.exec(source))) {
    close.lastIndex = m.index
    const end = close.exec(source)
    if (!end) break
    out += source.slice(cursor, m.index)
    content.push(source.slice(m.index + m[0].length, end.index))
    cursor = end.index + end[0].length
    open.lastIndex = cursor
  }
  return out + source.slice(cursor)
}

/**
 * Find the body of the outermost `<template>` element, honouring nested
 * `<template>` (slot wrappers) which naive regexes clip.
 */
function outerTemplateBody(source: string): string | null {
  const open = /<template(\s[^>]*)?>/i.exec(source)
  if (!open || open.index === undefined) return null
  // Only treat it as a wrapper when it opens the document.
  if (source.slice(0, open.index).trim().length) return null
  const tag = /<template(\s[^>]*)?>|<\/template>/gi
  let depth = 0
  let m: RegExpExecArray | null
  while ((m = tag.exec(source))) {
    if (m[0][1] === '/') depth--
    else depth++
    if (depth === 0) return source.slice(open.index + open[0].length, m.index)
  }
  return source.slice(open.index + open[0].length)
}

/** Split an SFC-ish source into the parts the sandbox is willing to run. */
export function splitSource(source: string): { template: string; css: string; scriptDropped: boolean } {
  const styles: string[] = []
  const scripts: string[] = []
  let rest = stripBlock(source, 'script', scripts)
  rest = stripBlock(rest, 'style', styles)
  const body = outerTemplateBody(rest)
  return {
    template: (body ?? rest).trim(),
    css: styles.join('\n').trim(),
    scriptDropped: scripts.length > 0,
  }
}

/** Anything that could close a generated `<style>` element early is dropped. */
export function sanitizeCss(css?: string): string | undefined {
  return css ? css.replace(/<\/style>/gi, '') : undefined
}
