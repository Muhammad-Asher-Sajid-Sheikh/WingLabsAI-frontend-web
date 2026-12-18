import { useState } from 'react'
import { auth as authApi, profile as profileApi, progress, quiz } from '../api/api'
import { useAuth } from '../context/AuthContext'
import { useAsync, useDocumentTitle } from '../hooks'
import { Async, ErrorBox, PageHeader, StatCard } from '../components/ui'
import Icon from '../components/Icon'
import { getProfileBadges } from '../badges'
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from '../config'

const BADGE_THEMES = {
  amber: {
    color: '#f5b942',
    bg: 'rgba(245, 185, 66, 0.16)',
    border: 'rgba(245, 185, 66, 0.42)',
    glow: '0 0 20px rgba(245, 185, 66, 0.22)',
  },
  green: {
    color: '#5fe0aa',
    bg: 'rgba(31, 169, 113, 0.16)',
    border: 'rgba(31, 169, 113, 0.42)',
    glow: '0 0 20px rgba(31, 169, 113, 0.22)',
  },
  blue: {
    color: '#60a5fa',
    bg: 'rgba(96, 165, 250, 0.16)',
    border: 'rgba(96, 165, 250, 0.42)',
    glow: '0 0 20px rgba(96, 165, 250, 0.22)',
  },
  coral: {
    color: '#fb7185',
    bg: 'rgba(251, 113, 133, 0.16)',
    border: 'rgba(251, 113, 133, 0.42)',
    glow: '0 0 20px rgba(251, 113, 133, 0.22)',
  },
}

const zones = () => {
  try {
    return Intl.supportedValuesOf('timeZone')
  } catch {
    return []
  }
}

const quizIconProps = (size = 14) => ({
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

const QuizIcons = {
  History: () => (
    <svg {...quizIconProps(18)}>
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
      <path d="M12 7v5l4 2" />
    </svg>
  ),
  Calendar: () => (
    <svg {...quizIconProps(13)}>
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  ),
  Target: () => (
    <svg {...quizIconProps(13)}>
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  ),
  Bolt: () => (
    <svg {...quizIconProps(13)}>
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  ),
  Check: () => (
    <svg {...quizIconProps(14)}>
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  X: () => (
    <svg {...quizIconProps(14)}>
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  ),
  Minus: () => (
    <svg {...quizIconProps(14)}>
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  ),
}

export default function Profile() {
  useDocumentTitle('Profile')
  const { user, refresh } = useAuth()
  const summary = useAsync(() => progress.summary(), [])
  const history = useAsync(() => quiz.history(), [])
  const [name, setName] = useState(user.full_name)
  const [tz, setTz] = useState(user.timezone || '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [saved, setSaved] = useState(false)
  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  })
  const [passwordBusy, setPasswordBusy] = useState(false)
  const [passwordError, setPasswordError] = useState('')
  const [passwordSaved, setPasswordSaved] = useState(false)
  const list = zones()

  const save = async (e) => {
    e.preventDefault()
    setBusy(true); setError(null); setSaved(false)
    try {
      await profileApi.update({ full_name: name.trim(), timezone: tz || null })
      await refresh()
      setSaved(true)
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  const changePassword = async (event) => {
    event.preventDefault()
    setPasswordError('')
    setPasswordSaved(false)

    if (!passwordForm.current_password) {
      return setPasswordError('Current password is required.')
    }
    if (!passwordForm.new_password) {
      return setPasswordError('New password is required.')
    }
    if (passwordForm.new_password.length < PASSWORD_MIN_LENGTH) {
      return setPasswordError(`New password must be at least ${PASSWORD_MIN_LENGTH} characters.`)
    }
    if (passwordForm.new_password !== passwordForm.confirm_password) {
      return setPasswordError('New passwords do not match.')
    }
    if (passwordForm.new_password === passwordForm.current_password) {
      return setPasswordError('New password must be different from the current password.')
    }

    setPasswordBusy(true)
    try {
      await authApi.changePassword(passwordForm.current_password, passwordForm.new_password)
      setPasswordForm({ current_password: '', new_password: '', confirm_password: '' })
      setPasswordSaved(true)
    } catch (err) {
      setPasswordError(err.message)
    } finally {
      setPasswordBusy(false)
    }
  }

  const initial = (user.full_name || user.email || '?').trim().charAt(0).toUpperCase()

  return (
    <>
      <PageHeader title="Profile" subtitle="Manage your account details, badges, and quiz activity." />

      <div className="stack" style={{ width: '100%', gap: '1.5rem' }}>
        {/* Identity banner */}
        <div
          className="card"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1.1rem',
            padding: '1.25rem 1.5rem',
            background:
              'linear-gradient(90deg, rgba(96, 165, 250, 0.14) 0%, rgba(245, 185, 66, 0.06) 55%, var(--card) 100%)',
            borderColor: 'rgba(96, 165, 250, 0.32)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div
              style={{
                width: 54,
                height: 54,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #2b7bff, #60a5fa)',
                color: '#fff',
                fontSize: '1.4rem',
                fontWeight: 800,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 0 24px rgba(96, 165, 250, 0.35)',
                flexShrink: 0,
              }}
            >
              {initial}
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.28rem', lineHeight: 1.2 }}>{user.full_name}</h2>
              <div className="muted small" style={{ marginTop: '.2rem' }}>{user.email}</div>
            </div>
          </div>

          <div className="row" style={{ gap: '.55rem', flexWrap: 'wrap' }}>
            <span
              className="pill"
              style={{
                color: '#f5b942',
                borderColor: 'rgba(245, 185, 66, 0.4)',
                background: 'rgba(245, 185, 66, 0.1)',
                fontWeight: 600,
                fontSize: '.78rem',
              }}
            >
              <Icon name="star" size={13} /> {user.total_points} pts
            </span>
            <span
              className="pill green"
              style={{ fontWeight: 600, fontSize: '.78rem' }}
            >
              <Icon name="trophy" size={13} /> {user.level_name} · Lvl {user.difficulty_level}
            </span>
          </div>
        </div>

        {/* Stat cards */}
        <div className="grid grid-4">
          <StatCard icon="star" label="Points" value={user.total_points} tone="amber" />
          <StatCard icon="flame" label="Current streak" value={user.current_streak} tone="amber" />
          <StatCard icon="flame" label="Longest streak" value={user.longest_streak} tone="purple" />
          <StatCard icon="trophy" label={`Level ${user.difficulty_level}`} value={user.level_name} tone="green" />
        </div>

        {/* Edit profile + Badges side-by-side */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
            gap: '1.25rem',
            alignItems: 'start',
          }}
        >
          <form
            className="card stack"
            onSubmit={save}
            style={{
              gap: '1rem',
              padding: '1.4rem',
              borderColor: 'rgba(96, 165, 250, 0.25)',
            }}
          >
            <h2 style={{ margin: 0, fontSize: '1.15rem' }}>Edit profile</h2>

            <div className="field" style={{ margin: 0 }}>
              <label htmlFor="n">Full name</label>
              <input
                id="n"
                required
                maxLength={120}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <p className="muted small" style={{ marginTop: '.35rem', marginBottom: 0 }}>
                This name is printed on certificates you earn from now on.
              </p>
            </div>

            <div className="field" style={{ margin: 0 }}>
              <label htmlFor="z">Time zone</label>
              {list.length ? (
                <select id="z" value={tz} onChange={(e) => setTz(e.target.value)}>
                  {!list.includes(tz) && <option value={tz}>{tz || 'Not set'}</option>}
                  {list.map((z) => (
                    <option key={z} value={z}>{z}</option>
                  ))}
                </select>
              ) : (
                <input id="z" value={tz} onChange={(e) => setTz(e.target.value)} />
              )}
            </div>

            {error && <ErrorBox error={error} />}
            {saved && (
              <div className="alert alert-ok" style={{ margin: 0 }}>
                Profile updated.
              </div>
            )}

            <div>
              <button className="btn" disabled={busy || !name.trim()}>
                {busy ? 'Saving…' : 'Save changes'}
              </button>
            </div>
          </form>

          <div
            className="card stack"
            style={{
              gap: '1rem',
              padding: '1.4rem',
              borderColor: 'rgba(245, 185, 66, 0.22)',
            }}
          >
            <div className="row row-between">
              <h2 style={{ margin: 0, fontSize: '1.15rem' }}>Badges</h2>
              <Async state={summary}>
                {(s) => {
                  const allBadges = getProfileBadges(s)
                  const unlocked = allBadges.filter((badge) => badge.got).length
                  return (
                    <span
                      className="pill"
                      style={{
                        fontSize: '.74rem',
                        fontWeight: 600,
                        color: '#f5b942',
                        borderColor: 'rgba(245, 185, 66, 0.38)',
                        background: 'rgba(245, 185, 66, 0.1)',
                      }}
                    >
                      {unlocked}/{allBadges.length} Unlocked
                    </span>
                  )
                }}
              </Async>
            </div>

            <Async state={summary}>
              {(s) => (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
                    gap: '.75rem',
                  }}
                >
                  {getProfileBadges(s).map(({ title, text, got, tone }) => {
                    const theme = BADGE_THEMES[tone] || BADGE_THEMES.amber
                    return (
                      <div
                        key={title}
                        style={{
                          padding: '1rem .8rem',
                          borderRadius: 12,
                          textAlign: 'center',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: '.45rem',
                          background: got
                            ? `linear-gradient(180deg, ${theme.bg} 0%, rgba(10, 14, 31, 0.55) 100%)`
                            : 'rgba(255, 255, 255, 0.025)',
                          border: got ? `1px solid ${theme.border}` : '1px solid rgba(255, 255, 255, 0.07)',
                          opacity: got ? 1 : 0.58,
                        }}
                      >
                        <div
                          style={{
                            width: 46,
                            height: 46,
                            borderRadius: '50%',
                            background: got ? theme.bg : 'rgba(255, 255, 255, 0.06)',
                            border: got ? `1px solid ${theme.border}` : '1px solid rgba(255, 255, 255, 0.1)',
                            color: got ? theme.color : 'var(--muted)',
                            boxShadow: got ? theme.glow : 'none',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <Icon name="award" size={22} />
                        </div>
                        <strong className="small" style={{ color: got ? '#eef1fb' : 'var(--muted)' }}>
                          {title}
                        </strong>
                        <div className="muted" style={{ fontSize: '.74rem', lineHeight: 1.35 }}>
                          {text}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </Async>
          </div>
        </div>

        <form
          className="card stack"
          onSubmit={changePassword}
          style={{
            gap: '1rem',
            padding: '1.4rem',
            borderColor: 'rgba(96, 165, 250, 0.25)',
          }}
        >
          <h2 style={{ margin: 0, fontSize: '1.15rem' }}>Change password</h2>

          {passwordError && <ErrorBox error={new Error(passwordError)} />}
          {passwordSaved && (
            <div className="alert alert-ok" role="status" style={{ margin: 0 }}>
              Password changed successfully.
            </div>
          )}

          <div className="field" style={{ margin: 0 }}>
            <label htmlFor="current-password">Current password</label>
            <input
              id="current-password"
              type="password"
              autoComplete="current-password"
              required
              value={passwordForm.current_password}
              onChange={(event) => setPasswordForm((form) => ({ ...form, current_password: event.target.value }))}
            />
          </div>

          <div className="field" style={{ margin: 0 }}>
            <label htmlFor="new-password">New password</label>
            <input
              id="new-password"
              type="password"
              autoComplete="new-password"
              required
              minLength={PASSWORD_MIN_LENGTH}
              maxLength={PASSWORD_MAX_LENGTH}
              value={passwordForm.new_password}
              onChange={(event) => setPasswordForm((form) => ({ ...form, new_password: event.target.value }))}
            />
          </div>

          <div className="field" style={{ margin: 0 }}>
            <label htmlFor="confirm-password">Confirm new password</label>
            <input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              required
              minLength={PASSWORD_MIN_LENGTH}
              maxLength={PASSWORD_MAX_LENGTH}
              value={passwordForm.confirm_password}
              onChange={(event) => setPasswordForm((form) => ({ ...form, confirm_password: event.target.value }))}
            />
          </div>

          <div>
            <button className="btn" disabled={passwordBusy}>
              {passwordBusy ? 'Changing…' : 'Change password'}
            </button>
          </div>
        </form>

        {/* Quiz history */}
        <section className="stack" style={{ gap: '.85rem' }}>
          <h2 style={{ margin: 0, display: 'inline-flex', alignItems: 'center', gap: '.55rem' }}>
            <span style={{ color: '#60a5fa', display: 'inline-flex' }}>
              <QuizIcons.History />
            </span>
            Quiz history
          </h2>
          <Async state={history}>
            {(h) => {
              const rows = h.filter((x) => x.submitted).slice(0, 10)
              if (rows.length === 0) {
                return <p className="muted" style={{ margin: 0 }}>You have not taken a quiz yet.</p>
              }
              return (
                <div
                  className="card"
                  style={{ overflowX: 'auto', padding: '0.75rem 1.35rem 1rem' }}
                >
                  <table
                    className="simple"
                    style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 6px' }}
                  >
                    <thead>
                      <tr>
                        <th style={{ fontSize: '.72rem', textTransform: 'uppercase', letterSpacing: '.08em', color: 'var(--muted)', paddingBottom: '.5rem', border: 0 }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '.4rem' }}>
                            <QuizIcons.Calendar /> Date
                          </span>
                        </th>
                        <th style={{ width: 220, fontSize: '.72rem', textTransform: 'uppercase', letterSpacing: '.08em', color: 'var(--muted)', paddingBottom: '.5rem', border: 0 }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '.4rem' }}>
                            <QuizIcons.Target /> Score
                          </span>
                        </th>
                        <th style={{ width: 160, textAlign: 'right', fontSize: '.72rem', textTransform: 'uppercase', letterSpacing: '.08em', color: 'var(--muted)', paddingBottom: '.5rem', border: 0 }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'flex-end', gap: '.35rem' }}>
                            <QuizIcons.Bolt /> Difficulty
                          </span>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((x) => {
                        const pct = x.total ? Math.round((Number(x.score) / Number(x.total)) * 100) : 0
                        const isPerfect = pct === 100
                        const isZero = pct === 0
                        const barColor = isPerfect
                          ? 'linear-gradient(90deg, #1fa971, #5fe0aa)'
                          : isZero
                            ? 'rgba(251, 113, 133, 0.7)'
                            : 'linear-gradient(90deg, #2b7bff, #60a5fa)'
                        const rowBg = isPerfect
                          ? 'linear-gradient(90deg, rgba(31, 169, 113, 0.12) 0%, rgba(31, 169, 113, 0.03) 100%)'
                          : 'rgba(255, 255, 255, 0.025)'
                        const cellBorder = isPerfect
                          ? '1px solid rgba(31, 169, 113, 0.35)'
                          : '1px solid rgba(255, 255, 255, 0.06)'
                        const scoreColor = isPerfect ? '#5fe0aa' : isZero ? '#fb7185' : '#9cc4ff'
                        const badgeBg = isPerfect
                          ? 'rgba(31, 169, 113, 0.18)'
                          : isZero
                            ? 'rgba(251, 113, 133, 0.16)'
                            : 'rgba(96, 165, 250, 0.16)'
                        const badgeBorder = isPerfect
                          ? 'rgba(31, 169, 113, 0.42)'
                          : isZero
                            ? 'rgba(251, 113, 133, 0.38)'
                            : 'rgba(96, 165, 250, 0.38)'

                        return (
                          <tr key={x.attempt_id}>
                            <td
                              style={{
                                background: rowBg,
                                borderTop: cellBorder,
                                borderBottom: cellBorder,
                                borderLeft: isPerfect ? '3px solid var(--green)' : cellBorder,
                                borderTopLeftRadius: 10,
                                borderBottomLeftRadius: 10,
                                padding: '0.8rem 0.9rem',
                                fontWeight: 500,
                              }}
                            >
                              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '.7rem' }}>
                                <span
                                  style={{
                                    width: 28,
                                    height: 28,
                                    borderRadius: '50%',
                                    background: badgeBg,
                                    border: `1px solid ${badgeBorder}`,
                                    color: scoreColor,
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0,
                                  }}
                                >
                                  {isPerfect ? <QuizIcons.Check /> : isZero ? <QuizIcons.X /> : <QuizIcons.Minus />}
                                </span>
                                <span>{new Date(x.created_at).toLocaleDateString()}</span>
                              </div>
                            </td>
                            <td
                              style={{
                                background: rowBg,
                                borderTop: cellBorder,
                                borderBottom: cellBorder,
                                padding: '0.8rem 0.75rem',
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', gap: '.75rem' }}>
                                <span style={{ fontWeight: 700, fontSize: '.9rem', color: scoreColor, minWidth: 34 }}>
                                  {x.score}/{x.total}
                                </span>
                                <div
                                  style={{
                                    width: 100,
                                    height: 5,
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
                                      background: barColor,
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
                                borderRight: cellBorder,
                                borderTopRightRadius: 10,
                                borderBottomRightRadius: 10,
                                padding: '0.8rem 0.9rem',
                                textAlign: 'right',
                              }}
                            >
                              <span
                                className="pill blue"
                                style={{
                                  fontSize: '.74rem',
                                  padding: '.18rem .65rem',
                                  fontWeight: 600,
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '.3rem',
                                }}
                              >
                                <QuizIcons.Bolt /> Difficulty {x.difficulty}
                              </span>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )
            }}
          </Async>
        </section>
      </div>
    </>
  )
}