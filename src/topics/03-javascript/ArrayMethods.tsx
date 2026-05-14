import { useState } from 'react';

const orders = [
  { id: 1, product: 'Dataset Export', category: 'storage', price: 120, qty: 3, status: 'complete' },
  { id: 2, product: 'API Access',     category: 'api',     price: 80,  qty: 1, status: 'pending' },
  { id: 3, product: 'ML Pipeline',    category: 'compute', price: 450, qty: 2, status: 'complete' },
  { id: 4, product: 'Storage Tier',   category: 'storage', price: 60,  qty: 5, status: 'failed' },
  { id: 5, product: 'Query Credits',  category: 'api',     price: 30,  qty: 10, status: 'complete' },
  { id: 6, product: 'GPU Instance',   category: 'compute', price: 900, qty: 1, status: 'pending' },
];

type Order = typeof orders[0];

export default function ArrayMethods() {
  const [activeDemo, setActiveDemo] = useState<string | null>(null);

  const demos: { key: string; label: string; code: string; result: () => unknown }[] = [
    {
      key: 'map',
      label: 'map — transform every item',
      code: `orders.map(o => ({
  id: o.id,
  label: \`\${o.product} × \${o.qty}\`,
  total: o.price * o.qty,
}))`,
      result: () => orders.map(o => ({ id: o.id, label: `${o.product} × ${o.qty}`, total: o.price * o.qty })),
    },
    {
      key: 'filter',
      label: 'filter — keep matching items',
      code: `orders.filter(o => o.status === 'complete')`,
      result: () => orders.filter(o => o.status === 'complete'),
    },
    {
      key: 'reduce',
      label: 'reduce — aggregate to a single value',
      code: `orders.reduce((total, o) => total + o.price * o.qty, 0)
// → grand total`,
      result: () => orders.reduce((total, o) => total + o.price * o.qty, 0),
    },
    {
      key: 'reduce-group',
      label: 'reduce — group by category',
      code: `orders.reduce<Record<string, Order[]>>((acc, o) => {
  acc[o.category] = [...(acc[o.category] ?? []), o];
  return acc;
}, {})`,
      result: () => orders.reduce<Record<string, Order[]>>((acc, o) => {
        acc[o.category] = [...(acc[o.category] ?? []), o];
        return acc;
      }, {}),
    },
    {
      key: 'find',
      label: 'find — first match (or undefined)',
      code: `orders.find(o => o.price > 400)`,
      result: () => orders.find(o => o.price > 400),
    },
    {
      key: 'some-every',
      label: 'some / every — boolean checks',
      code: `orders.some(o => o.status === 'failed')  // true
orders.every(o => o.status === 'complete') // false`,
      result: () => ({
        some_failed: orders.some(o => o.status === 'failed'),
        every_complete: orders.every(o => o.status === 'complete'),
      }),
    },
    {
      key: 'flatMap',
      label: 'flatMap — map then flatten',
      code: `const tags = [
  { name: 'Sales', tags: ['finance', 'q3'] },
  { name: 'Events', tags: ['analytics', 'raw'] },
];
tags.flatMap(d => d.tags)
// → ['finance', 'q3', 'analytics', 'raw']`,
      result: () => {
        const tags = [
          { name: 'Sales', tags: ['finance', 'q3'] },
          { name: 'Events', tags: ['analytics', 'raw'] },
        ];
        return tags.flatMap(d => d.tags);
      },
    },
    {
      key: 'sort',
      label: 'sort — always pass a comparator!',
      code: `// ❌ Wrong — lexicographic
[10, 2, 1].sort() // [1, 10, 2]

// ✅ Correct
orders.sort((a, b) => b.price - a.price) // descending`,
      result: () => ({
        wrong: [10, 2, 1].sort(),
        correct: [...orders].sort((a, b) => b.price - a.price).map(o => `${o.product}: £${o.price}`),
      }),
    },
  ];

  const active = demos.find(d => d.key === activeDemo);

  return (
    <div>
      <h1>Array Methods</h1>
      <p className="subtitle">map, filter, reduce, find, some, every, flatMap, sort — with real data.</p>

      <div className="card">
        <span className="section-label label-explain">Explanation</span>
        <p>These are the most-used array methods in React. They all return a new array (or value) — they never mutate the original, which is exactly what React state needs.</p>
        <pre><code>{`// map   → new array, same length, transformed items
// filter → new array, fewer items
// reduce → single accumulated value (any type)
// find   → first matching item, or undefined
// some   → true if ANY match
// every  → true if ALL match
// flatMap → map + flatten one level
// sort   → sorts IN PLACE (copy first!): [...arr].sort()`}</code></pre>
      </div>

      <div className="card">
        <span className="section-label label-demo">Interactive Demo</span>
        <p>Click a method to run it against the orders dataset:</p>
        <div className="btn-row" style={{ flexWrap: 'wrap', marginBottom: 20 }}>
          {demos.map(d => (
            <button
              key={d.key}
              className={activeDemo === d.key ? 'btn-primary' : 'btn-ghost'}
              onClick={() => setActiveDemo(d.key)}
              style={{ fontSize: 13 }}
            >
              {d.label.split(' — ')[0]}
            </button>
          ))}
        </div>

        {active && (
          <>
            <h3>{active.label}</h3>
            <pre><code>{active.code}</code></pre>
            <h3 style={{ marginTop: 16 }}>Result</h3>
            <pre><code>{JSON.stringify(active.result(), null, 2)}</code></pre>
          </>
        )}
        {!activeDemo && (
          <p style={{ color: 'var(--color-text-muted)', fontStyle: 'italic' }}>Select a method above...</p>
        )}
      </div>

      <div className="card">
        <span className="section-label label-explain">reduce — the one to master</span>
        <p><code>reduce</code> is the most powerful and most misunderstood. It can implement every other array method.</p>
        <pre><code>{`// Signature
array.reduce(
  (accumulator, currentItem, index, array) => newAccumulator,
  initialValue
)

// Implementing map with reduce
const doubled = [1,2,3].reduce((acc, n) => [...acc, n * 2], []);

// Implementing filter with reduce
const evens = [1,2,3,4].reduce((acc, n) => n % 2 === 0 ? [...acc, n] : acc, []);

// Summing
const total = orders.reduce((sum, o) => sum + o.price * o.qty, 0);

// Grouping (very common in dashboards)
const byStatus = orders.reduce((acc, o) => {
  acc[o.status] = (acc[o.status] ?? 0) + 1;
  return acc;
}, {} as Record<string, number>);`}</code></pre>
      </div>

      <div className="card">
        <span className="section-label label-answer">Interview Answer</span>
        <div className="answer-box">
          "map transforms every item and returns a new array of the same length.
          filter returns a subset. reduce accumulates to a single value — it's the most flexible
          because it can produce any output type: a number, an object, a grouped structure.
          find returns the first match or undefined. some and every return booleans.
          The key thing in React: all of these return new arrays, they never mutate the original,
          which is exactly what you need for immutable state updates.
          The one gotcha is sort — it mutates in place, so always copy first: [...arr].sort()."
        </div>
      </div>
    </div>
  );
}
