import { useState, useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

// ── Modal using a Portal ──────────────────────────────────────────────────────
function Modal({ isOpen, onClose, title, children }: {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  const firstFocusRef = useRef<HTMLButtonElement>(null);

  // Focus first element when modal opens
  useEffect(() => {
    if (isOpen) firstFocusRef.current?.focus();
  }, [isOpen]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  // Prevent body scroll when modal open
  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(2px)' }}
        aria-hidden="true"
      />
      {/* Panel */}
      <div style={{
        position: 'relative', background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.12)',
        borderRadius: 12, padding: 24, width: '90%', maxWidth: 480, zIndex: 1,
        boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2 id="modal-title" style={{ margin: 0, fontSize: 18 }}>{title}</h2>
          <button
            ref={firstFocusRef}
            onClick={onClose}
            aria-label="Close modal"
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', fontSize: 20, lineHeight: 1 }}
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body
  );
}

// ── Tooltip using a Portal ────────────────────────────────────────────────────
function Tooltip({ text, children }: { text: string; children: ReactNode }) {
  const [visible, setVisible] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLSpanElement>(null);

  function showTooltip() {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (rect) setPos({ top: rect.top - 36 + window.scrollY, left: rect.left + rect.width / 2 });
    setVisible(true);
  }

  return (
    <>
      <span
        ref={triggerRef}
        onMouseEnter={showTooltip}
        onMouseLeave={() => setVisible(false)}
        style={{ borderBottom: '1px dashed var(--color-primary)', cursor: 'help' }}
      >
        {children}
      </span>
      {visible && createPortal(
        <div style={{
          position: 'absolute', top: pos.top, left: pos.left, transform: 'translateX(-50%)',
          background: '#2a2a4a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 4,
          padding: '4px 10px', fontSize: 12, color: 'var(--color-text)', whiteSpace: 'nowrap', zIndex: 10000,
          pointerEvents: 'none',
        }}>
          {text}
        </div>,
        document.body
      )}
    </>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function PortalsPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <div>
      <h1>Portals</h1>
      <p className="subtitle">Render children into a DOM node outside the parent component's hierarchy — without breaking the React event tree.</p>

      <div className="card">
        <span className="section-label label-explain">Why portals?</span>
        <pre><code>{`// Problem: overflow:hidden or z-index on a parent clips children
<div style={{ overflow: 'hidden' }}>
  {/* Modal rendered here gets clipped! */}
  <Modal />
</div>

// Solution: portal — render into document.body instead
import { createPortal } from 'react-dom';

function Modal({ children }) {
  return createPortal(
    <div className="modal-overlay">{children}</div>,
    document.body  // target DOM node
  );
}

// Key property: even though the modal is in document.body in the DOM,
// React events still bubble through the component tree as normal.
// So a click inside the modal triggers parent event handlers.`}</code></pre>
        <p>Portals escape CSS stacking context (z-index, overflow:hidden, transform) without losing React's event system. That's exactly what modals, tooltips, dropdowns, and toasts need.</p>
      </div>

      <div className="card">
        <span className="section-label label-demo">Demo 1 — Accessible Modal</span>
        <p style={{ fontSize: 13, color: 'var(--color-text-muted)', marginTop: 0 }}>Modal renders into document.body. Note: focus management, Escape to close, click backdrop to dismiss, scroll lock.</p>
        <div className="btn-row">
          <button className="btn-primary" onClick={() => setModalOpen(true)}>Open modal</button>
          <button className="btn-ghost" onClick={() => setConfirmOpen(true)}>Open confirm dialog</button>
        </div>

        <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Dataset Access Request">
          <p style={{ color: 'var(--color-text-muted)', fontSize: 14, marginTop: 0 }}>
            You are requesting access to the <strong>Bristol Retail Dataset</strong>.
            This requires manager approval and will take 2–3 business days.
          </p>
          <div className="btn-row">
            <button className="btn-primary" onClick={() => setModalOpen(false)}>Submit request</button>
            <button className="btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
          </div>
        </Modal>

        <Modal isOpen={confirmOpen} onClose={() => setConfirmOpen(false)} title="Confirm deletion">
          <p style={{ color: 'var(--color-error)', fontSize: 14, marginTop: 0 }}>This action cannot be undone. Delete dataset?</p>
          <div className="btn-row">
            <button className="btn-ghost" style={{ color: 'var(--color-error)' }} onClick={() => setConfirmOpen(false)}>Delete</button>
            <button className="btn-primary" onClick={() => setConfirmOpen(false)}>Keep it</button>
          </div>
        </Modal>
      </div>

      <div className="card">
        <span className="section-label label-demo">Demo 2 — Tooltip Portal</span>
        <p style={{ fontSize: 13, color: 'var(--color-text-muted)', marginTop: 0 }}>Tooltip renders into document.body so it escapes any overflow:hidden container. Hover the underlined terms:</p>
        <p style={{ fontSize: 14, lineHeight: 2 }}>
          The <Tooltip text="Temporal Dead Zone — window between hoisting and initialisation">TDZ</Tooltip> applies to{' '}
          <Tooltip text="let and const are hoisted but stay in TDZ until their declaration line">let and const</Tooltip>.
          Use <Tooltip text="const prevents reassignment but not mutation of the value">const</Tooltip> by default.
        </p>
      </div>

      <div className="card">
        <span className="section-label label-explain">Accessibility checklist for modals</span>
        <pre><code>{`// 1. role="dialog" + aria-modal="true"
// 2. aria-labelledby pointing to the modal title
// 3. Focus the first interactive element on open
// 4. Trap focus inside the modal (Tab/Shift+Tab cycles)
// 5. Return focus to trigger element on close
// 6. Close on Escape key
// 7. Backdrop click closes
// 8. Prevent background scroll (body overflow:hidden)

// Focus trap — simplest approach:
// use the focus-trap-react library or inert attribute on background:
document.getElementById('main-content').inert = true;
// Reset:
document.getElementById('main-content').inert = false;`}</code></pre>
      </div>

      <div className="card">
        <span className="section-label label-answer">Interview Answer</span>
        <div className="answer-box">
          "createPortal renders React children into a different DOM node — usually document.body.
          The need arises because of CSS stacking context: modals, tooltips, and dropdowns need to escape
          overflow:hidden, z-index, and transform on ancestor elements to appear on top of everything.
          Without a portal, they'd be clipped by their parent's CSS.
          The key property: even though the content is in document.body in the DOM, React event bubbling
          works through the component tree as normal — so click handlers and context still work.
          For accessible modals I also need: role=dialog + aria-modal, focus the first element on open,
          trap focus with Tab/Shift+Tab, close on Escape and backdrop click, return focus to the trigger
          on close, and lock body scroll."
        </div>
      </div>
    </div>
  );
}
