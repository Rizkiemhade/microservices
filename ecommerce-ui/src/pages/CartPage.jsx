// src/pages/CartPage.jsx
// Halaman keranjang belanja dengan tampilan modern Bootstrap 5.

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getCartDetail } from '../api/aggregate'
import { clearCart, removeCartItem, updateCartItem } from '../api/cartApi'
import { useAuth } from '../auth/AuthContext'
import AsyncView from '../components/AsyncView'
import { useAsync } from '../hooks/useAsync'
import { describeError, formatRupiah } from '../utils/format'

export default function CartPage() {
  const { user } = useAuth()
  const userId = user.id // halaman ini hanya bisa dibuka setelah login (lihat RequireAuth)
  const { loading, data, error, reload } = useAsync(() => getCartDetail(userId), [userId])
  const [actionError, setActionError] = useState(null)
  const [processingId, setProcessingId] = useState(null)

  async function run(action, id = null) {
    setActionError(null)
    setProcessingId(id)
    try {
      await action()
      reload()
    } catch (err) {
      setActionError(err)
    } finally {
      setProcessingId(null)
    }
  }

  return (
    <section>
      <div className="d-flex align-items-center justify-content-between mb-4 pb-2 border-bottom">
        <div>
          <h1 className="h3 fw-bold mb-1">Keranjang Belanja</h1>
          <p className="text-muted small mb-0">
            Daftar belanjaan aktif untuk <strong className="text-dark">{user.name}</strong>
          </p>
        </div>
        {data && data.items.length > 0 && (
          <span className="badge bg-primary rounded-pill px-3 py-2 small">
            {data.items.reduce((acc, item) => acc + item.quantity, 0)} Item
          </span>
        )}
      </div>

      {actionError && (
        <div className="alert alert-danger border-0 rounded-3 shadow-sm d-flex align-items-center gap-2 mb-4">
          <i className="bi bi-exclamation-triangle-fill fs-5"></i>
          <span>{describeError(actionError)}</span>
        </div>
      )}

      <AsyncView loading={loading} error={error} onRetry={reload}>
        {data && data.items.length === 0 && (
          <div className="card shadow-sm border-0 rounded-4 text-center py-5 my-4">
            <div className="card-body">
              <i className="bi bi-cart-x display-1 text-secondary opacity-50 mb-3 d-block"></i>
              <h4 className="fw-bold text-dark">Keranjang Anda masih kosong</h4>
              <p className="text-muted small mb-4">
                Belum ada produk yang ditambahkan. Jelajahi katalog dan temukan produk favorit Anda!
              </p>
              <Link to="/" className="btn btn-primary px-4 py-2 rounded-pill d-inline-flex align-items-center gap-2">
                <i className="bi bi-shop"></i>
                <span>Mulai Belanja</span>
              </Link>
            </div>
          </div>
        )}

        {data && data.items.length > 0 && (
          <div className="row g-4">
            {/* Daftar Produk di Keranjang */}
            <div className="col-lg-8">
              <div className="card shadow-sm border-0 rounded-3 overflow-hidden">
                <div className="table-responsive">
                  <table className="table align-middle table-hover mb-0">
                    <thead className="table-light">
                      <tr className="small text-secondary text-uppercase">
                        <th className="py-3 px-3">Produk</th>
                        <th className="py-3">Harga</th>
                        <th className="py-3 text-center">Jumlah</th>
                        <th className="py-3">Subtotal</th>
                        <th className="py-3 text-end px-3">Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.items.map((item) => (
                        <tr key={item.id}>
                          <td className="py-3 px-3">
                            {item.product ? (
                              <div className="d-flex align-items-center gap-3">
                                {item.product.image && item.product.image.length > 150 ? (
                                  <img
                                    src={
                                      item.product.image.startsWith('data:') || item.product.image.startsWith('http')
                                        ? item.product.image
                                        : `data:image/jpeg;base64,${item.product.image}`
                                    }
                                    alt={item.product.name}
                                    className="rounded-3 border shadow-sm"
                                    style={{
                                      width: '56px',
                                      height: '56px',
                                      objectFit: 'contain',
                                      backgroundColor: '#f8fafc',
                                      padding: '4px',
                                      flexShrink: 0,
                                    }}
                                  />
                                ) : (
                                  <div
                                    className="bg-light rounded-3 p-2 text-primary fs-4 d-flex align-items-center justify-content-center shadow-sm"
                                    style={{ width: '56px', height: '56px', flexShrink: 0 }}
                                  >
                                    <i className="bi bi-box-seam"></i>
                                  </div>
                                )}
                                <div>
                                  <Link to={`/products/${item.product_id}`} className="fw-semibold text-dark text-decoration-none">
                                    {item.product.name}
                                  </Link>
                                  <div className="small text-muted">ID: #{item.product_id}</div>
                                </div>
                              </div>
                            ) : (
                              <span className="text-danger small fst-italic">
                                <i className="bi bi-exclamation-circle me-1"></i> Produk tidak tersedia
                              </span>
                            )}
                          </td>

                          <td className="fw-medium text-secondary">
                            {item.product ? formatRupiah(item.product.price) : '-'}
                          </td>

                          <td className="text-center">
                            <div className="btn-group btn-group-sm border rounded-pill overflow-hidden" role="group">
                              <button
                                type="button"
                                className="btn btn-light px-2"
                                aria-label="Kurangi"
                                disabled={item.quantity <= 1 || processingId === item.id}
                                onClick={() => run(() => updateCartItem(item.id, item.quantity - 1), item.id)}
                              >
                                <i className="bi bi-dash"></i>
                              </button>
                              <span className="btn btn-light px-3 py-1 fw-bold border-start border-end qty-badge">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                className="btn btn-light px-2"
                                aria-label="Tambah"
                                disabled={processingId === item.id}
                                onClick={() => run(() => updateCartItem(item.id, item.quantity + 1), item.id)}
                              >
                                <i className="bi bi-plus"></i>
                              </button>
                            </div>
                          </td>

                          <td className="fw-bold text-primary">
                            {item.product ? formatRupiah(Number(item.product.price) * item.quantity) : '-'}
                          </td>

                          <td className="text-end px-3">
                            <button
                              type="button"
                              className="btn btn-outline-danger btn-sm rounded-circle p-1"
                              title="Hapus dari keranjang"
                              style={{ width: '32px', height: '32px' }}
                              disabled={processingId === item.id}
                              onClick={() => run(() => removeCartItem(item.id), item.id)}
                            >
                              <i className="bi bi-trash"></i>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Ringkasan Belanja (Summary Sidebar) */}
            <div className="col-lg-4">
              <div className="card shadow-sm border-0 rounded-4 sticky-top" style={{ top: '80px' }}>
                <div className="card-body p-4">
                  <h5 className="fw-bold mb-4">Ringkasan Pesanan</h5>

                  <div className="d-flex justify-content-between mb-2 small text-muted">
                    <span>Total Produk</span>
                    <span className="fw-semibold text-dark">{data.items.length} item</span>
                  </div>

                  <div className="d-flex justify-content-between mb-3 small text-muted">
                    <span>Biaya Pengiriman</span>
                    <span className="text-success fw-semibold">Gratis</span>
                  </div>

                  <hr />

                  <div className="d-flex justify-content-between align-items-center mb-4">
                    <span className="fw-bold text-dark fs-5">Total Tagihan</span>
                    <span className="fs-4 fw-bold text-primary">{formatRupiah(data.totalPrice)}</span>
                  </div>

                  <button
                    type="button"
                    className="btn btn-outline-danger w-100 rounded-pill py-2 small mb-2 d-flex align-items-center justify-content-center gap-2"
                    onClick={() => run(() => clearCart(userId))}
                  >
                    <i className="bi bi-trash3"></i>
                    <span>Kosongkan Keranjang</span>
                  </button>

                  <Link
                    to="/"
                    className="btn btn-light w-100 rounded-pill py-2 small text-muted d-flex align-items-center justify-content-center gap-1"
                  >
                    <i className="bi bi-arrow-left"></i>
                    <span>Lanjut Belanja</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </AsyncView>
    </section>
  )
}
