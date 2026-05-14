import { useState, useEffect } from 'react';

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

// ── useDebounce ───────────────────────────────────────────────────────────────
function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer); // cancel if value changes before delay fires
  }, [value, delay]);

  return debounced;
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function DebouncedTableSolution() {
  const [query, setQuery] = useState('');

  const debouncedQuery = useDebounce(query, 300);
  const isPending = query !== debouncedQuery;

  const results = DATASETS.filter(d => {
    if (!debouncedQuery.trim()) return true;
    const q = debouncedQuery.toLowerCase();
    return d.name.toLowerCase().includes(q) || d.owner.toLowerCase().includes(q);
  });

  return (
    <div>
      <h1>Debounced Table — Solution</h1>
      <p className="subtitle">The complete working version. Study this, then go back and implement it yourself.</p>

      <div className="card" style={{ borderColor: 'var(--color-success)' }}>
        <span className="section-label label-explain">What's happening</span>
        <ul style={{ paddingLeft: 20, color: 'var(--color-text-muted)', fontSize: 14, lineHeight: 2 }}>
          <li><code>query</code> updates on every keystroke — controlled input</li>
          <li><code>useDebounce</code> delays propagation by 300ms — resets the timer on each change</li>
          <li><code>isPending = query !== debouncedQuery</code> — true during the debounce window</li>
          <li>Filter runs on <code>debouncedQuery</code>, not <code>query</code> — no filtering mid-type</li>
          <li>Cleanup function in <code>useEffect</code> cancels the timer if query changes before it fires</li>
        </ul>
      </div>

      <div className="card">
        <div style={{ position: 'relative', marginBottom: 12 }}>
          <input
            type="search"
            placeholder="Search by name or owner..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            aria-label="Search datasets"
          />
          {isPending && (
            <span style={{
              position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
              fontSize: 12, color: 'var(--color-warning)'
            }}>
              Searching...
            </span>
          )}
        </div>

        <p style={{ fontSize: 13, color: 'var(--color-text-muted)', marginBottom: 12 }}>
          Showing <strong style={{ color: 'var(--color-text)' }}>{results.length}</strong> of {DATASETS.length} datasets
          {debouncedQuery && <> matching "<strong style={{ color: 'var(--color-primary)' }}>{debouncedQuery}</strong>"</>}
        </p>

        <table>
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
              <tr>
                <td colSpan={4} style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: 32 }}>
                  No datasets match "{debouncedQuery}"
                </td>
              </tr>
            ) : (
              results.map(d => (
                <tr key={d.id}>
                  <td><strong>{d.name}</strong></td>
                  <td style={{ color: 'var(--color-text-muted)' }}>{d.owner}</td>
                  <td><span className={`badge badge-${d.classification}`}>{d.classification}</span></td>
                  <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: 13 }}>{formatRows(d.rows)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="card">
        <span className="section-label label-explain">Full source</span>
        <pre style={{ marginTop: 8 }}><code>{`function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}

function DatasetSearch() {
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 300);
  const isPending = query !== debouncedQuery;

  const results = DATASETS.filter(d => {
    if (!debouncedQuery.trim()) return true;
    const q = debouncedQuery.toLowerCase();
    return (
      d.name.toLowerCase().includes(q) ||
      d.owner.toLowerCase().includes(q)
    );
  });

  return (
    <>
      <input
        value={query}
        onChange={e => setQuery(e.target.value)}
        aria-label="Search datasets"
      />
      {isPending && <span>Searching...</span>}
      <p>{results.length} of {DATASETS.length} datasets</p>
      <table>
        <tbody>
          {results.map(d => (
            <tr key={d.id}>
              <td>{d.name}</td>
              <td>{d.owner}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}`}</code></pre>
      </div>
    </div>
  );
}
