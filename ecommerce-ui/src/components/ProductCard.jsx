// src/components/ProductCard.jsx
// Satu kartu produk di halaman daftar dengan gaya Bootstrap 5.

import { Link } from 'react-router-dom'
import { formatRupiah } from '../utils/format'
import StarRating from './StarRating'

export default function ProductCard({ product }) {
  const { id, name, price, stock, rating } = product

  return (
    <article className="card h-100 shadow-sm border-0 product-card">
      <div className="product-img-placeholder position-relative">
        <i className="bi bi-box-seam"></i>
        <span className="badge bg-white text-dark position-absolute top-0 start-0 m-3 shadow-sm rounded-pill small">
          ID: #{id}
        </span>
      </div>

      <div className="card-body d-flex flex-column p-4">
        <h5 className="card-title mb-2">
          <Link to={`/products/${id}`} className="text-decoration-none text-dark fw-bold stretched-link">
            {name}
          </Link>
        </h5>

        <div className="d-flex align-items-baseline gap-2 mb-2">
          <span className="fs-5 fw-bold text-primary">{formatRupiah(price)}</span>
        </div>

        <div className="text-muted small mb-3">
          <i className="bi bi-check-circle-fill text-success me-1"></i>
          Stok tersedia: <span className="fw-semibold text-dark">{stock}</span>
        </div>

        <div className="mt-auto pt-3 border-top d-flex align-items-center justify-content-between">
          {rating ? (
            <StarRating average={rating.average_rating} total={rating.total_reviews} />
          ) : (
            <span className="text-muted small">
              <i className="bi bi-info-circle me-1"></i>Rating tidak tersedia
            </span>
          )}
        </div>
      </div>
    </article>
  )
}
