import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { GOOGLE_CLIENT_ID, GOOGLE_SCRIPT_URL, HOME_PATH } from '../config'

let googleScriptPromise

function loadGoogleScript() {
  if (window.google?.accounts?.id) return Promise.resolve(window.google)
  if (googleScriptPromise) return googleScriptPromise

  googleScriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${GOOGLE_SCRIPT_URL}"]`)
    const script = existing || document.createElement('script')
    if (!existing) {
      script.src = GOOGLE_SCRIPT_URL
      script.async = true
      script.defer = true
      document.head.appendChild(script)
    }
    script.addEventListener('load', () => resolve(window.google), { once: true })
    script.addEventListener('error', () => reject(new Error('Could not load Google sign-in.')), { once: true })
  })

  return googleScriptPromise
}

export default function GoogleSignInButton({ onError }) {
  const containerRef = useRef(null)
  const { loginWithGoogle } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [busy, setBusy] = useState(false)
  const [missingConfig, setMissingConfig] = useState(!GOOGLE_CLIENT_ID)

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return
    let active = true

    loadGoogleScript()
      .then((google) => {
        if (!active || !containerRef.current) return
        google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: async ({ credential }) => {
            setBusy(true)
            try {
              await loginWithGoogle(credential)
              navigate(location.state?.from || HOME_PATH, { replace: true })
            } catch (error) {
              onError?.(error.message || 'Google sign-in failed.')
            } finally {
              setBusy(false)
            }
          },
        })
        google.accounts.id.renderButton(containerRef.current, {
          type: 'standard',
          text: 'continue_with',
          theme: 'outline',
          size: 'large',
          width: 356,
        })
      })
      .catch((error) => {
        if (active) onError?.(error.message)
      })

    return () => { active = false }
  }, [loginWithGoogle, location.state, navigate, onError])

  if (missingConfig) {
    return (
      <div className="google-signin-slot google-signin-missing">
        <button type="button" className="btn btn-ghost btn-block" disabled>
          Continue with Google
        </button>
        <div className="google-config-alert-slot">
          <div className="alert alert-error login-alert" role="alert">
            Google sign-in is not configured. Set VITE_GOOGLE_CLIENT_ID.
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="google-signin-slot">
      <p className="muted small google-status-slot" role="status" aria-live="polite">
        {busy ? 'Signing in with Google…' : ''}
      </p>
      <div
        ref={containerRef}
        className="google-button-slot"
        style={{ display: 'flex', justifyContent: 'center', width: '100%' }}
      />
    </div>
  )
}
