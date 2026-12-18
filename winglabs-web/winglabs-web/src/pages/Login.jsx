import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useDocumentTitle } from '../hooks'
import GoogleSignInButton from '../components/GoogleSignInButton'
import { FORGOT_PASSWORD_PATH, HOME_PATH, REGISTER_PATH } from '../config'

export default function Login() {
  useDocumentTitle('Log in')
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true); setError('')
    try {
      await login({ email: form.email.trim(), password: form.password })
      navigate(location.state?.from || HOME_PATH, { replace: true })
    } catch (err) {
      setError(err.message)
    } finally { setBusy(false) }
  }

  return (
    <div
      className="auth-wrap"
      style={{ position: 'relative', overflow: 'hidden' }}
    >
      {/* 1. Subtle technical grid */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          opacity: 0.06,
          backgroundImage:
            'linear-gradient(to right, #38bdf8 1px, transparent 1px), linear-gradient(to bottom, #38bdf8 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* 2. Soft ambient glow (top-left cyan & bottom-right indigo) */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: '-15%',
          left: '-10%',
          width: '45vw',
          height: '45vw',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(56, 189, 248, 0.14) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          bottom: '-20%',
          right: '-10%',
          width: '50vw',
          height: '50vw',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(99, 102, 241, 0.14) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />

      {/* 3. Minimal airflow curves, subtle corner crosshairs & faint wing outline */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
        }}
      >
        <defs>
          <linearGradient id="wlFlow1" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0" />
            <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="wlFlow2" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#6366f1" stopOpacity="0" />
            <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Smooth aerodynamic airflow lines */}
        <path
          d="M -60 220 C 260 320, 420 120, 820 260 S 1220 420, 1520 180"
          fill="none"
          stroke="url(#wlFlow1)"
          strokeWidth="1.5"
        />
        <path
          d="M -60 720 C 280 580, 520 760, 920 580 S 1280 460, 1520 660"
          fill="none"
          stroke="url(#wlFlow2)"
          strokeWidth="1.5"
        />

        {/* Single faint dashed flight path */}
        <polyline
          points="140,140 340,260 520,210"
          fill="none"
          stroke="#38bdf8"
          strokeWidth="1"
          strokeDasharray="4 6"
          strokeOpacity="0.22"
        />
        <circle cx="140" cy="140" r="2.5" fill="#38bdf8" fillOpacity="0.4" />
        <circle cx="340" cy="260" r="2.5" fill="#38bdf8" fillOpacity="0.4" />
        <circle cx="520" cy="210" r="2.5" fill="#38bdf8" fillOpacity="0.4" />

        {/* Subtle minimalist wing silhouette peeking top-right behind the card */}
        <path
          d="M 835 305 C 885 275, 925 235, 955 190 C 930 230, 895 268, 860 295 C 895 278, 922 258, 945 232 C 918 268, 888 292, 855 312 C 882 302, 905 288, 922 272 C 895 302, 865 322, 835 335"
          fill="none"
          stroke="#38bdf8"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeOpacity="0.25"
        />

        {/* Corner crosshairs */}
        <path d="M 90 80 L 120 80 M 105 65 L 105 95" stroke="#38bdf8" strokeWidth="1" strokeOpacity="0.25" />
        <path d="M 1320 810 L 1350 810 M 1335 795 L 1335 825" stroke="#6366f1" strokeWidth="1" strokeOpacity="0.25" />
      </svg>

      {/* Login Card */}
      <form
        className="auth-card login-card"
        onSubmit={submit}
        style={{ position: 'relative', zIndex: 1 }}
      >
        <div className="brand">Wing<span>Labs</span></div>
        <p className="muted">Welcome back. Log in to continue learning.</p>
        <div className="login-error-slot" aria-live="polite">
          {error && <div className="alert alert-error login-alert" role="alert">{error}</div>}
        </div>

        <div className="field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>

        <div className="field">
          <label htmlFor="password">Password</label>
          <div style={{ position: 'relative' }}>
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              style={{ width: '100%', paddingRight: '2.6rem' }}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              title={showPassword ? 'Hide password' : 'Show password'}
              style={{
                position: 'absolute',
                right: '0.6rem',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                padding: '0.25rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#64748b',
              }}
            >
              {showPassword ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                  <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>
        </div>

        <div className="row row-between" style={{ marginTop: '.65rem' }}>
          <Link className="small" to={FORGOT_PASSWORD_PATH}>Forgot password?</Link>
        </div>

        <button className="btn btn-block login-submit" style={{ marginTop: '1.25rem' }} disabled={busy}>
          {busy ? 'Logging in…' : 'Log in'}
        </button>

        <div style={{ margin: '1rem 0' }}>
          <GoogleSignInButton onError={setError} />
        </div>

        <p className="muted small" style={{ marginTop: '1rem', textAlign: 'center' }}>
          New here? <Link to={REGISTER_PATH}>Create an account</Link>
        </p>
      </form>
    </div>
  )
}