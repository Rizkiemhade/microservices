// src/components/Navbar.jsx
// Menu navigasi, nama user yang sedang login, dan tombol keluar dengan gaya Bootstrap 5.

import { NavLink } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()

  return (
    <header className="navbar navbar-expand bg-white border-bottom shadow-sm sticky-top app-navbar py-2 mb-4">
      <div className="container">
        <NavLink to="/" className="navbar-brand d-flex align-items-center gap-2 fw-bold text-primary">
          <i className="bi bi-shop fs-4"></i>
          <span>Toko Online</span>
        </NavLink>

        <nav className="navbar-nav me-auto ms-3 d-flex gap-2">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-link d-flex align-items-center gap-1 ${isActive ? 'active' : ''}`}
          >
            <i className="bi bi-grid"></i>
            <span>Produk</span>
          </NavLink>
          <NavLink
            to="/cart"
            className={({ isActive }) => `nav-link d-flex align-items-center gap-1 ${isActive ? 'active' : ''}`}
          >
            <i className="bi bi-cart3"></i>
            <span>Keranjang</span>
          </NavLink>
        </nav>

        {user ? (
          <div className="d-flex align-items-center gap-3">
            <div className="d-flex align-items-center gap-2 bg-light px-3 py-1 rounded-pill border">
              <i className="bi bi-person-circle text-primary fs-5"></i>
              <span className="small fw-semibold text-dark">
                {user.name}
                {user.role === 'admin' && (
                  <span className="badge bg-primary-subtle text-primary rounded-pill ms-1">admin</span>
                )}
              </span>
            </div>
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm rounded-pill px-3 d-inline-flex align-items-center gap-1"
              onClick={logout}
            >
              <i className="bi bi-box-arrow-right"></i>
              <span>Keluar</span>
            </button>
          </div>
        ) : (
          <NavLink
            to="/login"
            className="btn btn-primary btn-sm rounded-pill px-3 d-inline-flex align-items-center gap-1"
          >
            <i className="bi bi-box-arrow-in-right"></i>
            <span>Masuk</span>
          </NavLink>
        )}
      </div>
    </header>
  )
}
