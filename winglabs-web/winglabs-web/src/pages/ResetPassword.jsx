import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { auth } from '../api/api'
import { useDocumentTitle } from '../hooks'
import {
  LOGIN_PATH,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  RESET_TOKEN_QUERY_PARAM,
} from '../config'

export default function ResetPassword() {
  useDocumentTitle('Reset password')
  const location = useLocation()
  const token = new URLSearchParams(location.search).get(RESET_TOKEN_QUERY_PARAM) || ''
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess(false)

    if (!token) return setError('This password reset link is missing its reset token.')
    if (password.length < PASSWORD_MIN_LENGTH) {
      return setError(`Password must be at least ${PASSWORD_MIN_LENGTH} characters.`)
    }
    if (password !== confirmPassword) return setError('Passwords do not match.')

    setBusy(true)
    try {
      await auth.resetPassword(token, password)
      setPassword('')
      setConfirmPassword('')
      setSuccess(true)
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
        <p className="muted">Choose a new password for your account.</p>
        {error && <div className="alert alert-error" role="alert">{error}</div>}
        {success && (
          <div className="alert alert-ok" role="status">
            Your password has been reset.
          </div>
        )}

        <div className="field">
          <label htmlFor="reset-password">New password</label>
          <input
            id="reset-password"
            type="password"
            autoComplete="new-password"
            required
            minLength={PASSWORD_MIN_LENGTH}
            maxLength={PASSWORD_MAX_LENGTH}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="reset-confirm-password">Confirm new password</label>
          <input
            id="reset-confirm-password"
            type="password"
            autoComplete="new-password"
            required
            minLength={PASSWORD_MIN_LENGTH}
            maxLength={PASSWORD_MAX_LENGTH}
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
          />
        </div>

        <button className="btn btn-block" style={{ marginTop: '1.25rem' }} disabled={busy}>
          {busy ? 'Resetting…' : 'Reset password'}
        </button>

        <p className="muted small" style={{ marginTop: '1rem', textAlign: 'center' }}>
          <Link to={LOGIN_PATH}>Back to log in</Link>
        </p>
      </form>
    </div>
  )
}
