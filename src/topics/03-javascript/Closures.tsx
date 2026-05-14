import { useState, useEffect, useRef } from 'react';

export default function Closures() {
  // ── Demo 1: basic closure ──────────────────────────────────────────────────
  const [log, setLog] = useState<string[]>([]);
  const addLog = (msg: string) => setLog(prev => [msg, ...prev].slice(0, 10));

  // ── Demo 2: stale closure in React ────────────────────────────────────────
  const [count, setCount] = useState(0);
  const countRef = useRef(count);
  countRef.current = count;

  function showStaleCount() {
    // This closure captures count at the time the function was created
    setTimeout(() => {
      addLog(`Stale closure sees count: ${count} (captured at creation time)`);
    }, 1000);
  }

  function showFreshCount() {
    // Ref always has the latest value — not a closure over a snapshot
    setTimeout(() => {
      addLog(`Ref sees count: ${countRef.current} (always fresh)`);
    }, 1000);
  }

  // ── Demo 3: var vs let in loop ────────────────────────────────────────────
  function runVarLoop() {
    for (var i = 0; i < 3; i++) {
      setTimeout(() => addLog(`var loop: ${i}`), i * 100);
    }
    // logs: 3, 3, 3 — all closures share the same `i` (function-scoped)
  }

  function runLetLoop() {
    for (let i = 0; i < 3; i++) {
      setTimeout(() => addLog(`let loop: ${i}`), i * 100);
    }
    // logs: 0, 1, 2 — each iteration has its own `i` (block-scoped)
  }

  // ── Demo 4: counter factory ───────────────────────────────────────────────
  function makeCounter(initial = 0) {
    let count = initial;
    return {
      increment: () => ++count,
      decrement: () => Math.max(0, --count),
      get: () => count,
      reset: () => { count = initial; return count; },
    };
  }

  const [counter] = useState(() => makeCounter(0));
  const [counterDisplay, setCounterDisplay] = useState(0);

  return (
    <div>
      <h1>Closures</h1>
      <p className="subtitle">A function that remembers the variables from its creation scope — even after that scope is gone.</p>

      {/* ── EXPLANATION ── */}
      <div className="card">
        <span className="section-label label-explain">Explanation</span>

        <p>A closure is formed when a function is defined inside another function and accesses the outer function's variables. The inner function "closes over" those variables — they stay alive as long as the inner function exists.</p>

        <pre><code>{`function makeCounter(initial = 0) {
  let count = initial; // this variable is "closed over"

  return {
    increment: () => ++count,  // these functions retain access to count
    get: () => count,          // even after makeCounter returns
  };
}

const counter = makeCounter(10);
counter.increment(); // 11
counter.increment(); // 12
counter.get();       // 12 — count persists in the closure`}</code></pre>

        <h2>Stale closures in React</h2>
        <p>Every render creates new closures. If an async callback (setTimeout, fetch, event listener) captures state from a render, it sees the value from that render — not the current one.</p>

        <pre><code>{`function Component() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      // BUG: count is always 0 — captured at mount
      console.log(count);
    }, 1000);
    return () => clearInterval(id);
  }, []); // empty deps — closure never updates

  // FIX 1: add count to deps (re-creates interval on each change)
  // FIX 2: use functional update — setCount(prev => prev + 1)
  // FIX 3: store in a ref — countRef.current always has latest value
}`}</code></pre>

        <h2>var vs let in loops</h2>
        <pre><code>{`// var is function-scoped — all callbacks share the SAME i
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i)); // 3, 3, 3
}

// let is block-scoped — each iteration has its OWN i
for (let i = 0; i < 3; i++) {
  setTimeout(() => console.log(i)); // 0, 1, 2
}`}</code></pre>
      </div>

      {/* ── DEMO ── */}
      <div className="card">
        <span className="section-label label-demo">Interactive Demo</span>

        <h2>Stale closure vs ref</h2>
        <p>Increment count a few times, then click both buttons. Wait 1 second to see the result in the log:</p>

        <div className="btn-row">
          <button className="btn-primary" onClick={() => setCount(c => c + 1)}>
            count: {count}
          </button>
          <button className="btn-ghost" onClick={showStaleCount} style={{ color: 'var(--color-error)' }}>
            Show stale (setTimeout)
          </button>
          <button className="btn-ghost" onClick={showFreshCount} style={{ color: 'var(--color-success)' }}>
            Show fresh (ref)
          </button>
        </div>

        <h2 style={{ marginTop: 20 }}>var vs let loop</h2>
        <div className="btn-row">
          <button className="btn-ghost" onClick={runVarLoop} style={{ color: 'var(--color-error)' }}>
            Run var loop (logs 3,3,3)
          </button>
          <button className="btn-ghost" onClick={runLetLoop} style={{ color: 'var(--color-success)' }}>
            Run let loop (logs 0,1,2)
          </button>
        </div>

        <h2 style={{ marginTop: 20 }}>Counter factory</h2>
        <p style={{ fontSize: 13 }}>A classic closure — count is private, only accessible via the returned methods:</p>
        <div className="btn-row">
          <button className="btn-primary" onClick={() => setCounterDisplay(counter.increment())}>+</button>
          <button className="btn-ghost" onClick={() => setCounterDisplay(counter.decrement())}>−</button>
          <button className="btn-ghost" onClick={() => setCounterDisplay(counter.reset())}>Reset</button>
          <span style={{ alignSelf: 'center', fontFamily: 'var(--font-mono)', color: 'var(--color-warning)' }}>
            {counterDisplay}
          </span>
        </div>

        <h3 style={{ marginTop: 20 }}>Log</h3>
        <div className="log">
          {log.length === 0 && <div className="log-entry">Click buttons above to see output...</div>}
          {log.map((entry, i) => (
            <div key={i} className={`log-entry ${entry.includes('Stale') ? 'highlight' : ''}`}>{entry}</div>
          ))}
        </div>
      </div>

      {/* ── INTERVIEW ANSWER ── */}
      <div className="card">
        <span className="section-label label-answer">Interview Answer</span>
        <div className="answer-box">
          "A closure is a function that retains access to the variables in its surrounding scope even after
          that scope has finished executing. In React, this causes stale closure bugs — event handlers and
          async callbacks capture state values from the render they were created in. If count is 0 when a
          setInterval is created with an empty deps array, that interval closure sees count as 0 forever.
          The fixes are: include the value in the dependency array so the effect re-runs, use functional
          state updates like {'setCount(prev => prev + 1)'} which don't depend on captured values, or store
          the latest value in a ref which isn't subject to closure snapshots."
        </div>
      </div>
    </div>
  );
}
