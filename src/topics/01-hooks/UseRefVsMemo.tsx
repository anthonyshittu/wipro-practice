import { useState, useRef, useMemo, useEffect } from 'react';

export default function UseRefVsMemo() {
  const [count, setCount] = useState(0);
  const [, forceRender] = useState(0);

  // useRef — mutable box that NEVER triggers a re-render
  const renderCount = useRef(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  renderCount.current++;

  // useMemo — derived value, re-runs when deps change, DOES affect render
  const doubled = useMemo(() => {
    return count * 2;
  }, [count]);

  // Stale closure demo
  const [intervalCount, setIntervalCount] = useState(0);
  const intervalCountRef = useRef(0);

  useEffect(() => {
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, []);

  function startStaleInterval() {
    if (timerRef.current) clearInterval(timerRef.current);
    // BUG: captures intervalCount at 0 forever — stale closure
    timerRef.current = setInterval(() => {
      setIntervalCount(intervalCount + 1); // always 0 + 1 = 1
    }, 500);
  }

  function startFixedInterval() {
    if (timerRef.current) clearInterval(timerRef.current);
    // FIX: functional update doesn't depend on closed-over value
    timerRef.current = setInterval(() => {
      setIntervalCount(prev => prev + 1);
    }, 500);
  }

  function stopInterval() {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
  }

  return (
    <div>
      <h1>useRef vs useMemo</h1>
      <p className="subtitle">Two very different tools. Know when each applies.</p>

      {/* ── EXPLANATION ── */}
      <div className="card">
        <span className="section-label label-explain">Explanation</span>
        <div className="compare-grid">
          <div>
            <h2>useRef</h2>
            <p>Returns a mutable object <code>{'{ current: value }'}</code>. Changing <code>.current</code> does <strong>not</strong> trigger a re-render. Persists across renders.</p>
            <p>Two uses:</p>
            <ul style={{ paddingLeft: 20, color: 'var(--color-text-muted)', fontSize: 14 }}>
              <li style={{ marginBottom: 6 }}>Access a DOM element directly</li>
              <li>Store a mutable value that shouldn't cause re-renders (timers, previous values, counters)</li>
            </ul>
            <pre><code>{`const ref = useRef(initialValue);
ref.current = newValue; // no re-render
ref.current; // read it`}</code></pre>
          </div>
          <div>
            <h2>useMemo</h2>
            <p>Computes and <strong>caches a value</strong>. When dependencies change, it re-runs the factory and the new value is used in the next render.</p>
            <p>Use when:</p>
            <ul style={{ paddingLeft: 20, color: 'var(--color-text-muted)', fontSize: 14 }}>
              <li style={{ marginBottom: 6 }}>Expensive derivation from props/state</li>
              <li>Stabilising an object/array reference passed to a memoised child</li>
            </ul>
            <pre><code>{`const value = useMemo(
  () => expensiveCalc(dep),
  [dep]
); // triggers re-render via normal render cycle`}</code></pre>
          </div>
        </div>

        <div style={{ marginTop: 16, padding: '12px 16px', background: 'rgba(239,68,68,0.08)', borderRadius: 6 }}>
          <strong style={{ color: 'var(--color-error)' }}>Common confusion:</strong>
          <span style={{ color: 'var(--color-text-muted)', marginLeft: 8 }}>
            useRef does NOT cause re-renders when mutated. If you want the UI to update, use useState.
            useRef is for side-effect values (DOM nodes, timers, counters you're tracking internally).
          </span>
        </div>
      </div>

      {/* ── DEMO ── */}
      <div className="card">
        <span className="section-label label-demo">Interactive Demo</span>

        <h2>useRef — render counter (no re-render on mutation)</h2>
        <div className="demo-box">
          <p>This component has rendered <span style={{ color: 'var(--color-warning)', fontWeight: 700 }}>{renderCount.current}</span> times.</p>
          <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 4 }}>
            renderCount.current increments every render but never <em>causes</em> a render.
          </p>
          <div className="btn-row">
            <button className="btn-primary" onClick={() => setCount(c => c + 1)}>
              Trigger re-render (count: {count})
            </button>
            <button className="btn-ghost" onClick={() => { renderCount.current += 100; }}>
              Mutate ref directly (no re-render)
            </button>
          </div>
        </div>

        <h2>useRef — DOM access</h2>
        <div className="demo-box">
          <input ref={inputRef} type="text" placeholder="I can be focused imperatively" style={{ marginBottom: 12 }} />
          <br />
          <button className="btn-primary" onClick={() => inputRef.current?.focus()}>
            Focus input via ref
          </button>
        </div>

        <h2>useMemo — derived value</h2>
        <div className="demo-box">
          <p>count = <strong>{count}</strong> → doubled = <strong style={{ color: 'var(--color-success)' }}>{doubled}</strong></p>
          <button className="btn-primary" onClick={() => setCount(c => c + 1)}>
            Increment count
          </button>
        </div>

        <h2>Stale closure — the classic useRef fix</h2>
        <div className="demo-box">
          <p>intervalCount: <strong style={{ color: 'var(--color-warning)' }}>{intervalCount}</strong></p>
          <div className="btn-row">
            <button className="btn-ghost" onClick={startStaleInterval} style={{ color: 'var(--color-error)' }}>
              Start (stale — stuck at 1)
            </button>
            <button className="btn-primary" onClick={startFixedInterval}>
              Start (fixed — functional update)
            </button>
            <button className="btn-ghost" onClick={stopInterval}>Stop</button>
          </div>
          <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 8 }}>
            Stale version always sets to 1 because the interval closure captured intervalCount=0.
            Fixed version uses <code>prev =&gt; prev + 1</code> which always has the latest value.
          </p>
        </div>
      </div>

      {/* ── INTERVIEW ANSWER ── */}
      <div className="card">
        <span className="section-label label-answer">Interview Answer</span>
        <div className="answer-box">
          "useRef gives you a mutable box — you can read and write .current without triggering a re-render.
          I use it for two things: accessing DOM nodes directly, and storing mutable values that shouldn't cause renders — timers, previous values, render counters.
          useMemo is completely different — it caches a computed value and the result is used in the render cycle.
          The key distinction: mutating a ref is invisible to React; useMemo's output feeds into the render."
        </div>
      </div>
    </div>
  );
}
