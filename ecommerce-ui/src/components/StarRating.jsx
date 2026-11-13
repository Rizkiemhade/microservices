// src/components/StarRating.jsx
// Menampilkan rata-rata rating dalam bentuk bintang dengan Bootstrap Icons.

export default function StarRating({ average, total, compact = false }) {
  if (!total) {
    return <span className="text-muted small"><i className="bi bi-chat-left-dots me-1"></i>Belum ada ulasan</span>
  }

  const filled = Math.round(average)

  return (
    <div className="d-inline-flex align-items-center gap-1" title={`${average} dari 5`}>
      <span className="text-warning d-inline-flex">
        {[...Array(5)].map((_, i) => (
          <i
            key={i}
            className={`bi ${i < filled ? 'bi-star-fill' : 'bi-star'} small me-0.5`}
          ></i>
        ))}
      </span>
      {!compact && (
        <span className="badge badge-rating ms-1 px-2 py-1 rounded-pill">
          {Number(average).toFixed(1)} ({total} ulasan)
        </span>
      )}
    </div>
  )
}
