import { useState, useEffect, useRef } from 'react';

export default function UseEffectDeps() {
  const [userId, setUserId] = useState(1);
  const [user, setUser] = useState<{ id: number; name: string } | null>(null);
  const [log, setLog] = useState<string[]>([]);

  const addLog = (msg: string) => setLog(prev => [`→ ${msg}`, ...prev].slice(0, 12));

  // ── Scenario 1: correct deps + cleanup ───────────────────────────────────
  useEffect(() => {
    addLog(`Fetching user ${userId}...`);
    let cancelled = false;
    setTimeout(() => {
      if (!cancelled) {
        setUser({ id: userId, name: `User #${userId}` });
        addLog(`Loaded user ${userId}`);
      }
    }, 400);
    return () => {
      cancelled = true;
      addLog(`Cleanup: cancelled fetch for user ${userId}`);
    };
  }, [userId]);

  // ── Scenario 2: runs once ────────────────────────────────────────────────
  useEffect(() => {
    addLog('Component mounted (runs once)');
    return () => addLog('Component will unmount');
  }, []);

  return (
    <div>
      <h1>useEffect Dependency Array</h1>
      <p className="subtitle">Dependency arrays control when effects run. Getting them wrong causes bugs.</p>

      {/* ── EXPLANATION ── */}
      <div className="card">
        <span className="section-label label-explain">Explanation</span>

        <h2>The three patterns</h2>
        <div style={{ display: 'grid', gap: 12, marginTop: 8 }}>
          <div style={{ background: 'var(--color-code-bg)', borderRadius: 6, padding: 16, borderLeft: '3px solid var(--color-success)' }}>
            <strong style={{ color: 'var(--color-success)' }}>No deps array — runs after every render</strong>
            <pre style={{ margin: '8px 0 0' }}><code>{`useEffect(() => { doSomething(); });`}</code></pre>
            <p style={{ marginTop: 6, fontSize: 13 }}>Rarely what you want. Runs after every state/prop change.</p>
          </div>
          <div style={{ background: 'var(--color-code-bg)', borderRadius: 6, padding: 16, borderLeft: '3px solid var(--color-primary)' }}>
            <strong style={{ color: 'var(--color-primary)' }}>Empty array — runs once on mount</strong>
            <pre style={{ margin: '8px 0 0' }}><code>{`useEffect(() => { setup(); return () => cleanup(); }, []);`}</code></pre>
            <p style={{ marginTop: 6, fontSize: 13 }}>Event listeners, subscriptions, one-time setup.</p>
          </div>
          <div style={{ background: 'var(--color-code-bg)', borderRadius: 6, padding: 16, borderLeft: '3px solid var(--color-warning)' }}>
            <strong style={{ color: 'var(--color-warning)' }}>With deps — runs when deps change</strong>
            <pre style={{ margin: '8px 0 0' }}><code>{`useEffect(() => { fetchUser(id); }, [id]);`}</code></pre>
            <p style={{ marginTop: 6, fontSize: 13 }}>Re-runs whenever <code>id</code> changes. Include everything the effect reads from scope.</p>
          </div>
        </div>

        <h2>Common mistakes</h2>
        <pre><code>{`// ❌ Missing dep — stale closure, effect never re-runs when id changes
useEffect(() => { fetchUser(id); }, []);

// ❌ Object/function in deps — new reference every render = infinite loop
useEffect(() => { fetch(options); }, [options]); // options = {} inline

// ✅ Cleanup prevents race conditions
useEffect(() => {
  let cancelled = false;
  fetchUser(id).then(data => {
    if (!cancelled) setUser(data);
  });
  return () => { cancelled = true; };
}, [id]);`}</code></pre>
      </div>

      {/* ── DEMO ── */}
      <div className="card">
        <span className="section-label label-demo">Interactive Demo</span>
        <p>Change the user ID — watch the log to see cleanup + new fetch firing:</p>

        <div className="btn-row">
          {[1, 2, 3, 4, 5].map(id => (
            <button
              key={id}
              className={userId === id ? 'btn-primary' : 'btn-ghost'}
              onClick={() => setUserId(id)}
            >
              User {id}
            </button>
          ))}
        </div>

        {user && (
          <div className="demo-box" style={{ marginTop: 16 }}>
            <strong style={{ color: 'var(--color-success)' }}>{user.name}</strong> loaded
          </div>
        )}

        <h3 style={{ marginTop: 16 }}>Effect log</h3>
        <div className="log">
          {log.map((entry, i) => (
            <div key={i} className={`log-entry ${entry.includes('Cleanup') ? 'highlight' : ''}`}>
              {entry}
            </div>
          ))}
        </div>
        <p style={{ fontSize: 12, marginTop: 8 }}>
          Notice: clicking quickly causes cleanup to cancel the previous in-flight fetch before the new one starts.
        </p>
      </div>

      {/* ── INTERVIEW ANSWER ── */}
      <div className="card">
        <span className="section-label label-answer">Interview Answer</span>
        <div className="answer-box">
          "The dependency array tells React when to re-run the effect. No array means every render.
          Empty array means once on mount. With deps, it re-runs when any dep changes.
          The rule is: include every value from the component scope that the effect reads.
          The most common bug is a missing dependency causing a stale closure — the effect runs
          once and reads an outdated value forever. The most important pattern is the cleanup function —
          returning a cancellation flag or aborting a fetch prevents race conditions when deps change quickly."
        </div>
      </div>
    </div>
  );
}
