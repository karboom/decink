// Runtime bridge for libraries that cannot be themed through CSS variables
// alone (Ant Design Vue computes styles in JS from a token object).
//
// The sandbox entry registers a handler for its own adapter id; `runtimeApply`
// emits the derived payload. Unknown ids are a no-op, so the bridge never
// couples one framework to another.

export interface ThemePayload {
  dark: boolean
  /** Derived CSS variables for the active mode (shared --ui-* / --app-* set). */
  vars: Record<string, string>
  /** Library-specific token object, when the library wants one. */
  tokens?: Record<string, unknown>
}

type Handler = (payload: ThemePayload) => void

const handlers = new Map<string, Handler>()

export function registerThemeHandler(id: string, handler: Handler): void {
  handlers.set(id, handler)
}

export function emitTheme(id: string, payload: ThemePayload): void {
  handlers.get(id)?.(payload)
}
