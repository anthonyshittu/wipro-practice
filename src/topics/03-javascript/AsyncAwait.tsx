import { useState } from 'react';

const fakeUsers = [
  { id: 1, name: 'Alice Chen', role: 'Data Analyst' },
  { id: 2, name: 'Bob Smith', role: 'Engineer' },
  { id: 3, name: 'Carol White', role: 'Product Manager' },
];

function fakeApi(id: number, fail = false): Promise<{ id: number; name: string; role: string }> {
  return new Promise((resolve, reject) =>
    setTimeout(() => {
      if (fail) reject(new Error('Network error — server unavailable'));
      else resolve(fakeUsers.find(u => u.id === id) ?? fakeUsers[0]);
    }, 800)
  );
}

type Status = 'idle' | 'loading' | 'success' | 'error';

export default function AsyncAwaitPage() {
  const [result, setResult] = useState<string>('');
  const [status, setStatus] = useState<Status>('idle');

  async function fetchUser(id: number, fail = false) {
    setStatus('loading');
    setResult('');
    try {
      const user = await fakeApi(id, fail);
      setResult(`${user.name} — ${user.role}`);
      setStatus('success');
    } catch (err) {
      setResult(err instanceof Error ? err.message : 'Unknown error');
      setStatus('error');
    }
  }

  async function fetchParallel() {
    setStatus('loading');
    setResult('');
    try {
      const [u1, u2] = await Promise.all([fakeApi(1), fakeApi(2)]);
      setResult(`${u1.name} & ${u2.name} — fetched in parallel`);
      setStatus('success');
    } catch (err) {
      setResult(err instanceof Error ? err.message : 'Unknown error');
      setStatus('error');
    }
  }

  async function fetchAllSettled() {
    setStatus('loading');
    setResult('');
    const results = await Promise.allSettled([fakeApi(1), fakeApi(99, true), fakeApi(3)]);
    const summary = results.map((r, i) =>
      r.status === 'fulfilled' ? `✓ User ${i + 1}: ${r.value.name}` : `✗ User ${i + 1}: failed`
    ).join(' | ');
    setResult(summary);
    setStatus('success');
  }

  const statusColor = { idle: 'var(--color-text-muted)', loading: 'var(--color-warning)', success: 'var(--color-success)', error: 'var(--color-error)' }[status];

  return (
    <div>
      <h1>Async / Await</h1>
      <p className="subtitle">Synchronous-looking syntax for asynchronous code. Built on Promises.</p>

      {/* ── EXPLANATION ── */}
      <div className="card">
        <span className="section-label label-explain">Explanation</span>

        <h2>Promise chain vs async/await</h2>
        <div className="compare-grid">
          <div>
            <h3>Promise chain</h3>
            <pre><code>{`fetch('/api/user/1')
  .then(res => {
    if (!res.ok) throw new Error(res.status);
    return res.json();
  })
  .then(user => setUser(user))
  .catch(err => setError(err.message))
  .finally(() => setLoading(false));`}</code></pre>
          </div>
          <div>
            <h3>async / await</h3>
            <pre><code>{`async function loadUser(id) {
  try {
    const res = await fetch(\`/api/user/\${id}\`);
    if (!res.ok) throw new Error(res.status);
    const user = await res.json();
    setUser(user);
  } catch (err) {
    setError(err.message);
  } finally {
    setLoading(false);
  }
}`}</code></pre>
          </div>
        </div>
        <p>Both do the same thing. <code>async/await</code> reads more linearly and handles error flow more naturally with try/catch.</p>

        <h2>Promise combinators — know these</h2>
        <pre><code>{`// Promise.all — parallel, fails fast if ANY rejects
const [users, posts] = await Promise.all([fetchUsers(), fetchPosts()]);
// If fetchUsers rejects → whole thing rejects immediately

// Promise.allSettled — parallel, waits for ALL, never rejects
const results = await Promise.allSettled([fetch1(), fetch2(), fetch3()]);
results.forEach(r => {
  if (r.status === 'fulfilled') use(r.value);
  else logError(r.reason);
});

// Promise.race — resolves/rejects with the FIRST one to settle
const result = await Promise.race([fetchData(), timeout(5000)]);

// Promise.any — resolves with first SUCCESS, rejects if ALL fail
const fastest = await Promise.any([server1(), server2(), server3()]);`}</code></pre>

        <h2>Async in useEffect — do this right</h2>
        <pre><code>{`// ❌ Can't make useEffect itself async
useEffect(async () => { … }, []); // returns a Promise, not a cleanup fn

// ✅ Define async function inside, call it immediately
useEffect(() => {
  let cancelled = false;

  async function load() {
    try {
      const data = await fetchData();
      if (!cancelled) setData(data);
    } catch (err) {
      if (!cancelled) setError(err);
    }
  }

  load();
  return () => { cancelled = true; };
}, []);`}</code></pre>
      </div>

      {/* ── DEMO ── */}
      <div className="card">
        <span className="section-label label-demo">Interactive Demo</span>

        <div className="btn-row" style={{ flexWrap: 'wrap' }}>
          <button className="btn-primary" onClick={() => fetchUser(1)}>Fetch User 1</button>
          <button className="btn-primary" onClick={() => fetchUser(2)}>Fetch User 2</button>
          <button className="btn-ghost" onClick={() => fetchUser(1, true)} style={{ color: 'var(--color-error)' }}>
            Fetch (simulate error)
          </button>
          <button className="btn-ghost" onClick={fetchParallel} style={{ color: 'var(--color-success)' }}>
            Promise.all (parallel)
          </button>
          <button className="btn-ghost" onClick={fetchAllSettled}>
            Promise.allSettled
          </button>
        </div>

        <div className="demo-box" style={{ marginTop: 16, minHeight: 60 }}>
          {status === 'loading' && <p style={{ color: 'var(--color-warning)' }}>⏳ Loading...</p>}
          {status !== 'loading' && result && (
            <p style={{ color: statusColor, fontFamily: 'var(--font-mono)', fontSize: 13 }}>
              {status === 'error' ? '✗ ' : '✓ '}{result}
            </p>
          )}
          {status === 'idle' && <p style={{ color: 'var(--color-text-muted)' }}>Click a button above...</p>}
        </div>
      </div>

      {/* ── INTERVIEW ANSWER ── */}
      <div className="card">
        <span className="section-label label-answer">Interview Answer</span>
        <div className="answer-box">
          "async/await is syntactic sugar over Promises — it makes async code read like synchronous code without blocking the thread.
          An async function always returns a Promise. await pauses execution within that function until the Promise resolves,
          but the event loop continues — other tasks can run while waiting.
          Error handling uses try/catch instead of .catch chaining.
          The key combinators: Promise.all for parallel fetches where any failure should abort,
          Promise.allSettled when you want all results regardless of individual failures.
          In useEffect, you can't make the effect callback itself async — you define an async function inside and call it,
          with a cancelled flag to prevent setting state after unmount."
        </div>
      </div>
    </div>
  );
}
