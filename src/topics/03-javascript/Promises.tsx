import { useState } from 'react';

type LogEntry = { msg: string; color: string };

function delay(ms: number) {
  return new Promise<void>(resolve => setTimeout(resolve, ms));
}

function fakeApi(id: number, fail = false): Promise<{ id: number; name: string }> {
  return new Promise((resolve, reject) =>
    setTimeout(() => {
      if (fail) reject(new Error(`API ${id} failed`));
      else resolve({ id, name: `Dataset ${id}` });
    }, 600 + id * 200)
  );
}

export default function Promises() {
  const [log, setLog] = useState<LogEntry[]>([]);
  const [running, setRunning] = useState(false);

  function addLog(msg: string, color = 'var(--color-text)') {
    setLog(prev => [...prev, { msg, color }]);
  }

  function clearLog() { setLog([]); }

  async function demoChain() {
    if (running) return;
    setRunning(true);
    clearLog();
    addLog('Starting chain...', 'var(--color-text-muted)');
    try {
      const result = await fakeApi(1)
        .then(data => { addLog(`Step 1: got ${data.name}`, 'var(--color-primary)'); return data.id * 2; })
        .then(val => { addLog(`Step 2: doubled id = ${val}`, 'var(--color-primary)'); return val + 100; })
        .then(val => { addLog(`Step 3: final = ${val}`, 'var(--color-success)'); return val; });
      addLog(`Chain resolved with: ${result}`, 'var(--color-success)');
    } catch (e) {
      addLog(`Caught: ${(e as Error).message}`, 'var(--color-error)');
    }
    setRunning(false);
  }

  async function demoAll() {
    if (running) return;
    setRunning(true);
    clearLog();
    addLog('Promise.all — all must succeed (runs in parallel)...', 'var(--color-text-muted)');
    const start = Date.now();
    try {
      const results = await Promise.all([fakeApi(1), fakeApi(2), fakeApi(3)]);
      addLog(`All resolved in ${Date.now() - start}ms (parallel, not sequential)`, 'var(--color-success)');
      results.forEach(r => addLog(`  ✅ ${r.name}`, 'var(--color-success)'));
    } catch (e) {
      addLog(`❌ Promise.all rejects on FIRST failure: ${(e as Error).message}`, 'var(--color-error)');
    }
    setRunning(false);
  }

  async function demoAllFail() {
    if (running) return;
    setRunning(true);
    clearLog();
    addLog('Promise.all with one failure...', 'var(--color-text-muted)');
    try {
      await Promise.all([fakeApi(1), fakeApi(2, true), fakeApi(3)]);
    } catch (e) {
      addLog(`❌ Entire Promise.all rejects: ${(e as Error).message}`, 'var(--color-error)');
      addLog('Other promises may still be running — results are lost', 'var(--color-error)');
    }
    setRunning(false);
  }

  async function demoAllSettled() {
    if (running) return;
    setRunning(true);
    clearLog();
    addLog('Promise.allSettled — ALL results, success or failure...', 'var(--color-text-muted)');
    const results = await Promise.allSettled([fakeApi(1), fakeApi(2, true), fakeApi(3)]);
    results.forEach((r, i) => {
      if (r.status === 'fulfilled') addLog(`  ✅ API ${i + 1}: ${r.value.name}`, 'var(--color-success)');
      else addLog(`  ❌ API ${i + 1}: ${r.reason.message}`, 'var(--color-error)');
    });
    addLog('allSettled never rejects — always gives you all outcomes', 'var(--color-primary)');
    setRunning(false);
  }

  async function demoRace() {
    if (running) return;
    setRunning(true);
    clearLog();
    addLog('Promise.race — first to settle wins...', 'var(--color-text-muted)');
    const winner = await Promise.race([
      delay(800).then(() => 'Slow (800ms)'),
      delay(300).then(() => 'Fast (300ms)'),
      delay(500).then(() => 'Medium (500ms)'),
    ]);
    addLog(`Winner: "${winner}" — others are ignored`, 'var(--color-warning)');
    setRunning(false);
  }

  async function demoErrorProp() {
    if (running) return;
    setRunning(true);
    clearLog();
    addLog('Error propagation through chain...', 'var(--color-text-muted)');
    try {
      await Promise.resolve(1)
        .then(v => { addLog(`Step 1: ${v}`, 'var(--color-primary)'); return v + 1; })
        .then(() => { throw new Error('Step 2 failed!'); })
        .then(v => { addLog(`Step 3: ${v} ← SKIPPED`, 'var(--color-text-muted)'); return v; })
        .catch(e => {
          addLog(`catch: "${e.message}" — jumps directly here`, 'var(--color-warning)');
          return 'recovered';
        })
        .then(v => addLog(`After catch: "${v}" — chain continues`, 'var(--color-success)'));
    } catch (e) {
      addLog(`Unhandled: ${(e as Error).message}`, 'var(--color-error)');
    }
    setRunning(false);
  }

  return (
    <div>
      <h1>Promises Deep Dive</h1>
      <p className="subtitle">Build, chain, combine, and recover from Promises. The foundation of all async JavaScript.</p>

      <div className="card">
        <span className="section-label label-explain">Promise fundamentals</span>
        <pre><code>{`// A Promise wraps an async operation
const p = new Promise((resolve, reject) => {
  setTimeout(() => resolve('data'), 1000);
  // or: reject(new Error('failed'));
});

// Three states: pending → fulfilled | rejected
// Once settled, state never changes

// Consuming with .then / .catch / .finally
p
  .then(data => console.log(data))   // runs on resolve
  .catch(err => console.error(err))  // runs on reject
  .finally(() => setLoading(false)); // always runs

// .then returns a NEW Promise — enabling chaining
fetch('/api/users')
  .then(res => res.json())           // unwrap Response
  .then(users => users.filter(...))  // transform
  .then(filtered => setUsers(filtered))
  .catch(err => setError(err));`}</code></pre>
      </div>

      <div className="card">
        <span className="section-label label-explain">Promise combinators</span>
        <div style={{ display: 'grid', gap: 10, marginTop: 8 }}>
          {[
            { name: 'Promise.all([p1, p2, p3])', color: 'var(--color-success)', desc: 'Waits for ALL to resolve (parallel). Rejects immediately if ANY fails. Use when all results are needed and any failure should abort.' },
            { name: 'Promise.allSettled([...])', color: 'var(--color-primary)', desc: 'Waits for ALL to settle (resolve or reject). Never rejects. Returns [{status, value|reason}]. Use for independent operations where you want all outcomes.' },
            { name: 'Promise.race([...])', color: 'var(--color-warning)', desc: 'Resolves/rejects with the FIRST to settle. Good for timeout patterns.' },
            { name: 'Promise.any([...])', color: 'var(--color-text-muted)', desc: 'Resolves with the FIRST to SUCCEED. Only rejects if ALL fail (AggregateError). Good for fallback sources.' },
          ].map(c => (
            <div key={c.name} style={{ background: 'var(--color-code-bg)', borderRadius: 6, padding: 12, borderLeft: `3px solid ${c.color}` }}>
              <code style={{ color: c.color, fontSize: 13 }}>{c.name}</code>
              <p style={{ margin: '6px 0 0', fontSize: 13, color: 'var(--color-text-muted)' }}>{c.desc}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <span className="section-label label-demo">Interactive Demo</span>
        <p>Each demo runs live. Watch the order of resolution:</p>
        <div className="btn-row" style={{ flexWrap: 'wrap' }}>
          <button className="btn-ghost" onClick={demoChain} disabled={running}>.then chain</button>
          <button className="btn-ghost" onClick={demoAll} disabled={running}>Promise.all ✅</button>
          <button className="btn-ghost" onClick={demoAllFail} disabled={running}>Promise.all ❌</button>
          <button className="btn-ghost" onClick={demoAllSettled} disabled={running}>allSettled</button>
          <button className="btn-ghost" onClick={demoRace} disabled={running}>race</button>
          <button className="btn-ghost" onClick={demoErrorProp} disabled={running}>error propagation</button>
          <button className="btn-ghost" style={{ color: 'var(--color-error)' }} onClick={() => { clearLog(); }}>Clear</button>
        </div>
        {running && <p style={{ color: 'var(--color-warning)', fontSize: 13, marginTop: 8 }}>Running...</p>}
        <div className="log" style={{ marginTop: 16 }}>
          {log.length === 0 && <div className="log-entry">Click a demo above...</div>}
          {log.map((entry, i) => (
            <div key={i} className="log-entry" style={{ color: entry.color, fontSize: 13 }}>{entry.msg}</div>
          ))}
        </div>
      </div>

      <div className="card">
        <span className="section-label label-explain">async/await is Promise syntax sugar</span>
        <pre><code>{`// These are identical:
function fetchUser(id) {
  return fetch(\`/api/users/\${id}\`).then(r => r.json());
}

async function fetchUser(id) {
  const res = await fetch(\`/api/users/\${id}\`);
  return res.json(); // async fn always returns a Promise
}

// Error handling with async/await
async function loadData() {
  try {
    const data = await fetchUser(1);
    return data;
  } catch (err) {
    // Catches both network errors and non-2xx throws
    console.error(err);
  }
}

// Parallel with async/await
async function loadAll() {
  // ❌ Sequential — 3× slower
  const a = await fakeApi(1);
  const b = await fakeApi(2);

  // ✅ Parallel
  const [a, b] = await Promise.all([fakeApi(1), fakeApi(2)]);
}`}</code></pre>
      </div>

      <div className="card">
        <span className="section-label label-answer">Interview Answer</span>
        <div className="answer-box">
          "A Promise wraps an async operation and has three states: pending, fulfilled, or rejected.
          .then runs on resolve, .catch on rejection, .finally always.
          Chaining works because each .then returns a new Promise — errors skip .then handlers and
          jump to the nearest .catch, then the chain continues after recovery.
          The four combinators: all waits for everything to succeed (rejects on first failure, runs parallel),
          allSettled waits for all to settle regardless of outcome (never rejects, great for independent operations),
          race settles with the first to complete, and any settles with the first to succeed.
          async/await is syntax sugar — an async function always returns a Promise, await unwraps it.
          The key parallel mistake is awaiting inside a loop or in sequence — you lose the parallelism benefit.
          Instead, collect all Promises into an array and pass them to Promise.all."
        </div>
      </div>
    </div>
  );
}
