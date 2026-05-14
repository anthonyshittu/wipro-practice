import { useState, useEffect, useRef } from 'react';

/**
 * WIPRO LIVE CODING TASK
 *
 * Build a searchable data table with debouncing.
 * This is the most commonly reported Wipro live coding question.
 *
 * Requirements:
 *  1. Display the DATASETS table below
 *  2. Search input that filters by name or owner
 *  3. Search must be DEBOUNCED — only filter 300ms after the user stops typing
 *  4. Show a "Searching..." indicator while debounce is pending
 *  5. Show result count
 *
 * Implement the TODOs below. Do NOT look at DebouncedTableSolution.tsx until done.
 *
 * Target: complete in under 10 minutes.
 */

// ── Data ──────────────────────────────────────────────────────────────────────
const DATASETS = [
  { id: 1,  name: 'Sales Q3 2025',        owner: 'Finance',    classification: 'internal',     rows: 124_500 },
  { id: 2,  name: 'User Events Stream',   owner: 'Analytics',  classification: 'confidential', rows: 4_200_000 },
  { id: 3,  name: 'Marketing Funnel',     owner: 'Marketing',  classification: 'internal',     rows: 89_200 },
  { id: 4,  name: 'Product Catalogue',    owner: 'Product',    classification: 'public',       rows: 12_400 },
  { id: 5,  name: 'Support Tickets',      owner: 'CX Team',    classification: 'confidential', rows: 230_000 },
  { id: 6,  name: 'Employee Directory',   owner: 'HR',         classification: 'confidential', rows: 3_200 },
  { id: 7,  name: 'Revenue Dashboard',    owner: 'Finance',    classification: 'internal',     rows: 56_000 },
  { id: 8,  name: 'API Usage Logs',       owner: 'Platform',   classification: 'internal',     rows: 8_900_000 },
  { id: 9,  name: 'Campaign Results',     owner: 'Marketing',  classification: 'public',       rows: 44_100 },
  { id: 10, name: 'Inventory Snapshot',   owner: 'Operations', classification: 'internal',     rows: 67_300 },
];

function formatRows(n: number) {
  return n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)}M` : `${(n / 1_000).toFixed(0)}K`;
}

// ── TODO 1: Implement useDebounce ─────────────────────────────────────────────
function useDebounce<T>(value: T, delay: number): T {
  // TODO: return a debounced version of `value`
  // - Use useState to hold the debounced value
  // - Use useEffect with a setTimeout
  // - Clear the timeout on cleanup
  return value; // replace this
}

// ── TODO 2: Implement the component ──────────────────────────────────────────
export default function DebouncedTable() {
  const [query, setQuery] = useState('');

  // TODO: use your useDebounce hook here (300ms delay)
  const debouncedQuery = query; // replace this

  // TODO: derive filtered results from DATASETS using debouncedQuery
  // Filter where name OR owner includes the query (case-insensitive)
  const results = DATASETS; // replace this

  // TODO: track whether debounce is pending (query !== debouncedQuery)
  const isPending = false; // replace this

  return (
    <div>
      <h1>🎯 Live Coding: Debounced Table</h1>
      <p className="subtitle">This is the task. Build it from scratch. No peeking at the solution.</p>

      <div className="card" style={{ borderColor: 'var(--color-warning)' }}>
        <span className="section-label label-practice">Your Task</span>
        <ol style={{ paddingLeft: 20, color: 'var(--color-text-muted)', fontSize: 14, lineHeight: 2.2 }}>
          <li>Implement <code>useDebounce</code> above (useState + useEffect + setTimeout)</li>
          <li>Replace <code>debouncedQuery = query</code> with the hook call</li>
          <li>Replace <code>results = DATASETS</code> with a filtered array</li>
          <li>Replace <code>isPending = false</code> with the real check</li>
          <li>Wire <code>isPending</code> into the UI to show "Searching..."</li>
        </ol>
      </div>

      {/* ── Search input — keep this, just wire it up ── */}
      <div className="card">
        <div style={{ position: 'relative' }}>
          <input
            type="search"
            placeholder="Search by dataset name or owner..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            aria-label="Search datasets"
          />
          {/* TODO: show "Searching..." when isPending is true */}
          {isPending && (
            <span style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 12, color: 'var(--color-text-muted)' }}>
              Searching...
            </span>
          )}
        </div>

        {/* TODO: show result count */}
        <p style={{ marginTop: 12, fontSize: 13, color: 'var(--color-text-muted)' }}>
          {/* e.g. "Showing 3 of 10 datasets" */}
          Showing {results.length} of {DATASETS.length} datasets
        </p>

        {/* ── Table — keep this structure ── */}
        <table style={{ marginTop: 8 }}>
          <thead>
            <tr>
              <th>Name</th>
              <th>Owner</th>
              <th>Classification</th>
              <th style={{ textAlign: 'right' }}>Rows</th>
            </tr>
          </thead>
          <tbody>
            {results.length === 0 ? (
              <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: 24 }}>No datasets match "{debouncedQuery}"</td></tr>
            ) : (
              results.map(d => (
                <tr key={d.id}>
                  <td><strong>{d.name}</strong></td>
                  <td style={{ color: 'var(--color-text-muted)' }}>{d.owner}</td>
                  <td>
                    <span className={`badge badge-${d.classification}`}>{d.classification}</span>
                  </td>
                  <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: 13 }}>{formatRows(d.rows)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="card">
        <span className="section-label label-answer">Solution approach (read after attempting)</span>
        <pre style={{ marginTop: 8 }}><code>{`function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

// In the component:
const debouncedQuery = useDebounce(query, 300);
const isPending = query !== debouncedQuery;
const results = DATASETS.filter(d =>
  d.name.toLowerCase().includes(debouncedQuery.toLowerCase()) ||
  d.owner.toLowerCase().includes(debouncedQuery.toLowerCase())
);`}</code></pre>
        <p style={{ marginTop: 8, fontSize: 13 }}>
          See the working version at <strong>Debounced Table — Solution</strong> in the sidebar.
        </p>
      </div>
    </div>
  );
}
