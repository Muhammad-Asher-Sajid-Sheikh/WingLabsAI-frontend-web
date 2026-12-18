import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ai, courses, progress } from '../api/api'
import { useAuth } from '../context/AuthContext'
import { useAsync, useDocumentTitle } from '../hooks'
import { Async, ErrorBox, LanguageToggle, Spinner } from '../components/ui'
import Markdown from '../components/Markdown'
import Icon from '../components/Icon'
import { DEFAULT_LANGUAGE, LANGUAGE_STORAGE_KEY } from '../config'

const getLang = () => {
  try { return localStorage.getItem(LANGUAGE_STORAGE_KEY) || DEFAULT_LANGUAGE } catch { return DEFAULT_LANGUAGE }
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
  BookOpen: () => (
    <svg {...iconProps(18)}>
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </svg>
  ),
  Sparkles: () => (
    <svg {...iconProps(15)}>
      <path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z" />
    </svg>
  ),
  Bulb: () => (
    <svg {...iconProps(14)}>
      <path d="M9 18h6" />
      <path d="M10 22h4" />
      <path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z" />
    </svg>
  ),
  Code: () => (
    <svg {...iconProps(14)}>
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
    </svg>
  ),
  Quiz: () => (
    <svg {...iconProps(14)}>
      <circle cx="12" cy="12" r="10" />
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  ),
  Send: () => (
    <svg {...iconProps(14)}>
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  ),
  List: () => (
    <svg {...iconProps(15)}>
      <line x1="8" y1="6" x2="21" y2="6" />
      <line x1="8" y1="12" x2="21" y2="12" />
      <line x1="8" y1="18" x2="21" y2="18" />
      <line x1="3" y1="6" x2="3.01" y2="6" />
      <line x1="3" y1="12" x2="3.01" y2="12" />
      <line x1="3" y1="18" x2="3.01" y2="18" />
    </svg>
  ),
  Award: () => (
    <svg {...iconProps(15)}>
      <circle cx="12" cy="8" r="7" />
      <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" />
    </svg>
  ),
  Pointer: () => (
    <svg {...iconProps(13)}>
      <path d="M4 4l7.07 17 2.51-7.39L21 11.07z" />
    </svg>
  ),
}

function MiniQuiz({ questions }) {
  const [picked, setPicked] = useState({})
  return (
    <div className="stack" style={{ gap: '1rem' }}>
      {questions.map((q, qi) => (
        <div key={qi}>
          <strong style={{ display: 'block', marginBottom: '.45rem' }}>{qi + 1}. {q.question}</strong>
          {q.options.map((o, oi) => {
            const chosen = picked[qi] !== undefined
            const cls = !chosen ? '' : oi === q.correct_index ? 'right' : oi === picked[qi] ? 'wrong' : ''
            return (
              <button
                key={oi}
                className={`opt ${cls}`}
                disabled={chosen}
                onClick={() => setPicked({ ...picked, [qi]: oi })}
              >
                {o}
              </button>
            )
          })}
          {picked[qi] !== undefined && (
            <p className="muted small" style={{ marginTop: '.5rem' }}>{q.explanation}</p>
          )}
        </div>
      ))}
    </div>
  )
}

export default function Lesson() {
  const { slug, pageId } = useParams()
  const navigate = useNavigate()
  const { refresh } = useAuth()
  const page = useAsync(() => courses.page(pageId), [pageId])
  const course = useAsync(() => courses.detail(slug), [slug, page.data?.is_read])
  useDocumentTitle(page.data?.title || 'Lesson')

  const [language, setLanguage] = useState(getLang)
  const [selection, setSelection] = useState('')
  const [panel, setPanel] = useState(null)       // { title, kind, text?, questions? }
  const [panelBusy, setPanelBusy] = useState(false)
  const [panelError, setPanelError] = useState(null)
  const [question, setQuestion] = useState('')
  const [reading, setReading] = useState(false)
  const [readError, setReadError] = useState(null)
  const [toast, setToast] = useState(null)
  const [completed, setCompleted] = useState(false)
  const bodyRef = useRef(null)

  useEffect(() => {
    setSelection(''); setPanel(null); setPanelError(null); setCompleted(false); window.scrollTo(0, 0)
  }, [pageId])
  useEffect(() => {
    if (toast) { const t = setTimeout(() => setToast(null), 2800); return () => clearTimeout(t) }
  }, [toast])

  const changeLanguage = (l) => {
    setLanguage(l)
    try { localStorage.setItem(LANGUAGE_STORAGE_KEY, l) } catch { /* ignore */ }
  }

  const captureSelection = () => {
    const text = window.getSelection()?.toString().trim() || ''
    const inside = bodyRef.current && window.getSelection()?.anchorNode && bodyRef.current.contains(window.getSelection().anchorNode)
    if (inside && text.length >= 3) setSelection(text.slice(0, 3000))
  }

  const runAi = async (title, kind, call) => {
    setPanelBusy(true); setPanelError(null); setPanel({ title, kind })
    try {
      const res = await call()
      setPanel(kind === 'quiz' ? { title, kind, questions: res.questions } : { title, kind, text: res.result })
    } catch (e) {
      setPanelError(e); setPanel(null)
    } finally {
      setPanelBusy(false)
    }
  }

  const body = () => ({ text: selection, page_id: Number(pageId), language })
  const ask = (e) => {
    e.preventDefault()
    if (question.trim().length < 3) return
    runAi('Tutor answer', 'text', () => ai.ask({ question: question.trim(), page_id: Number(pageId), language }))
  }

  const finish = async (p) => {
    setReading(true); setReadError(null)
    try {
      const res = await progress.markRead(p.id)
      if (res.points_awarded > 0) setToast(`+${res.points_awarded} points`)
      refresh().catch(() => {})
      if (res.course_completed && !res.already_read) { setCompleted(true); setReading(false); return }
      if (p.next_page_id) navigate(`/courses/${slug}/lesson/${p.next_page_id}`)
      else navigate(`/courses/${slug}`)
    } catch (e) { setReadError(e) } finally { setReading(false) }
  }

  return (
    <Async state={page}>{(p) => (
      <div className="lesson-layout">
        <article>
          {/* Breadcrumb */}
          <div className="muted small" style={{ display: 'inline-flex', alignItems: 'center', gap: '.35rem' }}>
            <Link to={`/courses/${slug}`} style={{ color: '#60a5fa', fontWeight: 500 }}>{p.course_title}</Link>
            <span>›</span>
            <span>{p.module_title}</span>
          </div>

          {/* Title with icon badge */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '.75rem', margin: '.45rem 0 1.1rem' }}>
            <span
              style={{
                width: 40,
                height: 40,
                borderRadius: 11,
                background: 'rgba(96, 165, 250, 0.14)',
                border: '1px solid rgba(96, 165, 250, 0.35)',
                color: '#60a5fa',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Icons.BookOpen />
            </span>
            <h1 style={{ margin: 0 }}>{p.title}</h1>
          </div>

          {/* Toolbar */}
          <div className="row row-between" style={{ marginBottom: '1rem', flexWrap: 'wrap', gap: '.65rem' }}>
            <LanguageToggle value={language} onChange={changeLanguage} />
            <span
              className="pill"
              style={{
                fontSize: '.74rem',
                color: '#9cc4ff',
                background: 'rgba(96, 165, 250, 0.1)',
                borderColor: 'rgba(96, 165, 250, 0.25)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '.35rem',
              }}
            >
              <Icons.Pointer />
              Select any text to get help
            </span>
          </div>

          {/* Floating/Inline selection toolbar */}
          {selection && (
            <div
              className="ask-bar"
              role="toolbar"
              aria-label="Help with selected text"
              style={{
                borderColor: 'rgba(96, 165, 250, 0.35)',
                background: 'rgba(15, 23, 45, 0.92)',
              }}
            >
              <button
                className="btn btn-small"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '.35rem' }}
                disabled={panelBusy}
                onClick={() => runAi('Analogy', 'text', () => ai.analogy(body()))}
              >
                <Icons.Bulb /> Explain with analogy
              </button>
              <button
                className="btn btn-small"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '.35rem' }}
                disabled={panelBusy}
                onClick={() => runAi('Another example', 'text', () => ai.example(body()))}
              >
                <Icons.Code /> Another example
              </button>
              <button
                className="btn btn-small"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '.35rem' }}
                disabled={panelBusy}
                onClick={() => runAi('Quick quiz', 'quiz', () => ai.quizFromText(body()))}
              >
                <Icons.Quiz /> Quiz me
              </button>
              <button className="btn btn-small btn-ghost" onClick={() => setSelection('')}>
                Clear
              </button>
            </div>
          )}

          {/* Lesson Content Card */}
          <div
            ref={bodyRef}
            className="lesson-body card"
            onMouseUp={captureSelection}
            onTouchEnd={captureSelection}
            onKeyUp={captureSelection}
            style={{
              borderColor: 'rgba(96, 165, 250, 0.22)',
              borderTop: '2px solid rgba(96, 165, 250, 0.55)',
            }}
          >
            <Markdown>{p.content_md}</Markdown>
          </div>

          {panelBusy && <Spinner label="The AI is thinking…" />}
          {panelError && <ErrorBox error={panelError} />}

          {/* AI Response Panel */}
          {panel && !panelBusy && (
            <div
              className="card"
              style={{
                marginTop: '1rem',
                borderColor: 'rgba(245, 185, 66, 0.4)',
                borderLeft: '3px solid #f5b942',
                background: 'linear-gradient(180deg, rgba(245, 185, 66, 0.08) 0%, var(--card) 55%)',
              }}
            >
              <div className="row row-between" style={{ marginBottom: '.75rem' }}>
                <h3 style={{ margin: 0, display: 'inline-flex', alignItems: 'center', gap: '.45rem', color: '#f5b942' }}>
                  <Icons.Sparkles /> {panel.title}
                </h3>
                <button className="btn btn-small btn-ghost" onClick={() => setPanel(null)}>Close</button>
              </div>
              {panel.kind === 'quiz' ? <MiniQuiz questions={panel.questions} /> : <Markdown>{panel.text}</Markdown>}
            </div>
          )}

          {/* Ask AI Tutor Form */}
          <form
            className="card"
            style={{
              marginTop: '1rem',
              borderColor: 'rgba(96, 165, 250, 0.28)',
              background: 'linear-gradient(180deg, rgba(96, 165, 250, 0.06) 0%, var(--card) 60%)',
            }}
            onSubmit={ask}
          >
            <label
              htmlFor="q"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '.4rem', color: '#60a5fa', fontWeight: 600, marginBottom: '.55rem' }}
            >
              <Icons.Sparkles />
              Ask the AI tutor about this lesson
            </label>
            <div className="row" style={{ gap: '.6rem' }}>
              <input
                id="q"
                style={{ flex: 1, minWidth: 200 }}
                maxLength={1000}
                placeholder="e.g. Why does this work?"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
              />
              <button
                className="btn"
                disabled={panelBusy || question.trim().length < 3}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '.4rem' }}
              >
                <Icons.Send /> Ask
              </button>
            </div>
          </form>

          {readError && <ErrorBox error={readError} />}

          {completed && (
            <div className="alert alert-ok" style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '.75rem' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '.5rem' }}>
                <Icons.Award /> You finished the whole course! Your certificate is ready.
              </span>
              <Link className="btn btn-small" to={`/certificates?course=${slug}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '.35rem' }}>
                <Icons.Award /> Get certificate
              </Link>
            </div>
          )}

          {/* Previous / Next Navigation */}
          <div className="row row-between" style={{ marginTop: '1.5rem' }}>
            {p.prev_page_id ? (
              <Link className="btn btn-ghost" to={`/courses/${slug}/lesson/${p.prev_page_id}`}>
                <Icon name="arrowLeft" size={18} /> Previous
              </Link>
            ) : <span />}
            <button className="btn" disabled={reading} onClick={() => finish(p)}>
              {reading ? 'Saving…' : p.next_page_id ? (p.is_read ? 'Next' : 'Mark as read & Next') : (p.is_read ? 'Back to course' : 'Mark as read & Finish')}
              <Icon name="arrowRight" size={18} />
            </button>
          </div>
        </article>

        {/* Course Sidebar */}
        <aside className="card" style={{ position: 'sticky', top: '1rem', borderColor: 'rgba(96, 165, 250, 0.22)' }}>
          <h3 style={{ display: 'inline-flex', alignItems: 'center', gap: '.5rem', marginBottom: '.85rem' }}>
            <span style={{ color: '#60a5fa', display: 'inline-flex' }}><Icons.List /></span>
            Course pages
          </h3>
          <Async state={course}>{(c) => (
            <div className="side-list">
              {c.modules.map((m) => (
                <div key={m.id} style={{ marginBottom: '.7rem' }}>
                  <div className="muted small" style={{ fontWeight: 600, padding: '.2rem .5rem', color: '#9cc4ff' }}>
                    {m.title}
                  </div>
                  {m.pages.map((pg) => (
                    <Link key={pg.id} to={`/courses/${slug}/lesson/${pg.id}`} className={pg.id === p.id ? 'active' : ''}>
                      <span className={`dot ${pg.is_read ? 'done' : ''}`}>
                        {pg.is_read && <Icon name="check" size={10} />}
                      </span>
                      {pg.title}
                    </Link>
                  ))}
                </div>
              ))}
            </div>
          )}</Async>
        </aside>

        {toast && <div className="points-toast" role="status">{toast}</div>}
      </div>
    )}</Async>
  )
}