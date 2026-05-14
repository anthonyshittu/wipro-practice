import React, { Component, useState, type ReactNode } from 'react';

// ── Error Boundary class component ────────────────────────────────────────────
class ErrorBoundary extends Component<
  { children: ReactNode; fallback?: (error: Error, reset: () => void) => ReactNode },
  { error: Error | null }
> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, info: { componentStack: string }) {
    // In production: send to Sentry, Datadog, etc.
    console.error('[ErrorBoundary]', error, info.componentStack);
  }

  reset = () => this.setState({ error: null });

  render() {
    if (this.state.error) {
      if (this.props.fallback) return this.props.fallback(this.state.error, this.reset);
      return (
        <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid var(--color-error)', borderRadius: 8, padding: 16 }}>
          <strong style={{ color: 'var(--color-error)' }}>Something went wrong</strong>
          <p style={{ fontSize: 13, color: 'var(--color-text-muted)', margin: '8px 0' }}>{this.state.error.message}</p>
          <button className="btn-ghost" onClick={this.reset}>Try again</button>
        </div>
      );
    }
    return this.props.children;
  }
}

// ── Buggy components that throw ───────────────────────────────────────────────
function BuggyCounter() {
  const [count, setCount] = useState(0);
  if (count >= 3) throw new Error(`Counter exceeded limit (${count})`);
  return (
    <div style={{ background: 'var(--color-code-bg)', borderRadius: 6, padding: 14 }}>
      <p style={{ margin: '0 0 8px', fontSize: 13, color: 'var(--color-text-muted)' }}>Count: {count} — will throw at 3</p>
      <button className="btn-ghost" onClick={() => setCount(c => c + 1)}>Increment</button>
    </div>
  );
}

function AlwaysCrashes(): React.ReactElement {
  throw new Error('This component always crashes on mount');
}

export default function ErrorBoundaryPage() {
  const [showCrashing, setShowCrashing] = useState(false);
  const [customKey, setCustomKey] = useState(0);

  return (
    <div>
      <h1>Error Boundaries</h1>
      <p className="subtitle">Catch render errors and show a fallback — without crashing the whole app.</p>

      <div className="card">
        <span className="section-label label-explain">How it works</span>
        <p>Error boundaries are class components that implement <code>getDerivedStateFromError</code> and/or <code>componentDidCatch</code>. There's no hooks equivalent — you need a class.</p>
        <pre><code>{`class ErrorBoundary extends Component {
  state = { error: null };

  // Called during render when a child throws
  // Update state so next render shows fallback
  static getDerivedStateFromError(error) {
    return { error };
  }

  // Called after render — good for logging
  componentDidCatch(error, { componentStack }) {
    reportToSentry(error, { componentStack });
  }

  render() {
    if (this.state.error) {
      return <FallbackUI error={this.state.error} />;
    }
    return this.props.children;
  }
}

// Usage — wrap any subtree
<ErrorBoundary fallback={<ErrorPage />}>
  <Dashboard />
</ErrorBoundary>`}</code></pre>

        <div style={{ background: 'rgba(245,158,11,0.08)', borderRadius: 6, padding: 12, marginTop: 12 }}>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--color-warning)' }}>
            <strong>Error boundaries do NOT catch:</strong> errors in event handlers (use try/catch),
            async errors (use try/catch inside async), or errors thrown in the boundary itself.
          </p>
        </div>
      </div>

      <div className="card">
        <span className="section-label label-demo">Demo 1 — counter that throws at 3</span>
        <p style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>Click increment three times. The boundary catches the error and shows a fallback. "Try again" resets:</p>
        <ErrorBoundary>
          <BuggyCounter />
        </ErrorBoundary>
      </div>

      <div className="card">
        <span className="section-label label-demo">Demo 2 — component that always crashes</span>
        <p style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>Custom fallback UI with reset. Reset re-mounts the boundary by changing the key:</p>
        <div style={{ marginBottom: 12 }}>
          <button className="btn-ghost" onClick={() => setShowCrashing(true)} disabled={showCrashing}>Mount crashing component</button>
        </div>
        {showCrashing && (
          <ErrorBoundary
            key={customKey}
            fallback={(error, reset) => (
              <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid var(--color-error)', borderRadius: 8, padding: 16 }}>
                <strong style={{ color: 'var(--color-error)' }}>Custom fallback: {error.message}</strong>
                <div className="btn-row" style={{ marginTop: 10 }}>
                  <button className="btn-ghost" onClick={() => { reset(); setCustomKey(k => k + 1); }}>Retry</button>
                  <button className="btn-ghost" onClick={() => setShowCrashing(false)}>Dismiss</button>
                </div>
              </div>
            )}
          >
            <AlwaysCrashes />
          </ErrorBoundary>
        )}
      </div>

      <div className="card">
        <span className="section-label label-explain">Where to place them</span>
        <pre><code>{`// 1. Top-level — catch everything (last resort)
<ErrorBoundary fallback={<FullPageError />}>
  <App />
</ErrorBoundary>

// 2. Route-level — isolate page crashes
<ErrorBoundary fallback={<PageError />}>
  <Dashboard />
</ErrorBoundary>

// 3. Widget-level — keep sidebar working if chart crashes
<ErrorBoundary fallback={<ChartUnavailable />}>
  <ExpensiveChart />
</ErrorBoundary>

// Reset by changing key (forces remount)
<ErrorBoundary key={location.pathname}>
  <PageContent />
</ErrorBoundary>

// react-error-boundary library — useErrorBoundary hook
import { ErrorBoundary, useErrorBoundary } from 'react-error-boundary';`}</code></pre>
      </div>

      <div className="card">
        <span className="section-label label-answer">Interview Answer</span>
        <div className="answer-box">
          "Error boundaries are class components that catch render errors in their subtree and show a fallback
          instead of crashing the whole app. They implement getDerivedStateFromError — which updates state so
          the next render shows the fallback — and optionally componentDidCatch for logging to Sentry or similar.
          There's no hooks equivalent, so you need a class; most teams use the react-error-boundary library which
          also provides a useErrorBoundary hook for triggering boundaries from event handlers.
          They don't catch errors in event handlers (use try/catch), async operations, or the boundary itself.
          For placement: top-level to prevent full app crashes, route-level to isolate page errors, and
          widget-level for non-critical sections like charts. Resetting is done by changing the boundary's key
          prop, which forces a full remount."
        </div>
      </div>
    </div>
  );
}
