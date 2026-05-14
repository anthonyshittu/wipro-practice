import { useState } from 'react';

type Quiz = { expr: string; answer: string; explanation: string };

const quizzes: Quiz[] = [
  { expr: '1 == "1"', answer: 'true', explanation: '"1" is coerced to 1. == allows type coercion.' },
  { expr: '1 === "1"', answer: 'false', explanation: 'Different types — no coercion with ===.' },
  { expr: 'null == undefined', answer: 'true', explanation: 'Special case: null loosely equals undefined only.' },
  { expr: 'null === undefined', answer: 'false', explanation: 'Different types: null vs undefined.' },
  { expr: '0 == false', answer: 'true', explanation: 'false is coerced to 0.' },
  { expr: '"" == false', answer: 'true', explanation: '"" coerces to 0, false coerces to 0.' },
  { expr: 'NaN === NaN', answer: 'false', explanation: 'NaN is the only value not equal to itself. Use Number.isNaN().' },
  { expr: 'typeof null', answer: '"object"', explanation: 'Famous JS bug — null is NOT an object, but typeof null returns "object". Use === null to check.' },
  { expr: 'typeof undefined', answer: '"undefined"', explanation: 'typeof undefined returns "undefined".' },
  { expr: '"5" - 2', answer: '3', explanation: '- triggers numeric coercion. "5" becomes 5.' },
  { expr: '"5" + 2', answer: '"52"', explanation: '+ with a string triggers string concatenation, not addition.' },
  { expr: '!!""', answer: 'false', explanation: 'Empty string is falsy. !! converts to boolean.' },
  { expr: '!!0', answer: 'false', explanation: '0, -0, NaN, "", null, undefined are the 6 falsy values.' },
  { expr: '!![]', answer: 'true', explanation: 'Arrays are objects — all objects are truthy, even empty ones.' },
];

export default function TypeCoercion() {
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [revealed, setRevealed] = useState<Set<number>>(new Set());

  function reveal(i: number) {
    setRevealed(prev => new Set([...prev, i]));
  }

  function revealAll() {
    setRevealed(new Set(quizzes.map((_, i) => i)));
  }

  function reset() {
    setAnswers({});
    setRevealed(new Set());
  }

  return (
    <div>
      <h1>Type Coercion & typeof</h1>
      <p className="subtitle">== vs ===, the 6 falsy values, implicit coercion traps, and typeof gotchas.</p>

      <div className="card">
        <span className="section-label label-explain">== vs ===</span>
        <p><code>===</code> (strict equality) checks value AND type — no coercion. <code>==</code> (loose equality) converts types first, then compares. <strong>Always use ===.</strong></p>
        <pre><code>{`// == coercion algorithm (simplified):
// null == undefined → true (special case)
// number == string → coerce string to number
// boolean == anything → coerce boolean to number first
// object == primitive → call valueOf() / toString()

// Practical rule: always use ===
// Exception: checking for null OR undefined at once:
if (value == null) { ... } // catches both null and undefined`}</code></pre>
      </div>

      <div className="card">
        <span className="section-label label-explain">The 6 falsy values</span>
        <pre><code>{`// These are the ONLY falsy values in JavaScript:
false
0 (and -0 and 0n)
"" (empty string)
null
undefined
NaN

// Everything else is truthy — including:
[]     // empty array ✅ truthy
{}     // empty object ✅ truthy
"0"    // non-empty string ✅ truthy
-1     // any non-zero number ✅ truthy

// Common React pattern — guard against 0:
// ❌ count && <Badge /> — renders "0" when count is 0!
// ✅ count > 0 && <Badge />
// ✅ Boolean(count) && <Badge />`}</code></pre>
      </div>

      <div className="card">
        <span className="section-label label-explain">typeof reference</span>
        <pre><code>{`typeof 42          // "number"
typeof "hello"     // "string"
typeof true        // "boolean"
typeof undefined   // "undefined"
typeof {}          // "object"
typeof []          // "object"  ← arrays are objects
typeof null        // "object"  ← famous bug, null is NOT an object
typeof function(){} // "function"
typeof Symbol()    // "symbol"
typeof 42n         // "bigint"

// Safe null check:
value === null

// Safe array check:
Array.isArray(value)

// Safe NaN check:
Number.isNaN(value)   // ← preferred over global isNaN()
// isNaN("hello") → true (coerces first)
// Number.isNaN("hello") → false (no coercion)`}</code></pre>
      </div>

      <div className="card">
        <span className="section-label label-demo">Quiz — what does this evaluate to?</span>
        <p>Guess, then reveal. Try to get 10+ correct.</p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginBottom: 16 }}>
          <button className="btn-ghost" onClick={revealAll} style={{ fontSize: 13 }}>Reveal all</button>
          <button className="btn-ghost" onClick={reset} style={{ fontSize: 13, color: 'var(--color-error)' }}>Reset</button>
        </div>
        <div style={{ display: 'grid', gap: 10 }}>
          {quizzes.map((q, i) => (
            <div key={i} style={{ background: 'var(--color-code-bg)', borderRadius: 6, padding: '12px 16px', display: 'grid', gridTemplateColumns: '1fr auto', gap: 12, alignItems: 'center' }}>
              <div>
                <code style={{ fontSize: 14, color: 'var(--color-primary)' }}>{q.expr}</code>
                {revealed.has(i) && (
                  <div style={{ marginTop: 6 }}>
                    <span style={{ fontSize: 13, color: 'var(--color-success)', fontFamily: 'var(--font-mono)' }}>→ {q.answer}</span>
                    <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--color-text-muted)' }}>{q.explanation}</p>
                  </div>
                )}
              </div>
              {!revealed.has(i) ? (
                <div style={{ display: 'flex', gap: 6 }}>
                  <input
                    placeholder="guess..."
                    value={answers[i] ?? ''}
                    onChange={e => setAnswers(prev => ({ ...prev, [i]: e.target.value }))}
                    style={{ width: 80, background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 4, padding: '4px 8px', color: 'var(--color-text)', fontSize: 13 }}
                  />
                  <button className="btn-ghost" style={{ fontSize: 12 }} onClick={() => reveal(i)}>Reveal</button>
                </div>
              ) : (
                <span style={{ fontSize: 12, color: answers[i]?.trim() === q.answer ? 'var(--color-success)' : 'var(--color-error)' }}>
                  {answers[i] ? (answers[i].trim() === q.answer ? '✓ Correct' : '✗ Wrong') : '—'}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <span className="section-label label-answer">Interview Answer</span>
        <div className="answer-box">
          "== performs type coercion before comparing — JavaScript converts one or both values to a common type,
          which produces surprising results like '0 == false' being true. === is strict: it compares value AND type
          with no conversion. I always use === except for one deliberate exception: 'value == null' catches both
          null and undefined in a single check.
          The six falsy values are false, 0, empty string, null, undefined, and NaN. Everything else is truthy —
          including empty arrays and empty objects, which trips people up. In React a common bug is using
          count &amp;&amp; {'<Badge />'} — when count is 0, that renders the number 0, not nothing.
          typeof has a famous bug: typeof null returns 'object'. To safely check for null I use strict equality
          (=== null), for arrays I use Array.isArray, and for NaN I use Number.isNaN — the global isNaN coerces
          its argument first, which gives wrong results for strings."
        </div>
      </div>
    </div>
  );
}
