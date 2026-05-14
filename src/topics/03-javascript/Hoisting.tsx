import { useState } from 'react';

type Step = { code: string; output: string; explanation: string; type: 'good' | 'bad' | 'info' };

export default function Hoisting() {
  const [activeSection, setActiveSection] = useState<string>('var');

  const sections: Record<string, { title: string; steps: Step[] }> = {
    var: {
      title: 'var — hoisted AND initialised to undefined',
      steps: [
        { code: `console.log(x); // ?`, output: 'undefined', explanation: 'var is hoisted to the top of its function scope and initialised to undefined. No error — but the value is not yet assigned.', type: 'bad' },
        { code: `var x = 5;\nconsole.log(x); // ?`, output: '5', explanation: 'After the assignment line runs, x is 5.', type: 'good' },
        { code: `// What the engine sees:\nvar x; // hoisted, = undefined\nconsole.log(x); // undefined\nx = 5;\nconsole.log(x); // 5`, output: 'Hoisted declaration', explanation: 'var declarations are moved to the top of the enclosing function (not block).', type: 'info' },
        { code: `if (true) { var leaked = 'I escape blocks!'; }\nconsole.log(leaked); // ?`, output: '"I escape blocks!"', explanation: 'var is function-scoped, not block-scoped. It escapes if/for/while blocks.', type: 'bad' },
      ],
    },
    let_const: {
      title: 'let / const — hoisted but NOT initialised (Temporal Dead Zone)',
      steps: [
        { code: `console.log(y); // ?\nlet y = 5;`, output: 'ReferenceError: Cannot access "y" before initialization', explanation: 'let and const are hoisted to the block scope but are not initialised. Accessing them before their declaration throws a ReferenceError. This window is called the Temporal Dead Zone (TDZ).', type: 'bad' },
        { code: `let y = 5;\nconsole.log(y); // ?`, output: '5', explanation: 'After the declaration line, y is accessible.', type: 'good' },
        { code: `const z = 10;\nz = 20; // ?`, output: 'TypeError: Assignment to constant variable', explanation: 'const must be initialised at declaration and cannot be reassigned (the binding, not the value).', type: 'bad' },
        { code: `const obj = { a: 1 };\nobj.a = 2; // ✅ fine\nconsole.log(obj.a); // ?`, output: '2', explanation: 'const prevents reassigning the variable — but the object it points to can still be mutated.', type: 'good' },
      ],
    },
    functions: {
      title: 'Function declarations vs expressions',
      steps: [
        { code: `greet(); // ?\nfunction greet() { return 'Hello'; }`, output: '"Hello"', explanation: 'Function declarations are FULLY hoisted — the name AND the body. You can call them before they appear in code.', type: 'good' },
        { code: `greet2(); // ?\nvar greet2 = function() { return 'Hello'; };`, output: 'TypeError: greet2 is not a function', explanation: 'Function expressions are NOT fully hoisted. var greet2 is hoisted as undefined — calling undefined() throws.', type: 'bad' },
        { code: `greet3(); // ?\nconst greet3 = () => 'Hello';`, output: 'ReferenceError: Cannot access "greet3" before initialization', explanation: 'Arrow functions assigned to let/const are in the TDZ — same as any let/const.', type: 'bad' },
        { code: `// Safe pattern — always declare before use\nconst greet4 = () => 'Hello';\ngreet4(); // ✅`, output: '"Hello"', explanation: 'Best practice: use const/let for function expressions, declare before calling. Avoids all hoisting confusion.', type: 'good' },
      ],
    },
    classes: {
      title: 'Classes — hoisted but in TDZ',
      steps: [
        { code: `const p = new Person(); // ?\nclass Person { constructor() { this.name = 'Anthony'; } }`, output: 'ReferenceError: Cannot access "Person" before initialization', explanation: 'Class declarations are hoisted but remain in the TDZ — unlike function declarations. Always define before instantiating.', type: 'bad' },
        { code: `class Person { constructor(name) { this.name = name; } }\nconst p = new Person('Anthony');\nconsole.log(p.name); // ?`, output: '"Anthony"', explanation: 'Defined first, used second — no issues.', type: 'good' },
      ],
    },
  };

  const current = sections[activeSection];

  const typeColor = { good: 'var(--color-success)', bad: 'var(--color-error)', info: 'var(--color-primary)' };
  const typeLabel = { good: '✅ Works', bad: '❌ Error', info: 'ℹ️ Explanation' };

  return (
    <div>
      <h1>Hoisting</h1>
      <p className="subtitle">JavaScript moves declarations to the top before execution — but not always the way you'd expect.</p>

      <div className="card">
        <span className="section-label label-explain">What is hoisting?</span>
        <p>Before executing code, the JavaScript engine scans for declarations and "hoists" them. But the behaviour differs significantly between <code>var</code>, <code>let/const</code>, function declarations, and function expressions.</p>
        <pre><code>{`// Hoisting summary:
var x;          // hoisted + initialised to undefined
let y;          // hoisted + TDZ (cannot read before declaration line)
const z;        // hoisted + TDZ
function f() {} // fully hoisted (name + body)
const f2 = ...; // hoisted as let/const (TDZ)`}</code></pre>
      </div>

      <div className="card">
        <span className="section-label label-demo">Interactive Demo</span>
        <div className="btn-row" style={{ marginBottom: 20 }}>
          {Object.entries(sections).map(([key, s]) => (
            <button
              key={key}
              className={activeSection === key ? 'btn-primary' : 'btn-ghost'}
              onClick={() => setActiveSection(key)}
              style={{ fontSize: 13 }}
            >
              {key === 'var' ? 'var' : key === 'let_const' ? 'let / const' : key === 'functions' ? 'Functions' : 'Classes'}
            </button>
          ))}
        </div>

        <h2>{current.title}</h2>
        <div style={{ display: 'grid', gap: 16, marginTop: 12 }}>
          {current.steps.map((step, i) => (
            <div key={i} style={{ background: 'var(--color-code-bg)', borderRadius: 8, padding: 16, borderLeft: `3px solid ${typeColor[step.type]}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <code style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>Example {i + 1}</code>
                <span style={{ fontSize: 11, color: typeColor[step.type], fontWeight: 700 }}>{typeLabel[step.type]}</span>
              </div>
              <pre style={{ margin: '0 0 8px', fontSize: 12 }}><code>{step.code}</code></pre>
              <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 4, padding: '6px 10px', marginBottom: 8 }}>
                <span style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: typeColor[step.type] }}>Output: {step.output}</span>
              </div>
              <p style={{ margin: 0, fontSize: 13, color: 'var(--color-text-muted)' }}>{step.explanation}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <span className="section-label label-explain">Temporal Dead Zone (TDZ)</span>
        <p>The TDZ is the window between when a <code>let</code>/<code>const</code> variable is hoisted and when its declaration line is reached. Accessing it in this window throws a ReferenceError.</p>
        <pre><code>{`// TDZ starts here for 'count'
console.log(count); // ❌ ReferenceError
// TDZ ends here ↓
let count = 0;
console.log(count); // ✅ 0`}</code></pre>
        <p>This is intentional design — it forces you to declare variables before using them, preventing the confusing <code>undefined</code> behaviour of <code>var</code>.</p>
      </div>

      <div className="card">
        <span className="section-label label-answer">Interview Answer</span>
        <div className="answer-box">
          "Hoisting is the engine moving declarations to the top of their scope before executing code.
          var is hoisted and initialised to undefined — so you can access it before the declaration line,
          but you get undefined, not the assigned value.
          let and const are also hoisted, but they're not initialised — they sit in the Temporal Dead Zone
          until their declaration line. Accessing them before that throws a ReferenceError.
          Function declarations are fully hoisted — the name and body — so you can call them before they appear.
          Function expressions assigned to let/const follow the TDZ rules. Classes also sit in the TDZ.
          In practice: use const by default, let when you need reassignment, never var — and always declare before using."
        </div>
      </div>
    </div>
  );
}
