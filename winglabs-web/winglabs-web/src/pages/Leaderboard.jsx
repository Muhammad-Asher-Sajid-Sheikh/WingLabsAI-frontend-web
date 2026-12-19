import { progress } from '../api/api'
import { useAsync, useDocumentTitle } from '../hooks'
import { Async, Empty, PageHeader } from '../components/ui'
import Icon from '../components/Icon'
import { LEADERBOARD_SIZE } from '../config'

const MEDAL_COLORS = {
  1: '#f59e0b', // gold
  2: '#cbd5e1', // silver
  3: '#d97706', // bronze
}

export default function Leaderboard() {
  useDocumentTitle('Leaderboard')
  const state = useAsync(() => progress.leaderboard(LEADERBOARD_SIZE), [])

  return (
    <>
      <PageHeader title="Leaderboard" subtitle="Top learners by points." />
      <Async state={state}>{(rows) => {
        if (rows.length === 0) {
          return <Empty title="No one is ranked yet" text="Read a lesson to get on the board." />
        }

        const maxPoints = Math.max(...rows.map((r) => r.total_points || 0), 1)

        return (
          <div
            className="card"
            style={{
              maxWidth: 920,
              padding: '0.75rem 1.5rem 1.15rem',
              overflowX: 'auto',
            }}
          >
            <table className="simple" style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 6px' }}>
              <thead>
                <tr>
                  <th
                    style={{
                      width: 64,
                      textAlign: 'center',
                      fontSize: '.72rem',
                      textTransform: 'uppercase',
                      letterSpacing: '.08em',
                      color: 'var(--muted)',
                      paddingBottom: '.6rem',
                    }}
                  >
                    Rank
                  </th>
                  <th
                    style={{
                      textAlign: 'left',
                      fontSize: '.72rem',
                      textTransform: 'uppercase',
                      letterSpacing: '.08em',
                      color: 'var(--muted)',
                      paddingBottom: '.6rem',
                    }}
                  >
                    Learner
                  </th>
                  <th
                    style={{
                      width: 190,
                      textAlign: 'right',
                      fontSize: '.72rem',
                      textTransform: 'uppercase',
                      letterSpacing: '.08em',
                      color: 'var(--muted)',
                      paddingBottom: '.6rem',
                    }}
                  >
                    Points
                  </th>
                  <th
                    style={{
                      width: 120,
                      textAlign: 'right',
                      fontSize: '.72rem',
                      textTransform: 'uppercase',
                      letterSpacing: '.08em',
                      color: 'var(--muted)',
                      paddingBottom: '.6rem',
                    }}
                  >
                    Streak
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const isMe = !!r.is_me
                  const hasTrophy = r.rank <= 3 && (r.total_points || 0) > 0
                  const medalColor = hasTrophy ? MEDAL_COLORS[r.rank] : null
                  const initial = (r.full_name || '?').trim().charAt(0).toUpperCase()
                  const pct = Math.max(0, Math.min(100, Math.round(((r.total_points || 0) / maxPoints) * 100)))

                  const rowBg = isMe
                    ? 'linear-gradient(90deg, rgba(43, 123, 255, 0.22) 0%, rgba(43, 123, 255, 0.08) 100%)'
                    : 'rgba(255, 255, 255, 0.02)'

                  const cellBorder = isMe
                    ? '1px solid rgba(43, 123, 255, 0.35)'
                    : '1px solid rgba(255, 255, 255, 0.05)'

                  return (
                    <tr key={r.user_id}>
                      <td
                        className="rank"
                        style={{
                          background: rowBg,
                          borderTop: cellBorder,
                          borderBottom: cellBorder,
                          borderLeft: isMe ? '3px solid #3b82f6' : cellBorder,
                          borderTopLeftRadius: 10,
                          borderBottomLeftRadius: 10,
                          padding: '0.9rem 0.5rem',
                          textAlign: 'center',
                          fontWeight: 600,
                          color: medalColor || 'var(--muted)',
                        }}
                      >
                        {hasTrophy ? (
                          <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: medalColor }}>
                            <Icon name="trophy" size={18} />
                          </span>
                        ) : (
                          r.rank
                        )}
                      </td>

                      <td
                        style={{
                          background: rowBg,
                          borderTop: cellBorder,
                          borderBottom: cellBorder,
                          padding: '0.9rem 0.75rem',
                          textAlign: 'left',
                        }}
                      >
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '.8rem' }}>
                          <span
                            style={{
                              width: 32,
                              height: 32,
                              borderRadius: '50%',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '.82rem',
                              fontWeight: 600,
                              flexShrink: 0,
                              background: isMe ? 'rgba(43, 123, 255, 0.35)' : 'rgba(255, 255, 255, 0.07)',
                              color: isMe ? '#9cc4ff' : 'var(--text)',
                              border: isMe ? '1px solid rgba(43, 123, 255, 0.55)' : '1px solid rgba(255, 255, 255, 0.12)',
                            }}
                          >
                            {initial}
                          </span>
                          <span style={{ fontWeight: isMe ? 600 : 500, fontSize: '.94rem' }}>{r.full_name}</span>
                          {isMe && (
                            <span
                              className="pill blue"
                              style={{ fontSize: '.68rem', padding: '.15rem .55rem', fontWeight: 600 }}
                            >
                              You
                            </span>
                          )}
                        </div>
                      </td>

                      <td
                        style={{
                          background: rowBg,
                          borderTop: cellBorder,
                          borderBottom: cellBorder,
                          padding: '0.9rem 0.75rem',
                          textAlign: 'right',
                        }}
                      >
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '.3rem' }}>
                          <span style={{ fontWeight: 600, fontSize: '.94rem', color: isMe ? '#9cc4ff' : 'var(--text)' }}>
                            {r.total_points}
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
                                background: isMe ? 'linear-gradient(90deg, #3b82f6, #60a5fa)' : 'rgba(148, 163, 184, 0.45)',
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
                          padding: '0.9rem 1rem 0.9rem 0.5rem',
                          textAlign: 'right',
                        }}
                      >
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'flex-end',
                            gap: '.3rem',
                            color: r.current_streak > 0 ? '#f59e0b' : 'var(--muted)',
                            fontWeight: r.current_streak > 0 ? 600 : 400,
                            fontSize: '.92rem',
                          }}
                        >
                          <Icon name="flame" size={14} />
                          {r.current_streak}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )
      }}</Async>
    </>
  )
}