import { createContext, useContext, useState, type ReactNode } from 'react';

// ── Tabs — Compound Component ─────────────────────────────────────────────────
type TabsCtx = { active: string; setActive: (id: string) => void };
const TabsContext = createContext<TabsCtx | null>(null);

function useTabs() {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error('Tabs.* must be used inside <Tabs>');
  return ctx;
}

function Tabs({ children, defaultTab }: { children: ReactNode; defaultTab: string }) {
  const [active, setActive] = useState(defaultTab);
  return (
    <TabsContext.Provider value={{ active, setActive }}>
      <div>{children}</div>
    </TabsContext.Provider>
  );
}

function TabList({ children }: { children: ReactNode }) {
  return <div role="tablist" style={{ display: 'flex', gap: 4, borderBottom: '1px solid rgba(255,255,255,0.1)', marginBottom: 16 }}>{children}</div>;
}

function Tab({ id, children }: { id: string; children: ReactNode }) {
  const { active, setActive } = useTabs();
  const isActive = active === id;
  return (
    <button
      role="tab"
      aria-selected={isActive}
      onClick={() => setActive(id)}
      style={{
        background: 'none', border: 'none', padding: '8px 16px', cursor: 'pointer', fontSize: 13,
        color: isActive ? 'var(--color-primary)' : 'var(--color-text-muted)',
        borderBottom: isActive ? '2px solid var(--color-primary)' : '2px solid transparent',
        fontWeight: isActive ? 600 : 400,
      }}
    >
      {children}
    </button>
  );
}

function TabPanel({ id, children }: { id: string; children: ReactNode }) {
  const { active } = useTabs();
  if (active !== id) return null;
  return <div role="tabpanel">{children}</div>;
}

Tabs.List = TabList;
Tabs.Tab = Tab;
Tabs.Panel = TabPanel;

// ── Accordion — Compound Component ────────────────────────────────────────────
type AccordionCtx = { open: string | null; toggle: (id: string) => void };
const AccordionContext = createContext<AccordionCtx | null>(null);

function useAccordion() {
  const ctx = useContext(AccordionContext);
  if (!ctx) throw new Error('Accordion.* must be used inside <Accordion>');
  return ctx;
}

function Accordion({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState<string | null>(null);
  const toggle = (id: string) => setOpen(prev => prev === id ? null : id);
  return (
    <AccordionContext.Provider value={{ open, toggle }}>
      <div style={{ display: 'grid', gap: 4 }}>{children}</div>
    </AccordionContext.Provider>
  );
}

function AccordionItem({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  const { open, toggle } = useAccordion();
  const isOpen = open === id;
  return (
    <div style={{ background: 'var(--color-code-bg)', borderRadius: 6, overflow: 'hidden' }}>
      <button
        aria-expanded={isOpen}
        onClick={() => toggle(id)}
        style={{ width: '100%', background: 'none', border: 'none', padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', color: 'var(--color-text)', fontSize: 14, fontWeight: 500 }}
      >
        {title}
        <span style={{ color: 'var(--color-text-muted)', fontSize: 12 }}>{isOpen ? '▲' : '▼'}</span>
      </button>
      {isOpen && (
        <div style={{ padding: '0 16px 14px', fontSize: 13, color: 'var(--color-text-muted)', borderTop: '1px solid rgba(255,255,255,0.07)' }}>
          {children}
        </div>
      )}
    </div>
  );
}

Accordion.Item = AccordionItem;

// ── Page ──────────────────────────────────────────────────────────────────────
export default function CompoundComponents() {
  return (
    <div>
      <h1>Compound Components</h1>
      <p className="subtitle">Share state implicitly via Context. Flexible composition without prop drilling.</p>

      <div className="card">
        <span className="section-label label-explain">The pattern</span>
        <p>Compound components are a set of components that work together by sharing implicit state through React Context. The parent manages the state; child components consume it — the consumer (caller) wires them together via JSX.</p>
        <pre><code>{`// Without compound components — rigid, coupled
<Tabs
  tabs={[{ id: 'a', label: 'Overview', content: <Overview /> }]}
  defaultTab="a"
/>

// With compound components — flexible, composable
<Tabs defaultTab="overview">
  <Tabs.List>
    <Tabs.Tab id="overview">Overview</Tabs.Tab>
    <Tabs.Tab id="details">Details</Tabs.Tab>
  </Tabs.List>
  <Tabs.Panel id="overview"><Overview /></Tabs.Panel>
  <Tabs.Panel id="details"><Details /></Tabs.Panel>
</Tabs>

// Implementation:
// 1. Create a Context
// 2. Parent holds state, provides via Context
// 3. Child components consume from Context
// 4. Attach children as properties: Tabs.Tab, Tabs.Panel`}</code></pre>
      </div>

      <div className="card">
        <span className="section-label label-demo">Tabs — live demo</span>

        <Tabs defaultTab="overview">
          <Tabs.List>
            <Tabs.Tab id="overview">Overview</Tabs.Tab>
            <Tabs.Tab id="pricing">Pricing</Tabs.Tab>
            <Tabs.Tab id="api">API</Tabs.Tab>
          </Tabs.List>
          <Tabs.Panel id="overview">
            <p>Dataset Export provides bulk export of your data marketplace assets. Supports CSV, Parquet, and JSON formats.</p>
          </Tabs.Panel>
          <Tabs.Panel id="pricing">
            <table className="table">
              <thead><tr><th>Tier</th><th>Price</th><th>Exports/month</th></tr></thead>
              <tbody>
                <tr><td>Free</td><td>£0</td><td>10</td></tr>
                <tr><td>Pro</td><td>£120</td><td>Unlimited</td></tr>
              </tbody>
            </table>
          </Tabs.Panel>
          <Tabs.Panel id="api">
            <pre style={{ margin: 0, fontSize: 12 }}><code>{`GET /api/v1/datasets/:id/export
Authorization: Bearer <token>
Accept: application/parquet`}</code></pre>
          </Tabs.Panel>
        </Tabs>
      </div>

      <div className="card">
        <span className="section-label label-demo">Accordion — live demo</span>

        <Accordion>
          <Accordion.Item id="what" title="What is a data marketplace?">
            A platform for buying and selling datasets. Producers publish data; consumers query and purchase access.
          </Accordion.Item>
          <Accordion.Item id="format" title="What formats are supported?">
            CSV, Parquet, JSON, Avro, and Delta Lake. Format is selected at export time.
          </Accordion.Item>
          <Accordion.Item id="auth" title="How is access controlled?">
            Bearer token authentication. Tokens are scoped to datasets and expire after 24 hours.
          </Accordion.Item>
        </Accordion>
      </div>

      <div className="card">
        <span className="section-label label-answer">Interview Answer</span>
        <div className="answer-box">
          "Compound components are a pattern where a parent component holds shared state and exposes it
          implicitly through React Context, and a set of child components consume that shared state.
          The caller wires them together in JSX — they get flexibility without prop drilling.
          The implementation is: create a Context, have the parent provide state through it, have child
          components consume it. You typically attach children as named properties on the parent
          (Tabs.Tab, Tabs.Panel) so the relationship is clear at the call site.
          The benefit over a single monolithic component with many props is composability: the caller
          controls the structure, ordering, and extras like icons or badges without adding new props.
          I use this for Tabs, Accordion, Select, Modal — any component with multiple sub-parts
          that need to share state."
        </div>
      </div>
    </div>
  );
}
