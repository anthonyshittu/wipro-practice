import { useState, useMemo, useCallback, memo, useRef } from 'react';

// ── Render counter helper ─────────────────────────────────────────────────────
function useRenderCount(label: string) {
  const count = useRef(0);
  count.current++;
  return count.current;
}

// ── Child components ──────────────────────────────────────────────────────────
const ExpensiveChild = memo(function ExpensiveChild({ onClick }: { onClick: () => void }) {
  const renders = useRenderCount('ExpensiveChild');
  return (
    <div className="demo-box" style={{ marginTop: 8 }}>
      <div className="render-count">ExpensiveChild renders: <span>{renders}</span></div>
      <button className="btn-ghost" onClick={onClick}>I use the callback</button>
    </div>
  );
});

// ── Main demo ─────────────────────────────────────────────────────────────────
export default function UseMemoVsCallback() {
  const [count, setCount] = useState(0);
  const [text, setText] = useState('');

  // useMemo — caches a COMPUTED VALUE
  const expensiveValue = useMemo(() => {
    let total = 0;
    for (let i = 0; i < 1_000_000; i++) total += i;
    return total + count;
  }, [count]);

  // useCallback — caches a FUNCTION REFERENCE
  const handleChildClick = useCallback(() => {
    alert(`Callback fired. Count is: ${count}`);
  }, [count]);

  // Without useCallback — new function every render → breaks React.memo
  const unstableHandler = () => alert('I am a new function every render!');

  const renders = useRenderCount('Parent');

  return (
    <div>
      <h1>useMemo vs useCallback</h1>
      <p className="subtitle">The most-asked Wipro hooks question. Understand the difference cold.</p>

      {/* ── EXPLANATION ── */}
      <div className="card">
        <span className="section-label label-explain">Explanation</span>
        <div className="compare-grid">
          <div>
            <h2>useMemo</h2>
            <p>Caches a <strong>computed value</strong>. The factory function runs only when dependencies change.</p>
            <pre><code>{`const value = useMemo(() => {
  return expensiveCalculation(a, b);
}, [a, b]);
// value is the RESULT`}</code></pre>
            <p>Use when: you have an expensive calculation that shouldn't re-run on every render.</p>
          </div>
          <div>
            <h2>useCallback</h2>
            <p>Caches a <strong>function reference</strong>. Returns the same function object between renders.</p>
            <pre><code>{`const fn = useCallback(() => {
  doSomething(a, b);
}, [a, b]);
// fn is the FUNCTION ITSELF`}</code></pre>
            <p>Use when: passing a callback to a <code>React.memo</code> child, or as a <code>useEffect</code> dependency.</p>
          </div>
        </div>

        <div style={{ marginTop: 16, padding: '12px 16px', background: 'rgba(108,99,255,0.08)', borderRadius: 6 }}>
          <strong style={{ color: 'var(--color-primary)' }}>Key insight:</strong>
          <span style={{ color: 'var(--color-text-muted)', marginLeft: 8 }}>
            <code>useCallback(fn, deps)</code> is equivalent to <code>{'useMemo(() => fn, deps)'}</code>.
            useCallback just has cleaner syntax for the function case.
          </span>
        </div>
      </div>

      {/* ── DEMO ── */}
      <div className="card">
        <span className="section-label label-demo">Interactive Demo</span>
        <div className="render-count" style={{ marginBottom: 16 }}>
          Parent renders: <span>{renders}</span>
        </div>

        <div className="btn-row">
          <button className="btn-primary" onClick={() => setCount(c => c + 1)}>
            Increment count ({count})
          </button>
          <button className="btn-ghost" onClick={() => setText(t => t + 'a')}>
            Update text (triggers re-render, NOT count change)
          </button>
        </div>

        <h3 style={{ marginTop: 20 }}>useMemo result</h3>
        <div className="demo-box">
          <p style={{ margin: 0, fontFamily: 'var(--font-mono)', fontSize: 13 }}>
            Expensive calculation result: <span style={{ color: 'var(--color-success)' }}>{expensiveValue}</span>
          </p>
          <p style={{ margin: '8px 0 0', fontSize: 12, color: 'var(--color-text-muted)' }}>
            ↑ Only recalculates when <code>count</code> changes. Clicking "Update text" does NOT re-run it.
          </p>
        </div>

        <h3 style={{ marginTop: 20 }}>useCallback — stable vs unstable reference</h3>
        <p>Click "Update text" and watch which child re-renders:</p>
        <div className="compare-grid">
          <div>
            <p style={{ fontSize: 12 }}>✅ With <code>useCallback</code> — child won't re-render when text changes (count hasn't changed)</p>
            <ExpensiveChild onClick={handleChildClick} />
          </div>
          <div>
            <p style={{ fontSize: 12 }}>❌ Without <code>useCallback</code> — new function every render, memo is useless</p>
            <ExpensiveChild onClick={unstableHandler} />
          </div>
        </div>
      </div>

      {/* ── INTERVIEW ANSWER ── */}
      <div className="card">
        <span className="section-label label-answer">Interview Answer</span>
        <div className="answer-box">
          "useMemo caches a computed value — the factory function runs and the result is cached until dependencies change.
          useCallback caches the function reference itself — it returns the same function object between renders.
          The practical difference: useMemo is for expensive calculations you don't want to repeat,
          useCallback is for stabilising function props passed to React.memo children or used as useEffect dependencies.
          {'useCallback(fn, deps) is actually just useMemo(() => fn, deps) under the hood.'}"
        </div>
      </div>
    </div>
  );
}
