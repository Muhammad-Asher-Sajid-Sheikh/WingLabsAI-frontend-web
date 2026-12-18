import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { certificates, courses } from '../api/api'
import { useAsync, useDocumentTitle } from '../hooks'
import { Async, Empty, ErrorBox, PageHeader } from '../components/ui'
import Icon from '../components/Icon'

const CopyIcon = () => (
  <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
)

const CheckIcon = () => (
  <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
)

const ArrowRightIcon = () => (
  <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
)

export default function Certificates() {
  useDocumentTitle('Certificates')
  const [params] = useSearchParams()
  const mine = useAsync(() => certificates.list(), [])
  const all = useAsync(() => courses.list(), [])
  const [busy, setBusy] = useState('')
  const [copied, setCopied] = useState('')
  const [error, setError] = useState(null)

  const download = async (code) => {
    setBusy(code); setError(null)
    try {
      const blob = await certificates.pdf(code)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url; a.download = `certificate-${code}.pdf`; a.click()
      setTimeout(() => URL.revokeObjectURL(url), 2000)
    } catch (e) { setError(e) } finally { setBusy('') }
  }

  const claim = async (slug) => {
    setBusy(slug); setError(null)
    try { await certificates.issue(slug); await mine.reload() } catch (e) { setError(e) } finally { setBusy('') }
  }

  const copyId = async (code) => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(code)
      setTimeout(() => setCopied(''), 1800)
    } catch { /* ignore clipboard errors */ }
  }

  const issuedList = mine.data || []
  const issuedSlugs = new Set(issuedList.map((c) => c.course_slug))
  const finished = (all.data || []).filter((c) => c.progress_percent === 100 && !issuedSlugs.has(c.slug))
  const inProgress = (all.data || []).filter((c) => c.progress_percent < 100 && c.completed_pages > 0)
  const wanted = params.get('course')

  return (
    <>
      <PageHeader
        title="Certificates"
        subtitle="Finish every page of a course to earn its verified certificate."
      />

      {error && <ErrorBox error={error} />}

      <div className="stack" style={{ maxWidth: 1320, gap: '1.75rem' }}>
        {/* Compact summary pills */}
        <div className="row" style={{ gap: '.6rem', flexWrap: 'wrap' }}>
          <span
            className="pill green"
            style={{ fontSize: '.82rem', padding: '.3rem .8rem', fontWeight: 600 }}
          >
            <Icon name="award" size={14} /> {issuedList.length} Earned
          </span>
          <span
            className="pill blue"
            style={{ fontSize: '.82rem', padding: '.3rem .8rem', fontWeight: 600 }}
          >
            {inProgress.length} In progress
          </span>
          {finished.length > 0 && (
            <span
              className="pill"
              style={{
                fontSize: '.82rem',
                padding: '.3rem .8rem',
                fontWeight: 600,
                color: '#fde68a',
                borderColor: 'rgba(251, 191, 36, 0.4)',
                background: 'rgba(251, 191, 36, 0.1)',
              }}
            >
              {finished.length} Ready to claim
            </span>
          )}
        </div>

        {/* Ready to claim */}
        <Async state={all}>{() => finished.length > 0 && (
          <section className="stack" style={{ gap: '.85rem' }}>
            <h2 style={{ margin: 0 }}>Ready to claim</h2>
            {finished.map((c) => (
              <div
                key={c.slug}
                className="card row row-between"
                style={{
                  padding: '1.15rem 1.35rem',
                  borderColor: c.slug === wanted ? 'rgba(31, 169, 113, 0.7)' : 'rgba(31, 169, 113, 0.4)',
                  background: 'linear-gradient(90deg, rgba(31, 169, 113, 0.14) 0%, var(--card) 100%)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '.9rem' }}>
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 12,
                      background: 'rgba(31, 169, 113, 0.2)',
                      border: '1px solid rgba(31, 169, 113, 0.45)',
                      color: '#5fe0aa',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Icon name="award" size={20} />
                  </div>
                  <div>
                    <strong style={{ fontSize: '1.02rem' }}>{c.title}</strong>
                    <div className="muted small">All {c.total_pages} pages completed · Ready to issue</div>
                  </div>
                </div>
                <button className="btn" disabled={busy === c.slug} onClick={() => claim(c.slug)}>
                  {busy === c.slug ? 'Issuing…' : 'Get certificate'}
                </button>
              </div>
            ))}
          </section>
        )}</Async>

        {/* My certificates */}
        <section className="stack" style={{ gap: '.85rem' }}>
          <h2 style={{ margin: 0 }}>My certificates</h2>
          <Async state={mine}>{(list) => list.length === 0 ? (
            <Empty
              title="No certificates yet"
              text="Complete a course to earn your first one."
              to="/courses"
              cta="Browse courses"
            />
          ) : (
            <div className="stack" style={{ gap: '1rem' }}>
              {list.map((c) => {
                const issuedDate = new Date(c.issued_at).toLocaleDateString(undefined, {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })
                const isCopied = copied === c.code

                return (
                  <div
                    key={c.id}
                    className="card"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '1.25rem',
                      flexWrap: 'wrap',
                      padding: '1.35rem 1.5rem',
                      borderColor: 'rgba(31, 169, 113, 0.4)',
                      background: 'linear-gradient(90deg, rgba(31, 169, 113, 0.1) 0%, var(--card) 55%)',
                    }}
                  >
                    {/* Left: Seal + Title + Metadata */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.1rem', minWidth: 260 }}>
                      <div
                        style={{
                          width: 48,
                          height: 48,
                          borderRadius: '50%',
                          background: 'rgba(31, 169, 113, 0.16)',
                          border: '1px solid rgba(31, 169, 113, 0.4)',
                          color: '#5fe0aa',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <Icon name="award" size={22} />
                      </div>

                      <div className="stack" style={{ gap: '.3rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '.6rem', flexWrap: 'wrap' }}>
                          <h3 style={{ margin: 0, fontSize: '1.18rem', lineHeight: 1.2 }}>
                            {c.course_title}
                          </h3>
                          <span
                            className="pill green"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '.3rem', fontSize: '.72rem', padding: '.15rem .55rem' }}
                          >
                            <CheckIcon /> Completed
                          </span>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '.75rem', flexWrap: 'wrap' }}>
                          <span className="muted small">Issued {issuedDate}</span>
                          <button
                            type="button"
                            onClick={() => copyId(c.code)}
                            title="Copy certificate ID"
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '.4rem',
                              padding: '.18rem .55rem',
                              borderRadius: 6,
                              border: '1px solid rgba(255, 255, 255, 0.1)',
                              background: 'rgba(10, 14, 31, 0.55)',
                              color: isCopied ? '#5fe0aa' : '#9cc4ff',
                              fontFamily: 'monospace',
                              fontSize: '.74rem',
                              cursor: 'pointer',
                            }}
                          >
                            <span>{isCopied ? 'Copied!' : c.code}</span>
                            {isCopied ? <CheckIcon /> : <CopyIcon />}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Right: Actions */}
                    <div className="row" style={{ gap: '.6rem', flexShrink: 0 }}>
                      <button
                        className="btn"
                        style={{ paddingLeft: '1.15rem', paddingRight: '1.15rem' }}
                        disabled={busy === c.code}
                        onClick={() => download(c.code)}
                      >
                        <Icon name="download" size={16} />
                        {busy === c.code ? 'Preparing…' : 'Download PDF'}
                      </button>
                      <Link
                        className="btn btn-ghost"
                        style={{ paddingLeft: '1.1rem', paddingRight: '1.1rem' }}
                        to={`/verify/${c.code}`}
                      >
                        Verify
                      </Link>
                    </div>
                  </div>
                )
              })}
            </div>
          )}</Async>
        </section>

        {/* In progress */}
        <Async state={all}>{() => inProgress.length > 0 && (
          <section className="stack" style={{ gap: '.85rem' }}>
            <h2 style={{ margin: 0 }}>In progress</h2>
            <div className="stack" style={{ gap: '.75rem' }}>
              {inProgress.map((c) => {
                const pct = Math.max(0, Math.min(100, Number(c.progress_percent) || 0))
                return (
                  <Link
                    key={c.slug}
                    to={`/courses/${c.slug}`}
                    className="card card-link stack"
                    style={{
                      gap: '.75rem',
                      padding: '1.1rem 1.35rem',
                      textDecoration: 'none',
                    }}
                  >
                    <div className="row row-between" style={{ gap: '.75rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '.7rem', minWidth: 0 }}>
                        <strong style={{ fontSize: '1rem' }}>{c.title}</strong>
                        <span className="pill blue" style={{ fontSize: '.72rem', padding: '.12rem .55rem', fontWeight: 600 }}>
                          {pct}%
                        </span>
                      </div>
                      <div className="row" style={{ gap: '.85rem', flexShrink: 0 }}>
                        <span className="muted small">{c.completed_pages}/{c.total_pages} pages</span>
                        <span
                          className="small"
                          style={{ color: '#9cc4ff', display: 'inline-flex', alignItems: 'center', gap: '.25rem', fontWeight: 500 }}
                        >
                          Continue <ArrowRightIcon />
                        </span>
                      </div>
                    </div>

                    {/* Clean blue progress bar */}
                    <div
                      style={{
                        height: 6,
                        borderRadius: 999,
                        background: 'rgba(255, 255, 255, 0.08)',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          width: `${pct}%`,
                          height: '100%',
                          borderRadius: 999,
                          background: 'linear-gradient(90deg, #2b7bff, #60a5fa)',
                          transition: 'width .4s ease',
                        }}
                      />
                    </div>
                  </Link>
                )
              })}
            </div>
          </section>
        )}</Async>
      </div>
    </>
  )
}