import { createContext, useContext, useState, useReducer } from 'react';

// ── Context implementation ────────────────────────────────────────────────────
interface ThemeCtx { theme: 'light' | 'dark'; toggle: () => void; }
const ThemeContext = createContext<ThemeCtx>({ theme: 'dark', toggle: () => {} });

function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  return (
    <ThemeContext.Provider value={{ theme, toggle: () => setTheme(t => t === 'dark' ? 'light' : 'dark') }}>
      {children}
    </ThemeContext.Provider>
  );
}

function ThemeConsumer() {
  const { theme, toggle } = useContext(ThemeContext);
  return (
    <div className="demo-box" style={{ background: theme === 'light' ? '#f8fafc' : undefined, color: theme === 'light' ? '#0f172a' : undefined }}>
      <p>Current theme: <strong style={{ color: 'var(--color-primary)' }}>{theme}</strong></p>
      <button className="btn-ghost" onClick={toggle} style={{ marginTop: 8 }}>Toggle via Context</button>
    </div>
  );
}

// ── Reducer implementation (local, not global store) ──────────────────────────
type CartItem = { id: number; name: string; qty: number };
type CartAction =
  | { type: 'ADD'; item: CartItem }
  | { type: 'REMOVE'; id: number }
  | { type: 'CLEAR' };

function cartReducer(state: CartItem[], action: CartAction): CartItem[] {
  switch (action.type) {
    case 'ADD':
      const existing = state.find(i => i.id === action.item.id);
      if (existing) return state.map(i => i.id === action.item.id ? { ...i, qty: i.qty + 1 } : i);
      return [...state, action.item];
    case 'REMOVE': return state.filter(i => i.id !== action.id);
    case 'CLEAR': return [];
    default: return state;
  }
}

const datasets = [
  { id: 1, name: 'Sales Q3 2025' },
  { id: 2, name: 'User Events' },
  { id: 3, name: 'Marketing Funnel' },
];

export default function ContextVsRedux() {
  const [cart, dispatch] = useReducer(cartReducer, []);

  return (
    <div>
      <h1>Context vs Redux</h1>
      <p className="subtitle">Two tools, different jobs. Know when to reach for each.</p>

      {/* ── EXPLANATION ── */}
      <div className="card">
        <span className="section-label label-explain">Explanation</span>

        <div className="compare-grid">
          <div>
            <h2>useContext</h2>
            <ul style={{ paddingLeft: 20, color: 'var(--color-text-muted)', fontSize: 14, lineHeight: 2 }}>
              <li>Built-in — no extra library</li>
              <li>Simple to set up</li>
              <li>Re-renders <strong>all consumers</strong> when value changes</li>
              <li>No DevTools support</li>
              <li>No built-in async handling</li>
            </ul>
            <p style={{ marginTop: 8, fontSize: 13 }}>
              <strong style={{ color: 'var(--color-success)' }}>Best for:</strong> theme, locale, current user, feature flags — data that changes rarely, read by many.
            </p>
          </div>
          <div>
            <h2>Redux</h2>
            <ul style={{ paddingLeft: 20, color: 'var(--color-text-muted)', fontSize: 14, lineHeight: 2 }}>
              <li>External library (RTK)</li>
              <li>More setup, more structure</li>
              <li>useSelector — <strong>granular subscriptions</strong></li>
              <li>Redux DevTools (time-travel)</li>
              <li>Middleware for async (Thunk, RTK Query)</li>
            </ul>
            <p style={{ marginTop: 8, fontSize: 13 }}>
              <strong style={{ color: 'var(--color-success)' }}>Best for:</strong> complex cross-component state, optimistic updates, frequently-changing shared data.
            </p>
          </div>
        </div>

        <h2>The real differentiator — performance</h2>
        <pre><code>{`// Context — ALL consumers re-render when ANY value changes
const ctx = { user, cart, notifications }; // one context
// Changing notifications → user and cart components also re-render

// Redux — only components whose selected slice changed re-render
const user = useSelector(state => state.user);       // only re-renders when user changes
const cart = useSelector(state => state.cart);       // only re-renders when cart changes
const notifs = useSelector(state => state.notifs);  // independent`}</code></pre>

        <h2>useReducer — the middle ground</h2>
        <p>For complex local state (multi-field forms, finite state machines), <code>useReducer</code> gives you Redux-style explicit actions without the global store.</p>
        <pre><code>{`const [state, dispatch] = useReducer(reducer, initialState);
dispatch({ type: 'ADD_ITEM', item: { id: 1, name: 'Dataset' } });`}</code></pre>
      </div>

      {/* ── DEMO ── */}
      <div className="card">
        <span className="section-label label-demo">Demo 1: Context (theme)</span>
        <ThemeProvider>
          <ThemeConsumer />
        </ThemeProvider>
      </div>

      <div className="card">
        <span className="section-label label-demo">Demo 2: useReducer (local cart)</span>
        <p style={{ marginBottom: 12 }}>Explicit actions, no global store needed:</p>

        <div className="compare-grid" style={{ alignItems: 'start' }}>
          <div>
            <h3>Add datasets</h3>
            {datasets.map(d => (
              <div key={d.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ fontSize: 14, color: 'var(--color-text-muted)' }}>{d.name}</span>
                <button className="btn-ghost" style={{ fontSize: 12 }}
                  onClick={() => dispatch({ type: 'ADD', item: { id: d.id, name: d.name, qty: 1 } })}>
                  + Add
                </button>
              </div>
            ))}
          </div>
          <div>
            <h3>Selected ({cart.length})</h3>
            {cart.length === 0 && <p style={{ fontSize: 13 }}>No datasets selected</p>}
            {cart.map(item => (
              <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ fontSize: 14 }}>{item.name} <span style={{ color: 'var(--color-warning)' }}>×{item.qty}</span></span>
                <button className="btn-ghost" style={{ fontSize: 12, color: 'var(--color-error)' }}
                  onClick={() => dispatch({ type: 'REMOVE', id: item.id })}>
                  Remove
                </button>
              </div>
            ))}
            {cart.length > 0 && (
              <button className="btn-ghost" style={{ marginTop: 8, fontSize: 12 }}
                onClick={() => dispatch({ type: 'CLEAR' })}>
                Clear all
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── INTERVIEW ANSWER ── */}
      <div className="card">
        <span className="section-label label-answer">Interview Answer</span>
        <div className="answer-box">
          "Context and Redux solve different problems. Context is built-in and great for infrequently-changing
          global data like theme, locale, or current user — data that many components read but rarely write.
          The performance limitation is that changing any value in a context re-renders all consumers.
          Redux solves that with useSelector — components only re-render when their specific slice changes.
          Redux also adds DevTools, middleware for async operations, and an explicit action-based model
          that's easier to reason about at scale. I default to Context for simple shared state and reach
          for Redux when I have frequently-changing shared state, complex async flows, or need time-travel debugging."
        </div>
      </div>
    </div>
  );
}
