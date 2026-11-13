// src/pages/ProductListPage.jsx
// Halaman daftar produk: data produk dari product-service, rating dari review-service.

import { getProductsWithRating } from '../api/aggregate'
import AsyncView from '../components/AsyncView'
import ProductCard from '../components/ProductCard'
import { useAsync } from '../hooks/useAsync'

export default function ProductListPage() {
  const { loading, data, error, reload } = useAsync(getProductsWithRating)

  return (
    <section>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-4 pb-2 border-bottom">
        <div>
          <h1 className="h3 fw-bold mb-1">Daftar Produk</h1>
          <p className="text-muted mb-0 small">
            Pilihan produk berkualitas tinggi yang tersedia di etalase kami
          </p>
        </div>
        {data && (
          <span className="badge bg-secondary-subtle text-secondary-emphasis rounded-pill px-3 py-2 small">
            {data.length} Produk Tersedia
          </span>
        )}
      </div>

      <AsyncView loading={loading} error={error} onRetry={reload}>
        {data && (
          <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 g-4">
            {data.map((product) => (
              <div key={product.id} className="col">
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        )}
      </AsyncView>
    </section>
  )
}
