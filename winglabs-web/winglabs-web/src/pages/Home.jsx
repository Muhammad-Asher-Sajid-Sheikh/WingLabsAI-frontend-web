import { Link } from 'react-router-dom'
import { progress } from '../api/api'
import { useAuth } from '../context/AuthContext'
import { useAsync, useDocumentTitle } from '../hooks'
import { Async, PageHeader, ProgressBar, StatCard } from '../components/ui'

const TONES = {
  blue: {
    color: '#60a5fa',
    bg: 'rgba(96, 165, 250, 0.14)',
    border: 'rgba(96, 165, 250, 0.35)',
    top: 'rgba(96, 165, 250, 0.75)',
    soft: 'rgba(96, 165, 250, 0.07)',
  },
  green: {
    color: '#5fe0aa',
    bg: 'rgba(31, 169, 113, 0.14)',
    border: 'rgba(31, 169, 113, 0.35)',
    top: 'rgba(95, 224, 170, 0.75)',
    soft: 'rgba(31, 169, 113, 0.07)',
  },
  amber: {
    color: '#f5b942',
    bg: 'rgba(245, 185, 66, 0.14)',
    border: 'rgba(245, 185, 66, 0.35)',
    top: 'rgba(245, 185, 66, 0.75)',
    soft: 'rgba(245, 185, 66, 0.07)',
  },
  coral: {
    color: '#fb7185',
    bg: 'rgba(251, 113, 133, 0.14)',
    border: 'rgba(251, 113, 133, 0.35)',
    top: 'rgba(251, 113, 133, 0.75)',
    soft: 'rgba(251, 113, 133, 0.07)',
  },
}

const QUICK_LINKS = [
  {
    to: '/puzzle',
    title: 'Daily Puzzle',
    text: 'One word a day. Win to earn points.',
    tone: TONES.amber,
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M19.439 7.85c-.049.322.059.648.289.878l1.568 1.568c.47.47.706 1.087.706 1.704s-.235 1.233-.706 1.704l-1.611 1.611a.98.98 0 0 1-.837.276c-.47-.07-.802-.48-.968-.925a2.501 2.501 0 1 0-3.214 3.214c.446.166.855.497.925.968a.979.979 0 0 1-.276.837l-1.61 1.61a2.404 2.404 0 0 1-1.705.707 2.402 2.402 0 0 1-1.704-.706l-1.568-1.568a1.026 1.026 0 0 0-.877-.29c-.493.074-.84.504-1.02.968a2.5 2.5 0 1 1-3.237-3.237c.464-.18.894-.527.967-1.02a1.026 1.026 0 0 0-.289-.877l-1.568-1.568A2.402 2.402 0 0 1 1.998 12c0-.617.236-1.234.706-1.704L4.23 8.77c.24-.24.581-.353.917-.303.515.077.877.528 1.073 1.01a2.5 2.5 0 1 0 3.259-3.259c-.482-.196-.933-.558-1.01-1.073-.05-.336.062-.676.303-.917l1.525-1.525A2.402 2.402 0 0 1 12 1.998c.617 0 1.234.236 1.704.706l1.568 1.568c.23.23.556.338.877.29.493-.074.84-.504 1.02-.968a2.5 2.5 0 1 1 3.237 3.237c-.464.18-.894.527-.967 1.02Z" />
      </svg>
    ),
  },
  {
    to: '/study-lab',
    title: 'AI Study Lab',
    text: 'Tutor, flashcards, concept maps and more.',
    tone: TONES.blue,
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2" />
        <path d="M8.5 2h7" />
        <path d="M7 16h10" />
      </svg>
    ),
  },
  {
    to: '/time-travel',
    title: 'Time Travel',
    text: 'Investigate a past incident and prevent it.',
    tone: TONES.coral,
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    ),
  },
]

function ActivityStrip({ days }) {
  const byDay = Object.fromEntries(days.map((d) => [d.day, d.points]))
  const cells = Array.from({ length: 30 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (29 - i))
    const key = d.toISOString().slice(0, 10)
    const p = byDay[key] || 0
    return <i key={key} className={p > 6 ? 'l3' : p > 2 ? 'l2' : p > 0 ? 'l1' : ''} title={`${key}: ${p} points`} />
  })
  return (
    <div>
      <div className="week">{cells}</div>
      <div
        className="row small muted"
        style={{ marginTop: '.75rem', gap: '.4rem', fontSize: '.75rem' }}
      >
        <span>Less</span>
        <i style={{ width: 12, height: 12, borderRadius: 3, background: 'var(--line)', display: 'inline-block' }} />
        <i style={{ width: 12, height: 12, borderRadius: 3, background: '#2b7bff66', display: 'inline-block' }} />
        <i style={{ width: 12, height: 12, borderRadius: 3, background: '#2b7bffaa', display: 'inline-block' }} />
        <i style={{ width: 12, height: 12, borderRadius: 3, background: 'var(--blue)', display: 'inline-block' }} />
        <span>More</span>
      </div>
    </div>
  )
}

export default function Home() {
  useDocumentTitle('Home')
  const { user } = useAuth()
  const summary = useAsync(() => progress.summary(), [])
  const activity = useAsync(() => progress.activity(30), [])

  return (
    <>
      <PageHeader
        title={`Hello, ${user.full_name.split(' ')[0]}`}
        subtitle={
          user.active_today
            ? 'You have kept your streak alive today.'
            : 'Read a lesson today to keep your streak going.'
        }
      />
      <Async state={summary}>{(s) => (
        <div className="stack">
          <div className="grid grid-4">
            <StatCard icon="star" label="Points" value={s.total_points} tone="amber" />
            <StatCard icon="flame" label="Day streak" value={s.current_streak} tone="amber" />
            <StatCard icon="trophy" label={`Level ${s.difficulty_level}`} value={s.level_name} tone="purple" />
            <StatCard icon="book" label="Pages read" value={s.pages_read} tone="green" />
          </div>

          <div
            className="card"
            style={{
              borderColor: TONES.amber.border,
              borderTop: `2px solid ${TONES.amber.top}`,
              background: `linear-gradient(180deg, ${TONES.amber.soft} 0%, var(--card) 42%)`,
            }}
          >
            <div className="row row-between" style={{ marginBottom: '1rem' }}>
              <h2 style={{ margin: 0 }}>My courses</h2>
              <Link to="/courses" className="small" style={{ color: TONES.amber.color, fontWeight: 600 }}>
                See all →
              </Link>
            </div>
            {s.courses.length === 0 && <p className="muted">No courses yet.</p>}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '.75rem' }}>
              {s.courses.map((c) => {
                const t = c.is_completed ? TONES.green : TONES.amber
                return (
                  <Link
                    key={c.course_id}
                    to={`/courses/${c.slug}`}
                    className="card-link"
                    style={{
                      padding: '.9rem 1.1rem',
                      borderRadius: '12px',
                      background: `linear-gradient(90deg, ${t.soft} 0%, var(--bg-2) 60%)`,
                      border: `1px solid ${t.border}`,
                      borderLeft: `3px solid ${t.color}`,
                    }}
                  >
                    <div className="row row-between small" style={{ marginBottom: '.45rem' }}>
                      <strong style={{ fontSize: '.95rem' }}>{c.title}</strong>
                      <span style={{ color: t.color, fontWeight: 600 }}>
                        {c.completed_pages}/{c.total_pages} pages
                      </span>
                    </div>
                    <ProgressBar value={c.progress_percent} tone={c.is_completed ? 'green' : ''} />
                  </Link>
                )
              })}
            </div>
          </div>

          <div
            className="card"
            style={{
              borderColor: TONES.blue.border,
              borderTop: `2px solid ${TONES.blue.top}`,
              background: `linear-gradient(180deg, ${TONES.blue.soft} 0%, var(--card) 42%)`,
            }}
          >
            <div className="row row-between" style={{ marginBottom: '.75rem' }}>
              <h2 style={{ margin: 0 }}>Last 30 days</h2>
              <span className="pill blue" style={{ fontSize: '.74rem', fontWeight: 600 }}>
                Daily learning activity
              </span>
            </div>
            <Async state={activity}>{(d) => <ActivityStrip days={d} />}</Async>
          </div>

          <div className="grid grid-3">
            {QUICK_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="card card-link"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '.75rem',
                  borderColor: item.tone.border,
                  borderTop: `2px solid ${item.tone.top}`,
                  background: `linear-gradient(180deg, ${item.tone.bg} 0%, var(--card) 48%)`,
                }}
              >
                <span
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 10,
                    background: item.tone.bg,
                    border: `1px solid ${item.tone.border}`,
                    color: item.tone.color,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {item.icon}
                </span>
                <div>
                  <h3 style={{ margin: '0 0 .3rem', color: '#f8fafc' }}>{item.title}</h3>
                  <p className="muted small" style={{ marginBottom: 0 }}>
                    {item.text}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}</Async>
    </>
  )
}