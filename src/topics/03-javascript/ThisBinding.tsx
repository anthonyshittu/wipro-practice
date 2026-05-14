import { useState } from 'react';

export default function ThisBinding() {
  const [log, setLog] = useState<{ rule: string; result: string; color: string }[]>([]);

  function addLog(rule: string, result: string, color = 'var(--color-text)') {
    setLog(prev => [{ rule, result, color }, ...prev].slice(0, 8));
  }

  // Rule 1: Default binding
  function defaultBinding() {
    // In strict mode (modules), this is undefined
    // In non-strict, it would be globalThis
    addLog('1. Default binding', 'In a module: this = undefined (strict mode). In non-strict: globalThis/window', 'var(--color-text-muted)');
  }

  // Rule 2: Implicit binding
  function implicitBinding() {
    const obj = {
      name: 'Wipro',
      greet() { return `Hello from ${this.name}`; }
    };
    addLog('2. Implicit binding (obj.method())', obj.greet(), 'var(--color-success)');

    // Lost binding
    const fn = obj.greet;
    try {
      addLog('2b. Lost binding (const fn = obj.greet; fn())', 'this.name is undefined — this is lost when detached', 'var(--color-error)');
    } catch { /* */ }
  }

  // Rule 3: Explicit binding
  function explicitBinding() {
    function greet(this: { name: string }, greeting: string) {
      return `${greeting}, ${this.name}!`;
    }
    const ctx = { name: 'Anthony' };

    addLog('3a. call()', greet.call(ctx, 'Hello'), 'var(--color-primary)');
    addLog('3b. apply()', greet.apply(ctx, ['Hi']), 'var(--color-primary)');
    const bound = greet.bind(ctx);
    addLog('3c. bind() — returns a new function', bound('Hey'), 'var(--color-primary)');
  }

  // Rule 4: Arrow functions
  function arrowVsRegular() {
    const obj = {
      name: 'DataMarketplace',
      // Arrow: inherits this from enclosing scope (obj literal has no own this — so it's the module)
      arrowMethod: () => `Arrow: this.name = ${(globalThis as { name?: string }).name ?? 'undefined'}`,
      // Regular: this is the object
      regularMethod() { return `Regular: this.name = ${this.name}`; },
    };
    addLog('4a. Regular method', obj.regularMethod(), 'var(--color-success)');
    addLog('4b. Arrow method (wrong for obj methods!)', obj.arrowMethod(), 'var(--color-error)');
  }

  // Rule 5: new binding
  function newBinding() {
    function Person(this: { name: string; role: string }, name: string, role: string) {
      this.name = name;
      this.role = role;
    }
    const p = new (Person as unknown as new (n: string, r: string) => { name: string; role: string })('Anthony', 'Senior FE');
    addLog('5. new binding', `{ name: "${p.name}", role: "${p.role}" }`, 'var(--color-warning)');
  }

  return (
    <div>
      <h1>this Binding</h1>
      <p className="subtitle">Four rules that determine what <code>this</code> refers to. Plus arrow functions as the exception.</p>

      <div className="card">
        <span className="section-label label-explain">The Four Rules (+ Arrow Exception)</span>

        <div style={{ display: 'grid', gap: 12, marginTop: 8 }}>
          {[
            { num: '1', title: 'Default binding', color: 'var(--color-text-muted)', body: 'Standalone function call. this = undefined (strict mode / modules) or globalThis (non-strict).', code: `function show() { console.log(this); }
show(); // undefined in modules` },
            { num: '2', title: 'Implicit binding', color: 'var(--color-success)', body: 'Method called on an object — this is the object to the LEFT of the dot.', code: `const obj = { name: 'Wipro', greet() { return this.name; } };
obj.greet(); // 'Wipro'

// Watch out — binding is lost when detached:
const fn = obj.greet;
fn(); // undefined — this is no longer obj` },
            { num: '3', title: 'Explicit binding', color: 'var(--color-primary)', body: 'call, apply, or bind set this directly. bind returns a new permanently-bound function.', code: `fn.call(obj, arg1, arg2)       // call with args
fn.apply(obj, [arg1, arg2])    // call with args array
const bound = fn.bind(obj);    // returns new function, this always obj` },
            { num: '4', title: 'new binding', color: 'var(--color-warning)', body: 'Constructor call — new creates a fresh object and assigns it as this.', code: `function Person(name) { this.name = name; }
const p = new Person('Anthony'); // p.name = 'Anthony'` },
            { num: '↩', title: 'Arrow functions (exception)', color: 'var(--color-error)', body: 'Arrow functions have NO own this. They inherit from the enclosing lexical scope. Cannot be rebound with call/bind/apply.', code: `const obj = {
  name: 'Wipro',
  // ❌ Arrow — this is NOT obj, it's outer scope
  wrong: () => console.log(this.name),
  // ✅ Regular — this IS obj when called as obj.correct()
  correct() { console.log(this.name); }
};

// ✅ Arrow is RIGHT for callbacks inside methods:
class Timer {
  tick() {
    setTimeout(() => {
      this.count++; // 'this' is the Timer instance — safe!
    }, 1000);
  }
}` },
          ].map(rule => (
            <div key={rule.num} style={{ background: 'var(--color-code-bg)', borderRadius: 6, padding: 16, borderLeft: `3px solid ${rule.color}` }}>
              <strong style={{ color: rule.color }}>Rule {rule.num}: {rule.title}</strong>
              <p style={{ fontSize: 13, margin: '6px 0' }}>{rule.body}</p>
              <pre style={{ margin: 0, fontSize: 12 }}><code>{rule.code}</code></pre>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <span className="section-label label-demo">Interactive Demo</span>
        <p>Click each rule to see it run:</p>
        <div className="btn-row" style={{ flexWrap: 'wrap' }}>
          <button className="btn-ghost" onClick={defaultBinding}>1. Default</button>
          <button className="btn-ghost" onClick={implicitBinding}>2. Implicit + lost binding</button>
          <button className="btn-ghost" onClick={explicitBinding}>3. call / apply / bind</button>
          <button className="btn-ghost" onClick={arrowVsRegular}>4. Arrow vs Regular</button>
          <button className="btn-ghost" onClick={newBinding}>5. new</button>
          <button className="btn-ghost" style={{ color: 'var(--color-error)' }} onClick={() => setLog([])}>Clear</button>
        </div>

        <div className="log" style={{ marginTop: 16 }}>
          {log.length === 0 && <div className="log-entry">Click a rule above...</div>}
          {log.map((entry, i) => (
            <div key={i} className="log-entry" style={{ color: entry.color, marginBottom: 6 }}>
              <strong>{entry.rule}</strong><br />
              <span style={{ fontSize: 12 }}>{entry.result}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <span className="section-label label-answer">Interview Answer</span>
        <div className="answer-box">
          "There are four rules for this. Default binding — standalone call, this is undefined in strict mode.
          Implicit binding — method call on an object, this is whatever is left of the dot, but this binding
          is lost if you detach the method into a variable.
          Explicit binding — call, apply, or bind set this directly; bind returns a new permanently-bound function.
          New binding — constructor call creates a fresh object as this.
          Arrow functions are the exception: they have no own this, they inherit from the enclosing lexical
          scope and can't be rebound. That's why arrow functions are safe to use as class methods or callbacks
          that reference this — but wrong to use as object methods when you need this to be the object."
        </div>
      </div>
    </div>
  );
}
