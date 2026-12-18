import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Icon from './Icon'

const NAV_GROUPS = [
  {
    label: 'Learn',
    items: [
      ['/', 'Home', 'home', true],
      ['/courses', 'Courses', 'book'],
      ['/study-lab', 'AI Study Lab', 'flask'],
    ],
  },
  {
    label: 'Practice',
    items: [
      ['/projects', 'Project Lab', 'code'],
      ['/puzzle', 'Daily Puzzle', 'puzzle'],
      ['/time-travel', 'Time Travel', 'clock'],
    ],
  },
  {
    label: 'Progress',
    items: [
      ['/leaderboard', 'Leaderboard', 'trophy'],
      ['/certificates', 'Certificates', 'award'],
      ['/profile', 'Profile', 'user'],
    ],
  },
]

export default function Layout() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => setOpen(false), [pathname])

  const initial = (user?.full_name || '?').trim().slice(0, 1).toUpperCase()

  return (
    <div className="shell">
      <header className="topbar">
        <button className="icon-btn" aria-label="Menu" onClick={() => setOpen((o) => !o)}>
          <Icon name="menu" />
        </button>
        <span className="brand">Wing<span>Labs</span></span>
        <span
          className="pill"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '.3rem',
            color: user?.current_streak > 0 ? '#f59e0b' : 'var(--muted)',
          }}
        >
          <Icon name="flame" size={16} />
          {user.current_streak}
        </span>
      </header>

      <aside
        className={`sidebar ${open ? 'open' : ''}`}
        style={{
          width: 'var(--sidebar)',
          minWidth: 'var(--sidebar)',
          flex: '0 0 var(--sidebar)',
          display: 'flex',
          flexDirection: 'column',
          padding: '1.65rem 1.3rem 1.25rem',
          background: 'linear-gradient(180deg, #1b2847 0%, #141f38 100%)',
          borderRight: '1px solid rgba(156, 196, 255, 0.18)',
          boxShadow: '6px 0 28px rgba(0, 0, 0, 0.25)',
        }}
      >
        <div
          className="brand brand-lg"
          style={{
            padding: '0 .65rem 1.25rem',
            marginBottom: '.95rem',
            borderBottom: '1px solid rgba(156, 196, 255, 0.15)',
          }}
        >
          Wing<span>Labs</span>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem', flex: 1, overflowY: 'auto' }}>
          {NAV_GROUPS.map((group) => (
            <div key={group.label} style={{ display: 'flex', flexDirection: 'column', gap: '1px' }}>
              <div
                style={{
                  fontSize: '.7rem',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '.09em',
                  color: '#94a3b8',
                  padding: '0 .8rem .25rem',
                }}
              >
                {group.label}
              </div>

              {group.items.map(([to, label, icon, end]) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  style={({ isActive }) => ({
                    display: 'flex',
                    alignItems: 'center',
                    gap: '.75rem',
                    padding: '.48rem .9rem',
                    borderRadius: 10,
                    fontSize: '.93rem',
                    fontWeight: isActive ? 600 : 500,
                    lineHeight: 1.3,
                    textDecoration: 'none',
                    background: isActive
                      ? 'linear-gradient(90deg, rgba(59, 130, 246, 0.36) 0%, rgba(59, 130, 246, 0.16) 100%)'
                      : 'transparent',
                    color: isActive ? '#e0edff' : '#e2e8f0',
                    border: isActive ? '1px solid rgba(96, 165, 250, 0.55)' : '1px solid transparent',
                    borderLeft: isActive ? '3px solid #60a5fa' : '3px solid transparent',
                    boxShadow: isActive ? '0 4px 18px rgba(43, 123, 255, 0.18)' : 'none',
                    transition: 'background .15s, color .15s, border-color .15s',
                  })}
                >
                  <Icon name={icon} size={18} />
                  <span>{label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div
          className="sidebar-foot"
          style={{
            marginTop: '1rem',
            paddingTop: '1.1rem',
            borderTop: '1px solid rgba(156, 196, 255, 0.15)',
            display: 'flex',
            flexDirection: 'column',
            gap: '.75rem',
          }}
        >
          <div
            className="me"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '.8rem',
              padding: '.75rem .85rem',
              borderRadius: 11,
              background: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(156, 196, 255, 0.18)',
            }}
          >
            <div
              className="avatar"
              style={{
                width: 38,
                height: 38,
                borderRadius: '50%',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                fontWeight: 600,
                fontSize: '.9rem',
                background: 'rgba(59, 130, 246, 0.4)',
                color: '#e0edff',
                border: '1px solid rgba(96, 165, 250, 0.6)',
              }}
            >
              {initial}
            </div>
            <div style={{ minWidth: 0 }}>
              <strong
                style={{
                  display: 'block',
                  fontSize: '.92rem',
                  color: '#f8fafc',
                  lineHeight: 1.25,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {user.full_name}
              </strong>
              <div
                style={{
                  fontSize: '.76rem',
                  color: '#cbd5e1',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {user.total_points} pts · {user.level_name}
              </div>
            </div>
          </div>

          <button
            className="btn btn-ghost btn-block"
            onClick={logout}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '.5rem',
              padding: '.6rem .9rem',
              fontSize: '.88rem',
              borderRadius: 11,
              border: '1px solid rgba(156, 196, 255, 0.22)',
              background: 'rgba(255, 255, 255, 0.06)',
              color: '#e2e8f0',
            }}
          >
            <Icon name="logout" size={16} />
            Log out
          </button>
        </div>
      </aside>

      {open && <div className="scrim" onClick={() => setOpen(false)} />}
      <main className="content">
        <div className="route-content" key={pathname}>
          <Outlet />
        </div>
      </main>
    </div>
  )
}