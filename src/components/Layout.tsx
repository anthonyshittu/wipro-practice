import { NavLink } from 'react-router-dom';

const nav = [
  { group: 'Hooks', links: [
    { to: '/hooks/usememo-vs-usecallback', label: 'useMemo vs useCallback' },
    { to: '/hooks/useref-vs-usememo',      label: 'useRef vs useMemo' },
    { to: '/hooks/useeffect-deps',          label: 'useEffect deps' },
    { to: '/hooks/usestate',               label: 'useState patterns' },
    { to: '/hooks/usereducer',             label: 'useReducer' },
    { to: '/hooks/react-memo',             label: 'React.memo' },
  ]},
  { group: 'Patterns', links: [
    { to: '/patterns/hoc',                        label: 'HOC' },
    { to: '/patterns/lazy-loading',               label: 'Lazy Loading' },
    { to: '/patterns/controlled-vs-uncontrolled', label: 'Controlled vs Uncontrolled' },
    { to: '/patterns/custom-hooks',               label: 'Custom Hooks' },
    { to: '/patterns/error-boundary',             label: 'Error Boundary' },
    { to: '/patterns/compound-components',        label: 'Compound Components' },
    { to: '/patterns/forwardref',                 label: 'forwardRef' },
    { to: '/patterns/portals',                    label: 'Portals' },
  ]},
  { group: 'JavaScript', links: [
    { to: '/js/closures',      label: 'Closures' },
    { to: '/js/event-loop',    label: 'Event Loop' },
    { to: '/js/async-await',   label: 'Async / Await' },
    { to: '/js/array-methods', label: 'Array Methods' },
    { to: '/js/this-binding',  label: 'this Binding' },
    { to: '/js/hoisting',      label: 'Hoisting' },
    { to: '/js/destructuring', label: 'Destructuring & Spread' },
    { to: '/js/prototypal',    label: 'Prototypal Inheritance' },
    { to: '/js/immutability',  label: 'Immutability' },
    { to: '/js/promises',      label: 'Promises Deep Dive' },
    { to: '/js/type-coercion', label: 'Type Coercion' },
  ]},
  { group: 'State', links: [
    { to: '/state/redux-flow',       label: 'Redux Flow' },
    { to: '/state/context-vs-redux', label: 'Context vs Redux' },
  ]},
  { group: '🎯 Live Coding', links: [
    { to: '/live/practice',       label: 'Debounced Table — Practice' },
    { to: '/live/solution',       label: 'Debounced Table — Solution' },
    { to: '/live/todo',           label: 'Todo List' },
    { to: '/live/fetch',          label: 'Fetch & Render' },
    { to: '/live/infinite-scroll',label: 'Infinite Scroll' },
  ]},
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="app">
      <nav className="sidebar">
        <div className="sidebar-title">Wipro Prep</div>
        <NavLink to="/" end style={{ padding: '7px 16px', display: 'block', color: 'var(--color-text-muted)', textDecoration: 'none', fontSize: 14 }}>
          Home
        </NavLink>
        {nav.map(group => (
          <div key={group.group} className="sidebar-group">
            <div className="sidebar-group-label">{group.group}</div>
            {group.links.map(link => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) => isActive ? 'active' : ''}
              >
                {link.label}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
      <main className="main">{children}</main>
    </div>
  );
}
