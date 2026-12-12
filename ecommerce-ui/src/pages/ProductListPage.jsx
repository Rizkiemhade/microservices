// src/pages/ProductListPage.jsx
// Halaman daftar produk dengan fitur pencarian dan filter interaktif.

import { useMemo, useState } from 'react'
import { getProductsWithRating } from '../api/aggregate'
import AsyncView from '../components/AsyncView'
import ProductCard from '../components/ProductCard'
import { useAsync } from '../hooks/useAsync'

export default function ProductListPage() {
  const { loading, data, error, reload } = useAsync(getProductsWithRating)

  // State untuk pencarian dan filter
  const [searchTerm, setSearchTerm] = useState('')
  const [sortBy, setSortBy] = useState('default')
  const [stockFilter, setStockFilter] = useState('all')
  const [ratingFilter, setRatingFilter] = useState('0')

  // Cek apakah ada filter yang sedang aktif selain default
  const isFiltered =
    searchTerm.trim() !== '' ||
    sortBy !== 'default' ||
    stockFilter !== 'all' ||
    ratingFilter !== '0'

  function handleResetFilters() {
    setSearchTerm('')
    setSortBy('default')
    setStockFilter('all')
    setRatingFilter('0')
  }

  // Filter & Urutkan data produk
  const filteredProducts = useMemo(() => {
    if (!data?.products) return []

    return data.products
      .filter((product) => {
        // 1. Pencarian berdasarkan nama produk atau deskripsi
        const term = searchTerm.toLowerCase().trim()
        const matchesSearch =
          term === '' ||
          product.name.toLowerCase().includes(term) ||
          (product.description && product.description.toLowerCase().includes(term))

        // 2. Filter ketersediaan stok
        const matchesStock =
          stockFilter === 'all' || (stockFilter === 'in-stock' && Number(product.stock) > 0)

        // 3. Filter minimum rating bintang
        const avgRating = product.rating?.average_rating
          ? Number(product.rating.average_rating)
          : 0
        const matchesRating =
          Number(ratingFilter) === 0 || avgRating >= Number(ratingFilter)

        return matchesSearch && matchesStock && matchesRating
      })
      .sort((a, b) => {
        // 4. Pengurutan (Sorting)
        if (sortBy === 'price-asc') {
          return Number(a.price) - Number(b.price)
        }
        if (sortBy === 'price-desc') {
          return Number(b.price) - Number(a.price)
        }
        if (sortBy === 'rating-desc') {
          const ratingA = a.rating?.average_rating ? Number(a.rating.average_rating) : 0
          const ratingB = b.rating?.average_rating ? Number(b.rating.average_rating) : 0
          return ratingB - ratingA
        }
        if (sortBy === 'name-asc') {
          return a.name.localeCompare(b.name)
        }
        return 0
      })
  }, [data, searchTerm, sortBy, stockFilter, ratingFilter])

  return (
    <section>
      {/* Hero Banner */}
      <div className="hero-banner text-white p-4 p-md-5 mb-4 shadow-sm position-relative overflow-hidden">
        <div className="row align-items-center g-4">
          <div className="col-lg-8">
            <span className="badge bg-white bg-opacity-25 text-white rounded-pill px-3 py-1 mb-3 small fw-semibold">
              <i className="bi bi-stars me-1"></i> Toko Online Resmi
            </span>
            <h1 className="display-6 fw-bold mb-2">
              Belanja Kebutuhan Tech &amp; Harian Lebih Mudah
            </h1>
            <p className="lead fs-6 text-white-50 mb-3 mb-lg-0">
              Temukan produk pilihan berkualitas dengan ulasan terpercaya, stok real-time, dan transaksi aman.
            </p>
          </div>
          <div className="col-lg-4 d-none d-lg-flex justify-content-end">
            <div
              className="bg-white bg-opacity-10 rounded-4 p-4 d-flex align-items-center justify-content-center"
              style={{ width: '130px', height: '130px' }}
            >
              <i className="bi bi-bag-check-fill display-3 text-white"></i>
            </div>
          </div>
        </div>
      </div>

      {/* Header Halaman */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-4 pb-2 border-bottom">
        <div>
          <h2 className="h4 fw-bold mb-1">Daftar Produk</h2>
          <p className="text-muted mb-0 small">
            Pilihan produk berkualitas tinggi yang tersedia di etalase kami
          </p>
        </div>
        {data && (
          <div className="d-flex align-items-center gap-2">
            <span className="badge bg-primary-subtle text-primary rounded-pill px-3 py-2 small">
              Menampilkan {filteredProducts.length} dari {data.products.length} Produk
            </span>
          </div>
        )}
      </div>

      <AsyncView loading={loading} error={error} onRetry={reload}>
        {data && (
          <>
            {data.meta?.stale && (
              <div className="alert alert-info border-0 rounded-3 shadow-sm d-flex align-items-center gap-2 mb-4">
                <i className="bi bi-info-circle-fill fs-5"></i>
                <span>
                  Daftar produk ditampilkan dari data terakhir yang tersimpan. Stok dan harga mungkin belum yang terbaru.
                </span>
              </div>
            )}

            {/* Panel Pencarian & Filter */}
            <div className="card shadow-sm border-0 rounded-4 mb-4 bg-white">
              <div className="card-body p-3 p-md-4">
                <div className="row g-3">
                  {/* Kolom Pencarian */}
                  <div className="col-12 col-lg-5">
                    <label htmlFor="search-input" className="form-label small fw-semibold text-secondary mb-1">
                      <i className="bi bi-search me-1"></i> Cari Produk
                    </label>
                    <div className="input-group">
                      <span className="input-group-text bg-light border-end-0">
                        <i className="bi bi-search text-muted"></i>
                      </span>
                      <input
                        id="search-input"
                        type="text"
                        className="form-control border-start-0 ps-0"
                        placeholder="Cari nama barang atau deskripsi..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                      {searchTerm && (
                        <button
                          type="button"
                          className="btn btn-outline-secondary border-start-0 border"
                          title="Hapus pencarian"
                          onClick={() => setSearchTerm('')}
                        >
                          <i className="bi bi-x-lg"></i>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Kolom Urutkan */}
                  <div className="col-6 col-md-4 col-lg-3">
                    <label htmlFor="sort-select" className="form-label small fw-semibold text-secondary mb-1">
                      <i className="bi bi-arrow-down-up me-1"></i> Urutkan
                    </label>
                    <select
                      id="sort-select"
                      className="form-select"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                    >
                      <option value="default">Terbaru (Bawaan)</option>
                      <option value="price-asc">Harga: Rendah ke Tinggi</option>
                      <option value="price-desc">Harga: Tinggi ke Rendah</option>
                      <option value="rating-desc">Rating Tertinggi</option>
                      <option value="name-asc">Nama: A - Z</option>
                    </select>
                  </div>

                  {/* Kolom Filter Stok */}
                  <div className="col-6 col-md-4 col-lg-2">
                    <label htmlFor="stock-select" className="form-label small fw-semibold text-secondary mb-1">
                      <i className="bi bi-box me-1"></i> Stok
                    </label>
                    <select
                      id="stock-select"
                      className="form-select"
                      value={stockFilter}
                      onChange={(e) => setStockFilter(e.target.value)}
                    >
                      <option value="all">Semua Stok</option>
                      <option value="in-stock">Tersedia Saja</option>
                    </select>
                  </div>

                  {/* Kolom Filter Rating */}
                  <div className="col-12 col-md-4 col-lg-2">
                    <label htmlFor="rating-select" className="form-label small fw-semibold text-secondary mb-1">
                      <i className="bi bi-star-fill text-warning me-1"></i> Rating
                    </label>
                    <select
                      id="rating-select"
                      className="form-select"
                      value={ratingFilter}
                      onChange={(e) => setRatingFilter(e.target.value)}
                    >
                      <option value="0">Semua Rating</option>
                      <option value="4">★ 4 ke atas</option>
                      <option value="3">★ 3 ke atas</option>
                    </select>
                  </div>
                </div>

                {/* Tombol Reset Filter saat aktif */}
                {isFiltered && (
                  <div className="mt-3 pt-3 border-top d-flex align-items-center justify-content-between flex-wrap gap-2">
                    <span className="small text-muted">
                      <i className="bi bi-funnel-fill text-primary me-1"></i>
                      Filter sedang aktif
                    </span>
                    <button
                      type="button"
                      className="btn btn-outline-danger btn-sm rounded-pill px-3 d-inline-flex align-items-center gap-1"
                      onClick={handleResetFilters}
                    >
                      <i className="bi bi-arrow-counterclockwise"></i>
                      <span>Reset Pencarian & Filter</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Tampilan Grid Produk atau State Kosong */}
            {filteredProducts.length > 0 ? (
              <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 g-4">
                {filteredProducts.map((product) => (
                  <div key={product.id} className="col">
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="card shadow-sm border-0 rounded-4 text-center py-5 my-3">
                <div className="card-body">
                  <i className="bi bi-search display-1 text-secondary opacity-50 mb-3 d-block"></i>
                  <h4 className="fw-bold text-dark">Produk Tidak Ditemukan</h4>
                  <p className="text-muted small mb-4">
                    Tidak ada produk yang cocok dengan kata kunci{' '}
                    {searchTerm && <strong>"{searchTerm}"</strong>} atau kombinasi filter saat ini.
                  </p>
                  <button
                    type="button"
                    className="btn btn-primary px-4 py-2 rounded-pill d-inline-flex align-items-center gap-2"
                    onClick={handleResetFilters}
                  >
                    <i className="bi bi-arrow-counterclockwise"></i>
                    <span>Tampilkan Semua Produk</span>
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </AsyncView>
    </section>
  )
}
