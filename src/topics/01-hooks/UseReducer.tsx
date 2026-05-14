import { useReducer, useState } from 'react';

// Form state managed with useReducer
type FormState = {
  name: string;
  email: string;
  role: string;
  errors: Record<string, string>;
  submitted: boolean;
};

type FormAction =
  | { type: 'SET_FIELD'; field: keyof Pick<FormState, 'name' | 'email' | 'role'>; value: string }
  | { type: 'SET_ERROR'; field: string; message: string }
  | { type: 'SUBMIT' }
  | { type: 'RESET' };

const formInitial: FormState = {
  name: '',
  email: '',
  role: 'developer',
  errors: {},
  submitted: false,
};

function formReducer(state: FormState, action: FormAction): FormState {
  switch (action.type) {
    case 'SET_FIELD':
      return { ...state, [action.field]: action.value, errors: { ...state.errors, [action.field]: '' } };
    case 'SET_ERROR':
      return { ...state, errors: { ...state.errors, [action.field]: action.message } };
    case 'SUBMIT':
      return { ...state, submitted: true };
    case 'RESET':
      return formInitial;
    default:
      return state;
  }
}

// Shopping cart with useReducer
type CartItem = { id: number; name: string; price: number; qty: number };
type CartState = { items: CartItem[]; total: number };
type CartAction =
  | { type: 'ADD'; item: CartItem }
  | { type: 'REMOVE'; id: number }
  | { type: 'INCREMENT'; id: number }
  | { type: 'DECREMENT'; id: number }
  | { type: 'CLEAR' };

const products: CartItem[] = [
  { id: 1, name: 'Dataset Export', price: 120, qty: 0 },
  { id: 2, name: 'API Credits', price: 80, qty: 0 },
  { id: 3, name: 'GPU Instance', price: 450, qty: 0 },
];

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'ADD': {
      const exists = state.items.find(i => i.id === action.item.id);
      const items = exists
        ? state.items.map(i => i.id === action.item.id ? { ...i, qty: i.qty + 1 } : i)
        : [...state.items, { ...action.item, qty: 1 }];
      return { items, total: items.reduce((s, i) => s + i.price * i.qty, 0) };
    }
    case 'REMOVE':
      { const items = state.items.filter(i => i.id !== action.id);
      return { items, total: items.reduce((s, i) => s + i.price * i.qty, 0) }; }
    case 'INCREMENT':
      { const items = state.items.map(i => i.id === action.id ? { ...i, qty: i.qty + 1 } : i);
      return { items, total: items.reduce((s, i) => s + i.price * i.qty, 0) }; }
    case 'DECREMENT':
      { const items = state.items.map(i => i.id === action.id && i.qty > 1 ? { ...i, qty: i.qty - 1 } : i).filter(i => i.qty > 0);
      return { items, total: items.reduce((s, i) => s + i.price * i.qty, 0) }; }
    case 'CLEAR':
      return { items: [], total: 0 };
    default:
      return state;
  }
}

export default function UseReducerPage() {
  const [activeDemo, setActiveDemo] = useState<'form' | 'cart'>('form');
  const [formState, formDispatch] = useReducer(formReducer, formInitial);
  const [cart, cartDispatch] = useReducer(cartReducer, { items: [], total: 0 });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    let hasError = false;
    if (!formState.name.trim()) { formDispatch({ type: 'SET_ERROR', field: 'name', message: 'Name is required' }); hasError = true; }
    if (!formState.email.includes('@')) { formDispatch({ type: 'SET_ERROR', field: 'email', message: 'Valid email required' }); hasError = true; }
    if (!hasError) formDispatch({ type: 'SUBMIT' });
  }

  return (
    <div>
      <h1>useReducer</h1>
      <p className="subtitle">Centralise complex state logic. Better than multiple useState calls when state transitions have rules.</p>

      <div className="card">
        <span className="section-label label-explain">When to use useReducer vs useState</span>
        <div className="compare-grid">
          <div style={{ background: 'var(--color-code-bg)', borderRadius: 6, padding: 14, borderLeft: '3px solid var(--color-primary)' }}>
            <strong style={{ color: 'var(--color-primary)' }}>useState</strong>
            <ul style={{ paddingLeft: 18, marginTop: 8, fontSize: 13, color: 'var(--color-text-muted)', lineHeight: 1.8 }}>
              <li>Simple, independent values</li>
              <li>1–3 state variables</li>
              <li>Transitions are straightforward</li>
              <li>No shared logic between updates</li>
            </ul>
          </div>
          <div style={{ background: 'var(--color-code-bg)', borderRadius: 6, padding: 14, borderLeft: '3px solid var(--color-success)' }}>
            <strong style={{ color: 'var(--color-success)' }}>useReducer</strong>
            <ul style={{ paddingLeft: 18, marginTop: 8, fontSize: 13, color: 'var(--color-text-muted)', lineHeight: 1.8 }}>
              <li>Multiple related fields (forms)</li>
              <li>Next state depends on previous</li>
              <li>Complex transitions with rules</li>
              <li>State machine behaviour (loading/error/success)</li>
              <li>Easier to test in isolation</li>
            </ul>
          </div>
        </div>
        <pre style={{ marginTop: 16 }}><code>{`// Signature
const [state, dispatch] = useReducer(reducer, initialState);

// Reducer is a pure function: (state, action) => newState
// Dispatch sends an action: dispatch({ type: 'INCREMENT', payload: 5 })

// Pattern: discriminated union actions
type Action =
  | { type: 'SET_FIELD'; field: string; value: string }
  | { type: 'SUBMIT' }
  | { type: 'RESET' };`}</code></pre>
      </div>

      <div className="card">
        <span className="section-label label-demo">Interactive Demo</span>
        <div className="btn-row" style={{ marginBottom: 20 }}>
          <button className={activeDemo === 'form' ? 'btn-primary' : 'btn-ghost'} onClick={() => setActiveDemo('form')}>Form with validation</button>
          <button className={activeDemo === 'cart' ? 'btn-primary' : 'btn-ghost'} onClick={() => setActiveDemo('cart')}>Shopping cart</button>
        </div>

        {activeDemo === 'form' && (
          formState.submitted ? (
            <div>
              <p style={{ color: 'var(--color-success)', marginBottom: 12 }}>✅ Submitted: {formState.name} ({formState.email}) — {formState.role}</p>
              <button className="btn-ghost" onClick={() => formDispatch({ type: 'RESET' })}>Reset form</button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 12 }}>
              {(['name', 'email'] as const).map(field => (
                <div key={field}>
                  <input
                    placeholder={field === 'name' ? 'Full name' : 'Email address'}
                    value={formState[field]}
                    onChange={e => formDispatch({ type: 'SET_FIELD', field, value: e.target.value })}
                    style={{ width: '100%', background: 'rgba(255,255,255,0.07)', border: `1px solid ${formState.errors[field] ? 'var(--color-error)' : 'rgba(255,255,255,0.1)'}`, borderRadius: 4, padding: '8px 12px', color: 'var(--color-text)', fontSize: 13, boxSizing: 'border-box' }}
                  />
                  {formState.errors[field] && <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--color-error)' }}>{formState.errors[field]}</p>}
                </div>
              ))}
              <select
                value={formState.role}
                onChange={e => formDispatch({ type: 'SET_FIELD', field: 'role', value: e.target.value })}
                style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 4, padding: '8px 12px', color: 'var(--color-text)', fontSize: 13 }}
              >
                <option value="developer">Developer</option>
                <option value="lead">Tech Lead</option>
                <option value="architect">Architect</option>
              </select>
              <div className="btn-row">
                <button type="submit" className="btn-primary">Submit</button>
                <button type="button" className="btn-ghost" onClick={() => formDispatch({ type: 'RESET' })}>Reset</button>
              </div>
            </form>
          )
        )}

        {activeDemo === 'cart' && (
          <div>
            <div style={{ display: 'grid', gap: 8, marginBottom: 16 }}>
              {products.map(p => (
                <div key={p.id} style={{ background: 'var(--color-code-bg)', borderRadius: 6, padding: '10px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 14 }}>{p.name} — <strong>£{p.price}</strong></span>
                  <button className="btn-ghost" style={{ fontSize: 13 }} onClick={() => cartDispatch({ type: 'ADD', item: p })}>+ Add</button>
                </div>
              ))}
            </div>

            {cart.items.length > 0 && (
              <div>
                <h3>Cart</h3>
                {cart.items.map(item => (
                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, fontSize: 14 }}>
                    <span>{item.name}</span>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <button className="btn-ghost" style={{ padding: '2px 8px' }} onClick={() => cartDispatch({ type: 'DECREMENT', id: item.id })}>−</button>
                      <span style={{ color: 'var(--color-primary)', width: 20, textAlign: 'center' }}>{item.qty}</span>
                      <button className="btn-ghost" style={{ padding: '2px 8px' }} onClick={() => cartDispatch({ type: 'INCREMENT', id: item.id })}>+</button>
                      <button className="btn-ghost" style={{ color: 'var(--color-error)', padding: '2px 8px' }} onClick={() => cartDispatch({ type: 'REMOVE', id: item.id })}>✕</button>
                    </div>
                  </div>
                ))}
                <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 12, marginTop: 8 }}>
                  <strong>Total: £{cart.total}</strong>
                  <button className="btn-ghost" style={{ color: 'var(--color-error)' }} onClick={() => cartDispatch({ type: 'CLEAR' })}>Clear cart</button>
                </div>
              </div>
            )}
            {cart.items.length === 0 && <p style={{ color: 'var(--color-text-muted)', fontStyle: 'italic' }}>Cart is empty — add some products above</p>}
          </div>
        )}
      </div>

      <div className="card">
        <span className="section-label label-answer">Interview Answer</span>
        <div className="answer-box">
          "useReducer takes a reducer function and initial state, returns [state, dispatch].
          The reducer is a pure function: (state, action) {'=>'} newState — same contract as Redux.
          I reach for useReducer over useState when I have multiple related state fields that update together,
          when the next state depends on multiple parts of the previous state, or when I want to enforce
          valid transitions — like a loading/error/success state machine where only certain transitions are legal.
          Forms with validation are a classic use case: one dispatch per action type rather than a dozen
          separate setState calls. The reducer is easy to unit test in isolation without rendering.
          For truly global state I'd use Redux, but useReducer paired with useContext covers many
          mid-complexity cases without the Redux overhead."
        </div>
      </div>
    </div>
  );
}
