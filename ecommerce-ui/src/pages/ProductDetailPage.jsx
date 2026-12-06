// src/pages/ProductDetailPage.jsx
// Halaman detail produk dengan layout responsif Bootstrap 5 dan tombol hapus khusus admin.

import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { getProductDetail } from '../api/aggregate'
import { addToCart } from '../api/cartApi'
import { deleteProduct } from '../api/productApi'
import { useAuth } from '../auth/AuthContext'
import AsyncView from '../components/AsyncView'
import ReviewForm from '../components/ReviewForm'
import StarRating from '../components/StarRating'
import { useAsync } from '../hooks/useAsync'
import { describeError, formatRupiah } from '../utils/format'

export default function ProductDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const { loading, data, error, reload } = useAsync(() => getProductDetail(id), [id])

  const [quantity, setQuantity] = useState('1')
  const [cartMessage, setCartMessage] = useState(null)
  const [addingToCart, setAddingToCart] = useState(false)
  const [deleting, setDeleting] = useState(false)

  async function handleAddToCart() {
    // Belum login: arahkan ke halaman login, lalu kembali ke produk ini.
    if (!user) {
      navigate('/login', { state: { from: location.pathname } })
      return
    }

    const amount = Math.max(1, Number(quantity) || 1)
    setAddingToCart(true)
    setCartMessage(null)
    try {
      await addToCart(user.id, Number(id), amount)
      setCartMessage({ type: 'success', text: 'Produk berhasil ditambahkan ke keranjang belanja!' })
    } catch (err) {
      setCartMessage({ type: 'danger', text: describeError(err) })
    } finally {
      setAddingToCart(false)
    }
  }

  async function handleDelete() {
    setDeleting(true)
    setCartMessage(null)
    try {
      await deleteProduct(id)
      navigate('/')
    } catch (err) {
      setCartMessage({ type: 'danger', text: describeError(err) })
      setDeleting(false)
    }
  }

  return (
    <section>
      <div className="mb-4">
        <Link to="/" className="btn btn-outline-secondary btn-sm rounded-pill d-inline-flex align-items-center gap-1">
          <i className="bi bi-arrow-left"></i>
          <span>Kembali ke daftar produk</span>
        </Link>
      </div>

      <AsyncView loading={loading} error={error} onRetry={reload}>
        {data && (
          <>
            <div className="card shadow-sm border-0 rounded-4 overflow-hidden mb-5">
              <div className="card-body p-4 p-lg-5">
                <div className="row g-4 g-lg-5 align-items-center">
                  <div className="col-lg-5">
                    {data.product.image && data.product.image.length > 150 ? (
                      <div className="d-flex align-items-center justify-content-center bg-light rounded-4 shadow-sm" style={{ height: '340px' }}>
                        <img
                          src={data.product.image.startsWith('data:') || data.product.image.startsWith('http') ? data.product.image : `data:image/jpeg;base64,${data.product.image}`}
                          alt={data.product.name}
                          className="product-detail-img"
                        />
                      </div>
                    ) : (
                      <div className="product-detail-img-placeholder shadow-sm">
                        <i className="bi bi-box-seam"></i>
                      </div>
                    )}
                  </div>

                  <div className="col-lg-7">
                    <div className="d-flex align-items-center gap-2 mb-2">
                      <span className="badge bg-primary-subtle text-primary rounded-pill px-3 py-1 small">
                        Produk #{data.product.id}
                      </span>
                      {data.reviews && (
                        <StarRating
                          average={data.reviews.summary.average_rating}
                          total={data.reviews.summary.total_reviews}
                        />
                      )}
                    </div>

                    <h1 className="h2 fw-bold text-dark mb-3">{data.product.name}</h1>

                    <div className="mb-3">
                      <span className="h3 fw-bold text-primary">{formatRupiah(data.product.price)}</span>
                    </div>

                    <p className="text-secondary leading-relaxed mb-4">
                      {data.product.description}
                    </p>

                    <div className="d-flex align-items-center gap-2 text-muted small mb-4 pb-3 border-bottom">
                      <i className="bi bi-shield-check text-success fs-5"></i>
                      <span>
                        Stok gudang: <strong className="text-dark">{data.product.stock}</strong> unit tersedia
                      </span>
                    </div>

                    <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
                      <div className="input-group" style={{ width: '115px' }}>
                        <span className="input-group-text bg-light text-muted small">Qty</span>
                        <input
                          type="number"
                          className="form-control text-center"
                          min="1"
                          value={quantity}
                          aria-label="Jumlah"
                          onChange={(e) => setQuantity(e.target.value)}
                        />
                      </div>

                      <button
                        type="button"
                        className="btn btn-primary rounded-pill px-3 text-nowrap d-inline-flex align-items-center gap-2"
                        onClick={handleAddToCart}
                        disabled={addingToCart || deleting}
                      >
                        {addingToCart ? (
                          <>
                            <span className="spinner-border spinner-border-sm" role="status"></span>
                            <span>Menyimpan...</span>
                          </>
                        ) : (
                          <>
                            <i className="bi bi-cart-plus-fill"></i>
                            <span>Masukkan ke Keranjang</span>
                          </>
                        )}
                      </button>

                      {user?.role === 'admin' && (
                        <button
                          type="button"
                          className="btn btn-outline-danger rounded-pill px-3 text-nowrap d-inline-flex align-items-center gap-2"
                          onClick={handleDelete}
                          disabled={deleting || addingToCart}
                        >
                          {deleting ? (
                            <>
                              <span className="spinner-border spinner-border-sm" role="status"></span>
                              <span>Menghapus...</span>
                            </>
                          ) : (
                            <>
                              <i className="bi bi-trash-fill"></i>
                              <span>Hapus produk</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>

                    {cartMessage && (
                      <div className={`alert alert-${cartMessage.type} border-0 rounded-3 small py-2 px-3 mt-3 d-flex align-items-center gap-2`}>
                        <i className={`bi ${cartMessage.type === 'success' ? 'bi-check-circle-fill' : 'bi-exclamation-circle-fill'}`}></i>
                        <span>{cartMessage.text}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Bagian Ulasan */}
            <div className="mt-5">
              <div className="d-flex align-items-center justify-content-between mb-4 pb-2 border-bottom">
                <h3 className="h4 fw-bold mb-0 d-flex align-items-center gap-2">
                  <i className="bi bi-chat-quote-fill text-primary"></i>
                  <span>Ulasan Pembeli</span>
                </h3>
              </div>

              {data.reviews ? (
                <div className="card shadow-sm border-0 rounded-3 mb-4">
                  <div className="card-body p-0">
                    {data.reviews.reviews.length > 0 ? (
                      <ul className="list-group list-group-flush rounded-3">
                        {data.reviews.reviews.map((review) => (
                          <li key={review.id} className="list-group-item p-4">
                            <div className="d-flex justify-content-between align-items-center mb-2">
                              <div className="d-flex align-items-center gap-2">
                                <i className="bi bi-person-circle text-secondary fs-5"></i>
                                <span className="fw-semibold text-dark">User #{review.user_id}</span>
                              </div>
                              <small className="text-muted">
                                {new Date(review.created_at).toLocaleDateString('id-ID', {
                                  day: 'numeric',
                                  month: 'long',
                                  year: 'numeric',
                                })}
                              </small>
                            </div>

                            <div className="mb-2">
                              <StarRating average={review.rating} total={1} compact />
                            </div>

                            <p className="text-secondary mb-0">
                              {review.comment || <em className="text-muted">Tidak ada ulasan tertulis.</em>}
                            </p>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="text-center py-5 text-muted">
                        <i className="bi bi-chat-dots fs-1 d-block mb-2 text-secondary opacity-50"></i>
                        <span>Belum ada review untuk produk ini. Jadilah yang pertama memberikan ulasan!</span>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="alert alert-warning border-0 rounded-3">
                  <i className="bi bi-exclamation-circle me-1"></i>
                  Layanan review sedang tidak dapat dihubungi saat ini.
                </div>
              )}

              {/* Form Tulis Review */}
              <ReviewForm productId={Number(id)} onCreated={reload} />
            </div>
          </>
        )}
      </AsyncView>
    </section>
  )
}
