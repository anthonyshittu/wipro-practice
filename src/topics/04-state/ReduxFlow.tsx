import { useSelector, useDispatch } from 'react-redux';
import { increment, decrement, incrementByAmount, reset } from '../../store/counterSlice';
import type { RootState } from '../../store/counterSlice';

export default function ReduxFlow() {
  const { value, history } = useSelector((state: RootState) => state.counter);
  const dispatch = useDispatch();

  return (
    <div>
      <h1>Redux Flow</h1>
      <p className="subtitle">Action → Reducer → Store → View. Watch it happen live.</p>

      {/* ── EXPLANATION ── */}
      <div className="card">
        <span className="section-label label-explain">Explanation</span>

        <p>Redux enforces a <strong>unidirectional data flow</strong>. State can only change in one predictable way.</p>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', margin: '16px 0', fontSize: 14 }}>
          {['User Interaction', '→', 'dispatch(action)', '→', 'Reducer (pure fn)', '→', 'New State in Store', '→', 'Component re-renders'].map((s, i) => (
            <span key={i} style={{ color: s === '→' ? 'var(--color-text-muted)' : 'var(--color-primary)', fontWeight: s === '→' ? 400 : 600 }}>{s}</span>
          ))}
        </div>

        <h2>RTK Slice (modern Redux)</h2>
        <pre><code>{`import { createSlice } from '@reduxjs/toolkit';

const counterSlice = createSlice({
  name: 'counter',
  initialState: { value: 0 },
  reducers: {
    increment: (state) => { state.value += 1; }, // Immer handles immutability
    decrement: (state) => { state.value -= 1; },
    incrementByAmount: (state, action) => { state.value += action.payload; },
  },
});

export const { increment, decrement, incrementByAmount } = counterSlice.actions;`}</code></pre>

        <h2>In a component</h2>
        <pre><code>{`import { useSelector, useDispatch } from 'react-redux';

function Counter() {
  // useSelector — subscribe to a slice of state
  const count = useSelector(state => state.counter.value);

  // useDispatch — get the dispatch function
  const dispatch = useDispatch();

  return (
    <button onClick={() => dispatch(increment())}>
      Count: {count}
    </button>
  );
}`}</code></pre>

        <h2>Why Redux over useContext?</h2>
        <ul style={{ paddingLeft: 20, color: 'var(--color-text-muted)', fontSize: 14, lineHeight: 2 }}>
          <li><strong>Performance</strong> — useSelector only re-renders when the selected slice changes. Context re-renders ALL consumers.</li>
          <li><strong>DevTools</strong> — time-travel debugging, action log, state snapshot</li>
          <li><strong>Async middleware</strong> — Thunk, Saga for complex async flows</li>
          <li><strong>Predictability</strong> — all state changes are explicit named actions</li>
        </ul>
      </div>

      {/* ── DEMO ── */}
      <div className="card">
        <span className="section-label label-demo">Live Redux Demo</span>
        <p>Every button dispatches an action. Watch the action log on the right:</p>

        <div className="compare-grid" style={{ alignItems: 'start' }}>
          <div>
            <div style={{ fontSize: 64, fontWeight: 700, textAlign: 'center', color: 'var(--color-primary)', marginBottom: 16 }}>
              {value}
            </div>
            <div className="btn-row" style={{ justifyContent: 'center', flexWrap: 'wrap' }}>
              <button className="btn-primary" onClick={() => dispatch(increment())}>increment()</button>
              <button className="btn-ghost" onClick={() => dispatch(decrement())}>decrement()</button>
              <button className="btn-ghost" onClick={() => dispatch(incrementByAmount(5))}>incrementByAmount(5)</button>
              <button className="btn-ghost" onClick={() => dispatch(reset())} style={{ color: 'var(--color-error)' }}>reset()</button>
            </div>
          </div>

          <div>
            <h3>Action log (Store history)</h3>
            <div className="log" style={{ maxHeight: 240 }}>
              {history.length === 0 && <div className="log-entry">Dispatch an action...</div>}
              {[...history].reverse().map((entry, i) => (
                <div key={i} className="log-entry" style={{ color: i === 0 ? 'var(--color-success)' : 'var(--color-text-muted)' }}>
                  {entry}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── INTERVIEW ANSWER ── */}
      <div className="card">
        <span className="section-label label-answer">Interview Answer</span>
        <div className="answer-box">
          "Redux enforces a unidirectional data flow: you dispatch an action — a plain object describing what happened —
          a reducer function receives the current state and action, and returns the new state as a pure function with no side effects.
          The store holds that state and notifies subscribers. Components use useSelector to subscribe to the part of state they need,
          and useDispatch to send actions. Modern Redux uses RTK which adds createSlice — it uses Immer under the hood so you can
          write mutating syntax that produces immutable updates. I'd choose Redux over Context when multiple disconnected
          parts of the app share complex state, when I need DevTools, or when async flows require middleware like Thunk."
        </div>
      </div>
    </div>
  );
}
