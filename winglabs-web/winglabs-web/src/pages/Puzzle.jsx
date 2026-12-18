import { useEffect, useState } from 'react'
import { puzzle } from '../api/api'
import { useAuth } from '../context/AuthContext'
import { useAsync, useDocumentTitle } from '../hooks'
import { Async, ErrorBox, PageHeader, StatCard } from '../components/ui'

const pad = (n) => String(n).padStart(2, '0')
const clock = (s) => {
  const hrs = Math.floor(s / 3600)
  const mins = Math.floor((s % 3600) / 60)
  const secs = s % 60
  return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`
}

const iconProps = (size = 14) => ({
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
  Hash: () => (
    <svg {...iconProps(13)}>
      <line x1="4" y1="9" x2="20" y2="9" />
      <line x1="4" y1="15" x2="20" y2="15" />
      <line x1="10" y1="3" x2="8" y2="21" />
      <line x1="16" y1="3" x2="14" y2="21" />
    </svg>
  ),
  Tag: () => (
    <svg {...iconProps(13)}>
      <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
      <line x1="7" y1="7" x2="7.01" y2="7" />
    </svg>
  ),
  Sparkles: () => (
    <svg {...iconProps(13)}>
      <path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z" />
    </svg>
  ),
  Plane: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" style={{ flexShrink: 0 }}>
      <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
    </svg>
  ),
  Copy: () => (
    <svg {...iconProps(14)}>
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  ),
  Check: () => (
    <svg {...iconProps(14)}>
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  Clock: () => (
    <svg {...iconProps(13)}>
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  Close: () => (
    <svg {...iconProps(16)}>
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  ),
  Share: () => (
    <svg {...iconProps(15)}>
      <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
      <polyline points="16 6 12 2 8 6" />
      <line x1="12" y1="2" x2="12" y2="15" />
    </svg>
  ),
  Bulb: () => (
    <svg {...iconProps(15)}>
      <path d="M9 18h6" />
      <path d="M10 22h4" />
      <path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z" />
    </svg>
  ),
  Palette: () => (
    <svg {...iconProps(15)}>
      <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
      <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
      <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
      <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
      <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
    </svg>
  ),
  Star: () => (
    <svg {...iconProps(15)}>
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  ),
  Flame: () => (
    <svg {...iconProps(15)}>
      <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
    </svg>
  ),
  Puzzle: () => (
    <svg {...iconProps(15)}>
      <path d="M19.439 7.85c-.049.322.059.648.289.878l1.568 1.568c.47.47.706 1.087.706 1.704s-.235 1.233-.706 1.704l-1.611 1.611a.98.98 0 0 1-.837.276c-.47-.07-.802-.48-.968-.925a2.501 2.501 0 1 0-3.214 3.214c.446.166.855.497.925.968a.979.979 0 0 1-.276.837l-1.61 1.61a2.404 2.404 0 0 1-1.705.707 2.402 2.402 0 0 1-1.704-.706l-1.568-1.568a1.026 1.026 0 0 0-.877-.29c-.493.074-.84.504-1.02.968a2.5 2.5 0 1 1-3.237-3.237c.464-.18.894-.527.967-1.02a1.026 1.026 0 0 0-.289-.877l-1.568-1.568A2.402 2.402 0 0 1 1.998 12c0-.617.236-1.234.706-1.704L4.23 8.77c.24-.24.581-.353.917-.303.515.077.877.528 1.073 1.01a2.5 2.5 0 1 0 3.259-3.259c-.482-.196-.933-.558-1.01-1.073-.05-.336.062-.676.303-.917l1.525-1.525A2.402 2.402 0 0 1 12 1.998c.617 0 1.234.236 1.704.706l1.568 1.568c.23.23.556.338.877.29.493-.074.84-.504 1.02-.968a2.5 2.5 0 1 1 3.237 3.237c-.464.18-.894.527-.967 1.02Z" />
    </svg>
  ),
}

// Line-art paper plane shown inside the Result modal
const PaperPlaneArt = ({ color = '#60a5fa' }) => (
  <svg viewBox="0 0 220 74" width="180" height="60" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.9 }}>
    <path d="M12 42 L208 10 L132 62 L106 42 Z" />
    <path d="M208 10 L106 42" />
    <path d="M106 42 L114 58 L132 62" strokeOpacity="0.65" />
  </svg>
)

function Row({ letters, states, hint }) {
  return (
    <div className="tiles" style={{ flexWrap: 'nowrap', justifyContent: 'center', gap: '.4rem' }}>
      {letters.map((l, i) => (
        <div
          key={i}
          className={`tile ${states?.[i] || ''} ${hint ? 'hint' : ''}`}
          style={{
            flex: '1 1 0',
            maxWidth: 48,
            minWidth: 28,
            height: 48,
            fontSize: letters.length > 7 ? '1rem' : '1.25rem',
            borderRadius: 10,
          }}
        >
          {l || ''}
        </div>
      ))}
    </div>
  )
}

function HowToPlayModal({ onClose, maxGuesses }) {
  const guessesRule = Number.isFinite(maxGuesses)
    ? `You have ${maxGuesses} guesses. The fewer you use, the more points you earn.`
    : 'Use fewer guesses to earn more points.'
  const rules = [
    [Icons.Puzzle, 'Every day there is one key term from the courses. Guess the whole word.'],
    [Icons.Bulb, 'You start with one clue. Each wrong guess unlocks a more obvious one.'],
    [Icons.Palette, 'Green = right letter, right place. Yellow = in the word, wrong place. Grey = not in the word.'],
    [Icons.Star, guessesRule],
    [Icons.Flame, 'Solving counts as earning points, so it keeps your daily streak alive.'],
    [Icons.Share, 'When you finish, copy your result and challenge your friends.'],
  ]

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 70,
        background: 'rgba(5, 8, 18, 0.72)',
        backdropFilter: 'blur(6px)',
        display: 'grid',
        placeItems: 'center',
        padding: '1rem',
      }}
    >
      <div
        className="card stack"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 440,
          padding: '1.5rem',
          gap: '1rem',
          borderColor: 'rgba(96, 165, 250, 0.35)',
          boxShadow: '0 24px 60px rgba(0,0,0,0.55)',
          position: 'relative',
        }}
      >
        <div className="row row-between">
          <h2 style={{ margin: 0, fontSize: '1.25rem' }}>How to play</h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close instructions"
            style={{ color: 'var(--muted)' }}
          >
            <Icons.Close />
          </button>
        </div>

        <div className="stack" style={{ gap: '.85rem' }}>
          {rules.map(([IconComp, text], i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '.85rem' }}>
              <span
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  background: 'rgba(43, 123, 255, 0.16)',
                  border: '1px solid rgba(96, 165, 250, 0.3)',
                  color: '#60a5fa',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <IconComp />
              </span>
              <span style={{ fontSize: '.9rem', lineHeight: 1.48, color: 'rgba(238, 241, 251, 0.9)', paddingTop: '.2rem' }}>
                {text}
              </span>
            </div>
          ))}
        </div>

        <button type="button" className="btn btn-block" onClick={onClose} style={{ marginTop: '.25rem' }}>
          Got it
        </button>
      </div>
    </div>
  )
}

function ResultModal({ p, stats, copied, onCopy, onClose }) {
  const won = p.status === 'won'
  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 60,
        background: 'rgba(5, 8, 18, 0.76)',
        backdropFilter: 'blur(6px)',
        display: 'grid',
        placeItems: 'center',
        padding: '1rem',
      }}
    >
      <div
        className="card stack"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 400,
          textAlign: 'center',
          padding: '1.75rem 1.5rem 1.4rem',
          gap: '1rem',
          borderColor: won ? 'rgba(31, 169, 113, 0.45)' : 'rgba(96, 165, 250, 0.38)',
          boxShadow: '0 24px 60px rgba(0,0,0,0.6)',
          position: 'relative',
        }}
      >
        <button
          type="button"
          className="icon-btn"
          onClick={onClose}
          aria-label="Close result"
          style={{ position: 'absolute', top: 12, right: 12, color: 'var(--muted)' }}
        >
          <Icons.Close />
        </button>

        <div style={{ display: 'flex', justifyContent: 'center', color: won ? '#5fe0aa' : '#60a5fa' }}>
          <Icons.Plane size={28} />
        </div>

        <div>
          <h2 style={{ fontSize: '1.4rem', letterSpacing: '.06em', marginBottom: '.3rem' }}>
            {won ? 'SAFE LANDING' : 'GO-AROUND'}
          </h2>
          <p className="muted small" style={{ margin: 0 }}>
            {won
              ? `Solved in ${p.guesses.length}/${p.max_guesses} tries · +${p.points_awarded} pts`
              : "Not this time. Better luck on tomorrow's flight!"}
          </p>
        </div>

        {/* Highlighted word card with paper plane art */}
        <div
          style={{
            padding: '1rem 1rem .7rem',
            borderRadius: 14,
            background: 'rgba(10, 14, 31, 0.6)',
            border: `1px solid ${won ? 'rgba(31, 169, 113, 0.45)' : 'rgba(96, 165, 250, 0.4)'}`,
            boxShadow: won
              ? 'inset 0 0 24px rgba(31, 169, 113, 0.08)'
              : 'inset 0 0 24px rgba(96, 165, 250, 0.08)',
          }}
        >
          <div className="muted small" style={{ marginBottom: '.3rem' }}>The word was</div>
          <div style={{ fontSize: '1.4rem', fontWeight: 800, letterSpacing: '.2em', marginBottom: '.5rem' }}>
            {p.answer?.toUpperCase()}
          </div>
          <PaperPlaneArt color={won ? '#5fe0aa' : '#60a5fa'} />
        </div>

        {stats && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '.65rem' }}>
            <div style={{ padding: '.65rem', borderRadius: 10, background: 'rgba(255,255,255,0.03)', border: '1px solid var(--line)' }}>
              <div style={{ fontWeight: 700, fontSize: '1.15rem' }}>{stats.played}</div>
              <div className="muted small">Played</div>
            </div>
            <div style={{ padding: '.65rem', borderRadius: 10, background: 'rgba(255,255,255,0.03)', border: '1px solid var(--line)' }}>
              <div style={{ fontWeight: 700, fontSize: '1.15rem', color: '#5fe0aa' }}>{stats.win_rate}%</div>
              <div className="muted small">Win rate</div>
            </div>
            <div style={{ padding: '.65rem', borderRadius: 10, background: 'rgba(255,255,255,0.03)', border: '1px solid var(--line)' }}>
              <div style={{ fontWeight: 700, fontSize: '1.15rem', color: '#f5b942' }}>{stats.current_streak}</div>
              <div className="muted small">Streak</div>
            </div>
            <div style={{ padding: '.65rem', borderRadius: 10, background: 'rgba(255,255,255,0.03)', border: '1px solid var(--line)' }}>
              <div style={{ fontWeight: 700, fontSize: '1.15rem' }}>{stats.best_streak}</div>
              <div className="muted small">Best</div>
            </div>
          </div>
        )}

        {p.share_text && (
          <button
            type="button"
            className="btn btn-block"
            onClick={onCopy}
            style={{ borderRadius: 999 }}
          >
            {copied ? <Icons.Check /> : <Icons.Copy />}
            {copied ? 'Copied!' : 'Copy result to share'}
          </button>
        )}

        <button
          type="button"
          onClick={onClose}
          style={{
            background: 'none',
            border: 0,
            color: '#60a5fa',
            fontWeight: 600,
            fontSize: '.9rem',
            cursor: 'pointer',
            padding: '.25rem',
          }}
        >
          Return to Hangar
        </button>
      </div>
    </div>
  )
}

function Game({ initial, statsData, reloadStats, onOpenBrief }) {
  const { refresh } = useAuth()
  const [p, setP] = useState(initial)
  const [guess, setGuess] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [remaining, setRemaining] = useState(initial.seconds_until_next || 0)
  const over = p.status !== 'playing'

  useEffect(() => {
    setRemaining(p.seconds_until_next || 0)
  }, [p.seconds_until_next])

  useEffect(() => {
    if (!over || remaining <= 0) return
    const id = setInterval(() => {
      setRemaining((s) => (s > 0 ? s - 1 : 0))
    }, 1000)
    return () => clearInterval(id)
  }, [over, remaining > 0])

  const copyResult = () => {
    if (!p.share_text) return
    navigator.clipboard?.writeText(p.share_text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    })
  }

  const submit = async (e) => {
    e.preventDefault()
    if (guess.length !== p.length) return setError(new Error(`The word has ${p.length} letters.`))
    setBusy(true); setError(null)
    try {
      const res = await puzzle.guess(guess.toLowerCase())
      setP(res); setGuess('')
      if (res.status !== 'playing') {
        refresh().catch(() => {})
        reloadStats()
        setShowModal(true)
      }
    } catch (err) { setError(err) } finally { setBusy(false) }
  }

  const rows = []
  for (let i = 0; i < p.max_guesses; i++) {
    const g = p.guesses[i]
    if (g) rows.push(<Row key={i} letters={g.guess.split('')} states={g.letters} />)
    else if (i === p.guesses.length && !over) rows.push(<Row key={i} letters={Array.from({ length: p.length }, (_, k) => guess[k] || '')} />)
    else rows.push(<Row key={i} letters={Array(p.length).fill('')} />)
  }

  return (
    <div className="card stack" style={{ padding: '1.35rem', gap: '1.15rem' }}>
      {/* Top bar matching screenshot */}
      <div className="row row-between" style={{ gap: '.6rem', flexWrap: 'wrap' }}>
        <div className="row" style={{ gap: '.5rem', flexWrap: 'wrap' }}>
          <span className="pill blue" style={{ display: 'inline-flex', alignItems: 'center', gap: '.3rem', fontWeight: 700 }}>
            <Icons.Hash />
            Puzzle #{p.puzzle_number}
          </span>
          <span className="pill" style={{ display: 'inline-flex', alignItems: 'center', gap: '.35rem' }}>
            <Icons.Tag />
            {p.category}
          </span>
          <span className="pill amber" style={{ display: 'inline-flex', alignItems: 'center', gap: '.3rem', fontWeight: 600 }}>
            <Icons.Sparkles />
            {over ? `+${p.points_awarded} pts` : `Win for ${p.potential_points} pts`}
          </span>
        </div>

        <button
          type="button"
          onClick={onOpenBrief}
          className="pill"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '.4rem',
            cursor: 'pointer',
            color: '#7dd3fc',
            borderColor: 'rgba(96, 165, 250, 0.35)',
            background: 'rgba(43, 123, 255, 0.1)',
            fontSize: '.74rem',
            fontWeight: 700,
            letterSpacing: '.06em',
            padding: '.3rem .75rem',
          }}
        >
          <Icons.Plane size={13} />
          FLIGHT BRIEF
        </button>
      </div>

      {/* Countdown banner once finished */}
      {over && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '.45rem',
            padding: '.6rem .95rem',
            borderRadius: 12,
            background: 'rgba(43, 123, 255, 0.08)',
            border: '1px solid rgba(96, 165, 250, 0.25)',
            fontSize: '.9rem',
          }}
        >
          <span style={{ color: '#60a5fa', display: 'inline-flex' }}><Icons.Clock /></span>
          <span className="muted">Next puzzle in</span>
          <strong style={{ color: '#60a5fa', fontVariantNumeric: 'tabular-nums' }}>{clock(remaining)}</strong>
        </div>
      )}

      {/* Word reveal box when over, or letters found while playing */}
      {!over ? (
        <div>
          <div className="muted small" style={{ textAlign: 'center', marginBottom: '.45rem' }}>
            Letters found so far
          </div>
          <Row letters={p.revealed.map((l) => l || '·')} hint />
        </div>
      ) : (
        <div
          style={{
            padding: '1.1rem',
            borderRadius: 14,
            background: 'rgba(10, 14, 31, 0.5)',
            border: '1px solid rgba(96, 165, 250, 0.22)',
            textAlign: 'center',
          }}
        >
          <div className="muted small" style={{ marginBottom: '.55rem', fontWeight: 500 }}>
            {p.category}
          </div>
          <Row letters={(p.answer || '').toUpperCase().split('')} />
          <div
            className="small"
            style={{
              marginTop: '.65rem',
              fontWeight: 600,
              color: p.status === 'won' ? '#5fe0aa' : '#f5b942',
            }}
          >
            {p.status === 'won'
              ? `Solved in ${p.guesses.length}/${p.max_guesses} attempts!`
              : `${p.max_guesses}/${p.max_guesses} attempts used, out of guesses`}
          </div>
        </div>
      )}

      {/* Flight Intel clues */}
      {p.clues.length > 0 && (
        <div className="stack" style={{ gap: '.55rem' }}>
          <div className="row row-between" style={{ marginBottom: '.1rem' }}>
            <strong style={{ fontSize: '.78rem', letterSpacing: '.09em', textTransform: 'uppercase' }}>
              Flight Intel
            </strong>
            <span className="muted small">{p.clues.length}/{p.total_clues} unlocked</span>
          </div>
          {p.clues.map((c, i) => (
            <div
              key={i}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '.7rem',
                padding: '.78rem .95rem',
                borderRadius: 12,
                background: 'rgba(13, 21, 44, 0.72)',
                border: '1px solid rgba(96, 165, 250, 0.2)',
                fontSize: '.91rem',
                lineHeight: 1.5,
              }}
            >
              <span style={{ color: '#60a5fa', marginTop: 2, display: 'inline-flex' }}>
                <Icons.Plane size={15} />
              </span>
              <span>{i + 1}. {c}</span>
            </div>
          ))}
        </div>
      )}

      {/* Guesses grid */}
      <div>
        <div style={{ fontWeight: 700, fontSize: '.92rem', marginBottom: '.55rem' }}>
          Your guesses
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '.4rem' }}>
          {rows}
        </div>
      </div>

      {error && <ErrorBox error={error} />}

      {!over ? (
        <>
          <form className="row" onSubmit={submit} style={{ flexWrap: 'nowrap', gap: '.6rem' }}>
            <input
              style={{
                flex: 1,
                minWidth: 0,
                textTransform: 'uppercase',
                letterSpacing: '.18em',
                textAlign: 'center',
                fontWeight: 600,
              }}
              maxLength={p.length}
              value={guess}
              autoFocus
              placeholder={`${p.length} letters`}
              onChange={(e) => setGuess(e.target.value.replace(/[^a-zA-Z]/g, ''))}
              aria-label="Your guess"
            />
            <button className="btn" disabled={busy || guess.length !== p.length} style={{ flexShrink: 0 }}>
              Guess
            </button>
          </form>
          <p className="muted small" style={{ textAlign: 'center', margin: 0 }}>
            {p.guesses_left} guesses left · Streak {p.current_streak}
          </p>
        </>
      ) : (
        <div
          className="row row-between"
          style={{
            paddingTop: '.75rem',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          }}
        >
          <div className="small">
            <div className="muted">Next puzzle in</div>
            <strong style={{ color: '#60a5fa', fontSize: '1.1rem', fontVariantNumeric: 'tabular-nums' }}>
              {clock(remaining)}
            </strong>
          </div>
          <button
            type="button"
            className="btn"
            onClick={() => setShowModal(true)}
            style={{ borderRadius: 999, paddingLeft: '1.25rem', paddingRight: '1.25rem' }}
          >
            <Icons.Share /> Result
          </button>
        </div>
      )}

      {showModal && (
        <ResultModal
          p={p}
          stats={statsData}
          copied={copied}
          onCopy={copyResult}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  )
}

export default function Puzzle() {
  useDocumentTitle('Daily Puzzle')
  const today = useAsync(() => puzzle.today(), [])
  const stats = useAsync(() => puzzle.stats(), [])
  const [showBrief, setShowBrief] = useState(false)

  return (
    <>
      <PageHeader title="Daily Puzzle" subtitle="One word a day. Fewer guesses earn more points." />
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '1.25rem',
          maxWidth: 1320,
          margin: '0 auto',
          alignItems: 'start',
        }}
      >
        <div className="async-slot puzzle-game-slot">
          <Async state={today}>
            {(p) => (
              <Game
                initial={p}
                statsData={stats.data}
                reloadStats={stats.reload}
                onOpenBrief={() => setShowBrief(true)}
              />
            )}
          </Async>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
          <div className="async-slot puzzle-stats-slot">
            <Async state={stats}>
              {(s) => (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '.85rem' }}>
                  <StatCard icon="puzzle" label="Played" value={s.played} />
                  <StatCard icon="check" label="Win rate" value={`${s.win_rate}%`} tone="green" />
                  <StatCard icon="flame" label="Streak" value={s.current_streak} tone="amber" />
                  <StatCard icon="trophy" label="Best streak" value={s.best_streak} tone="purple" />
                </div>
              )}
            </Async>
          </div>

          <div className="card stack" style={{ padding: '1.2rem 1.3rem', gap: '.85rem' }}>
            <strong style={{ fontSize: '.95rem' }}>How to play</strong>
            <div className="stack" style={{ gap: '.7rem' }}>
              {[
                [Icons.Puzzle, 'Every day there is one key term from the courses.'],
                [Icons.Bulb, 'Each wrong guess unlocks a more obvious clue.'],
                [Icons.Palette, 'Green = right place, Yellow = wrong place, Grey = not in word.'],
                [Icons.Star, 'Fewer guesses earn higher points.'],
                [Icons.Flame, 'Solving keeps your daily streak alive.'],
              ].map(([IconComp, text], i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '.7rem' }}>
                  <span
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      background: 'rgba(43, 123, 255, 0.14)',
                      border: '1px solid rgba(96, 165, 250, 0.25)',
                      color: '#60a5fa',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <IconComp />
                  </span>
                  <span className="muted small" style={{ lineHeight: 1.45, paddingTop: '.2rem' }}>
                    {text}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {showBrief && <HowToPlayModal maxGuesses={today.data?.max_guesses} onClose={() => setShowBrief(false)} />}
    </>
  )
}