import { useState } from 'react';

type Item = { id: number; name: string; qty: number };

const initial: Item[] = [
  { id: 1, name: 'Dataset Export', qty: 2 },
  { id: 2, name: 'API Credits', qty: 5 },
  { id: 3, name: 'GPU Instance', qty: 1 },
];

export default function Immutability() {
  const [items, setItems] = useState<Item[]>(initial);
  const [log, setLog] = useState<{ msg: string; type: 'good' | 'bad' }[]>([]);

  function addLog(msg: string, type: 'good' | 'bad') {
    setLog(prev => [{ msg, type }, ...prev].slice(0, 8));
  }

  function mutateDirectly() {
    const copy = items;
    copy[0].qty += 1;
    addLog('❌ copy[0].qty += 1 — mutated original. React will NOT re-render (same reference)', 'bad');
  }

  function updateImmutably() {
    setItems(prev =>
      prev.map(item => item.id === 1 ? { ...item, qty: item.qty + 1 } : item)
    );
    addLog('✅ map + spread — new array + new object. React sees new reference → re-render', 'good');
  }

  function addItem() {
    const newItem: Item = { id: Date.now(), name: 'New Product', qty: 1 };
    setItems(prev => [...prev, newItem]);
    addLog('✅ [...prev, newItem] — spread into new array', 'good');
  }

  function removeItem() {
    setItems(prev => prev.filter(item => item.id !== items[items.length - 1]?.id));
    addLog('✅ filter — returns new array excluding last item', 'good');
  }

  function resetItems() {
    setItems(initial);
    setLog([]);
  }

  return (
    <div>
      <h1>Pure Functions & Immutability</h1>
      <p className="subtitle">Never mutate state directly. Return new values. This is what React's reconciler depends on.</p>

      <div className="card">
        <span className="section-label label-explain">Pure functions</span>
        <p>A pure function has two rules: (1) same inputs always produce same output, (2) no side effects. React components, reducers, and selectors should all be pure.</p>
        <pre><code>{`// ❌ Impure — depends on external state
let total = 0;
function addToTotal(n) { total += n; return total; }

// ✅ Pure — same input, same output, no mutation
function add(a, b) { return a + b; }

// ❌ Impure — mutates the argument
function addItem(list, item) { list.push(item); return list; }

// ✅ Pure — returns new array
function addItem(list, item) { return [...list, item]; }

// React reducers MUST be pure:
// (state, action) => newState  — no mutation, no async, no side effects`}</code></pre>
      </div>

      <div className="card">
        <span className="section-label label-explain">Immutable update patterns</span>
        <div style={{ display: 'grid', gap: 12, marginTop: 8 }}>
          {[
            {
              title: 'Update item in array',
              color: 'var(--color-success)',
              code: `// ❌ Mutating
state[0].qty = 5;

// ✅ Immutable
const next = state.map(item =>
  item.id === targetId ? { ...item, qty: 5 } : item
);`,
            },
            {
              title: 'Add to array',
              color: 'var(--color-primary)',
              code: `// ❌ Mutating
state.push(newItem);

// ✅ Immutable
const next = [...state, newItem];

// ✅ Prepend
const next = [newItem, ...state];`,
            },
            {
              title: 'Remove from array',
              color: 'var(--color-warning)',
              code: `// ❌ Mutating
state.splice(index, 1);

// ✅ Immutable
const next = state.filter(item => item.id !== removeId);`,
            },
            {
              title: 'Update nested object',
              color: 'var(--color-error)',
              code: `// ❌ Mutating nested
state.user.name = 'Bob';

// ✅ Spread at each level you're changing
const next = {
  ...state,
  user: { ...state.user, name: 'Bob' },
};

// For deeply nested, consider immer:
import produce from 'immer';
const next = produce(state, draft => {
  draft.user.address.city = 'Bristol'; // "mutate" draft safely
});`,
            },
          ].map(item => (
            <div key={item.title} style={{ background: 'var(--color-code-bg)', borderRadius: 6, padding: 14, borderLeft: `3px solid ${item.color}` }}>
              <strong style={{ color: item.color, fontSize: 13 }}>{item.title}</strong>
              <pre style={{ margin: '8px 0 0', fontSize: 12 }}><code>{item.code}</code></pre>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <span className="section-label label-demo">Interactive Demo</span>
        <p>The table below is React state. Try each operation and see what happens:</p>

        <div className="btn-row" style={{ flexWrap: 'wrap', marginBottom: 16 }}>
          <button className="btn-ghost" style={{ color: 'var(--color-error)' }} onClick={mutateDirectly}>❌ Mutate directly</button>
          <button className="btn-primary" onClick={updateImmutably}>✅ Update (map + spread)</button>
          <button className="btn-ghost" onClick={addItem}>✅ Add item</button>
          <button className="btn-ghost" onClick={removeItem}>✅ Remove last</button>
          <button className="btn-ghost" onClick={resetItems}>Reset</button>
        </div>

        <table className="table" style={{ marginBottom: 16 }}>
          <thead>
            <tr><th>ID</th><th>Product</th><th>Qty</th></tr>
          </thead>
          <tbody>
            {items.map(item => (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td>{item.name}</td>
                <td><strong style={{ color: 'var(--color-primary)' }}>{item.qty}</strong></td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="log">
          {log.length === 0 && <div className="log-entry">Click an operation above...</div>}
          {log.map((entry, i) => (
            <div key={i} className="log-entry" style={{ color: entry.type === 'good' ? 'var(--color-success)' : 'var(--color-error)', fontSize: 13 }}>
              {entry.msg}
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <span className="section-label label-answer">Interview Answer</span>
        <div className="answer-box">
          "Immutability in React means never modifying state or props directly — always returning new values.
          React's reconciler detects changes by reference equality: if the object reference hasn't changed,
          React assumes nothing changed and skips re-rendering.
          For arrays I use map to update an item, filter to remove, spread to add. For objects I spread at each
          level I'm modifying. The gotcha is shallow copy — spread only goes one level deep, so nested objects
          still share references; for deep nesting I'd reach for structuredClone or Immer, which is what
          Redux Toolkit uses under the hood.
          Pure functions are the underlying principle: a reducer should be (state, action) {'=>'} newState with no
          side effects — same input always gives same output, nothing external is mutated."
        </div>
      </div>
    </div>
  );
}
