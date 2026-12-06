// src/pages/LoginPage.jsx
// Halaman login: username dan password, lalu kembali ke halaman yang tadi dituju.

import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { describeError } from '../utils/format'

export default function LoginPage() {
  const { user, notice, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from ?? '/'

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  // Sudah login: tidak perlu melihat halaman ini.
  if (user) return <Navigate to={from} replace />

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)

    try {
      await login(username, password)
      navigate(from, { replace: true })
    } catch (err) {
      setError(err)
      setSubmitting(false)
    }
  }

  return (
    <section className="row justify-content-center py-4">
      <div className="col-12 col-sm-9 col-md-7 col-lg-5">
        <div className="card shadow-sm border-0 rounded-4">
          <div className="card-body p-4 p-md-5">
            <div className="text-center mb-4">
              <div
                className="d-inline-flex align-items-center justify-content-center bg-primary-subtle text-primary rounded-circle mb-3"
                style={{ width: '56px', height: '56px' }}
              >
                <i className="bi bi-person-lock fs-3"></i>
              </div>
              <h1 className="h3 fw-bold mb-1">Masuk</h1>
              <p className="text-muted small mb-0">Masuk ke akun Anda untuk berbelanja dan memberi ulasan</p>
            </div>

            {notice && (
              <div className="alert alert-info border-0 rounded-3 small d-flex align-items-center gap-2 mb-3">
                <i className="bi bi-info-circle-fill"></i>
                <span>{notice}</span>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="login-username" className="form-label small fw-semibold text-secondary">
                  Username
                </label>
                <input
                  id="login-username"
                  className="form-control"
                  value={username}
                  autoComplete="username"
                  placeholder="Masukkan username"
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>

              <div className="mb-4">
                <label htmlFor="login-password" className="form-label small fw-semibold text-secondary">
                  Password
                </label>
                <input
                  id="login-password"
                  className="form-control"
                  type="password"
                  value={password}
                  autoComplete="current-password"
                  placeholder="Masukkan password"
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              {error && (
                <div className="alert alert-danger border-0 rounded-3 small py-2 px-3 d-flex align-items-center gap-2 mb-3">
                  <i className="bi bi-exclamation-circle-fill"></i>
                  <span>{describeError(error)}</span>
                </div>
              )}

              <button
                type="submit"
                className="btn btn-primary w-100 rounded-pill py-2 fw-semibold d-flex align-items-center justify-content-center gap-2"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                    <span>Memeriksa...</span>
                  </>
                ) : (
                  <>
                    <i className="bi bi-box-arrow-in-right"></i>
                    <span>Masuk</span>
                  </>
                )}
              </button>
            </form>

            <div className="mt-4 pt-3 border-top text-center">
              <p className="text-muted small mb-0">
                Akun contoh: <strong>budi</strong>, <strong>siti</strong>, atau <strong>admin</strong>. Password:{' '}
                <code>rahasia123</code>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
