import { useState, useEffect, useRef, useCallback } from 'react';

// ── useFetch ──────────────────────────────────────────────────────────────────
function useFetch<T>(url: string) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!url) return;
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetch(url, { signal: controller.signal })
      .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
      .then(d => { setData(d); setLoading(false); })
      .catch(e => { if (e.name !== 'AbortError') { setError(e.message); setLoading(false); } });

    return () => controller.abort();
  }, [url]);

  return { data, loading, error };
}

// ── useLocalStorage ───────────────────────────────────────────────────────────
function useLocalStorage<T>(key: string, defaultValue: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored !== null ? (JSON.parse(stored) as T) : defaultValue;
    } catch {
      return defaultValue;
    }
  });

  const set = useCallback((val: T | ((prev: T) => T)) => {
    setValue(prev => {
      const next = typeof val === 'function' ? (val as (p: T) => T)(prev) : val;
      try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* */ }
      return next;
    });
  }, [key]);

  const remove = useCallback(() => {
    localStorage.removeItem(key);
    setValue(defaultValue);
  }, [key, defaultValue]);

  return [value, set, remove] as const;
}

// ── usePrevious ───────────────────────────────────────────────────────────────
function usePrevious<T>(value: T): T | undefined {
  const ref = useRef<T | undefined>(undefined);
  useEffect(() => { ref.current = value; });
  return ref.current;
}

// ── useDebounce ───────────────────────────────────────────────────────────────
function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

// ── Component ─────────────────────────────────────────────────────────────────
type Todo = { id: number; userId: number; title: string; completed: boolean };

export default function CustomHooks() {
  const [activeHook, setActiveHook] = useState<string>('useFetch');

  // useFetch demo
  const [fetchEnabled, setFetchEnabled] = useState(false);
  const { data: todo, loading, error } = useFetch<Todo>(
    fetchEnabled ? 'https://jsonplaceholder.typicode.com/todos/1' : ''
  );

  // useLocalStorage demo
  const [theme, setTheme, removeTheme] = useLocalStorage<'dark' | 'light'>('demo-theme', 'dark');

  // usePrevious demo
  const [count, setCount] = useState(0);
  const prevCount = usePrevious(count);

  // useDebounce demo
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 400);

  return (
    <div>
      <h1>Custom Hooks</h1>
      <p className="subtitle">Extract stateful logic into reusable hooks. useFetch, useLocalStorage, usePrevious, useDebounce — built from scratch.</p>

      <div className="card">
        <span className="section-label label-explain">The rule</span>
        <p>Any function that starts with <code>use</code> and calls other hooks is a custom hook. It extracts logic, not JSX — like a utility function, but with access to React's hook system.</p>
        <pre><code>{`// Custom hook pattern
function useFetch(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // ... fetch logic
  }, [url]);

  return { data, loading, error };
}

// Rules:
// 1. Must start with "use"
// 2. Must be called at top level (not in loops/conditionals)
// 3. Can be called in any component or other hook`}</code></pre>
      </div>

      <div className="card">
        <span className="section-label label-demo">Interactive Demo</span>
        <div className="btn-row" style={{ flexWrap: 'wrap', marginBottom: 20 }}>
          {['useFetch', 'useLocalStorage', 'usePrevious', 'useDebounce'].map(h => (
            <button key={h} className={activeHook === h ? 'btn-primary' : 'btn-ghost'} onClick={() => setActiveHook(h)} style={{ fontSize: 13 }}>
              {h}
            </button>
          ))}
        </div>

        {activeHook === 'useFetch' && (
          <div>
            <pre style={{ marginBottom: 12 }}><code>{`function useFetch(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    fetch(url, { signal: controller.signal })
      .then(r => r.json()).then(setData)
      .catch(/* ignore AbortError */)
      .finally(() => setLoading(false));
    return () => controller.abort(); // cleanup on unmount / url change
  }, [url]);

  return { data, loading, error };
}`}</code></pre>
            <button className="btn-primary" onClick={() => setFetchEnabled(true)} disabled={fetchEnabled}>
              {fetchEnabled ? 'Fetching...' : 'Trigger fetch (JSONPlaceholder)'}
            </button>
            {loading && <p style={{ color: 'var(--color-warning)', fontSize: 13 }}>Loading...</p>}
            {error && <p style={{ color: 'var(--color-error)', fontSize: 13 }}>Error: {error}</p>}
            {todo && <pre style={{ fontSize: 12 }}><code>{JSON.stringify(todo, null, 2)}</code></pre>}
          </div>
        )}

        {activeHook === 'useLocalStorage' && (
          <div>
            <pre style={{ marginBottom: 12 }}><code>{`function useLocalStorage(key, defaultValue) {
  const [value, setValue] = useState(() => {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : defaultValue;
  });
  const set = useCallback(val => {
    setValue(val);
    localStorage.setItem(key, JSON.stringify(val));
  }, [key]);
  return [value, set, remove] as const;
}`}</code></pre>
            <p style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>Current theme (persisted to localStorage):</p>
            <div className="btn-row">
              <button className={theme === 'dark' ? 'btn-primary' : 'btn-ghost'} onClick={() => setTheme('dark')}>Dark</button>
              <button className={theme === 'light' ? 'btn-primary' : 'btn-ghost'} onClick={() => setTheme('light')}>Light</button>
              <button className="btn-ghost" style={{ color: 'var(--color-error)' }} onClick={removeTheme}>Remove from storage</button>
            </div>
            <p style={{ fontSize: 13, marginTop: 8 }}>Stored value: <strong style={{ color: 'var(--color-primary)' }}>{theme}</strong> — refresh the page, it persists!</p>
          </div>
        )}

        {activeHook === 'usePrevious' && (
          <div>
            <pre style={{ marginBottom: 12 }}><code>{`function usePrevious(value) {
  const ref = useRef(undefined);
  useEffect(() => {
    ref.current = value; // runs AFTER render — previous value
  });
  return ref.current; // returns value from last render
}`}</code></pre>
            <div style={{ display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap', marginBottom: 12 }}>
              <div>
                <div style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>Current: <strong style={{ color: 'var(--color-primary)', fontSize: 20 }}>{count}</strong></div>
                <div style={{ fontSize: 13, color: 'var(--color-text-muted)', marginTop: 4 }}>Previous: <strong style={{ color: 'var(--color-warning)', fontSize: 20 }}>{prevCount ?? '—'}</strong></div>
              </div>
              <div className="btn-row">
                <button className="btn-primary" onClick={() => setCount(c => c + 1)}>Increment</button>
                <button className="btn-ghost" onClick={() => setCount(0)}>Reset</button>
              </div>
            </div>
            <p style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>Used for animating changes, undo history, comparing API responses</p>
          </div>
        )}

        {activeHook === 'useDebounce' && (
          <div>
            <pre style={{ marginBottom: 12 }}><code>{`function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer); // clear on value change
  }, [value, delay]);
  return debounced;
}

// Usage: fire search only after user stops typing 400ms
const debouncedSearch = useDebounce(searchInput, 400);
useEffect(() => { search(debouncedSearch); }, [debouncedSearch]);`}</code></pre>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Type to search..."
              style={{ width: '100%', background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 4, padding: '8px 12px', color: 'var(--color-text)', fontSize: 13, boxSizing: 'border-box', marginBottom: 8 }}
            />
            <div style={{ display: 'flex', gap: 16, fontSize: 13 }}>
              <span>Typed: <strong style={{ color: 'var(--color-warning)' }}>"{search}"</strong></span>
              <span>Debounced (400ms): <strong style={{ color: 'var(--color-success)' }}>"{debouncedSearch}"</strong></span>
            </div>
          </div>
        )}
      </div>

      <div className="card">
        <span className="section-label label-answer">Interview Answer</span>
        <div className="answer-box">
          "Custom hooks extract stateful logic from components into reusable functions. Any function
          starting with 'use' that calls other hooks is a custom hook — it follows the rules of hooks
          (called at top level, not in conditions) and can be used in any component.
          The key benefit is separation of concerns: components stay declarative and describe what to render,
          hooks encapsulate the how. useFetch manages loading/error/data state with cleanup, useLocalStorage
          persists state to localStorage with a useState-like API, usePrevious captures the last render's value
          using a ref that updates after render, useDebounce delays propagating a value until the user stops
          changing it. I reach for custom hooks whenever I find myself copying the same useEffect + useState
          logic across two components."
        </div>
      </div>
    </div>
  );
}
