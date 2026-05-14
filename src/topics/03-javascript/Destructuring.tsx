import { useState } from 'react';

type Demo = { key: string; label: string; code: string; result: string };

const demos: Demo[] = [
  {
    key: 'array',
    label: 'Array destructuring',
    code: `const [first, second, ...rest] = [10, 20, 30, 40, 50];
// first = 10, second = 20, rest = [30, 40, 50]

// Skip elements
const [, b, , d] = [1, 2, 3, 4];
// b = 2, d = 4

// Default values
const [x = 0, y = 0] = [5];
// x = 5, y = 0 (default used)`,
    result: 'first=10, second=20, rest=[30,40,50] | b=2, d=4 | x=5, y=0',
  },
  {
    key: 'object',
    label: 'Object destructuring',
    code: `const user = { id: 1, name: 'Anthony', role: 'Senior FE' };

const { name, role } = user;

// Rename
const { name: userName } = user;
// userName = 'Anthony'

// Default value
const { age = 30 } = user;
// age = 30 (property doesn't exist, default used)`,
    result: 'name="Anthony", role="Senior FE" | userName="Anthony" | age=30',
  },
  {
    key: 'nested',
    label: 'Nested destructuring',
    code: `const order = {
  id: 42,
  product: { name: 'Dataset Export', price: 120 },
  address: { city: 'Bristol', postcode: 'BS1 1AA' },
};

const { product: { name, price }, address: { city } } = order;
// name = 'Dataset Export', price = 120, city = 'Bristol'`,
    result: 'name="Dataset Export", price=120, city="Bristol"',
  },
  {
    key: 'params',
    label: 'Function parameter destructuring',
    code: `// Without destructuring
function greetBad(user) {
  return \`Hello, \${user.name} (\${user.role})\`;
}

// With destructuring — cleaner
function greet({ name, role = 'User' }) {
  return \`Hello, \${name} (\${role})\`;
}

greet({ name: 'Anthony', role: 'Senior FE' });
// "Hello, Anthony (Senior FE)"

// Also works with arrays
const sum = ([a, b]) => a + b;
sum([3, 7]); // 10`,
    result: '"Hello, Anthony (Senior FE)" | sum([3,7]) = 10',
  },
  {
    key: 'spread',
    label: 'Spread & rest',
    code: `// Spread — copy / merge
const a = [1, 2, 3];
const b = [...a, 4, 5]; // [1, 2, 3, 4, 5]

const obj1 = { x: 1, y: 2 };
const obj2 = { ...obj1, z: 3 }; // { x:1, y:2, z:3 }

// Immutable update (React pattern)
const state = { count: 0, name: 'test' };
const next = { ...state, count: state.count + 1 };

// Rest — collect remaining
const { id, ...rest } = { id: 1, a: 2, b: 3 };
// id = 1, rest = { a: 2, b: 3 }`,
    result: 'b=[1,2,3,4,5] | obj2={x:1,y:2,z:3} | next={count:1,name:"test"} | rest={a:2,b:3}',
  },
  {
    key: 'swap',
    label: 'Practical tricks',
    code: `// Swap variables (no temp needed)
let x = 1, y = 2;
[x, y] = [y, x];
// x = 2, y = 1

// React useState — returns [state, setter]
const [count, setCount] = useState(0);

// Multiple return values from a function
function minMax(arr) {
  return [Math.min(...arr), Math.max(...arr)];
}
const [min, max] = minMax([3, 1, 7, 2]);
// min = 1, max = 7`,
    result: 'x=2, y=1 | min=1, max=7',
  },
];

export default function Destructuring() {
  const [active, setActive] = useState<string | null>(null);
  const current = demos.find(d => d.key === active);

  return (
    <div>
      <h1>Destructuring & Spread</h1>
      <p className="subtitle">Unpack arrays and objects. Combine with rest/spread for immutable updates.</p>

      <div className="card">
        <span className="section-label label-explain">Why it matters</span>
        <p>Destructuring is everywhere in React — props, useState, useReducer, hooks returning arrays or objects. Spread is how you write immutable state updates without mutating the original.</p>
        <pre><code>{`// The three patterns you'll use every day in React:

// 1. Props destructuring
function Button({ label, onClick, disabled = false }) { ... }

// 2. Immutable state update
setState(prev => ({ ...prev, loading: true }));

// 3. useState (array destructuring)
const [count, setCount] = useState(0);`}</code></pre>
      </div>

      <div className="card">
        <span className="section-label label-demo">Interactive Demo</span>
        <div className="btn-row" style={{ flexWrap: 'wrap', marginBottom: 20 }}>
          {demos.map(d => (
            <button
              key={d.key}
              className={active === d.key ? 'btn-primary' : 'btn-ghost'}
              onClick={() => setActive(d.key)}
              style={{ fontSize: 13 }}
            >
              {d.label.split(' ')[0] + ' ' + (d.label.split(' ')[1] ?? '')}
            </button>
          ))}
        </div>

        {current ? (
          <>
            <h3>{current.label}</h3>
            <pre><code>{current.code}</code></pre>
            <div style={{ background: 'var(--color-code-bg)', borderRadius: 6, padding: '10px 14px', marginTop: 12, borderLeft: '3px solid var(--color-success)' }}>
              <span style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--color-success)' }}>
                Result: {current.result}
              </span>
            </div>
          </>
        ) : (
          <p style={{ color: 'var(--color-text-muted)', fontStyle: 'italic' }}>Select a pattern above...</p>
        )}
      </div>

      <div className="card">
        <span className="section-label label-explain">Common gotcha — shallow copy</span>
        <pre><code>{`// Spread is SHALLOW — nested objects still share a reference
const state = { user: { name: 'Anthony' }, count: 0 };
const next = { ...state };          // new outer object
next.user.name = 'Bob';             // ❌ mutates state.user too!

// Fix — spread at each level you're changing
const safe = { ...state, user: { ...state.user, name: 'Bob' } };

// Or use structuredClone() for a full deep clone
const deep = structuredClone(state);`}</code></pre>
      </div>

      <div className="card">
        <span className="section-label label-answer">Interview Answer</span>
        <div className="answer-box">
          "Destructuring lets you pull values out of arrays or objects into named variables — much cleaner than
          chaining dot notation or bracket access. I use it constantly in React: props destructuring in function
          signatures, array destructuring for useState and custom hooks that return [value, setter] pairs,
          and object destructuring when working with API responses.
          Spread works the other way — it expands an iterable into a new array or object. In React state,
          spread is how I write immutable updates: spread the current state, then override just the changed property.
          The main gotcha is that spread is shallow — nested objects still share a reference, so for nested
          state I spread at each level I'm modifying."
        </div>
      </div>
    </div>
  );
}
