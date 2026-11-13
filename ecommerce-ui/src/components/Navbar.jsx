// src/components/Navbar.jsx
// Menu navigasi dan pemilih user dengan gaya Bootstrap 5.

import { NavLink } from 'react-router-dom'

const USERS = [1, 2, 3, 4, 5]

export default function Navbar({ userId, onUserChange }) {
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

        <div className="d-flex align-items-center gap-2 bg-light px-3 py-1 rounded-pill border">
          <i className="bi bi-person-circle text-secondary fs-5"></i>
          <label htmlFor="user-select" className="small text-muted fw-semibold me-1 mb-0">
            User ID:
          </label>
          <select
            id="user-select"
            className="form-select form-select-sm border-0 bg-transparent fw-bold text-dark py-0 pe-4"
            style={{ width: 'auto', cursor: 'pointer' }}
            value={userId}
            onChange={(e) => onUserChange(Number(e.target.value))}
          >
            {USERS.map((id) => (
              <option key={id} value={id}>
                User {id}
              </option>
            ))}
          </select>
        </div>
      </div>
    </header>
  )
}
