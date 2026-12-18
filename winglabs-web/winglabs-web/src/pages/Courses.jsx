import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { courses } from '../api/api'
import { useAsync, useDocumentTitle } from '../hooks'
import { Async, Empty, PageHeader, ProgressBar } from '../components/ui'

const AMBER_TONE = {
  color: '#f5b942',
  bg: 'rgba(245, 185, 66, 0.14)',
  border: 'rgba(245, 185, 66, 0.35)',
  top: 'rgba(245, 185, 66, 0.7)',
}

const DONE_TONE = {
  color: '#5fe0aa',
  bg: 'rgba(31, 169, 113, 0.14)',
  border: 'rgba(31, 169, 113, 0.35)',
  top: 'rgba(95, 224, 170, 0.7)',
}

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
  Search: () => (
    <svg {...iconProps(16)}>
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  ),
  X: () => (
    <svg {...iconProps(14)}>
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  ),
  Book: ({ size = 18 }) => (
    <svg {...iconProps(size)}>
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  ),
  FileText: () => (
    <svg {...iconProps(13)}>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
    </svg>
  ),
  CheckCircle: () => (
    <svg {...iconProps(13)}>
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  ),
  ArrowRight: () => (
    <svg {...iconProps(14)}>
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  ),
}

export default function Courses() {
  useDocumentTitle('Courses')
  const state = useAsync(() => courses.list(), [])
  const [q, setQ] = useState('')

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase()
    const list = Array.isArray(state.data) ? state.data : []
    return list.filter(
      (c) => !term || `${c.title} ${c.description}`.toLowerCase().includes(term)
    )
  }, [state.data, q])

  return (
    <>
      <PageHeader title="Courses" subtitle="Pick a course and read it page by page." />

      {/* Search bar with icon and clear button */}
      <div
        className="row row-between"
        style={{ marginBottom: '1.35rem', gap: '.85rem', flexWrap: 'wrap', alignItems: 'center' }}
      >
        <div style={{ position: 'relative', maxWidth: 460, width: '100%' }}>
          <span
            style={{
              position: 'absolute',
              left: '.9rem',
              top: '50%',
              transform: 'translateY(-50%)',
              color: '#60a5fa',
              pointerEvents: 'none',
              display: 'inline-flex',
            }}
          >
            <Icons.Search />
          </span>
          <input
            placeholder="Search courses…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Search courses"
            style={{
              width: '100%',
              paddingLeft: '2.55rem',
              paddingRight: q ? '2.4rem' : '.95rem',
              background: 'rgba(20, 29, 54, 0.85)',
              borderColor: 'rgba(96, 165, 250, 0.35)',
            }}
          />
          {q && (
            <button
              type="button"
              onClick={() => setQ('')}
              aria-label="Clear search"
              style={{
                position: 'absolute',
                right: '.6rem',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 0,
                color: 'var(--muted)',
                cursor: 'pointer',
                display: 'inline-flex',
                padding: '.25rem',
              }}
            >
              <Icons.X />
            </button>
          )}
        </div>

        {state.data?.length > 0 && (
          <span
            className="pill blue"
            style={{ fontSize: '.76rem', fontWeight: 600 }}
          >
            {filtered.length} {filtered.length === 1 ? 'course' : 'courses'}
          </span>
        )}
      </div>

      <div className="async-slot courses-slot">
        <Async state={state}>
          {() =>
            filtered.length === 0 ? (
              <Empty title="No courses found" text="Try a different search." />
            ) : (
              <div className="grid grid-3" style={{ width: '100%', gap: '1.15rem' }}>
              {filtered.map((c) => {
                const isDone = c.progress_percent === 100
                const t = isDone ? DONE_TONE : AMBER_TONE

                return (
                  <Link
                    key={c.id}
                    to={`/courses/${c.slug}`}
                    className="card card-link"
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      height: '100%',
                      padding: '1.35rem',
                      gap: '.95rem',
                      borderColor: t.border,
                      borderTop: `2px solid ${t.top}`,
                      background: `linear-gradient(180deg, ${t.bg} 0%, var(--card) 38%)`,
                    }}
                  >
                    {/* Card Header: Icon + Status Pill */}
                    <div className="row row-between" style={{ alignItems: 'center', gap: '.5rem' }}>
                      <span
                        style={{
                          width: 38,
                          height: 38,
                          borderRadius: 10,
                          background: t.bg,
                          border: `1px solid ${t.border}`,
                          color: t.color,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <Icons.Book size={18} />
                      </span>

                      {isDone ? (
                        <span
                          className="pill green"
                          style={{
                            fontSize: '.72rem',
                            fontWeight: 600,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '.3rem',
                          }}
                        >
                          <Icons.CheckCircle /> Completed
                        </span>
                      ) : (
                        <span
                          className="pill"
                          style={{
                            fontSize: '.72rem',
                            fontWeight: 700,
                            color: t.color,
                            background: t.bg,
                            borderColor: t.border,
                          }}
                        >
                          {c.progress_percent}%
                        </span>
                      )}
                    </div>

                    {/* Title & Description */}
                    <div style={{ flex: 1 }}>
                      <h3 style={{ margin: '0 0 .4rem', fontSize: '1.08rem', lineHeight: 1.3 }}>
                        {c.title}
                      </h3>
                      <p className="muted small" style={{ margin: 0, lineHeight: 1.55 }}>
                        {c.description}
                      </p>
                    </div>

                    {/* Footer: Pages + Progress Bar */}
                    <div style={{ marginTop: 'auto', paddingTop: '.65rem', borderTop: '1px solid rgba(255, 255, 255, 0.06)' }}>
                      <div className="row row-between small" style={{ marginBottom: '.45rem', alignItems: 'center' }}>
                        <span
                          className="muted"
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '.35rem' }}
                        >
                          <Icons.FileText />
                          {c.total_pages} pages
                        </span>
                        <span
                          style={{
                            color: t.color,
                            fontWeight: 600,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '.25rem',
                            fontSize: '.78rem',
                          }}
                        >
                          {isDone ? 'Review' : c.progress_percent > 0 ? 'Continue' : 'Start'}
                          <Icons.ArrowRight />
                        </span>
                      </div>
                      <ProgressBar value={c.progress_percent} tone={isDone ? 'green' : ''} />
                    </div>
                  </Link>
                )
              })}
              </div>
            )
          }
        </Async>
      </div>
    </>
  )
}