import { useState, useRef } from 'react';

export default function ControlledVsUncontrolled() {
  // Controlled — React owns the state
  const [controlled, setControlled] = useState('');
  const [controlledSubmit, setControlledSubmit] = useState('');

  // Uncontrolled — DOM owns the state, read via ref
  const inputRef = useRef<HTMLInputElement>(null);
  const [uncontrolledSubmit, setUncontrolledSubmit] = useState('');

  // Mixed form — controlled selects, uncontrolled text
  const [role, setRole] = useState('developer');
  const nameRef = useRef<HTMLInputElement>(null);
  const [mixedResult, setMixedResult] = useState('');

  function handleMixedSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMixedResult(`${nameRef.current?.value ?? ''} — ${role}`);
  }

  return (
    <div>
      <h1>Controlled vs Uncontrolled</h1>
      <p className="subtitle">Controlled: React drives the input. Uncontrolled: DOM drives, you read with a ref.</p>

      <div className="card">
        <span className="section-label label-explain">Core difference</span>
        <div className="compare-grid">
          <div style={{ background: 'var(--color-code-bg)', borderRadius: 6, padding: 14, borderLeft: '3px solid var(--color-primary)' }}>
            <strong style={{ color: 'var(--color-primary)' }}>Controlled</strong>
            <pre style={{ margin: '10px 0 0', fontSize: 12 }}><code>{`const [value, setValue] = useState('');

<input
  value={value}
  onChange={e => setValue(e.target.value)}
/>

// React is the single source of truth.
// Input always reflects state.
// Validate/transform on every keystroke.`}</code></pre>
          </div>
          <div style={{ background: 'var(--color-code-bg)', borderRadius: 6, padding: 14, borderLeft: '3px solid var(--color-warning)' }}>
            <strong style={{ color: 'var(--color-warning)' }}>Uncontrolled</strong>
            <pre style={{ margin: '10px 0 0', fontSize: 12 }}><code>{`const inputRef = useRef(null);

<input
  defaultValue="initial"
  ref={inputRef}
/>

// DOM is source of truth.
// Read value when needed:
inputRef.current.value

// No re-render on keystroke.`}</code></pre>
          </div>
        </div>
      </div>

      <div className="card">
        <span className="section-label label-demo">Controlled input</span>
        <input
          value={controlled}
          onChange={e => setControlled(e.target.value)}
          placeholder="Type here — React state drives this input"
          style={{ width: '100%', background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 4, padding: '8px 12px', color: 'var(--color-text)', fontSize: 13, boxSizing: 'border-box', marginBottom: 8 }}
        />
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <span style={{ fontSize: 13, color: 'var(--color-primary)' }}>State value: "{controlled}"</span>
          <span style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>Length: {controlled.length}</span>
          <button className="btn-ghost" style={{ fontSize: 12 }} onClick={() => setControlled(controlled.toUpperCase())}>UPPERCASE</button>
          <button className="btn-ghost" style={{ fontSize: 12 }} onClick={() => { setControlledSubmit(controlled); setControlled(''); }}>Submit & clear</button>
        </div>
        {controlledSubmit && <p style={{ margin: '8px 0 0', fontSize: 13, color: 'var(--color-success)' }}>Submitted: "{controlledSubmit}"</p>}
      </div>

      <div className="card">
        <span className="section-label label-demo">Uncontrolled input</span>
        <input
          ref={inputRef}
          defaultValue="initial value"
          placeholder="Type here — DOM drives this"
          style={{ width: '100%', background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 4, padding: '8px 12px', color: 'var(--color-text)', fontSize: 13, boxSizing: 'border-box', marginBottom: 8 }}
        />
        <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 0, marginBottom: 8 }}>No state changes as you type — React isn't re-rendering</p>
        <div className="btn-row">
          <button className="btn-ghost" onClick={() => setUncontrolledSubmit(inputRef.current?.value ?? '')}>Read value</button>
          <button className="btn-ghost" onClick={() => { if (inputRef.current) inputRef.current.value = ''; }}>Clear</button>
        </div>
        {uncontrolledSubmit && <p style={{ margin: '8px 0 0', fontSize: 13, color: 'var(--color-success)' }}>Read: "{uncontrolledSubmit}"</p>}
      </div>

      <div className="card">
        <span className="section-label label-explain">When to use each</span>
        <pre><code>{`// Use CONTROLLED for:
// • Real-time validation (error message as user types)
// • Conditional rendering based on input value
// • Transforming input (auto-uppercase, mask, format)
// • Multiple inputs that affect each other
// • Derived state from inputs

// Use UNCONTROLLED for:
// • Simple one-time forms (file upload, login)
// • Integrating with non-React code / libraries
// • Performance-critical forms with many fields
// • When you only need the value at submit time

// Key difference for libraries:
// value     → controlled (you MUST provide onChange)
// defaultValue → uncontrolled (initial value only, DOM owns it after)

// ❌ Don't mix value + no onChange (read-only input warning):
<input value="fixed" /> // Warns: missing onChange`}</code></pre>
      </div>

      <div className="card">
        <span className="section-label label-demo">Mixed form (common pattern)</span>
        <p style={{ fontSize: 13, color: 'var(--color-text-muted)', marginTop: 0 }}>Name is uncontrolled (no keystroke re-renders), role select is controlled (affects other UI):</p>
        <form onSubmit={handleMixedSubmit} style={{ display: 'grid', gap: 10 }}>
          <input
            ref={nameRef}
            placeholder="Name (uncontrolled)"
            style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 4, padding: '8px 12px', color: 'var(--color-text)', fontSize: 13 }}
          />
          <select
            value={role}
            onChange={e => setRole(e.target.value)}
            style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 4, padding: '8px 12px', color: 'var(--color-text)', fontSize: 13 }}
          >
            <option value="developer">Developer</option>
            <option value="lead">Tech Lead</option>
            <option value="architect">Architect</option>
          </select>
          {role === 'architect' && <p style={{ margin: 0, fontSize: 13, color: 'var(--color-warning)' }}>Architects require manager approval</p>}
          <button type="submit" className="btn-primary">Submit</button>
        </form>
        {mixedResult && <p style={{ marginTop: 8, fontSize: 13, color: 'var(--color-success)' }}>Submitted: {mixedResult}</p>}
      </div>

      <div className="card">
        <span className="section-label label-answer">Interview Answer</span>
        <div className="answer-box">
          "Controlled inputs store their value in React state — every keystroke calls onChange, updates state,
          and React re-renders to reflect it. React is the single source of truth, which makes real-time
          validation, transformation, and derived UI straightforward. Uncontrolled inputs let the DOM own the
          value — you set an initial value with defaultValue, read it when needed via a ref, and React never
          re-renders on keystrokes. That's useful for performance-heavy forms or simple submit-only scenarios.
          The gotcha: passing value without onChange creates a read-only input that warns in the console.
          Most production forms are controlled because you want to validate and respond to input. I'd use
          uncontrolled for file inputs (which can't be controlled) or when integrating with a third-party
          imperative library."
        </div>
      </div>
    </div>
  );
}
