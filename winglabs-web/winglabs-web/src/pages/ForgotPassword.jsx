import { useState } from 'react'
import { Link } from 'react-router-dom'
import { auth } from '../api/api'
import { useDocumentTitle } from '../hooks'
import { LOGIN_PATH } from '../config'

export default function ForgotPassword() {
  useDocumentTitle('Forgot password')
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    const normalizedEmail = email.trim()
    if (!normalizedEmail) return setError('Enter your email address.')

    setBusy(true)
    setError('')
    setSent(false)
    try {
      await auth.forgotPassword(normalizedEmail)
      setSent(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-wrap">
      <form className="auth-card" onSubmit={submit}>
        <div className="brand">Wing<span>Labs</span></div>
        <p className="muted">Enter your email and we’ll send password reset instructions.</p>
        {error && <div className="alert alert-error" role="alert">{error}</div>}
        {sent && (
          <div className="alert alert-ok" role="status">
            If an account exists for that email, password reset instructions have been sent.
          </div>
        )}

        <div className="field">
          <label htmlFor="forgot-email">Email</label>
          <input
            id="forgot-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>

        <button className="btn btn-block" style={{ marginTop: '1.25rem' }} disabled={busy}>
          {busy ? 'Sending…' : 'Send reset instructions'}
        </button>

        <p className="muted small" style={{ marginTop: '1rem', textAlign: 'center' }}>
          <Link to={LOGIN_PATH}>Back to log in</Link>
        </p>
      </form>
    </div>
  )
}
