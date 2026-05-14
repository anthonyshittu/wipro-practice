import { useState } from 'react';

export default function UseStatePage() {
  // 1. Basic state
  const [count, setCount] = useState(0);

  // 2. Functional update — safe when new state depends on old
  const [safeCount, setSafeCount] = useState(0);

  // 3. Lazy initialisation — runs once, not every render
  const [expensive] = useState(() => {
    const result = Array.from({ length: 1000 }, (_, i) => i).reduce((a, b) => a + b, 0);
    return result;
  });

  // 4. Object state
  const [form, setForm] = useState({ name: '', email: '', role: 'developer' });

  // 5. Batching demo
  const [batch, setBatch] = useState({ a: 0, b: 0 });
  const [renderCount, setRenderCount] = useState(0);

  function handleBatch() {
    // React 18: both setState calls are batched — ONE re-render
    setBatch(prev => ({ ...prev, a: prev.a + 1 }));
    setBatch(prev => ({ ...prev, b: prev.b + 1 }));
    setRenderCount(prev => prev + 1);
  }

  function handleFunctionalUpdate() {
    // ✅ Each call reads the LATEST pending state
    setSafeCount(prev => prev + 1);
    setSafeCount(prev => prev + 1);
    setSafeCount(prev => prev + 1);
    // Result: +3 (not +1)
  }

  function handleDirectUpdate() {
    // ❌ All three read the SAME snapshot value
    setCount(count + 1);
    setCount(count + 1);
    setCount(count + 1);
    // Result: +1 (not +3) — stale closure
  }

  return (
    <div>
      <h1>useState Patterns</h1>
      <p className="subtitle">Functional updates, lazy initialisation, object state, and React 18 batching.</p>

      <div className="card">
        <span className="section-label label-explain">Core patterns</span>
        <pre><code>{`// 1. Basic
const [count, setCount] = useState(0);

// 2. Functional update — always use when new state depends on previous
setCount(prev => prev + 1);  // ✅ safe
setCount(count + 1);          // ❌ stale if called multiple times

// 3. Lazy initialisation — pass a function, NOT the return value
const [data] = useState(() => expensiveComputation());  // ✅ runs once
const [data] = useState(expensiveComputation());         // ❌ runs every render

// 4. Object state — spread current, override changed field
setForm(prev => ({ ...prev, name: 'Anthony' }));

// 5. Reset to initial
const [state, setState] = useState(initial);
const reset = () => setState(initial);`}</code></pre>
      </div>

      <div className="card">
        <span className="section-label label-demo">Functional update vs direct update</span>

        <div className="compare-grid">
          <div>
            <h3 style={{ color: 'var(--color-error)' }}>❌ Direct update (stale closure)</h3>
            <p style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>
              Each call reads the same <code>count</code> snapshot.
              Clicking once adds only <strong>+1</strong>, not +3.
            </p>
            <div style={{ fontSize: 32, fontWeight: 700, color: 'var(--color-error)', marginBottom: 8 }}>{count}</div>
            <button className="btn-ghost" onClick={handleDirectUpdate}>
              setCount(count + 1) × 3
            </button>
            <button className="btn-ghost" style={{ marginLeft: 8 }} onClick={() => setCount(0)}>Reset</button>
          </div>

          <div>
            <h3 style={{ color: 'var(--color-success)' }}>✅ Functional update (safe)</h3>
            <p style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>
              Each call receives the latest pending state.
              Clicking once adds <strong>+3</strong>.
            </p>
            <div style={{ fontSize: 32, fontWeight: 700, color: 'var(--color-success)', marginBottom: 8 }}>{safeCount}</div>
            <button className="btn-primary" onClick={handleFunctionalUpdate}>
              setSafeCount(prev {'=> prev + 1)'} × 3
            </button>
            <button className="btn-ghost" style={{ marginLeft: 8 }} onClick={() => setSafeCount(0)}>Reset</button>
          </div>
        </div>
      </div>

      <div className="card">
        <span className="section-label label-demo">React 18 — automatic batching</span>
        <p>React 18 batches ALL state updates into a single re-render, even in async callbacks and event handlers that set multiple states.</p>
        <div style={{ display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap', marginBottom: 12 }}>
          <div>
            <div style={{ fontSize: 13, color: 'var(--color-text-muted)', marginBottom: 4 }}>a: <strong>{batch.a}</strong> | b: <strong>{batch.b}</strong></div>
            <div style={{ fontSize: 13, color: 'var(--color-primary)' }}>Re-renders triggered: <strong>{renderCount}</strong></div>
          </div>
          <button className="btn-primary" onClick={handleBatch}>
            Update a + b (batched → 1 render)
          </button>
        </div>
        <pre><code>{`// React 18: both updates batched into ONE render
setBatch(prev => ({ ...prev, a: prev.a + 1 }));
setBatch(prev => ({ ...prev, b: prev.b + 1 }));

// Pre-React 18: batched only in event handlers, not in
// setTimeout / Promise callbacks. Use flushSync to force sync.`}</code></pre>
      </div>

      <div className="card">
        <span className="section-label label-demo">Object state</span>
        <div style={{ display: 'grid', gap: 8, marginBottom: 12 }}>
          {(['name', 'email'] as const).map(field => (
            <div key={field} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <label style={{ fontSize: 13, width: 50, color: 'var(--color-text-muted)' }}>{field}</label>
              <input
                value={form[field]}
                onChange={e => setForm(prev => ({ ...prev, [field]: e.target.value }))}
                style={{ flex: 1, background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 4, padding: '6px 10px', color: 'var(--color-text)', fontSize: 13 }}
                placeholder={`Enter ${field}...`}
              />
            </div>
          ))}
        </div>
        <pre style={{ fontSize: 12 }}><code>{JSON.stringify(form, null, 2)}</code></pre>
      </div>

      <div className="card">
        <span className="section-label label-explain">Lazy init — computed once</span>
        <p>Sum of 0–999 = <strong style={{ color: 'var(--color-primary)' }}>{expensive}</strong> — computed once via lazy init, not on every render.</p>
        <pre><code>{`// ✅ Lazy init — function is called once
const [result] = useState(() => heavyComputation());

// ❌ Eager — heavyComputation() runs on EVERY render
const [result] = useState(heavyComputation());`}</code></pre>
      </div>

      <div className="card">
        <span className="section-label label-answer">Interview Answer</span>
        <div className="answer-box">
          "useState returns a [value, setter] pair. The key patterns: functional updates — always pass
          a function when the new state depends on the previous value, because multiple synchronous setState
          calls all close over the same snapshot value; with functional updates each call receives the latest
          pending state.
          Lazy initialisation — pass a function (not the result) to useState so expensive setup only runs once,
          not on every re-render. Object state — always spread the previous state and override just the changed
          field, never mutate the object directly.
          React 18 added automatic batching: multiple setState calls in any context — including setTimeout
          and async callbacks — are batched into a single re-render. Before 18 this only worked inside
          event handlers. flushSync can force a synchronous update when needed."
        </div>
      </div>
    </div>
  );
}
