import { useState, useRef } from 'react';

type Todo = { id: number; text: string; done: boolean };

export default function TodoList() {
  const [todos, setTodos] = useState<Todo[]>([
    { id: 1, text: 'Review useMemo vs useCallback', done: true },
    { id: 2, text: 'Practice Redux flow', done: false },
    { id: 3, text: 'Revise prototypal inheritance', done: false },
  ]);
  const [filter, setFilter] = useState<'all' | 'active' | 'done'>('all');
  const inputRef = useRef<HTMLInputElement>(null);

  function addTodo() {
    const text = inputRef.current?.value.trim();
    if (!text) return;
    setTodos(prev => [...prev, { id: Date.now(), text, done: false }]);
    if (inputRef.current) inputRef.current.value = '';
    inputRef.current?.focus();
  }

  function toggle(id: number) {
    setTodos(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
  }

  function remove(id: number) {
    setTodos(prev => prev.filter(t => t.id !== id));
  }

  function clearDone() {
    setTodos(prev => prev.filter(t => !t.done));
  }

  const visible = todos.filter(t =>
    filter === 'all' ? true : filter === 'active' ? !t.done : t.done
  );
  const doneCount = todos.filter(t => t.done).length;

  return (
    <div>
      <h1>Todo List — Live Coding</h1>
      <p className="subtitle">add / toggle / delete / filter — covers useState, array immutability, controlled vs uncontrolled.</p>

      <div className="card">
        <span className="section-label label-explain">What this covers</span>
        <pre><code>{`// Core patterns:
// Add:    setTodos(prev => [...prev, newItem])          // spread
// Toggle: setTodos(prev => prev.map(t =>               // map
//           t.id === id ? { ...t, done: !t.done } : t))
// Delete: setTodos(prev => prev.filter(t => t.id !== id)) // filter

// Ref for input — read once on submit (no keystroke re-renders)
// Or controlled: const [text, setText] = useState('');`}</code></pre>
      </div>

      <div className="card">
        <span className="section-label label-demo">Live Demo</span>

        {/* Add */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          <input
            ref={inputRef}
            placeholder="Add a todo..."
            onKeyDown={e => e.key === 'Enter' && addTodo()}
            style={{ flex: 1, background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 4, padding: '8px 12px', color: 'var(--color-text)', fontSize: 13 }}
          />
          <button className="btn-primary" onClick={addTodo}>Add</button>
        </div>

        {/* Filter */}
        <div className="btn-row" style={{ marginBottom: 16 }}>
          {(['all', 'active', 'done'] as const).map(f => (
            <button key={f} className={filter === f ? 'btn-primary' : 'btn-ghost'} onClick={() => setFilter(f)} style={{ fontSize: 13, textTransform: 'capitalize' }}>
              {f}
            </button>
          ))}
        </div>

        {/* List */}
        <div style={{ display: 'grid', gap: 6, marginBottom: 12 }}>
          {visible.length === 0 && (
            <p style={{ color: 'var(--color-text-muted)', fontStyle: 'italic', fontSize: 14 }}>No todos in this filter</p>
          )}
          {visible.map(todo => (
            <div key={todo.id} style={{ display: 'flex', gap: 10, alignItems: 'center', background: 'var(--color-code-bg)', borderRadius: 6, padding: '10px 14px' }}>
              <input
                type="checkbox"
                checked={todo.done}
                onChange={() => toggle(todo.id)}
                style={{ cursor: 'pointer', width: 16, height: 16 }}
              />
              <span style={{ flex: 1, fontSize: 14, textDecoration: todo.done ? 'line-through' : 'none', color: todo.done ? 'var(--color-text-muted)' : 'var(--color-text)' }}>
                {todo.text}
              </span>
              <button onClick={() => remove(todo.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-error)', fontSize: 16 }}>
                ✕
              </button>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13, color: 'var(--color-text-muted)' }}>
          <span>{todos.length - doneCount} remaining</span>
          {doneCount > 0 && <button className="btn-ghost" style={{ fontSize: 12, color: 'var(--color-error)' }} onClick={clearDone}>Clear done ({doneCount})</button>}
        </div>
      </div>

      <div className="card">
        <span className="section-label label-explain">Full implementation</span>
        <pre><code>{`const [todos, setTodos] = useState([
  { id: 1, text: 'Study React', done: false }
]);

function addTodo(text) {
  setTodos(prev => [...prev, { id: Date.now(), text, done: false }]);
}

function toggle(id) {
  setTodos(prev =>
    prev.map(t => t.id === id ? { ...t, done: !t.done } : t)
  );
}

function remove(id) {
  setTodos(prev => prev.filter(t => t.id !== id));
}

// Filter without modifying state
const visible = todos.filter(t =>
  filter === 'all' ? true
  : filter === 'active' ? !t.done
  : t.done
);`}</code></pre>
      </div>
    </div>
  );
}
