import { useState, useEffect } from 'react';

type Post = { id: number; title: string; body: string; userId: number };

type FetchState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; message: string };

function useFetch<T>(url: string | null) {
  const [state, setState] = useState<FetchState<T>>({ status: 'idle' });

  useEffect(() => {
    if (!url) return;
    const controller = new AbortController();
    setState({ status: 'loading' });

    fetch(url, { signal: controller.signal })
      .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json() as Promise<T>; })
      .then(data => setState({ status: 'success', data }))
      .catch(e => { if (e.name !== 'AbortError') setState({ status: 'error', message: e.message }); });

    return () => controller.abort();
  }, [url]);

  return state;
}

export default function FetchRender() {
  const [postId, setPostId] = useState<number | null>(null);
  const [userId, setUserId] = useState<number>(1);

  const state = useFetch<Post>(
    postId ? `https://jsonplaceholder.typicode.com/posts/${postId}` : null
  );

  const listState = useFetch<Post[]>(
    `https://jsonplaceholder.typicode.com/posts?userId=${userId}&_limit=4`
  );

  return (
    <div>
      <h1>Fetch & Render — Live Coding</h1>
      <p className="subtitle">loading / error / success state machine. AbortController cleanup. Discriminated union state.</p>

      <div className="card">
        <span className="section-label label-explain">The pattern</span>
        <pre><code>{`// Discriminated union — exhaustive, no impossible states
type FetchState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; message: string };

// useEffect with AbortController
useEffect(() => {
  if (!url) return;
  const controller = new AbortController();
  setState({ status: 'loading' });

  fetch(url, { signal: controller.signal })
    .then(r => { if (!r.ok) throw new Error(\`HTTP \${r.status}\`); return r.json(); })
    .then(data => setState({ status: 'success', data }))
    .catch(e => {
      if (e.name !== 'AbortError')  // ignore cancel
        setState({ status: 'error', message: e.message });
    });

  return () => controller.abort(); // cleanup: cancel in-flight request
}, [url]);`}</code></pre>
      </div>

      <div className="card">
        <span className="section-label label-demo">Demo 1 — Single post fetch</span>
        <p style={{ fontSize: 13, color: 'var(--color-text-muted)', marginTop: 0 }}>Click a post ID to fetch it:</p>

        <div className="btn-row" style={{ marginBottom: 16, flexWrap: 'wrap' }}>
          {[1, 2, 3, 4, 5].map(id => (
            <button key={id} className={postId === id ? 'btn-primary' : 'btn-ghost'} onClick={() => setPostId(id)} style={{ fontSize: 13 }}>
              Post {id}
            </button>
          ))}
          <button className="btn-ghost" style={{ color: 'var(--color-warning)' }} onClick={() => setPostId(999)}>Post 999 (error)</button>
          <button className="btn-ghost" onClick={() => setPostId(null)}>Clear</button>
        </div>

        {state.status === 'idle' && <p style={{ color: 'var(--color-text-muted)', fontStyle: 'italic' }}>Select a post above</p>}
        {state.status === 'loading' && (
          <div style={{ background: 'var(--color-code-bg)', borderRadius: 6, padding: 16, animation: 'pulse 1.5s infinite' }}>
            <div style={{ height: 16, background: 'rgba(255,255,255,0.07)', borderRadius: 4, width: '60%', marginBottom: 8 }} />
            <div style={{ height: 12, background: 'rgba(255,255,255,0.05)', borderRadius: 4, width: '90%' }} />
          </div>
        )}
        {state.status === 'error' && (
          <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid var(--color-error)', borderRadius: 6, padding: 14 }}>
            <strong style={{ color: 'var(--color-error)' }}>Error: {state.message}</strong>
          </div>
        )}
        {state.status === 'success' && (
          <div style={{ background: 'var(--color-code-bg)', borderRadius: 6, padding: 16 }}>
            <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginBottom: 8 }}>Post #{state.data.id}</div>
            <strong style={{ fontSize: 15, textTransform: 'capitalize' }}>{state.data.title}</strong>
            <p style={{ marginTop: 8, fontSize: 13, color: 'var(--color-text-muted)', lineHeight: 1.6 }}>{state.data.body}</p>
          </div>
        )}
      </div>

      <div className="card">
        <span className="section-label label-demo">Demo 2 — List with userId param</span>
        <p style={{ fontSize: 13, color: 'var(--color-text-muted)', marginTop: 0 }}>Change user — notice the loading state on each switch:</p>

        <div className="btn-row" style={{ marginBottom: 16 }}>
          {[1, 2, 3].map(id => (
            <button key={id} className={userId === id ? 'btn-primary' : 'btn-ghost'} onClick={() => setUserId(id)} style={{ fontSize: 13 }}>
              User {id}
            </button>
          ))}
        </div>

        {listState.status === 'loading' && <p style={{ color: 'var(--color-warning)', fontSize: 13 }}>Loading posts...</p>}
        {listState.status === 'error' && <p style={{ color: 'var(--color-error)', fontSize: 13 }}>Error: {listState.message}</p>}
        {listState.status === 'success' && (
          <div style={{ display: 'grid', gap: 8 }}>
            {listState.data.map(post => (
              <div key={post.id} style={{ background: 'var(--color-code-bg)', borderRadius: 6, padding: '10px 14px' }}>
                <strong style={{ fontSize: 13, textTransform: 'capitalize' }}>{post.title}</strong>
                <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--color-text-muted)' }}>{post.body.slice(0, 80)}...</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card">
        <span className="section-label label-explain">Common mistakes to avoid</span>
        <pre><code>{`// ❌ No cleanup — race condition on fast param changes
useEffect(() => {
  fetch(url).then(data => setData(data));
}, [url]);

// ❌ Boolean loading — can't express all states
const [loading, setLoading] = useState(false);
const [error, setError] = useState(null);
const [data, setData] = useState(null);
// What does loading=false, error=null, data=null mean? idle or error-cleared?

// ✅ Discriminated union — one variable, all states covered
const [state, setState] = useState({ status: 'idle' });
// status can only be 'idle' | 'loading' | 'success' | 'error'`}</code></pre>
      </div>
    </div>
  );
}
