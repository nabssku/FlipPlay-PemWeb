export default function Loading() {
  return (
    <>
      <p className="eyebrow">Memuat arsip…</p>
      <div className="skeleton-grid" aria-label="Memuat katalog" aria-busy="true">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="skeleton" />
        ))}
      </div>
    </>
  );
}
