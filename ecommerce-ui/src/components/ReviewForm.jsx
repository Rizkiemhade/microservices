// src/components/ReviewForm.jsx
// Formulir untuk menulis review dengan gaya Bootstrap 5.

import { useState } from 'react'
import { createReview } from '../api/reviewApi'
import { describeError } from '../utils/format'

export default function ReviewForm({ productId, userId, onCreated }) {
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)

    try {
      await createReview({ productId, userId, rating, comment })
      setComment('')
      onCreated()
    } catch (err) {
      setError(err)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="card shadow-sm border-0 rounded-3 mt-4">
      <div className="card-body p-4">
        <h5 className="card-title fw-bold mb-3 d-flex align-items-center gap-2">
          <i className="bi bi-pencil-square text-primary"></i>
          <span>Tulis Review sebagai User #{userId}</span>
        </h5>

        <form onSubmit={handleSubmit}>
          <div className="row g-3 mb-3">
            <div className="col-sm-6 col-md-4">
              <label htmlFor="rating-select" className="form-label small fw-semibold text-secondary">
                Rating Kepuasan
              </label>
              <select
                id="rating-select"
                className="form-select"
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {'★'.repeat(n)} ({n} Bintang)
                  </option>
                ))}
              </select>
            </div>

            <div className="col-12">
              <label htmlFor="comment-text" className="form-label small fw-semibold text-secondary">
                Komentar Ulasan
              </label>
              <textarea
                id="comment-text"
                className="form-control"
                rows="3"
                maxLength="1000"
                placeholder="Ceritakan pengalaman Anda menggunakan produk ini..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
            </div>
          </div>

          {error && (
            <div className="alert alert-danger py-2 px-3 small border-0 mb-3 rounded-2">
              <i className="bi bi-exclamation-circle-fill me-1"></i>
              {describeError(error)}
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary d-inline-flex align-items-center gap-2 px-4 rounded-pill"
            disabled={submitting}
          >
            {submitting ? (
              <>
                <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                <span>Mengirim review...</span>
              </>
            ) : (
              <>
                <i className="bi bi-send-fill"></i>
                <span>Kirim Review</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  )
}
