// Rule-based natural-language -> IR patch.
// This is a deterministic placeholder for the LLM stage; the sanitizer/guardrails
// downstream are identical to what a real model's output would pass through.

const COLOR_WORDS: Array<[RegExp, string]> = [
  [/蓝色|蓝|blue/i, 'hsl(217 91% 60%)'],
  [/红色|红|red/i, 'hsl(0 84% 60%)'],
  [/绿色|绿|green/i, 'hsl(142 71% 45%)'],
  [/紫色|紫|violet|purple/i, 'hsl(258 90% 66%)'],
  [/橙色|橙|orange/i, 'hsl(25 95% 53%)'],
  [/粉色|粉|pink/i, 'hsl(330 81% 60%)'],
  [/青色|青|cyan|teal/i, 'hsl(189 94% 43%)'],
  [/黄色|黄|amber|yellow/i, 'hsl(38 92% 50%)'],
  [/黑色|黑|black/i, 'hsl(221 39% 11%)'],
  [/灰色|灰|gray|grey/i, 'hsl(215 16% 47%)'],
]

export interface NlResult {
  patch: Record<string, unknown>
  explanation: string[]
}

export function nlToPatch(input: string): NlResult {
  const text = input.trim()
  const patch: Record<string, unknown> = {}
  const explanation: string[] = []

  // Colors -> primary (first match wins)
  const color = COLOR_WORDS.find(([re]) => re.test(text))
  if (color) {
    patch.colors = { ...(patch.colors as object), primary: color[1] }
    explanation.push(`主色 -> ${color[1]}`)
  }

  // Radius
  const radiusNum = text.match(/(?:圆角|radius)\D{0,4}(\d{1,2})/i)
  if (radiusNum) {
    patch.radius = { ...(patch.radius as object), base: Number(radiusNum[1]) }
    explanation.push(`圆角 -> ${radiusNum[1]}px`)
  } else if (/直角|方形|不要圆角|square/i.test(text)) {
    patch.radius = { ...(patch.radius as object), base: 0 }
    explanation.push('圆角 -> 0px')
  } else if (/大圆角|圆润|rounded/i.test(text)) {
    patch.radius = { ...(patch.radius as object), base: 16 }
    explanation.push('圆角 -> 16px')
  }

  // Shadow
  if (/无阴影|不要阴影|no shadow/i.test(text)) {
    patch.shadow = 'none'
    explanation.push('阴影 -> none')
  } else if (/轻阴影|浅阴影|subtle shadow/i.test(text)) {
    patch.shadow = 'sm'
    explanation.push('阴影 -> sm')
  } else if (/重阴影|大阴影|strong shadow/i.test(text)) {
    patch.shadow = 'lg'
    explanation.push('阴影 -> lg')
  } else if (/阴影|shadow/i.test(text)) {
    patch.shadow = 'md'
    explanation.push('阴影 -> md')
  }

  // Font size
  const fontNum = text.match(/(?:字号|font[\s-]?size)\D{0,4}(\d{1,2})/i)
  if (fontNum) {
    patch.typography = { ...(patch.typography as object), fontSizeBase: Number(fontNum[1]) }
    explanation.push(`字号 -> ${fontNum[1]}px`)
  } else if (/大字号|字号大/i.test(text)) {
    patch.typography = { ...(patch.typography as object), fontSizeBase: 18 }
    explanation.push('字号 -> 18px')
  } else if (/小字号|字号小/i.test(text)) {
    patch.typography = { ...(patch.typography as object), fontSizeBase: 14 }
    explanation.push('字号 -> 14px')
  }

  if (!explanation.length) explanation.push('未识别到可应用的配置项')
  return { patch, explanation }
}