import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { certificates } from '../api/api'
import { useAsync, useDocumentTitle } from '../hooks'
import { Async } from '../components/ui'

// Public page: anyone with a certificate ID can check that it is real.
export default function VerifyCertificate() {
  useDocumentTitle('Verify certificate')
  const { code } = useParams()
  const navigate = useNavigate()
  const [input, setInput] = useState(code || '')
  const state = useAsync(() => (code ? certificates.verify(code) : Promise.resolve(null)), [code])

  return (
    <div className="auth-wrap">
      <div className="auth-card" style={{ maxWidth: 520 }}>
        <div className="brand">Wing<span>Labs</span></div>
        <h2>Verify a certificate</h2>
        <form className="row" onSubmit={(e) => { e.preventDefault(); if (input.trim()) navigate(`/verify/${input.trim().toUpperCase()}`) }}>
          <input style={{ flex: 1 }} placeholder="WL-XXXX-XXXX-XXXX" value={input} onChange={(e) => setInput(e.target.value)} aria-label="Certificate ID" />
          <button className="btn">Check</button>
        </form>
        {code && (
          <div style={{ marginTop: '1rem' }}>
            {state.loading && !state.data ? <p className="muted">Checking…</p> : (
              <Async state={state}>{(v) => v.valid ? (
                <div className="alert alert-ok" style={{ display: 'block' }}>
                  <strong>Valid certificate</strong>
                  <p style={{ margin: '.4rem 0 0' }}>{v.recipient_name} completed <strong>{v.course_title}</strong>
                    {v.issued_at && <> on {new Date(v.issued_at).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}</>}.</p>
                </div>
              ) : <div className="alert alert-error">No certificate was found with the ID {v.code}.</div>}</Async>
            )}
          </div>
        )}
        <p className="small" style={{ marginTop: '1.25rem' }}><Link to="/">Back to WingLabs</Link></p>
      </div>
    </div>
  )
}
