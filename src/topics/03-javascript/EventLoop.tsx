import { useState } from 'react';

type LogEntry = { text: string; type: 'sync' | 'micro' | 'macro' | 'header' };

export default function EventLoop() {
  const [log, setLog] = useState<LogEntry[]>([]);
  const [running, setRunning] = useState(false);

  async function runDemo() {
    setRunning(true);
    const entries: LogEntry[] = [];
    const add = (text: string, type: LogEntry['type']) => entries.push({ text, type });

    add('▶ Script starts executing (Call Stack)', 'header');

    // We'll simulate the ordering explanation visually
    add('1. console.log("start") → sync', 'sync');
    add('2. setTimeout callback → queued as MACROTASK', 'macro');
    add('3. Promise.resolve().then → queued as MICROTASK', 'micro');
    add('4. console.log("end") → sync', 'sync');
    add('─── Call stack empty ───', 'header');
    add('5. Microtask queue drains first → Promise.then runs', 'micro');
    add('6. Macrotask queue → setTimeout callback runs', 'macro');

    // Show entries one by one
    for (let i = 0; i < entries.length; i++) {
      await new Promise(r => setTimeout(r, 500));
      setLog(entries.slice(0, i + 1));
    }
    setRunning(false);
  }

  function reset() { setLog([]); }

  const colourMap: Record<LogEntry['type'], string> = {
    sync: 'var(--color-primary)',
    micro: 'var(--color-success)',
    macro: 'var(--color-warning)',
    header: 'var(--color-text-muted)',
  };

  return (
    <div>
      <h1>The Event Loop</h1>
      <p className="subtitle">How JavaScript handles async code without blocking the thread.</p>

      {/* ── EXPLANATION ── */}
      <div className="card">
        <span className="section-label label-explain">Explanation</span>

        <p>JavaScript is <strong>single-threaded</strong> — one thing runs at a time. The event loop is the mechanism that allows async operations without freezing the UI.</p>

        <h2>The four pieces</h2>
        <div style={{ display: 'grid', gap: 12, marginTop: 8 }}>
          {[
            { name: 'Call Stack', color: 'var(--color-primary)', desc: 'Where code executes. Functions pushed on, popped off when done. Synchronous — one at a time.' },
            { name: 'Web APIs', color: 'var(--color-text-muted)', desc: 'Browser handles setTimeout, fetch, DOM events. When done, the callback is queued — not put back on the stack.' },
            { name: 'Microtask Queue', color: 'var(--color-success)', desc: 'Promises (.then, .catch), queueMicrotask. Drains COMPLETELY after each task before any macrotask runs. Higher priority.' },
            { name: 'Macrotask Queue', color: 'var(--color-warning)', desc: 'setTimeout, setInterval, I/O, UI events. One macrotask runs, then the microtask queue drains fully, then the next macrotask.' },
          ].map(item => (
            <div key={item.name} style={{ background: 'var(--color-code-bg)', borderRadius: 6, padding: 14, borderLeft: `3px solid ${item.color}` }}>
              <strong style={{ color: item.color }}>{item.name}</strong>
              <p style={{ margin: '4px 0 0', fontSize: 13 }}>{item.desc}</p>
            </div>
          ))}
        </div>

        <h2>The classic ordering question</h2>
        <pre><code>{`console.log('1');           // sync → call stack

setTimeout(() => {
  console.log('2');          // macrotask
}, 0);

Promise.resolve().then(() => {
  console.log('3');          // microtask
});

console.log('4');           // sync → call stack

// Output: 1, 4, 3, 2
// Sync first → microtasks → macrotasks`}</code></pre>

        <h2>Why it matters in React</h2>
        <pre><code>{`// State updates inside Promises are still batched in React 18
async function handleClick() {
  setA(1);        // ⎤
  setB(2);        // ⎥ React 18 batches these — one re-render
  await fetch(…); // ⎦
  setC(3);        // ⎤ also batched in React 18
  setD(4);        // ⎦ (wasn't in React 17)
}

// Long tasks (>50ms) block the main thread and cause UI jank
// React 18 concurrent mode can interrupt long renders for urgent updates`}</code></pre>
      </div>

      {/* ── DEMO ── */}
      <div className="card">
        <span className="section-label label-demo">Interactive Demo</span>
        <p>Watch the execution order step by step:</p>

        <pre style={{ marginBottom: 16 }}><code>{`console.log('1');                          // sync
setTimeout(() => console.log('2'), 0);    // macrotask
Promise.resolve().then(() => console.log('3')); // microtask
console.log('4');                          // sync
// → 1, 4, 3, 2`}</code></pre>

        <div className="btn-row" style={{ marginBottom: 16 }}>
          <button className="btn-primary" onClick={runDemo} disabled={running}>
            {running ? 'Running...' : 'Run step by step'}
          </button>
          <button className="btn-ghost" onClick={reset}>Reset</button>
        </div>

        <div className="log" style={{ minHeight: 200 }}>
          {log.length === 0 && <div className="log-entry">Click "Run step by step" to visualise execution order...</div>}
          {log.map((entry, i) => (
            <div key={i} className="log-entry" style={{ color: colourMap[entry.type], marginBottom: 4 }}>
              {entry.text}
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 16, marginTop: 12, flexWrap: 'wrap' }}>
          {[
            { label: 'Synchronous', color: 'var(--color-primary)' },
            { label: 'Microtask (Promise)', color: 'var(--color-success)' },
            { label: 'Macrotask (setTimeout)', color: 'var(--color-warning)' },
          ].map(item => (
            <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
              <div style={{ width: 10, height: 10, borderRadius: 2, background: item.color }} />
              <span style={{ color: 'var(--color-text-muted)' }}>{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── INTERVIEW ANSWER ── */}
      <div className="card">
        <span className="section-label label-answer">Interview Answer</span>
        <div className="answer-box">
          "JavaScript is single-threaded — the event loop is what allows async operations without blocking.
          Synchronous code runs on the call stack first. When async work completes, callbacks are queued.
          There are two queues: the microtask queue for Promises, which drains completely after each task,
          and the macrotask queue for setTimeout and I/O events, which runs one at a time.
          So the order is always: synchronous → all microtasks → one macrotask → all microtasks again → repeat.
          That's why Promise.resolve().then fires before setTimeout with 0 delay —
          Promises are microtasks, setTimeout is a macrotask."
        </div>
      </div>
    </div>
  );
}
