import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { quiz } from '../api/api'
import { useAuth } from '../context/AuthContext'
import { useDocumentTitle } from '../hooks'
import { ErrorBox, PageHeader, ProgressBar, Spinner } from '../components/ui'
import { QUIZ_QUESTION_COUNTS } from '../config'

const TONES = {
  blue: {
    color: '#60a5fa',
    bg: 'rgba(96, 165, 250, 0.14)',
    border: 'rgba(96, 165, 250, 0.4)',
    top: 'rgba(96, 165, 250, 0.85)',
    soft: 'rgba(96, 165, 250, 0.08)',
  },
  green: {
    color: '#5fe0aa',
    bg: 'rgba(31, 169, 113, 0.14)',
    border: 'rgba(31, 169, 113, 0.4)',
    top: 'rgba(95, 224, 170, 0.85)',
    soft: 'rgba(31, 169, 113, 0.08)',
  },
  amber: {
    color: '#f5b942',
    bg: 'rgba(245, 185, 66, 0.14)',
    border: 'rgba(245, 185, 66, 0.4)',
    top: 'rgba(245, 185, 66, 0.85)',
    soft: 'rgba(245, 185, 66, 0.08)',
  },
  coral: {
    color: '#fb7185',
    bg: 'rgba(251, 113, 133, 0.14)',
    border: 'rgba(251, 113, 133, 0.4)',
    top: 'rgba(251, 113, 133, 0.85)',
    soft: 'rgba(251, 113, 133, 0.08)',
  },
}

export default function Quiz() {
  useDocumentTitle('Quiz')
  const { slug } = useParams()
  const { refresh } = useAuth()
  const [count, setCount] = useState(5)
  const [attempt, setAttempt] = useState(null)
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [result, setResult] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const start = async () => {
    setBusy(true); setError(null)
    try {
      setAttempt(await quiz.start({ course_slug: slug, count }))
      setIndex(0); setAnswers({}); setResult(null)
    } catch (e) { setError(e) } finally { setBusy(false) }
  }

  const submit = async () => {
    setBusy(true); setError(null)
    try {
      const payload = attempt.questions.map((q) => ({ question_id: q.id, selected_index: answers[q.id] }))
      setResult(await quiz.submit(attempt.attempt_id, payload))
      refresh().catch(() => {})
    } catch (e) { setError(e) } finally { setBusy(false) }
  }

  if (busy && !attempt) return <Spinner label="Preparing your questions… this can take a few seconds." />

  if (result) {
    const tone = result.percent >= 70 ? '' : result.percent >= 40 ? 'mid' : 'low'
    const resTone = result.percent >= 70 ? TONES.green : result.percent >= 40 ? TONES.amber : TONES.coral

    return (
      <div style={{ maxWidth: 820, margin: '0 auto' }}>
        <PageHeader title="Quiz result" />
        <div
          className="card stack"
          style={{
            textAlign: 'center',
            padding: '2rem',
            borderColor: resTone.border,
            borderTop: `2px solid ${resTone.top}`,
            background: `linear-gradient(180deg, ${resTone.soft} 0%, var(--card) 48%)`,
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.25)',
          }}
        >
          <div className={`score-ring ${tone}`}>{result.percent}%</div>
          <h2>{result.score} of {result.total} correct</h2>

          <div className="row" style={{ justifyContent: 'center', gap: '.6rem' }}>
            <span className="pill amber">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
              </svg>
              +{result.points_awarded} points
            </span>
            <span className="pill blue">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <circle cx="12" cy="12" r="6" />
                <circle cx="12" cy="12" r="2" />
              </svg>
              Next difficulty: {result.next_difficulty}
            </span>
          </div>

          <div className="row" style={{ justifyContent: 'center' }}>
            <button className="btn" onClick={() => { setAttempt(null); setResult(null) }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                <path d="M3 3v5h5" />
              </svg>
              Take another
            </button>
            <Link className="btn btn-ghost" to={`/courses/${slug}`}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="19" y1="12" x2="5" y2="12" />
                <polyline points="12 19 5 12 12 5" />
              </svg>
              Back to course
            </Link>
          </div>
        </div>

        <h2 style={{ margin: '1.75rem 0 .85rem' }}>Review</h2>
        <div className="stack">
          {result.results.map((r, i) => {
            const isCorrect = r.selected_index === r.correct_index
            const rt = isCorrect ? TONES.green : TONES.coral
            return (
              <div
                className="card"
                key={r.question_id}
                style={{
                  padding: '1.6rem',
                  borderColor: rt.border,
                  borderLeft: `3px solid ${rt.color}`,
                  background: `linear-gradient(180deg, ${rt.soft} 0%, var(--card) 45%)`,
                }}
              >
                <div style={{ marginBottom: '1.5rem', lineHeight: 1.5 }}>
                  <strong>{i + 1}. {r.question_text}</strong>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '.65rem' }}>
                  {r.options.map((o, oi) => (
                    <div
                      key={oi}
                      className={`opt ${oi === r.correct_index ? 'right' : oi === r.selected_index ? 'wrong' : ''}`}
                      style={{ marginTop: 0 }}
                    >
                      {o}
                    </div>
                  ))}
                </div>
                <p className="muted small" style={{ marginTop: '1.1rem', marginBottom: 0 }}>{r.explanation}</p>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  if (!attempt) {
    return (
      <div style={{ maxWidth: 560 }}>
        <Link to={`/courses/${slug}`} className="small muted" style={{ display: 'inline-block', marginBottom: '.75rem' }}>
          ← Back to course
        </Link>
        <div
          className="card stack"
          style={{
            padding: '2rem',
            borderColor: TONES.amber.border,
            borderTop: `2px solid ${TONES.amber.top}`,
            background: `linear-gradient(180deg, ${TONES.amber.soft} 0%, var(--card) 45%)`,
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.25)',
          }}
        >
          <div>
            <h1 style={{ marginBottom: '.35rem' }}>Quiz</h1>
            <p className="muted small" style={{ margin: 0 }}>
              Questions are generated fresh every time and adapt to your level.
            </p>
          </div>

          {error && <ErrorBox error={error} />}

          <div>
            <label style={{ marginBottom: '.5rem' }}>Number of questions</label>
            <div className="seg" style={{ width: '100%', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '4px' }}>
              {QUIZ_QUESTION_COUNTS.map((n) => {
                const active = count === n
                return (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setCount(n)}
                    style={{
                      padding: '.55rem 0',
                      fontWeight: 500,
                      background: active ? TONES.amber.bg : 'transparent',
                      color: active ? TONES.amber.color : 'var(--muted)',
                      border: active ? `1px solid ${TONES.amber.border}` : '1px solid transparent',
                      transition: 'background .15s, color .15s, border-color .15s',
                    }}
                  >
                    {n}
                  </button>
                )
              })}
            </div>
          </div>

          <button className="btn btn-block" onClick={start} disabled={busy}>
            Start quiz
          </button>

          <p className="muted small" style={{ textAlign: 'center', margin: 0 }}>
            Adaptive difficulty · Earn points · Instant explanations
          </p>
        </div>
      </div>
    )
  }

  const q = attempt.questions[index]
  const last = index === attempt.questions.length - 1
  const allAnswered = attempt.questions.every((x) => answers[x.id] !== undefined)
  const pct = Math.round(((index + 1) / attempt.questions.length) * 100)

  return (
    <div style={{ maxWidth: 780 }}>
      <PageHeader title="Quiz" subtitle={`Question ${index + 1} of ${attempt.questions.length}`} />
      <div style={{ marginBottom: '1.25rem' }}>
        <ProgressBar value={pct} />
      </div>
      {error && <ErrorBox error={error} />}
      <div
        className="card"
        style={{
          padding: '1.75rem',
          borderColor: TONES.amber.border,
          borderTop: `2px solid ${TONES.amber.top}`,
          background: `linear-gradient(180deg, ${TONES.amber.soft} 0%, var(--card) 42%)`,
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.25)',
        }}
      >
        {q.topic && (
          <span className="pill amber" style={{ marginBottom: '.9rem', fontSize: '.78rem' }}>
            {q.topic}
          </span>
        )}
        <h3 style={{ fontSize: '1.18rem', marginBottom: '1.5rem', lineHeight: 1.45 }}>{q.question_text}</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '.65rem' }}>
          {q.options.map((o, oi) => (
            <button
              key={oi}
              className={`opt ${answers[q.id] === oi ? 'sel' : ''}`}
              style={{ marginTop: 0 }}
              onClick={() => setAnswers({ ...answers, [q.id]: oi })}
            >
              {o}
            </button>
          ))}
        </div>
        <div className="row row-between" style={{ marginTop: '1.5rem' }}>
          <button className="btn btn-ghost" disabled={index === 0} onClick={() => setIndex(index - 1)}>Back</button>
          {last
            ? <button className="btn" disabled={!allAnswered || busy} onClick={submit}>{busy ? 'Submitting…' : 'Submit'}</button>
            : <button className="btn" disabled={answers[q.id] === undefined} onClick={() => setIndex(index + 1)}>Next</button>}
        </div>
      </div>
    </div>
  )
}