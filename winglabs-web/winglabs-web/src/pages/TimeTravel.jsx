import { useEffect, useRef, useState } from 'react'
import { timeTravel } from '../api/api'
import { useAuth } from '../context/AuthContext'
import { useAsync, useDocumentTitle } from '../hooks'
import { Async, ErrorBox, LanguageToggle, PageHeader } from '../components/ui'
import Markdown from '../components/Markdown'
import Icon from '../components/Icon'
import { DEFAULT_LANGUAGE, TIME_TRAVEL_ANSWER_CHARACTER_LIMIT } from '../config'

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
  Plane: ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" style={{ flexShrink: 0 }}>
      <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
    </svg>
  ),
  Heart: ({ filled }) => (
    <svg
      width={16}
      height={16}
      viewBox="0 0 24 24"
      fill={filled ? '#fb7185' : 'none'}
      stroke={filled ? '#fb7185' : 'var(--muted)'}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ flexShrink: 0 }}
    >
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  ),
  Cloud: () => (
    <svg {...iconProps(15)}>
      <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
    </svg>
  ),
  FileText: () => (
    <svg {...iconProps(15)}>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
    </svg>
  ),
  Search: () => (
    <svg {...iconProps(15)}>
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  ),
  Flag: () => (
    <svg {...iconProps(15)}>
      <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
      <line x1="4" y1="22" x2="4" y2="15" />
    </svg>
  ),
  Check: () => (
    <svg {...iconProps(13)}>
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  Info: () => (
    <svg {...iconProps(15)}>
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="16" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12.01" y2="8" />
    </svg>
  ),
  ArrowLeft: () => (
    <svg {...iconProps(15)}>
      <line x1="19" y1="12" x2="5" y2="12" />
      <polyline points="12 19 5 12 12 5" />
    </svg>
  ),
}

// Converts "hot-mountain-1948" -> { name: "Hot Mountain", year: "1948" }
function parseScenario(id = '') {
  const parts = String(id).split('-')
  const last = parts[parts.length - 1]
  const hasYear = /^\d{4}$/.test(last)
  const year = hasYear ? last : null
  const words = hasYear ? parts.slice(0, -1) : parts
  const name = words
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
    .join(' ')
  return { name: name || id, year }
}

// Minimal aviation-tech schematic SVG (no spoilers, strictly depicts the scenario facts)
function ScenarioDiagram({ scenarioId = '', title = '', story = '', weather = '' }) {
  const key = `${scenarioId} ${title} ${story} ${weather}`.toLowerCase()

  let svgContent = null
  let caption = ''

  if (key.includes('mountain') || key.includes('1948')) {
    caption = 'Flight path schematic · High-elevation runway & obstacle'
    svgContent = (
      <>
        <path
          d="M0 132 L78 58 L138 106 L210 38 L292 108 L368 62 L458 132"
          fill="rgba(59, 130, 246, 0.06)"
          stroke="rgba(96, 165, 250, 0.25)"
          strokeWidth="1.2"
        />
        <circle cx="510" cy="34" r="10" fill="rgba(245, 185, 66, 0.14)" stroke="rgba(245, 185, 66, 0.55)" strokeWidth="1.2" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
          const rad = (deg * Math.PI) / 180
          return (
            <line
              key={deg}
              x1={510 + Math.cos(rad) * 14}
              y1={34 + Math.sin(rad) * 14}
              x2={510 + Math.cos(rad) * 18}
              y2={34 + Math.sin(rad) * 18}
              stroke="rgba(245, 185, 66, 0.45)"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          )
        })}
        <line x1="28" y1="132" x2="472" y2="132" stroke="#60a5fa" strokeWidth="2.2" />
        <line x1="40" y1="132" x2="460" y2="132" stroke="rgba(255,255,255,0.22)" strokeWidth="1" strokeDasharray="10 10" />
        <line x1="28" y1="112" x2="28" y2="132" stroke="rgba(156, 196, 255, 0.4)" strokeWidth="1" />
        <text x="34" y="122" fill="rgba(156, 196, 255, 0.65)" fontSize="9.5" fontFamily="monospace">ELEV: HIGH</text>
        <path
          d="M 110 124 L 310 124 Q 395 124 475 94"
          fill="none"
          stroke="#9cc4ff"
          strokeWidth="1.6"
          strokeDasharray="5 5"
        />
        <g transform="translate(215, 114) rotate(-4) scale(0.9)">
          <path
            d="M28 6 L16 6 L10 0 L6 0 L9 6 L2 6 L0 3 L-2 3 L-1 8 L-2 10 L0 10 L2 9 L9 9 L6 15 L10 15 L16 9 L28 9 Q31 9 31 7.5 Q31 6 28 6 Z"
            fill="#9cc4ff"
          />
        </g>
        {[484, 504, 524, 544].map((x, i) => {
          const h = i % 2 === 0 ? 48 : 38
          return (
            <g key={x} transform={`translate(${x}, 132)`}>
              <line x1="0" y1="0" x2="0" y2={-h * 0.28} stroke="rgba(125, 211, 252, 0.5)" strokeWidth="1.5" />
              <polygon
                points={`0,${-h} -10,${-h * 0.28} 10,${-h * 0.28}`}
                fill="rgba(56, 189, 248, 0.14)"
                stroke="#7dd3fc"
                strokeWidth="1.2"
              />
            </g>
          )
        })}
        <text x="480" y="148" fill="rgba(125, 211, 252, 0.65)" fontSize="9" fontFamily="monospace">OBSTACLES</text>
      </>
    )
  } else if (key.includes('frost') || key.includes('ice') || key.includes('wing') || key.includes('1942')) {
    caption = 'Wing cross-section schematic · Surface condition'
    svgContent = (
      <>
        <path d="M 40 58 Q 220 34 520 56" fill="none" stroke="rgba(156, 196, 255, 0.3)" strokeWidth="1.2" strokeDasharray="6 6" />
        <path d="M 40 82 Q 220 56 520 78" fill="none" stroke="rgba(156, 196, 255, 0.3)" strokeWidth="1.2" strokeDasharray="6 6" />
        <path d="M 40 108 Q 220 116 520 104" fill="none" stroke="rgba(156, 196, 255, 0.22)" strokeWidth="1.2" strokeDasharray="6 6" />
        <path
          d="M 155 88 C 195 54, 290 50, 405 84 C 310 98, 200 102, 155 88 Z"
          fill="rgba(59, 130, 246, 0.14)"
          stroke="#9cc4ff"
          strokeWidth="1.8"
        />
        <path
          d="M 162 84 L 172 74 L 182 78 L 194 67 L 208 71 L 222 62 L 236 66"
          fill="none"
          stroke="#7dd3fc"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <text x="155" y="128" fill="rgba(125, 211, 252, 0.65)" fontSize="9.5" fontFamily="monospace">AIRFOIL · FROSTED SURFACE</text>
      </>
    )
  } else if (key.includes('runway') || key.includes('ditch') || key.includes('touch') || key.includes('overrun') || key.includes('1949')) {
    caption = 'Landing profile schematic · Touchdown & runway end'
    svgContent = (
      <>
        <line x1="28" y1="126" x2="452" y2="126" stroke="#60a5fa" strokeWidth="2.2" />
        <line x1="40" y1="126" x2="440" y2="126" stroke="rgba(255,255,255,0.22)" strokeWidth="1" strokeDasharray="10 10" />
        <line x1="240" y1="112" x2="240" y2="136" stroke="rgba(245, 185, 66, 0.55)" strokeWidth="1" strokeDasharray="3 3" />
        <text x="202" y="148" fill="rgba(245, 185, 66, 0.8)" fontSize="9" fontFamily="monospace">50% RUNWAY</text>
        <path
          d="M452 126 L474 148 L524 148 L544 126"
          fill="rgba(56, 189, 248, 0.08)"
          stroke="#7dd3fc"
          strokeWidth="1.5"
        />
        <text x="484" y="141" fill="rgba(125, 211, 252, 0.7)" fontSize="9" fontFamily="monospace">DITCH</text>
        {[46, 98].map((x) => (
          <g key={x} opacity="0.6">
            <line x1={x} y1="42" x2={x + 42} y2="42" stroke="#7dd3fc" strokeWidth="1.3" strokeLinecap="round" />
            <polyline points={`${x + 36},38 ${x + 42},42 ${x + 36},46`} fill="none" stroke="#7dd3fc" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ))}
        <text x="46" y="32" fill="rgba(125, 211, 252, 0.65)" fontSize="8.5" fontFamily="monospace">TAILWIND</text>
        <path
          d="M 38 66 L 240 120 L 468 120"
          fill="none"
          stroke="#9cc4ff"
          strokeWidth="1.7"
          strokeDasharray="6 4"
        />
        <circle cx="240" cy="120" r="4" fill="#f5b942" />
        <g transform="translate(115, 78) rotate(13) scale(0.9)">
          <path
            d="M28 6 L16 6 L10 0 L6 0 L9 6 L2 6 L0 3 L-2 3 L-1 8 L-2 10 L0 10 L2 9 L9 9 L6 15 L10 15 L16 9 L28 9 Q31 9 31 7.5 Q31 6 28 6 Z"
            fill="#9cc4ff"
          />
        </g>
      </>
    )
  } else if (key.includes('climb') || key.includes('1940')) {
    caption = 'Climb profile schematic · Expected vs. actual path'
    svgContent = (
      <>
        <line x1="28" y1="132" x2="532" y2="132" stroke="#60a5fa" strokeWidth="1.8" />
        <path d="M 60 130 L 420 34" fill="none" stroke="rgba(156, 196, 255, 0.35)" strokeWidth="1.4" strokeDasharray="6 6" />
        <path d="M 60 130 L 450 92" fill="none" stroke="#9cc4ff" strokeWidth="1.8" />
        <text x="350" y="34" fill="rgba(156, 196, 255, 0.55)" fontSize="9" fontFamily="monospace">NORMAL CLIMB</text>
        <text x="360" y="114" fill="#9cc4ff" fontSize="9" fontFamily="monospace">ACTUAL PATH</text>
      </>
    )
  } else {
    caption = 'Flight briefing schematic · Incident overview'
    svgContent = (
      <>
        <line x1="28" y1="126" x2="532" y2="126" stroke="rgba(96, 165, 250, 0.45)" strokeWidth="1.8" />
        <path
          d="M 50 112 Q 240 42 510 92"
          fill="none"
          stroke="#9cc4ff"
          strokeWidth="1.6"
          strokeDasharray="6 5"
        />
        <g transform="translate(260, 66) rotate(2) scale(0.95)">
          <path
            d="M28 6 L16 6 L10 0 L6 0 L9 6 L2 6 L0 3 L-2 3 L-1 8 L-2 10 L0 10 L2 9 L9 9 L6 15 L10 15 L16 9 L28 9 Q31 9 31 7.5 Q31 6 28 6 Z"
            fill="#9cc4ff"
          />
        </g>
        <circle cx="280" cy="79" r="34" fill="none" stroke="rgba(245, 185, 66, 0.28)" strokeWidth="1" strokeDasharray="4 4" />
        <text x="38" y="145" fill="rgba(156, 196, 255, 0.6)" fontSize="9" fontFamily="monospace">FLIGHT PATH · CHECK CLUES BELOW</text>
      </>
    )
  }

  return (
    <div
      style={{
        borderRadius: 12,
        background: 'rgba(10, 14, 31, 0.52)',
        border: '1px solid rgba(56, 189, 248, 0.2)',
        padding: '.85rem 1rem .65rem',
        overflow: 'hidden',
      }}
    >
      <svg
        viewBox="0 0 560 158"
        style={{ width: '100%', height: 'auto', display: 'block', maxHeight: 170 }}
        role="img"
        aria-label={caption}
      >
        <defs>
          <pattern id="wl-grid" width="28" height="28" patternUnits="userSpaceOnUse">
            <path d="M 28 0 L 0 0 0 28" fill="none" stroke="rgba(96, 165, 250, 0.05)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="560" height="158" fill="url(#wl-grid)" />
        {svgContent}
      </svg>
      <div
        className="muted"
        style={{
          fontSize: '.72rem',
          letterSpacing: '.06em',
          textTransform: 'uppercase',
          marginTop: '.4rem',
          textAlign: 'right',
          opacity: 0.75,
        }}
      >
        {caption}
      </div>
    </div>
  )
}

function Result({ r }) {
  const safe = !!r.accident_prevented
  return (
    <div
      className="card stack"
      style={{
        borderColor: safe ? 'rgba(31, 169, 113, 0.55)' : 'rgba(59, 130, 246, 0.45)',
        background: safe
          ? 'linear-gradient(180deg, rgba(31, 169, 113, 0.08) 0%, var(--card) 100%)'
          : 'linear-gradient(180deg, rgba(59, 130, 246, 0.08) 0%, var(--card) 100%)',
      }}
    >
      <div className="row row-between">
        <h3 style={{ margin: 0 }}>Attempt {r.attempt_number}: {r.score}/100</h3>
        <span
          className={`pill ${safe ? 'green' : 'blue'}`}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '.35rem' }}
        >
          {safe && <Icons.Check />}
          {safe ? 'Accident prevented' : 'Not yet safe'}
        </span>
      </div>

      <div className="grid grid-3" style={{ gap: '.85rem' }}>
        {[
          ['Cause', r.cause_score, 40],
          ['Solutions', r.solution_score, 40],
          ['Reasoning', r.reasoning_score, 20],
        ].map(([l, v, max]) => {
          const pct = Math.max(0, Math.min(100, (Number(v) / max) * 100))
          return (
            <div
              key={l}
              style={{
                padding: '.75rem .9rem',
                borderRadius: 12,
                background: 'rgba(10, 14, 31, 0.45)',
                border: '1px solid var(--line)',
              }}
            >
              <div className="row row-between small" style={{ marginBottom: '.35rem' }}>
                <span className="muted">{l}</span>
                <strong>{v}/{max}</strong>
              </div>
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
                    background: safe
                      ? 'linear-gradient(90deg, #1fa971, #5fe0aa)'
                      : 'linear-gradient(90deg, #2b7bff, #60a5fa)',
                    transition: 'width .4s ease',
                  }}
                />
              </div>
            </div>
          )
        })}
      </div>

      <div style={{ textAlign: 'left' }}>
        <Markdown>{r.feedback}</Markdown>
      </div>

      {r.missed_points?.length > 0 && (
        <div
          style={{
            padding: '.9rem 1.1rem',
            borderRadius: 12,
            background: 'rgba(245, 185, 66, 0.08)',
            border: '1px solid rgba(245, 185, 66, 0.28)',
          }}
        >
          <strong style={{ display: 'block', marginBottom: '.4rem', color: '#f5b942' }}>What you missed</strong>
          <ul style={{ margin: 0, paddingLeft: '1.2rem', lineHeight: 1.6 }}>
            {r.missed_points.map((m, i) => <li key={i}>{m}</li>)}
          </ul>
        </div>
      )}

      {r.session_finished && (
        <div className="alert alert-info" style={{ display: 'block', margin: 0, padding: '1rem 1.15rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '.45rem', marginBottom: '.35rem', color: '#7dd3fc' }}>
            <Icons.Info />
            <strong style={{ color: '#e6f0ff' }}>What really happened</strong>
          </div>
          <p style={{ margin: 0 }}>{r.actual_cause}</p>
          {r.recommended_solutions?.length > 0 && (
            <ul style={{ margin: '.65rem 0 0', paddingLeft: '1.2rem', lineHeight: 1.6 }}>
              {r.recommended_solutions.map((s, i) => <li key={i}>{s}</li>)}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}

function Case({ session, onDone }) {
  const { refresh } = useAuth()
  const [answer, setAnswer] = useState('')
  const [language, setLanguage] = useState(DEFAULT_LANGUAGE)
  const [mode, setMode] = useState('text')
  const [results, setResults] = useState([])
  const [left, setLeft] = useState(session.attempts_left)
  const [maxAttempts] = useState(session.attempts_left || 3)
  const [finished, setFinished] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [recording, setRecording] = useState(false)
  const recorder = useRef(null)

  useEffect(() => () => recorder.current?.stream?.getTracks().forEach((t) => t.stop()), [])

  const toggleRecord = async () => {
    if (recording) { recorder.current.stop(); return }
    setError(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const chunks = []
      const rec = new MediaRecorder(stream)
      rec.ondataavailable = (e) => chunks.push(e.data)
      rec.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop()); setRecording(false); setBusy(true)
        try {
          const { text } = await timeTravel.transcribe(new Blob(chunks, { type: rec.mimeType || 'audio/webm' }))
          setAnswer((a) => (a ? `${a} ${text}` : text)); setMode('voice')
        } catch (e) { setError(e) } finally { setBusy(false) }
      }
      recorder.current = rec; rec.start(); setRecording(true)
    } catch { setError(new Error('Microphone not available. You can type your answer instead.')) }
  }

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true); setError(null)
    try {
      const r = await timeTravel.attempt(session.session_id, { answer: answer.trim(), language, input_mode: mode })
      setResults((x) => [...x, r]); setLeft(r.attempts_left); setFinished(r.session_finished); setAnswer(''); setMode('text')
      refresh().catch(() => {})
    } catch (err) { setError(err) } finally { setBusy(false) }
  }

  return (
    <div className="stack" style={{ maxWidth: 1000, margin: '0 auto', gap: '1.25rem' }}>
      {/* Hero year banner (gold year + coral hearts from video) */}
      <div
        className="card"
        style={{
          textAlign: 'center',
          padding: '1.75rem 1.5rem',
          background: 'radial-gradient(circle at top, rgba(245, 185, 66, 0.14) 0%, rgba(43, 123, 255, 0.08) 45%, var(--card) 100%)',
          borderColor: 'rgba(245, 185, 66, 0.28)',
        }}
      >
        <div className="muted small" style={{ letterSpacing: '.14em', textTransform: 'uppercase', fontWeight: 600 }}>
          You have travelled to
        </div>
        <div
          style={{
            fontSize: 'clamp(2.4rem, 5vw, 3.4rem)',
            fontWeight: 800,
            lineHeight: 1.05,
            margin: '.35rem 0 .25rem',
            color: '#f5b942',
            letterSpacing: '.04em',
            textShadow: '0 0 28px rgba(245, 185, 66, 0.35)',
          }}
        >
          {session.year}
        </div>
        <h2 style={{ fontSize: '1.35rem', marginBottom: '.85rem' }}>{session.title}</h2>
        <div className="row" style={{ justifyContent: 'center', gap: '.5rem' }}>
          <span className="row" style={{ gap: '.3rem' }}>
            {Array.from({ length: maxAttempts }, (_, i) => (
              <Icons.Heart key={i} filled={i < left} />
            ))}
          </span>
          <span className="muted small" style={{ fontWeight: 500 }}>
            {left} {left === 1 ? 'attempt' : 'attempts'} left
          </span>
        </div>
      </div>

      {/* The Case + Diagram + Weather (cool cyan) */}
      <div className="card stack" style={{ gap: '1rem', borderColor: 'rgba(56, 189, 248, 0.28)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '.45rem', color: '#7dd3fc' }}>
          <Icons.FileText />
          <strong style={{ fontSize: '.78rem', letterSpacing: '.1em', textTransform: 'uppercase' }}>
            The Case
          </strong>
        </div>

        <div style={{ textAlign: 'left' }}>
          <style>{`.case-story .md { margin: 0; max-width: none; }`}</style>
          <div className="case-story">
            <Markdown>{session.story}</Markdown>
          </div>
        </div>

        <ScenarioDiagram
          scenarioId={session.scenario_id}
          title={session.title}
          story={session.story}
          weather={session.weather}
        />

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '.6rem',
            padding: '.7rem 1rem',
            borderRadius: 12,
            background: 'rgba(56, 189, 248, 0.1)',
            border: '1px solid rgba(56, 189, 248, 0.28)',
            color: '#e0f2fe',
            fontSize: '.92rem',
          }}
        >
          <span style={{ color: '#7dd3fc', display: 'inline-flex' }}><Icons.Cloud /></span>
          <span><strong>Weather:</strong> {session.weather}</span>
        </div>
      </div>

      {/* Clues (warm amber/gold accent from video) */}
      <div
        className="card stack"
        style={{
          gap: '.75rem',
          background: 'linear-gradient(180deg, rgba(245, 185, 66, 0.09) 0%, var(--card) 100%)',
          borderColor: 'rgba(245, 185, 66, 0.3)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '.45rem', color: '#f5b942' }}>
          <Icons.Search />
          <strong style={{ fontSize: '.78rem', letterSpacing: '.1em', textTransform: 'uppercase' }}>
            Clues
          </strong>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '.6rem' }}>
          {session.clues.map((c, i) => (
            <div
              key={i}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '.75rem',
                padding: '.75rem .95rem',
                borderRadius: 12,
                background: 'rgba(10, 14, 31, 0.42)',
                border: '1px solid rgba(245, 185, 66, 0.2)',
                fontSize: '.93rem',
                lineHeight: 1.5,
              }}
            >
              <span
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: '50%',
                  background: 'rgba(245, 185, 66, 0.18)',
                  color: '#f5b942',
                  border: '1px solid rgba(245, 185, 66, 0.42)',
                  fontWeight: 700,
                  fontSize: '.78rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  marginTop: 1,
                }}
              >
                {i + 1}
              </span>
              <span>{c}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Mission (emerald/teal accent from video) */}
      <div
        className="alert alert-info"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: '.4rem',
          padding: '1rem 1.25rem',
          margin: '1.25rem 0 0',
          borderColor: 'rgba(52, 211, 153, 0.3)',
          background: 'rgba(16, 185, 129, 0.08)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '.45rem', color: '#34d399' }}>
          <Icons.Flag />
          <strong style={{ fontSize: '.78rem', letterSpacing: '.1em', textTransform: 'uppercase' }}>
            Your Mission
          </strong>
        </div>
        <p style={{ margin: 0, fontWeight: 500, color: '#eef1fb', lineHeight: 1.55 }}>
          {session.task}
        </p>
      </div>

      {/* Past attempt results */}
      {results.map((r) => <Result key={r.id} r={r} />)}

      {/* Answer form */}
      {!finished ? (
        <form className="card stack" onSubmit={submit} style={{ gap: '.85rem' }}>
          <div className="row row-between">
            <h3 style={{ margin: 0 }}>Your answer</h3>
            <span className="muted small">{answer.length}/{TIME_TRAVEL_ANSWER_CHARACTER_LIMIT}</span>
          </div>
          <p className="muted small" style={{ margin: 0 }}>
            Explain the cause and how you would prevent it (at least 20 characters).
          </p>
          <textarea
            required
            minLength={20}
            maxLength={TIME_TRAVEL_ANSWER_CHARACTER_LIMIT}
            placeholder="What went wrong, and what will you do?"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            disabled={busy}
          />
          {error && <ErrorBox error={error} />}
          <div className="row row-between" style={{ gap: '.75rem' }}>
            <div className="row" style={{ gap: '.6rem' }}>
              <LanguageToggle value={language} onChange={setLanguage} />
              {typeof MediaRecorder !== 'undefined' && (
                <button
                  type="button"
                  className={`btn btn-small ${recording ? 'btn-danger' : 'btn-ghost'}`}
                  disabled={busy && !recording}
                  onClick={toggleRecord}
                >
                  <Icon name="mic" size={16} />
                  {recording ? 'Stop recording' : 'Speak'}
                </button>
              )}
            </div>
            <button className="btn" disabled={busy || answer.trim().length < 20}>
              {busy ? 'Working…' : 'Prevent the accident'}
            </button>
          </div>
        </form>
      ) : (
        <div className="row">
          <button className="btn" onClick={onDone}>
            <Icons.ArrowLeft /> Back to cases
          </button>
        </div>
      )}
    </div>
  )
}

export default function TimeTravel() {
  useDocumentTitle('Time Travel')
  const topics = useAsync(() => timeTravel.topics(), [])
  const history = useAsync(() => timeTravel.history(), [])
  const [session, setSession] = useState(null)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState(null)

  const start = async (topic) => {
    setBusy(topic); setError(null)
    try { setSession(await timeTravel.start(topic)) } catch (e) { setError(e) } finally { setBusy('') }
  }

  if (session) {
    return (
      <>
        <div className="row row-between" style={{ margin: '0 auto 1.25rem', maxWidth: 1000 }}>
          <div>
            <h1 style={{ marginBottom: '.2rem' }}>Time Travel</h1>
            <p className="muted small" style={{ margin: 0 }}>Find out why it happened and stop it.</p>
          </div>
          <button className="btn btn-ghost btn-small" onClick={() => { setSession(null); history.reload() }}>
            <Icons.ArrowLeft /> All cases
          </button>
        </div>
        <Case session={session} onDone={() => { setSession(null); history.reload() }} />
      </>
    )
  }

  return (
    <>
      <PageHeader
        title="Time Travel"
        subtitle="Travel to a past incident, work out the cause and prevent the accident."
      />

      {error && <ErrorBox error={error} />}

      {/* Compact info pills (Blue / Gold / Coral from video) */}
      <div className="row" style={{ marginBottom: '1.25rem', gap: '.5rem', flexWrap: 'wrap' }}>
        <span className="pill blue" style={{ fontSize: '.8rem' }}>Travel back</span>
        <span
          className="pill"
          style={{
            fontSize: '.8rem',
            color: '#f5b942',
            borderColor: 'rgba(245, 185, 66, 0.38)',
            background: 'rgba(245, 185, 66, 0.1)',
          }}
        >
          Find the cause
        </span>
        <span
          className="pill"
          style={{
            fontSize: '.8rem',
            color: '#fb7185',
            borderColor: 'rgba(251, 113, 133, 0.38)',
            background: 'rgba(251, 113, 133, 0.1)',
          }}
        >
          <Icons.Heart filled /> 3 attempts
        </span>
      </div>

      {/* Topic cards with warm gold numbered circles */}
      <Async state={topics}>{(list) => (
        <div className="grid grid-3" style={{ maxWidth: 1320, margin: '0 auto' }}>
          {list.map((t, idx) => (
            <div
              key={t.topic}
              className="card stack"
              style={{
                gap: '1rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                borderColor: 'rgba(245, 185, 66, 0.16)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '.85rem' }}>
                <span
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    background: 'rgba(245, 185, 66, 0.16)',
                    color: '#f5b942',
                    border: '1px solid rgba(245, 185, 66, 0.45)',
                    fontWeight: 700,
                    fontSize: '1rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {idx + 1}
                </span>
                <div style={{ minWidth: 0 }}>
                  <h3 style={{ margin: 0, fontSize: '1.02rem' }}>{t.title}</h3>
                  <div className="muted small">Historical aviation case</div>
                </div>
              </div>

              <button
                className="btn btn-block"
                disabled={!!busy}
                onClick={() => start(t.topic)}
              >
                <Icons.Plane size={15} />
                {busy === t.topic ? 'Loading case…' : 'Start a case'}
              </button>
            </div>
          ))}
        </div>
      )}</Async>

      {/* Recent attempts table */}
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', maxWidth: 1320, margin: '2rem auto .85rem' }}>
        <h2 style={{ margin: 0 }}>My recent attempts</h2>
      </div>

      <Async state={history}>{(h) => h.length === 0 ? (
        <p className="muted" style={{ maxWidth: 1320, margin: '0 auto' }}>No attempts yet.</p>
      ) : (
        <div
          className="card"
          style={{
            maxWidth: 1320,
            margin: '0 auto',
            overflowX: 'auto',
            padding: '0.75rem 1.35rem 1rem',
          }}
        >
          <table className="simple" style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 6px' }}>
            <thead>
              <tr>
                <th style={{ fontSize: '.72rem', textTransform: 'uppercase', letterSpacing: '.08em', color: 'var(--muted)', paddingBottom: '.55rem', border: 0 }}>
                  Case
                </th>
                <th style={{ width: 190, fontSize: '.72rem', textTransform: 'uppercase', letterSpacing: '.08em', color: 'var(--muted)', paddingBottom: '.55rem', border: 0 }}>
                  Score
                </th>
                <th style={{ width: 160, fontSize: '.72rem', textTransform: 'uppercase', letterSpacing: '.08em', color: 'var(--muted)', paddingBottom: '.55rem', border: 0 }}>
                  Status
                </th>
                <th style={{ width: 120, textAlign: 'right', fontSize: '.72rem', textTransform: 'uppercase', letterSpacing: '.08em', color: 'var(--muted)', paddingBottom: '.55rem', border: 0 }}>
                  Date
                </th>
              </tr>
            </thead>
            <tbody>
              {h.slice(0, 10).map((a) => {
                const { name, year } = parseScenario(a.scenario_id)
                const safe = !!a.accident_prevented
                const pct = Math.max(0, Math.min(100, Number(a.score) || 0))
                const rowBg = safe
                  ? 'linear-gradient(90deg, rgba(31, 169, 113, 0.14) 0%, rgba(31, 169, 113, 0.04) 100%)'
                  : 'rgba(255, 255, 255, 0.025)'
                const cellBorder = safe
                  ? '1px solid rgba(31, 169, 113, 0.35)'
                  : '1px solid rgba(255, 255, 255, 0.06)'

                return (
                  <tr key={a.id}>
                    <td
                      style={{
                        background: rowBg,
                        borderTop: cellBorder,
                        borderBottom: cellBorder,
                        borderLeft: safe ? '3px solid var(--green)' : cellBorder,
                        borderTopLeftRadius: 10,
                        borderBottomLeftRadius: 10,
                        padding: '0.85rem 0.9rem',
                      }}
                    >
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '.6rem', flexWrap: 'wrap' }}>
                        <span style={{ fontWeight: 500, fontSize: '.94rem' }}>{name}</span>
                        {year && (
                          <span
                            className="pill"
                            style={{
                              fontSize: '.7rem',
                              padding: '.1rem .5rem',
                              fontWeight: 600,
                              color: '#f5b942',
                              borderColor: 'rgba(245, 185, 66, 0.35)',
                              background: 'rgba(245, 185, 66, 0.1)',
                            }}
                          >
                            {year}
                          </span>
                        )}
                      </div>
                    </td>

                    <td
                      style={{
                        background: rowBg,
                        borderTop: cellBorder,
                        borderBottom: cellBorder,
                        padding: '0.85rem 0.75rem',
                      }}
                    >
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '.3rem' }}>
                        <span style={{ fontWeight: 600, fontSize: '.9rem', color: safe ? '#5fe0aa' : 'var(--text)' }}>
                          {pct}/100
                        </span>
                        <div
                          style={{
                            width: 110,
                            height: 4,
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
                              background: safe
                                ? 'linear-gradient(90deg, #1fa971, #5fe0aa)'
                                : 'rgba(148, 163, 184, 0.45)',
                            }}
                          />
                        </div>
                      </div>
                    </td>

                    <td
                      style={{
                        background: rowBg,
                        borderTop: cellBorder,
                        borderBottom: cellBorder,
                        padding: '0.85rem 0.75rem',
                      }}
                    >
                      <span
                        className={`pill ${safe ? 'green' : 'blue'}`}
                        style={{ fontSize: '.76rem', padding: '.2rem .65rem' }}
                      >
                        {safe ? 'Prevented' : 'Not prevented'}
                      </span>
                    </td>

                    <td
                      className="muted small"
                      style={{
                        background: rowBg,
                        borderTop: cellBorder,
                        borderBottom: cellBorder,
                        borderRight: cellBorder,
                        borderTopRightRadius: 10,
                        borderBottomRightRadius: 10,
                        padding: '0.85rem 0.9rem',
                        textAlign: 'right',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {new Date(a.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}</Async>
    </>
  )
}