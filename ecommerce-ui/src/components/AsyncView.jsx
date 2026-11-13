// src/components/AsyncView.jsx
// Menampilkan status memuat atau error dengan Bootstrap 5.

export default function AsyncView({ loading, error, onRetry, children }) {
  if (loading) {
    return (
      <div className="d-flex flex-column align-items-center justify-content-center py-5">
        <div className="spinner-border text-primary mb-3" role="status" style={{ width: '2.5rem', height: '2.5rem' }}>
          <span className="visually-hidden">Memuat...</span>
        </div>
        <p className="text-muted fw-medium mb-0">Memuat data dari layanan...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="alert alert-danger d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 shadow-sm my-4 border-0 rounded-3">
        <div className="d-flex align-items-center gap-2">
          <i className="bi bi-exclamation-triangle-fill fs-4 text-danger"></i>
          <div>
            <div className="fw-semibold">Terjadi Kendala</div>
            <div className="small text-danger-emphasis">{error.message}</div>
          </div>
        </div>
        {onRetry && (
          <button type="button" className="btn btn-danger btn-sm px-3 text-nowrap rounded-pill" onClick={onRetry}>
            <i className="bi bi-arrow-clockwise me-1"></i> Coba lagi
          </button>
        )}
      </div>
    )
  }

  return children
}
