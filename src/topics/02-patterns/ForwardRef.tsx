import { forwardRef, useRef, useImperativeHandle, useState } from 'react';

// ── Basic forwardRef ──────────────────────────────────────────────────────────
const FancyInput = forwardRef<HTMLInputElement, { label: string; placeholder?: string }>(
  function FancyInput({ label, placeholder }, ref) {
    return (
      <div>
        <label style={{ fontSize: 12, color: 'var(--color-text-muted)', display: 'block', marginBottom: 4 }}>{label}</label>
        <input
          ref={ref}
          placeholder={placeholder}
          style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 4, padding: '8px 12px', color: 'var(--color-text)', fontSize: 13, width: '100%', boxSizing: 'border-box' }}
        />
      </div>
    );
  }
);

// ── useImperativeHandle — expose a controlled API ─────────────────────────────
type CounterHandle = { increment: () => void; reset: () => void; value: number };

const ImperativeCounter = forwardRef<CounterHandle, { label: string }>(
  function ImperativeCounter({ label }, ref) {
    const [count, setCount] = useState(0);

    useImperativeHandle(ref, () => ({
      increment: () => setCount(c => c + 1),
      reset: () => setCount(0),
      get value() { return count; },
    }), [count]);

    return (
      <div style={{ background: 'var(--color-code-bg)', borderRadius: 6, padding: 14, textAlign: 'center' }}>
        <p style={{ fontSize: 12, color: 'var(--color-text-muted)', margin: '0 0 8px' }}>{label}</p>
        <div style={{ fontSize: 40, fontWeight: 700, color: 'var(--color-primary)' }}>{count}</div>
        <p style={{ fontSize: 12, color: 'var(--color-text-muted)', margin: '8px 0 0' }}>controlled from parent via ref</p>
      </div>
    );
  }
);

// ── Page ──────────────────────────────────────────────────────────────────────
export default function ForwardRefPage() {
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const counterRef = useRef<CounterHandle>(null);
  const [log, setLog] = useState<string[]>([]);

  function addLog(msg: string) {
    setLog(prev => [msg, ...prev].slice(0, 6));
  }

  function focusName() {
    nameRef.current?.focus();
    addLog('nameRef.current.focus() called');
  }

  function focusEmail() {
    emailRef.current?.focus();
    addLog('emailRef.current.focus() called');
  }

  function readValues() {
    addLog(`name="${nameRef.current?.value}", email="${emailRef.current?.value}"`);
  }

  function counterIncrement() {
    counterRef.current?.increment();
    addLog('counterRef.current.increment()');
  }

  function counterReset() {
    counterRef.current?.reset();
    addLog('counterRef.current.reset()');
  }

  return (
    <div>
      <h1>forwardRef</h1>
      <p className="subtitle">Pass a ref through a component to a DOM element inside it — needed by design systems, form libraries, and animation.</p>

      <div className="card">
        <span className="section-label label-explain">Why forwardRef exists</span>
        <p>By default, refs don't work on function components — React can't attach a ref to a function. <code>forwardRef</code> lets a component <em>opt in</em> to accepting a ref and forwarding it to a DOM node (or exposing a custom handle via <code>useImperativeHandle</code>).</p>
        <pre><code>{`// Without forwardRef — ref is ignored, React warns
function Input(props) { return <input {...props} />; }
const ref = useRef();
<Input ref={ref} /> // ❌ Warning: can't attach ref

// With forwardRef
const Input = forwardRef(function Input(props, ref) {
  return <input ref={ref} {...props} />;
});
const ref = useRef();
<Input ref={ref} /> // ✅ ref.current = the <input> DOM node

// TypeScript signature
forwardRef<RefType, PropsType>(
  (props: PropsType, ref: Ref<RefType>) => JSX
)`}</code></pre>
      </div>

      <div className="card">
        <span className="section-label label-demo">Demo 1 — DOM focus control</span>
        <p style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>Parent controls focus on FancyInput children:</p>

        <div style={{ display: 'grid', gap: 12, marginBottom: 16 }}>
          <FancyInput ref={nameRef} label="Full name" placeholder="Anthony Shittu" />
          <FancyInput ref={emailRef} label="Email address" placeholder="a@example.com" />
        </div>

        <div className="btn-row">
          <button className="btn-ghost" onClick={focusName}>Focus name field</button>
          <button className="btn-ghost" onClick={focusEmail}>Focus email field</button>
          <button className="btn-primary" onClick={readValues}>Read values</button>
        </div>

        <div className="log" style={{ marginTop: 12 }}>
          {log.length === 0 && <div className="log-entry">Click a button above...</div>}
          {log.map((entry, i) => (
            <div key={i} className="log-entry" style={{ fontSize: 12, color: i === 0 ? 'var(--color-primary)' : 'var(--color-text-muted)' }}>{entry}</div>
          ))}
        </div>
      </div>

      <div className="card">
        <span className="section-label label-demo">Demo 2 — useImperativeHandle</span>
        <p style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>Expose a controlled API from a child — parent calls methods without knowing the internal implementation:</p>

        <div style={{ marginBottom: 16 }}>
          <ImperativeCounter ref={counterRef} label="Imperatively controlled counter" />
        </div>

        <div className="btn-row">
          <button className="btn-primary" onClick={counterIncrement}>counterRef.increment()</button>
          <button className="btn-ghost" onClick={counterReset}>counterRef.reset()</button>
        </div>

        <pre style={{ marginTop: 16 }}><code>{`// useImperativeHandle — expose specific methods, not the full DOM node
useImperativeHandle(ref, () => ({
  increment: () => setCount(c => c + 1),
  reset: () => setCount(0),
  get value() { return count; },
}), [count]);

// Parent only sees { increment, reset, value }
// Internal state and DOM are fully encapsulated`}</code></pre>
      </div>

      <div className="card">
        <span className="section-label label-explain">When libraries need forwardRef</span>
        <pre><code>{`// Design system — consumers need to attach refs for focus management
const Button = forwardRef((props, ref) => (
  <button ref={ref} className="ds-button" {...props} />
));

// React Hook Form — needs ref to register uncontrolled inputs
const { ref, ...rest } = register('email');
<Input ref={ref} {...rest} />

// Animation (GSAP, Framer) — needs DOM node to animate
const boxRef = useRef();
<AnimatedBox ref={boxRef} />
gsap.to(boxRef.current, { x: 100 });

// Note: In React 19, ref is a regular prop — forwardRef not needed
// function Input({ ref, ...props }) { return <input ref={ref} {...props} />; }`}</code></pre>
      </div>

      <div className="card">
        <span className="section-label label-answer">Interview Answer</span>
        <div className="answer-box">
          "By default, refs can't be attached to function components because React doesn't know which DOM node
          to forward them to. forwardRef wraps a component so it can accept a ref as a second argument and
          forward it to a specific DOM element inside.
          This is needed by design systems — consumers need refs for focus management and animations —
          and by form libraries like React Hook Form which register inputs via refs.
          useImperativeHandle pairs with forwardRef to expose a controlled imperative API instead of a raw
          DOM node: you define exactly what methods and properties the parent can call, keeping internal state
          fully encapsulated.
          In React 19, ref becomes a regular prop so forwardRef is no longer needed — but in React 18 and
          below it's still the standard pattern."
        </div>
      </div>
    </div>
  );
}
