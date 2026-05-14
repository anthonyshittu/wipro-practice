import { useState, useCallback, memo, useRef } from 'react';

// Render counter helper
function useRenderCount() {
  const count = useRef(0);
  count.current += 1;
  return count.current;
}

// Child WITHOUT memo — always re-renders when parent does
function ExpensiveChild({ label, onClick }: { label: string; onClick: () => void }) {
  const renders = useRenderCount();
  return (
    <div style={{ background: 'var(--color-code-bg)', borderRadius: 6, padding: '10px 14px', borderLeft: '3px solid var(--color-error)' }}>
      <strong>{label}</strong> — renders: <span style={{ color: 'var(--color-error)', fontWeight: 700 }}>{renders}</span>
      <button className="btn-ghost" style={{ marginLeft: 12, fontSize: 12 }} onClick={onClick}>Action</button>
    </div>
  );
}

// Child WITH memo — skips re-render if props haven't changed (shallowly)
const MemoChild = memo(function MemoChild({ label, onClick }: { label: string; onClick: () => void }) {
  const renders = useRenderCount();
  return (
    <div style={{ background: 'var(--color-code-bg)', borderRadius: 6, padding: '10px 14px', borderLeft: '3px solid var(--color-success)' }}>
      <strong>{label}</strong> — renders: <span style={{ color: 'var(--color-success)', fontWeight: 700 }}>{renders}</span>
      <button className="btn-ghost" style={{ marginLeft: 12, fontSize: 12 }} onClick={onClick}>Action</button>
    </div>
  );
});

export default function ReactMemoPage() {
  const [count, setCount] = useState(0);
  const [log, setLog] = useState<string[]>([]);

  function addLog(msg: string) {
    setLog(prev => [`${new Date().toLocaleTimeString()} — ${msg}`, ...prev].slice(0, 6));
  }

  // ❌ New function every render — breaks memo
  const unstableHandler = () => addLog('Unstable handler called');

  // ✅ Stable function reference — memo works
  const stableHandler = useCallback(() => addLog('Stable handler called (useCallback)'), [addLog]);

  return (
    <div>
      <h1>React.memo</h1>
      <p className="subtitle">Skip re-renders for components whose props haven't changed — but only when it's worth it.</p>

      <div className="card">
        <span className="section-label label-explain">How it works</span>
        <pre><code>{`// React.memo wraps a component
const MyComponent = memo(function MyComponent({ value, onClick }) {
  return <div onClick={onClick}>{value}</div>;
});

// On parent re-render, React checks: have props changed?
// Comparison is SHALLOW equality (Object.is for each prop)
// If no changes → skip render → reuse last output

// Works for: primitive props (string, number, boolean)
// Breaks for: new object/array/function references each render

// Fix with useCallback for function props:
const handler = useCallback(() => doSomething(id), [id]);
// Fix with useMemo for object/array props:
const config = useMemo(() => ({ x: 1, y: 2 }), []);`}</code></pre>
      </div>

      <div className="card">
        <span className="section-label label-demo">Live render counter demo</span>
        <p>Click "Re-render parent" — watch which children re-render:</p>

        <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 16, flexWrap: 'wrap' }}>
          <button className="btn-primary" onClick={() => setCount(c => c + 1)}>
            Re-render parent ({count})
          </button>
          <span style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>↑ triggers parent re-render, causing ALL children to potentially re-render</span>
        </div>

        <div style={{ display: 'grid', gap: 10 }}>
          <ExpensiveChild label="No memo — unstable fn" onClick={unstableHandler} />
          <MemoChild label="memo — unstable fn (still re-renders!)" onClick={unstableHandler} />
          <MemoChild label="memo + useCallback (saved!)" onClick={stableHandler} />
        </div>

        <div className="log" style={{ marginTop: 16 }}>
          {log.length === 0 && <div className="log-entry">Click buttons above...</div>}
          {log.map((entry, i) => (
            <div key={i} className="log-entry" style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{entry}</div>
          ))}
        </div>

        <div style={{ background: 'rgba(245,158,11,0.08)', borderRadius: 6, padding: 12, marginTop: 12 }}>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--color-warning)' }}>
            <strong>Key observation:</strong> memo alone doesn't help when onClick is a new function each render.
            memo + useCallback together make the third child truly stable.
          </p>
        </div>
      </div>

      <div className="card">
        <span className="section-label label-explain">When to use (and when NOT to)</span>
        <div className="compare-grid">
          <div style={{ background: 'var(--color-code-bg)', borderRadius: 6, padding: 14, borderLeft: '3px solid var(--color-success)' }}>
            <strong style={{ color: 'var(--color-success)' }}>Use memo when:</strong>
            <ul style={{ paddingLeft: 18, marginTop: 8, fontSize: 13, color: 'var(--color-text-muted)', lineHeight: 1.8 }}>
              <li>Component renders frequently</li>
              <li>Re-render is genuinely expensive (complex tree, heavy computation)</li>
              <li>Props are stable (primitives or stabilised with useCallback/useMemo)</li>
              <li>You've profiled and confirmed it's a bottleneck</li>
            </ul>
          </div>
          <div style={{ background: 'var(--color-code-bg)', borderRadius: 6, padding: 14, borderLeft: '3px solid var(--color-error)' }}>
            <strong style={{ color: 'var(--color-error)' }}>Skip memo when:</strong>
            <ul style={{ paddingLeft: 18, marginTop: 8, fontSize: 13, color: 'var(--color-text-muted)', lineHeight: 1.8 }}>
              <li>Component renders rarely anyway</li>
              <li>Render is cheap (simple JSX)</li>
              <li>Props change on every parent render anyway</li>
              <li>You haven't profiled — premature optimisation</li>
            </ul>
          </div>
        </div>
        <pre style={{ marginTop: 16 }}><code>{`// Custom equality — for when shallow check isn't enough
const MyList = memo(
  function MyList({ items }) { ... },
  (prevProps, nextProps) => {
    // Return true if props are EQUAL (skip render)
    // Return false if props differ (do render)
    return prevProps.items.length === nextProps.items.length;
  }
);`}</code></pre>
      </div>

      <div className="card">
        <span className="section-label label-answer">Interview Answer</span>
        <div className="answer-box">
          "React.memo is a higher-order component that memoises a component's output. On parent re-render,
          React shallow-compares each prop with Object.is — if nothing changed, it skips the render and
          returns the last output. It only helps for expensive components that re-render often.
          The classic trap: memo is useless if you pass a new function or object reference on every render.
          The fix is useCallback for function props and useMemo for object/array props — they keep references
          stable across renders so memo's comparison passes. I profile first with React DevTools
          before wrapping in memo — the overhead of the comparison can outweigh the savings for cheap components."
        </div>
      </div>
    </div>
  );
}
