// Render-error guard for the React sandbox — the counterpart of
// `preview/RenderBoundary.vue`.
//
// A throwing preset or component leaves React's tree unmounted but keeps the
// document alive, so the failure must be surfaced without losing the sandbox.
// `branch` changing (a new view tab) clears the panel; the retry button asks
// `boot()` to bump the mount nonce for a clean remount.

import { Component, type ErrorInfo, type ReactNode } from 'react'
import { t } from './i18n'

interface Props {
  branch: string
  onRetry: () => void
  children: ReactNode
}

interface State {
  failure: string
}

export class SandboxBoundary extends Component<Props, State> {
  state: State = { failure: '' }

  static getDerivedStateFromError(err: unknown): State {
    return { failure: err instanceof Error ? `${err.name}: ${err.message}` : String(err) }
  }

  componentDidCatch(err: unknown, info: ErrorInfo): void {
    console.error('[sandbox] render error:', err, info.componentStack)
  }

  componentDidUpdate(prev: Props): void {
    if (this.state.failure && prev.branch !== this.props.branch) this.setState({ failure: '' })
  }

  private retry = (): void => {
    this.setState({ failure: '' })
    this.props.onRetry()
  }

  render(): ReactNode {
    return (
      <>
        {this.props.children}
        {this.state.failure ? (
          <div className="pp-crash" role="alert">
            <strong>{t('pp.crash.title')}</strong>
            <p>{t('pp.crash.hint')}</p>
            <pre>{this.state.failure}</pre>
            <button type="button" className="pp-crash__retry" onClick={this.retry}>
              {t('pp.crash.retry')}
            </button>
          </div>
        ) : null}
      </>
    )
  }
}
