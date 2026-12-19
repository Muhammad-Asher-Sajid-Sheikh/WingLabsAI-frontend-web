import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { courses, projects } from '../api/api'
import { useAuth } from '../context/AuthContext'
import { useAsync, useDocumentTitle } from '../hooks'
import { Async, Empty, ErrorBox, PageHeader } from '../components/ui'
import Markdown from '../components/Markdown'

const iconProps = (size = 15) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  style: { flexShrink: 0 },
})

const Icons = {
  Book: ({ size = 15 }) => (
    <svg {...iconProps(size)}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>
  ),
  ChevronDown: ({ size = 15 }) => (
    <svg {...iconProps(size)}><polyline points="6 9 12 15 18 9" /></svg>
  ),
  Rocket: ({ size = 16 }) => (
    <svg {...iconProps(size)}><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" /><path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" /><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" /><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" /></svg>
  ),
  Gauge: ({ size = 13 }) => (
    <svg {...iconProps(size)}><path d="M12 14l4-4" /><path d="M3.34 19a10 10 0 1 1 17.32 0" /></svg>
  ),
  ClipboardCheck: ({ size = 16 }) => (
    <svg {...iconProps(size)}><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /><rect x="8" y="2" width="8" height="4" rx="1" ry="1" /><path d="M9 14l2 2 4-4" /></svg>
  ),
  Send: ({ size = 15 }) => (
    <svg {...iconProps(size)}><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>
  ),
  Link: ({ size = 14 }) => (
    <svg {...iconProps(size)}><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" /></svg>
  ),
  History: ({ size = 16 }) => (
    <svg {...iconProps(size)}><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /><path d="M12 7v5l4 2" /></svg>
  ),
  CheckCircle: ({ size = 13 }) => (
    <svg {...iconProps(size)}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
  ),
  AlertCircle: ({ size = 13 }) => (
    <svg {...iconProps(size)}><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
  ),
  XCircle: ({ size = 13 }) => (
    <svg {...iconProps(size)}><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></svg>
  ),
  Refresh: ({ size = 13 }) => (
    <svg {...iconProps(size)}><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></svg>
  ),
}

function CourseSelect({ courses: all, value, onChange }) {
  return (
    <div style={{ position: 'relative', maxWidth: 360, width: '100%' }}>
      <span
        style={{
          position: 'absolute',
          left: '.85rem',
          top: '50%',
          transform: 'translateY(-50%)',
          color: '#60a5fa',
          pointerEvents: 'none',
          display: 'inline-flex',
        }}
      >
        <Icons.Book size={16} />
      </span>
      <select
        value={value}
        onChange={onChange}
        aria-label="Course"
        style={{
          width: '100%',
          appearance: 'none',
          WebkitAppearance: 'none',
          padding: '.68rem 2.4rem .68rem 2.5rem',
          borderRadius: 10,
          background: 'linear-gradient(90deg, rgba(43, 123, 255, 0.14) 0%, rgba(20, 29, 54, 0.9) 100%)',
          border: '1px solid rgba(96, 165, 250, 0.42)',
          color: 'var(--text)',
          colorScheme: 'dark',
          fontSize: '.92rem',
          fontWeight: 500,
          cursor: 'pointer',
          transition: 'border-color .15s, box-shadow .15s',
        }}
      >
        {all.map((c) => (
          <option
            key={c.slug}
            value={c.slug}
            style={{ backgroundColor: '#141d36', color: '#eef1fb' }}
          >
            {c.title}
          </option>
        ))}
      </select>
      <span
        style={{
          position: 'absolute',
          right: '.8rem',
          top: '50%',
          transform: 'translateY(-50%)',
          color: '#9cc4ff',
          pointerEvents: 'none',
          display: 'inline-flex',
        }}
      >
        <Icons.ChevronDown size={16} />
      </span>
    </div>
  )
}

function Project({ project }) {
  const { refresh } = useAuth()
  const subs = useAsync(() => projects.submissions(project.id), [project.id])
  const [notes, setNotes] = useState('')
  const [repo, setRepo] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [latest, setLatest] = useState(null)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true); setError(null)
    try {
      const res = await projects.submit(project.id, { notes: notes.trim(), repo_url: repo.trim() || null })
      setLatest(res); setNotes(''); setRepo('')
      subs.reload(); refresh().catch(() => {})
    } catch (err) { setError(err) } finally { setBusy(false) }
  }
  const retry = async (id) => {
    setBusy(true); setError(null)
    try { setLatest(await projects.review(id)); subs.reload(); refresh().catch(() => {}) } catch (err) { setError(err) } finally { setBusy(false) }
  }

  return (
    <div className="stack" style={{ gap: '1.25rem' }}>
      {/* Project Brief Card */}
      <div
        className="card"
        style={{
          padding: '1.5rem',
          borderColor: 'rgba(96, 165, 250, 0.3)',
          background: 'linear-gradient(180deg, rgba(43, 123, 255, 0.08) 0%, var(--card) 38%)',
        }}
      >
        <div
          className="row row-between"
          style={{
            alignItems: 'center',
            gap: '1rem',
            paddingBottom: '1rem',
            marginBottom: '1rem',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '.75rem' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 38,
                height: 38,
                borderRadius: 10,
                background: 'rgba(43, 123, 255, 0.2)',
                color: '#60a5fa',
                border: '1px solid rgba(96, 165, 250, 0.45)',
                boxShadow: '0 0 18px rgba(96, 165, 250, 0.18)',
              }}
            >
              <Icons.Rocket size={18} />
            </span>
            <h2 style={{ margin: 0 }}>{project.title}</h2>
          </div>
          <span
            className="pill"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '.35rem',
              color: '#f5b942',
              background: 'rgba(245, 185, 66, 0.12)',
              borderColor: 'rgba(245, 185, 66, 0.38)',
              fontWeight: 600,
            }}
          >
            <Icons.Gauge size={13} />
            Difficulty {project.difficulty}
          </span>
        </div>

        <Markdown>{project.brief}</Markdown>

        {project.rubric?.length > 0 && (
          <div
            style={{
              marginTop: '1.35rem',
              padding: '1.1rem 1.2rem',
              borderRadius: 12,
              background: 'rgba(10, 14, 31, 0.45)',
              border: '1px solid rgba(31, 169, 113, 0.25)',
            }}
          >
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '.5rem', margin: '0 0 .75rem', fontSize: '1rem' }}>
              <span style={{ color: '#5fe0aa', display: 'inline-flex' }}><Icons.ClipboardCheck size={17} /></span>
              How you are graded
            </h3>
            <table className="simple" style={{ width: '100%', borderCollapse: 'collapse' }}>
              <tbody>
                {project.rubric.map((r, i) => (
                  <tr
                    key={i}
                    style={{
                      borderBottom: i === project.rubric.length - 1 ? 0 : '1px solid rgba(255, 255, 255, 0.06)',
                    }}
                  >
                    <td style={{ padding: '.6rem 0', fontSize: '.93rem' }}>{r.criterion}</td>
                    <td style={{ width: 100, textAlign: 'right', padding: '.6rem 0' }}>
                      <span
                        className="pill"
                        style={{
                          fontSize: '.76rem',
                          fontWeight: 700,
                          padding: '.16rem .6rem',
                          color: '#f5b942',
                          background: 'rgba(245, 185, 66, 0.12)',
                          borderColor: 'rgba(245, 185, 66, 0.35)',
                        }}
                      >
                        {r.max} pts
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Submit Work Form */}
      <form
        className="card"
        onSubmit={submit}
        style={{
          padding: '1.5rem',
          borderColor: 'rgba(56, 189, 248, 0.28)',
          background: 'linear-gradient(180deg, rgba(56, 189, 248, 0.06) 0%, var(--card) 55%)',
        }}
      >
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '.5rem', marginBottom: '1rem' }}>
          <span style={{ color: '#7dd3fc', display: 'inline-flex' }}><Icons.Send size={16} /></span>
          Submit your work
        </h3>
        <div className="field">
          <label htmlFor="notes">Describe what you built (at least 10 characters)</label>
          <textarea id="notes" required minLength={10} maxLength={10000} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="repo" style={{ display: 'inline-flex', alignItems: 'center', gap: '.35rem' }}>
            <span style={{ color: '#7dd3fc', display: 'inline-flex' }}><Icons.Link size={13} /></span>
            Repository link (optional)
          </label>
          <input id="repo" type="url" maxLength={500} placeholder="https://github.com/…" value={repo} onChange={(e) => setRepo(e.target.value)} />
        </div>
        {error && <ErrorBox error={error} />}
        <button
          className="btn"
          style={{ marginTop: '1rem', display: 'inline-flex', alignItems: 'center', gap: '.45rem' }}
          disabled={busy || notes.trim().length < 10}
        >
          {busy ? <Icons.Refresh size={14} /> : <Icons.Send size={14} />}
          {busy ? 'Reviewing… this can take a moment' : 'Submit for AI review'}
        </button>
      </form>

      {latest && <Submission s={latest} onRetry={retry} busy={busy} highlight />}
      <Async state={subs}>{(list) => list.filter((s) => s.id !== latest?.id).length > 0 && (
        <div className="stack" style={{ gap: '.85rem' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '.5rem', margin: '.25rem 0 0' }}>
            <span style={{ color: '#60a5fa', display: 'inline-flex' }}><Icons.History size={17} /></span>
            Previous attempts
          </h3>
          {list.filter((s) => s.id !== latest?.id).map((s) => <Submission key={s.id} s={s} onRetry={retry} busy={busy} />)}
        </div>
      )}</Async>
    </div>
  )
}

function Submission({ s, onRetry, busy, highlight }) {
  const score = s.ai_score
  const status =
    score === null ? null
    : score >= 70 ? { color: '#5fe0aa', bg: 'rgba(31, 169, 113, 0.14)', border: 'rgba(31, 169, 113, 0.42)', bar: 'linear-gradient(90deg, #1fa971, #5fe0aa)', Icon: Icons.CheckCircle }
    : score >= 40 ? { color: '#f5b942', bg: 'rgba(245, 185, 66, 0.14)', border: 'rgba(245, 185, 66, 0.42)', bar: 'linear-gradient(90deg, #d97706, #f5b942)', Icon: Icons.AlertCircle }
    : { color: '#fb7185', bg: 'rgba(251, 113, 133, 0.14)', border: 'rgba(251, 113, 133, 0.42)', bar: 'linear-gradient(90deg, #e11d48, #fb7185)', Icon: Icons.XCircle }

  return (
    <div
      className="card"
      style={{
        padding: '1.25rem 1.5rem',
        borderLeft: status ? `3px solid ${status.color}` : '1px solid var(--line)',
        ...(highlight && status ? { borderColor: status.border, borderLeftWidth: 3 } : undefined),
      }}
    >
      <div className="row row-between" style={{ alignItems: 'center', gap: '.75rem', flexWrap: 'wrap', marginBottom: s.ai_feedback ? '.85rem' : 0 }}>
        <span className="muted small">{new Date(s.created_at).toLocaleString()}</span>
        {status ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '.75rem' }}>
            <div
              style={{
                width: 80,
                height: 5,
                borderRadius: 999,
                background: 'rgba(255, 255, 255, 0.08)',
                overflow: 'hidden',
              }}
            >
              <div style={{ width: `${Math.max(0, Math.min(100, Number(score) || 0))}%`, height: '100%', borderRadius: 999, background: status.bar }} />
            </div>
            <span
              className="pill"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '.35rem',
                color: status.color,
                background: status.bg,
                border: `1px solid ${status.border}`,
                fontWeight: 600,
              }}
            >
              <status.Icon size={13} />
              Score {score}/100{s.points_awarded ? ` · +${s.points_awarded} pts` : ''}
            </span>
          </div>
        ) : (
          <button
            className="btn btn-small"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '.35rem' }}
            disabled={busy}
            onClick={() => onRetry(s.id)}
          >
            <Icons.Refresh size={13} />
            Review not finished — try again
          </button>
        )}
      </div>
      {s.ai_feedback && <Markdown>{s.ai_feedback}</Markdown>}
    </div>
  )
}

export default function Projects() {
  useDocumentTitle('Project Lab')
  const [params, setParams] = useSearchParams()
  const list = useAsync(() => courses.list(), [])
  const slug = params.get('course') || list.data?.[0]?.slug || ''
  const items = useAsync(() => (slug ? projects.list(slug) : Promise.resolve([])), [slug])
  useEffect(() => { if (!params.get('course') && slug) setParams({ course: slug }, { replace: true }) }, [slug]) // eslint-disable-line

  return (
    <>
      <PageHeader title="Project Lab" subtitle="Build something real and get feedback from the AI reviewer." />
      <div style={{ width: '100%', maxWidth: 820, margin: '0 auto 1.25rem' }}>
        <div
          style={{
            width: '100%',
            height: 460,
            maxHeight: '60vh',
            borderRadius: 12,
            overflow: 'hidden',
            border: '1px solid rgba(96, 165, 250, 0.3)',
            background: '#333333',
          }}
        >
          <iframe
            src="https://itch.io/embed-upload/21586963?color=333333"
            allowFullScreen
            loading="lazy"
            title="WingLabs AI Simulation"
            style={{ width: '100%', height: '100%', border: 0, display: 'block' }}
          >
            <a href="https://darkgryffin.itch.io/winglabs-ai-simulation">
              Play WingLabs AI Simulation on itch.io
            </a>
          </iframe>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '.45rem' }}>
          <a
            href="https://darkgryffin.itch.io/winglabs-ai-simulation"
            target="_blank"
            rel="noopener noreferrer"
            className="muted small"
            style={{ textDecoration: 'none' }}
          >
            Open simulation in new tab ↗
          </a>
        </div>
      </div>
      <Async state={list}>{(all) => (
        <div className="stack" style={{ width: '100%', gap: '1.25rem' }}>
          <CourseSelect courses={all} value={slug} onChange={(e) => setParams({ course: e.target.value })} />
          <Async state={items}>{(ps) => ps.length === 0
            ? <Empty title="No project for this course yet" text="Projects are added by your instructors." />
            : ps.map((p) => <Project key={p.id} project={p} />)}</Async>
        </div>
      )}</Async>
    </>
  )
}