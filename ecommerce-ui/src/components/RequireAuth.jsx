// src/components/RequireAuth.jsx
// Penjaga halaman: yang belum login diarahkan ke halaman login.

import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

export default function RequireAuth({ children }) {
  const { user, ready } = useAuth()
  const location = useLocation()

  if (!ready) {
    return (
      <div className="d-flex flex-column align-items-center justify-content-center py-5">
        <div className="spinner-border text-primary mb-3" role="status" style={{ width: '2.5rem', height: '2.5rem' }}>
          <span className="visually-hidden">Memuat...</span>
        </div>
        <p className="text-muted fw-medium mb-0">Memuat...</p>
      </div>
    )
  }

  // state.from menyimpan halaman yang tadi dituju, supaya setelah login kita kembali ke sana.
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />

  return children
}
