import { useState, useEffect, useRef, useCallback } from 'react';

type Item = { id: number; title: string; category: string; price: number };

function generatePage(page: number, size = 8): Item[] {
  const categories = ['storage', 'compute', 'api', 'analytics'];
  return Array.from({ length: size }, (_, i) => {
    const idx = (page - 1) * size + i + 1;
    return {
      id: idx,
      title: `Dataset ${idx}`,
      category: categories[idx % categories.length],
      price: Math.floor(Math.random() * 400 + 50),
    };
  });
}

const TOTAL_PAGES = 5;

export default function InfiniteScroll() {
  const [items, setItems] = useState<Item[]>([]);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const loadMore = useCallback(async () => {
    if (loading || !hasMore) return;
    setLoading(true);
    // Simulate network delay
    await new Promise(r => setTimeout(r, 600));
    const nextPage = page + 1;
    if (nextPage > TOTAL_PAGES) {
      setHasMore(false);
    } else {
      setItems(prev => [...prev, ...generatePage(nextPage)]);
      setPage(nextPage);
      if (nextPage === TOTAL_PAGES) setHasMore(false);
    }
    setLoading(false);
  }, [loading, hasMore, page]);

  // IntersectionObserver — trigger load when sentinel is visible
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      entries => { if (entries[0].isIntersecting) loadMore(); },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [loadMore]);

  // Load first page on mount
  useEffect(() => {
    if (page === 0 && !loading) loadMore();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function reset() {
    setItems([]);
    setPage(0);
    setHasMore(true);
  }

  return (
    <div>
      <h1>Infinite Scroll — Live Coding</h1>
      <p className="subtitle">IntersectionObserver detects when the sentinel reaches the viewport — then loads the next page.</p>

      <div className="card">
        <span className="section-label label-explain">The pattern</span>
        <pre><code>{`// 1. Place a sentinel div at the bottom of the list
// 2. IntersectionObserver fires when it's visible
// 3. Load next page, append to items

const sentinelRef = useRef(null);

useEffect(() => {
  const observer = new IntersectionObserver(
    entries => {
      if (entries[0].isIntersecting) loadMore();
    },
    { threshold: 0.1 } // fire when 10% visible
  );
  observer.observe(sentinelRef.current);
  return () => observer.disconnect(); // cleanup

}, [loadMore]); // re-subscribe when loadMore changes (useCallback)

// In JSX — sentinel at the bottom of the list
<div ref={sentinelRef} />
{loading && <Spinner />}
{!hasMore && <p>All loaded</p>}`}</code></pre>
      </div>

      <div className="card">
        <span className="section-label label-demo">Live Demo — scroll down to load more</span>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <span style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>
            Page {page} of {TOTAL_PAGES} — {items.length} items loaded
          </span>
          <button className="btn-ghost" style={{ fontSize: 12 }} onClick={reset}>Reset</button>
        </div>

        <div style={{ maxHeight: 420, overflowY: 'auto', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8, padding: 12 }}>
          <div style={{ display: 'grid', gap: 8 }}>
            {items.map(item => (
              <div key={item.id} style={{ background: 'var(--color-code-bg)', borderRadius: 6, padding: '10px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <strong style={{ fontSize: 14 }}>{item.title}</strong>
                  <span style={{ fontSize: 12, color: 'var(--color-text-muted)', marginLeft: 8 }}>{item.category}</span>
                </div>
                <span style={{ fontSize: 13, color: 'var(--color-primary)', fontWeight: 600 }}>£{item.price}</span>
              </div>
            ))}
          </div>

          {/* Sentinel — triggers load when visible */}
          <div ref={sentinelRef} style={{ height: 1 }} />

          {loading && (
            <div style={{ textAlign: 'center', padding: '16px 0', color: 'var(--color-text-muted)', fontSize: 13 }}>
              Loading more...
            </div>
          )}

          {!hasMore && items.length > 0 && (
            <div style={{ textAlign: 'center', padding: '12px 0', fontSize: 13, color: 'var(--color-success)' }}>
              All {items.length} items loaded
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <span className="section-label label-explain">Key points</span>
        <pre><code>{`// useCallback for loadMore — prevents observer from re-subscribing every render
const loadMore = useCallback(async () => {
  if (loading || !hasMore) return; // guard
  // ...
}, [loading, hasMore, page]);

// Cleanup is critical — disconnect observer on unmount
return () => observer.disconnect();

// Append to state (never replace)
setItems(prev => [...prev, ...newPage]);

// Alternatives:
// - scroll event listener (less performant — fires every pixel)
// - react-virtual / react-window for virtualised long lists (DOM optimisation)
// - TanStack Query's useInfiniteQuery for production use`}</code></pre>
      </div>
    </div>
  );
}
