/**
 * Minimal route-transition fallback rendered while lazy page chunks resolve.
 */
export function RouteFallback() {
  return (
    <div className="mx-auto flex min-h-[55vh] max-w-7xl items-center justify-center px-5">
      <div className="inline-flex items-center gap-2.5 rounded-full border border-(--border-hairline) bg-(--bg-elevated) px-4 py-2 font-mono text-xs uppercase tracking-widest text-(--text-secondary)">
        <span className="h-2 w-2 animate-pulse rounded-full bg-(--accent)" />
        <span>Loading View</span>
      </div>
    </div>
  );
}
