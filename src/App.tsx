import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './store/store';
import { Layout } from './components/Layout';
import './styles/global.css';

// Hooks
import UseMemoVsCallback from './topics/01-hooks/UseMemoVsCallback';
import UseRefVsMemo from './topics/01-hooks/UseRefVsMemo';
import UseEffectDeps from './topics/01-hooks/UseEffectDeps';
import UseStatePage from './topics/01-hooks/UseState';
import UseReducerPage from './topics/01-hooks/UseReducer';
import ReactMemoPage from './topics/01-hooks/ReactMemo';

// Patterns
import HOC from './topics/02-patterns/HOC';
import LazyLoading from './topics/02-patterns/LazyLoading';
import ControlledVsUncontrolled from './topics/02-patterns/ControlledVsUncontrolled';
import CustomHooks from './topics/02-patterns/CustomHooks';
import ErrorBoundary from './topics/02-patterns/ErrorBoundary';
import CompoundComponents from './topics/02-patterns/CompoundComponents';
import ForwardRef from './topics/02-patterns/ForwardRef';
import Portals from './topics/02-patterns/Portals';

// JavaScript
import Closures from './topics/03-javascript/Closures';
import EventLoop from './topics/03-javascript/EventLoop';
import AsyncAwait from './topics/03-javascript/AsyncAwait';
import ArrayMethods from './topics/03-javascript/ArrayMethods';
import ThisBinding from './topics/03-javascript/ThisBinding';
import Hoisting from './topics/03-javascript/Hoisting';
import Destructuring from './topics/03-javascript/Destructuring';
import Prototypal from './topics/03-javascript/Prototypal';
import Immutability from './topics/03-javascript/Immutability';
import Promises from './topics/03-javascript/Promises';
import TypeCoercion from './topics/03-javascript/TypeCoercion';

// State
import ReduxFlow from './topics/04-state/ReduxFlow';
import ContextVsRedux from './topics/04-state/ContextVsRedux';

// Live Coding
import DebouncedTable from './topics/05-live-coding/DebouncedTable';
import DebouncedTableSolution from './topics/05-live-coding/DebouncedTableSolution';
import TodoList from './topics/05-live-coding/TodoList';
import FetchRender from './topics/05-live-coding/FetchRender';
import InfiniteScroll from './topics/05-live-coding/InfiniteScroll';

function Home() {
  const sections = [
    {
      title: 'Hooks',
      color: 'var(--color-primary)',
      topics: [
        { icon: '🪝', title: 'useMemo vs useCallback', desc: 'Most-asked Wipro hooks question', to: '/hooks/usememo-vs-usecallback' },
        { icon: '📦', title: 'useRef vs useMemo', desc: 'Two different purposes', to: '/hooks/useref-vs-usememo' },
        { icon: '⚡', title: 'useEffect deps', desc: 'Cleanup, stale closures, race conditions', to: '/hooks/useeffect-deps' },
        { icon: '📊', title: 'useState patterns', desc: 'Functional updates, lazy init, batching', to: '/hooks/usestate' },
        { icon: '🔧', title: 'useReducer', desc: 'Form state machine, cart reducer', to: '/hooks/usereducer' },
        { icon: '🛡️', title: 'React.memo', desc: 'Skip re-renders, render counter demo', to: '/hooks/react-memo' },
      ],
    },
    {
      title: 'Patterns',
      color: 'var(--color-success)',
      topics: [
        { icon: '🎁', title: 'HOC', desc: 'withAuth, withLogger patterns', to: '/patterns/hoc' },
        { icon: '✂️', title: 'Lazy Loading', desc: 'React.lazy + Suspense + code splitting', to: '/patterns/lazy-loading' },
        { icon: '🎛️', title: 'Controlled vs Uncontrolled', desc: 'Forms — value vs defaultValue vs ref', to: '/patterns/controlled-vs-uncontrolled' },
        { icon: '🪄', title: 'Custom Hooks', desc: 'useFetch, useLocalStorage, usePrevious, useDebounce', to: '/patterns/custom-hooks' },
        { icon: '🚧', title: 'Error Boundary', desc: 'Catch render errors, custom fallback', to: '/patterns/error-boundary' },
        { icon: '🧩', title: 'Compound Components', desc: 'Tabs + Accordion with shared Context', to: '/patterns/compound-components' },
        { icon: '🔗', title: 'forwardRef', desc: 'Pass refs through components', to: '/patterns/forwardref' },
        { icon: '🌀', title: 'Portals', desc: 'Modal outside DOM tree, focus management', to: '/patterns/portals' },
      ],
    },
    {
      title: 'JavaScript',
      color: 'var(--color-warning)',
      topics: [
        { icon: '🔒', title: 'Closures', desc: 'Stale closures, var vs let in loops', to: '/js/closures' },
        { icon: '🔄', title: 'Event Loop', desc: 'Microtasks vs macrotasks, execution order', to: '/js/event-loop' },
        { icon: '⏳', title: 'Async / Await', desc: 'Promise.all, allSettled, error handling', to: '/js/async-await' },
        { icon: '🗂️', title: 'Array Methods', desc: 'map, filter, reduce, find, sort', to: '/js/array-methods' },
        { icon: '👆', title: 'this Binding', desc: '4 rules + arrow exception', to: '/js/this-binding' },
        { icon: '⬆️', title: 'Hoisting', desc: 'var/let/const/functions — TDZ explained', to: '/js/hoisting' },
        { icon: '📦', title: 'Destructuring & Spread', desc: 'Array, object, rest, immutable updates', to: '/js/destructuring' },
        { icon: '🔗', title: 'Prototypal Inheritance', desc: 'Prototype chain, Object.create, class sugar', to: '/js/prototypal' },
        { icon: '🔒', title: 'Immutability', desc: 'Pure functions, spread patterns, Immer', to: '/js/immutability' },
        { icon: '🤝', title: 'Promises Deep Dive', desc: 'Build, chain, all/allSettled/race/any', to: '/js/promises' },
        { icon: '⚖️', title: 'Type Coercion', desc: '== vs ===, falsy values, typeof gotchas', to: '/js/type-coercion' },
      ],
    },
    {
      title: 'State Management',
      color: 'var(--color-error)',
      topics: [
        { icon: '🏪', title: 'Redux Flow', desc: 'Live action → reducer → store → view', to: '/state/redux-flow' },
        { icon: '⚖️', title: 'Context vs Redux', desc: 'When to use each', to: '/state/context-vs-redux' },
      ],
    },
    {
      title: 'Live Coding',
      color: 'var(--color-success)',
      topics: [
        { icon: '🎯', title: 'Debounced Table — Practice', desc: 'Implement it yourself (TODOs inside)', to: '/live/practice' },
        { icon: '✅', title: 'Debounced Table — Solution', desc: 'Full working solution to study', to: '/live/solution' },
        { icon: '✓', title: 'Todo List', desc: 'add / toggle / delete / filter', to: '/live/todo' },
        { icon: '🌐', title: 'Fetch & Render', desc: 'loading / error / success state machine', to: '/live/fetch' },
        { icon: '∞', title: 'Infinite Scroll', desc: 'IntersectionObserver + pagination', to: '/live/infinite-scroll' },
      ],
    },
  ];

  return (
    <div>
      <h1>Wipro Interview Practice</h1>
      <p className="subtitle">
        30-minute technical interview prep. Each topic: explanation, interactive demo, interview answer.
      </p>

      <div style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 8, padding: '14px 18px', marginBottom: 24 }}>
        <strong style={{ color: 'var(--color-warning)' }}>30-minute format:</strong>
        <span style={{ color: 'var(--color-text-muted)', fontSize: 14, marginLeft: 8 }}>
          5 min intro → 15–20 min Q&amp;A (8–12 questions) → 5–10 min live coding
        </span>
      </div>

      {sections.map(section => (
        <div key={section.title} style={{ marginBottom: 28 }}>
          <h2 style={{ fontSize: 15, fontWeight: 700, color: section.color, borderBottom: `1px solid ${section.color}30`, paddingBottom: 8, marginBottom: 12 }}>
            {section.title}
          </h2>
          <div className="home-grid">
            {section.topics.map(t => (
              <Link key={t.to} to={t.to} className="home-card">
                <div className="home-card-icon">{t.icon}</div>
                <h3>{t.title}</h3>
                <p>{t.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <BrowserRouter basename="/wipro-practice">
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />

            {/* Hooks */}
            <Route path="/hooks/usememo-vs-usecallback" element={<UseMemoVsCallback />} />
            <Route path="/hooks/useref-vs-usememo" element={<UseRefVsMemo />} />
            <Route path="/hooks/useeffect-deps" element={<UseEffectDeps />} />
            <Route path="/hooks/usestate" element={<UseStatePage />} />
            <Route path="/hooks/usereducer" element={<UseReducerPage />} />
            <Route path="/hooks/react-memo" element={<ReactMemoPage />} />

            {/* Patterns */}
            <Route path="/patterns/hoc" element={<HOC />} />
            <Route path="/patterns/lazy-loading" element={<LazyLoading />} />
            <Route path="/patterns/controlled-vs-uncontrolled" element={<ControlledVsUncontrolled />} />
            <Route path="/patterns/custom-hooks" element={<CustomHooks />} />
            <Route path="/patterns/error-boundary" element={<ErrorBoundary />} />
            <Route path="/patterns/compound-components" element={<CompoundComponents />} />
            <Route path="/patterns/forwardref" element={<ForwardRef />} />
            <Route path="/patterns/portals" element={<Portals />} />

            {/* JavaScript */}
            <Route path="/js/closures" element={<Closures />} />
            <Route path="/js/event-loop" element={<EventLoop />} />
            <Route path="/js/async-await" element={<AsyncAwait />} />
            <Route path="/js/array-methods" element={<ArrayMethods />} />
            <Route path="/js/this-binding" element={<ThisBinding />} />
            <Route path="/js/hoisting" element={<Hoisting />} />
            <Route path="/js/destructuring" element={<Destructuring />} />
            <Route path="/js/prototypal" element={<Prototypal />} />
            <Route path="/js/immutability" element={<Immutability />} />
            <Route path="/js/promises" element={<Promises />} />
            <Route path="/js/type-coercion" element={<TypeCoercion />} />

            {/* State */}
            <Route path="/state/redux-flow" element={<ReduxFlow />} />
            <Route path="/state/context-vs-redux" element={<ContextVsRedux />} />

            {/* Live Coding */}
            <Route path="/live/practice" element={<DebouncedTable />} />
            <Route path="/live/solution" element={<DebouncedTableSolution />} />
            <Route path="/live/todo" element={<TodoList />} />
            <Route path="/live/fetch" element={<FetchRender />} />
            <Route path="/live/infinite-scroll" element={<InfiniteScroll />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </Provider>
  );
}
