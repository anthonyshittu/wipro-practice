import { useState } from 'react';
import type { ComponentType } from 'react';

// ── HOC 1: withLogger ─────────────────────────────────────────────────────────
function withLogger<P extends object>(Component: ComponentType<P>, name: string) {
  return function LoggedComponent(props: P) {
    console.log(`[${name}] rendered with props:`, props);
    return <Component {...props} />;
  };
}

// ── HOC 2: withAuth ───────────────────────────────────────────────────────────
function withAuth<P extends object>(Component: ComponentType<P>) {
  return function AuthGuard(props: P) {
    const isLoggedIn = useAuthState();
    if (!isLoggedIn) {
      return (
        <div className="demo-box" style={{ textAlign: 'center', padding: 32 }}>
          <p style={{ color: 'var(--color-error)' }}>🔒 You must be logged in to view this.</p>
        </div>
      );
    }
    return <Component {...props} />;
  };
}

// ── HOC 3: withLoadingSpinner ─────────────────────────────────────────────────
function withLoadingSpinner<P extends { isLoading?: boolean }>(Component: ComponentType<P>) {
  return function WithSpinner(props: P) {
    if (props.isLoading) {
      return <div className="demo-box" style={{ textAlign: 'center' }}><p>⏳ Loading...</p></div>;
    }
    return <Component {...props} />;
  };
}

// ── Base components ───────────────────────────────────────────────────────────
function UserProfile({ name, role }: { name: string; role: string; isLoading?: boolean }) {
  return (
    <div className="demo-box">
      <strong style={{ color: 'var(--color-success)' }}>{name}</strong>
      <span style={{ color: 'var(--color-text-muted)', marginLeft: 8, fontSize: 13 }}>{role}</span>
    </div>
  );
}

function Dashboard({ title }: { title: string }) {
  return <div className="demo-box"><strong>{title}</strong> — sensitive dashboard content</div>;
}

// ── Enhanced components ───────────────────────────────────────────────────────
const LoggedProfile = withLogger(UserProfile, 'UserProfile');
const AuthDashboard = withAuth(Dashboard);
const UserProfileWithSpinner = withLoadingSpinner(UserProfile);

// ── Auth state hook (simplified) ─────────────────────────────────────────────
function useAuthState() {
  return useLoginState();
}

// We'll manage login state in the parent and pass it down via a module-level ref
let _isLoggedIn = false;
function useLoginState() {
  const [, rerender] = useState(0);
  return { value: _isLoggedIn, toggle: () => { _isLoggedIn = !_isLoggedIn; rerender(r => r + 1); } };
}

export default function HOCPage() {
  const auth = useLoginState();
  const [isLoading, setIsLoading] = useState(false);

  function simulateLoad() {
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 2000);
  }

  return (
    <div>
      <h1>Higher Order Components (HOC)</h1>
      <p className="subtitle">A function that takes a component and returns an enhanced component.</p>

      {/* ── EXPLANATION ── */}
      <div className="card">
        <span className="section-label label-explain">Explanation</span>
        <p>An HOC is a <strong>function</strong> that accepts a component and returns a new component with added behaviour. It's a composition pattern — you layer concerns without modifying the original component.</p>
        <pre><code>{`function withSomething<P>(Component: ComponentType<P>) {
  return function Enhanced(props: P) {
    // add behaviour here (logging, auth, loading, etc.)
    return <Component {...props} />;
  };
}

const Enhanced = withSomething(MyComponent);`}</code></pre>

        <h2>When to use HOCs</h2>
        <ul style={{ paddingLeft: 20, color: 'var(--color-text-muted)', fontSize: 14, lineHeight: 2 }}>
          <li>Cross-cutting concerns: auth guards, logging, analytics, error boundaries</li>
          <li>When you need to wrap multiple unrelated components with the same behaviour</li>
          <li>Working with class components (hooks aren't available)</li>
        </ul>

        <h2>HOCs vs Custom Hooks</h2>
        <p>Custom hooks are usually preferred for sharing <em>logic</em>. HOCs are better when you need to wrap the <em>render output</em> — like redirecting the whole component, or wrapping it in a loading spinner.</p>
        <pre><code>{`// Prefer a hook for shared logic
const { user, loading } = useAuth();

// HOC is cleaner when you need to conditionally render the whole component
const ProtectedPage = withAuth(Page); // renders nothing if not authed`}</code></pre>

        <h2>Rules</h2>
        <ul style={{ paddingLeft: 20, color: 'var(--color-text-muted)', fontSize: 14, lineHeight: 2 }}>
          <li>Don't create HOCs inside a render function — creates a new component type every render</li>
          <li>Always pass through props: <code>{`<Component {...props} />`}</code></li>
          <li>Copy static methods if needed: <code>hoistNonReactStatics(Enhanced, Component)</code></li>
          <li>Set <code>displayName</code> for DevTools: <code>{`Enhanced.displayName = \`withAuth(\${name})\``}</code></li>
        </ul>
      </div>

      {/* ── DEMO ── */}
      <div className="card">
        <span className="section-label label-demo">Interactive Demo</span>

        <h2>withLogger</h2>
        <p style={{ fontSize: 13 }}>Open the browser console — LoggedProfile logs every render.</p>
        <LoggedProfile name="Anthony Shittu" role="Senior Frontend Engineer" />

        <h2>withAuth</h2>
        <div className="btn-row" style={{ marginBottom: 12 }}>
          <button className="btn-primary" onClick={auth.toggle}>
            {auth.value ? 'Log out' : 'Log in'}
          </button>
          <span style={{ alignSelf: 'center', fontSize: 13, color: 'var(--color-text-muted)' }}>
            Status: <strong style={{ color: auth.value ? 'var(--color-success)' : 'var(--color-error)' }}>
              {auth.value ? 'Authenticated' : 'Not authenticated'}
            </strong>
          </span>
        </div>
        <AuthDashboard title="Sensitive Dataset Overview" />

        <h2>withLoadingSpinner</h2>
        <button className="btn-ghost" onClick={simulateLoad} style={{ marginBottom: 12 }}>
          Simulate 2s load
        </button>
        <UserProfileWithSpinner name="Anthony Shittu" role="Senior Frontend Engineer" isLoading={isLoading} />
      </div>

      {/* ── INTERVIEW ANSWER ── */}
      <div className="card">
        <span className="section-label label-answer">Interview Answer</span>
        <div className="answer-box">
          "A Higher Order Component is a function that takes a component and returns an enhanced version of it —
          it's a composition pattern for cross-cutting concerns like auth guards, logging, or loading states.
          The key rule is to always pass through props so the wrapped component still receives everything it expects.
          In modern React I prefer custom hooks for sharing logic between components, but HOCs are still the right
          choice when you need to conditionally render the whole component — like redirecting to login if unauthenticated —
          because hooks can't do that, they can only return values."
        </div>
      </div>
    </div>
  );
}
