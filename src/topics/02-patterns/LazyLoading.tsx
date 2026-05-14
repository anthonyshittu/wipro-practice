import React, { useState, lazy, Suspense } from 'react';

// ── Simulated heavy component (loaded lazily) ─────────────────────────────────
// In a real app this would be: const HeavyChart = lazy(() => import('./HeavyChart'))
const HeavyComponent = lazy(() =>
  new Promise<{ default: () => React.ReactElement }>(resolve =>
    setTimeout(() =>
      resolve({
        default: function HeavyChart() {
          return (
            <div className="demo-box" style={{ textAlign: 'center', padding: 32 }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>📊</div>
              <strong style={{ color: 'var(--color-success)' }}>Heavy Chart Loaded!</strong>
              <p style={{ marginTop: 8, fontSize: 13 }}>This component was loaded on demand — not in the initial bundle.</p>
            </div>
          );
        }
      }), 1500)
  )
);

function Skeleton() {
  return (
    <div className="demo-box" style={{ padding: 32, textAlign: 'center' }}>
      <div style={{
        height: 16, background: 'rgba(255,255,255,0.07)',
        borderRadius: 4, marginBottom: 12, width: '60%', margin: '0 auto 12px'
      }} />
      <div style={{
        height: 12, background: 'rgba(255,255,255,0.05)',
        borderRadius: 4, width: '40%', margin: '0 auto'
      }} />
      <p style={{ marginTop: 16, fontSize: 13 }}>Loading component...</p>
    </div>
  );
}

export default function LazyLoadingPage() {
  const [show, setShow] = useState(false);

  return (
    <div>
      <h1>Lazy Loading</h1>
      <p className="subtitle">Split your bundle — load components only when needed.</p>

      {/* ── EXPLANATION ── */}
      <div className="card">
        <span className="section-label label-explain">Explanation</span>
        <p>
          By default, React bundles everything together. <strong>Lazy loading</strong> (code splitting) defers loading
          a component's code until it's actually needed. This reduces initial bundle size and speeds up page load.
        </p>

        <h2>The pattern</h2>
        <pre><code>{`import { lazy, Suspense } from 'react';

// Dynamically import — returns a Promise
const HeavyChart = lazy(() => import('./HeavyChart'));

function Dashboard() {
  return (
    // Suspense shows fallback while the chunk downloads
    <Suspense fallback={<Skeleton />}>
      <HeavyChart />
    </Suspense>
  );
}`}</code></pre>

        <h2>When to apply it</h2>
        <ul style={{ paddingLeft: 20, color: 'var(--color-text-muted)', fontSize: 14, lineHeight: 2 }}>
          <li><strong>Route-level splitting</strong> — each page loads its own bundle (most impactful)</li>
          <li><strong>Heavy libraries</strong> — charts, rich text editors, PDF viewers, maps</li>
          <li><strong>Below-the-fold content</strong> — modals, drawers, tabs not visible on load</li>
          <li><strong>Feature-flagged code</strong> — admin panels, experimental features</li>
        </ul>

        <h2>Next.js does this automatically</h2>
        <pre><code>{`// In Next.js App Router — each page is a separate chunk by default
// For client components, you can also use next/dynamic:
import dynamic from 'next/dynamic';

const Chart = dynamic(() => import('./Chart'), {
  loading: () => <Skeleton />,
  ssr: false, // skip SSR for browser-only libs
});`}</code></pre>

        <h2>What Suspense does</h2>
        <p>
          <code>Suspense</code> catches the Promise thrown by <code>lazy()</code> while the chunk loads and renders
          the <code>fallback</code> instead. When the chunk arrives, React replaces the fallback with the real component.
          In React 18, Suspense also works with async data fetching (via frameworks like Next.js).
        </p>
      </div>

      {/* ── DEMO ── */}
      <div className="card">
        <span className="section-label label-demo">Interactive Demo</span>
        <p>Click the button — the heavy component loads on demand (simulated 1.5s network delay):</p>

        <button
          className="btn-primary"
          onClick={() => setShow(true)}
          disabled={show}
          style={{ marginBottom: 16 }}
        >
          {show ? 'Component loaded' : 'Load heavy component'}
        </button>

        {show && (
          <Suspense fallback={<Skeleton />}>
            <HeavyComponent />
          </Suspense>
        )}

        <p style={{ fontSize: 12, marginTop: 16, color: 'var(--color-text-muted)' }}>
          In a real app, open DevTools → Network → JS to see the chunk load on demand.
        </p>
      </div>

      {/* ── INTERVIEW ANSWER ── */}
      <div className="card">
        <span className="section-label label-answer">Interview Answer</span>
        <div className="answer-box">
          "Lazy loading uses React.lazy and dynamic imports to split the bundle — the component's code isn't
          included in the initial download, it's fetched on demand when first rendered.
          You wrap the lazy component in Suspense which shows a fallback while the chunk loads.
          I'd apply it at route level first — that's the highest impact — then for heavy libraries like
          chart packages or rich text editors. In Next.js the App Router handles route-level splitting
          automatically, and next/dynamic gives you the same control for individual components."
        </div>
      </div>
    </div>
  );
}
