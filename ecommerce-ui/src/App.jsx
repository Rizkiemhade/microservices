// src/App.jsx
// Kerangka aplikasi: navigasi dan peta halaman (routes) dengan Bootstrap 5.

import { Route, Routes } from 'react-router-dom'
import AuthProvider from './auth/AuthProvider'
import Navbar from './components/Navbar'
import RequireAuth from './components/RequireAuth'
import CartPage from './pages/CartPage'
import LoginPage from './pages/LoginPage'
import ProductDetailPage from './pages/ProductDetailPage'
import ProductListPage from './pages/ProductListPage'

const CURRENT_YEAR = new Date().getFullYear()

export default function App() {
  return (
    <AuthProvider>
      <div className="d-flex flex-column min-vh-100">
        <Navbar />

        <main className="container flex-grow-1 pb-5">
          <Routes>
            <Route path="/" element={<ProductListPage />} />
            <Route path="/products/:id" element={<ProductDetailPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route
              path="/cart"
              element={
                <RequireAuth>
                  <CartPage />
                </RequireAuth>
              }
            />
            <Route
              path="*"
              element={
                <div className="text-center py-5">
                  <i className="bi bi-geo-alt-fill text-muted display-4 mb-3 d-block"></i>
                  <h3 className="fw-bold">404 - Halaman Tidak Ditemukan</h3>
                  <p className="text-muted">Halaman yang Anda tuju tidak tersedia.</p>
                </div>
              }
            />
          </Routes>
        </main>

        <footer className="bg-white border-top py-4 mt-auto">
          <div className="container text-center text-muted small">
            <span>&copy; {CURRENT_YEAR} Toko Online Microservices Demo. Dibangun dengan React & Bootstrap 5.</span>
          </div>
        </footer>
      </div>
    </AuthProvider>
  )
}
