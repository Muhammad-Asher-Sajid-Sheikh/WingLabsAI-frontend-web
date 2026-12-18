import ReactMarkdown from 'react-markdown'

const iconProps = (size = 16) => ({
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
  Plane: () => (
    <svg {...iconProps(15)}>
      <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />
    </svg>
  ),
  Wind: () => (
    <svg {...iconProps(15)}>
      <path d="M9.59 4.59A2 2 0 1 1 11 8H2m10.59 11.41A2 2 0 1 0 14 16H2m15.73-8.27A2.5 2.5 0 1 1 19.5 12H2" />
    </svg>
  ),
  Zap: () => (
    <svg {...iconProps(15)}>
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  ),
  Bulb: () => (
    <svg {...iconProps(15)}>
      <path d="M9 18h6" />
      <path d="M10 22h4" />
      <path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z" />
    </svg>
  ),
  Alert: () => (
    <svg {...iconProps(15)}>
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  ),
  Code: () => (
    <svg {...iconProps(14)}>
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
    </svg>
  ),
  Chevron: () => (
    <svg {...iconProps(14)}>
      <polyline points="9 18 15 12 9 6" />
    </svg>
  ),
  Sparkles: () => (
    <svg {...iconProps(15)}>
      <path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z" />
    </svg>
  ),
}

// Pick an icon + WingLabs accent color based on the heading text
function pickHeadingStyle(text = '') {
  const t = String(text).toLowerCase()
  if (/speed|fast|power|thrust|energy|force|pressure/.test(t)) {
    return {
      Icon: Icons.Zap,
      color: '#f5b942',
      bg: 'rgba(245, 185, 66, 0.14)',
      border: 'rgba(245, 185, 66, 0.35)',
    }
  }
  if (/lift|wing|air|flow|drag|aerodynamic|airfoil/.test(t)) {
    return {
      Icon: Icons.Wind,
      color: '#60a5fa',
      bg: 'rgba(96, 165, 250, 0.14)',
      border: 'rgba(96, 165, 250, 0.35)',
    }
  }
  if (/stall|warn|danger|limit|mistake|error/.test(t)) {
    return {
      Icon: Icons.Alert,
      color: '#fb7185',
      bg: 'rgba(251, 113, 133, 0.14)',
      border: 'rgba(251, 113, 133, 0.35)',
    }
  }
  if (/flight|plane|aircraft|landing|takeoff|pilot/.test(t)) {
    return {
      Icon: Icons.Plane,
      color: '#5fe0aa',
      bg: 'rgba(31, 169, 113, 0.14)',
      border: 'rgba(31, 169, 113, 0.35)',
    }
  }
  if (/what|how|why|example|summary|tip|note/.test(t)) {
    return {
      Icon: Icons.Bulb,
      color: '#5fe0aa',
      bg: 'rgba(31, 169, 113, 0.14)',
      border: 'rgba(31, 169, 113, 0.35)',
    }
  }
  return {
    Icon: Icons.Sparkles,
    color: '#60a5fa',
    bg: 'rgba(96, 165, 250, 0.14)',
    border: 'rgba(96, 165, 250, 0.35)',
  }
}

const textFromChildren = (children) =>
  Array.isArray(children)
    ? children.map((c) => (typeof c === 'string' ? c : '')).join(' ')
    : typeof children === 'string'
      ? children
      : ''

export default function Markdown({ children }) {
  return (
    <div className="md-content">
      <ReactMarkdown
        components={{
          h2: ({ children }) => {
            const { Icon, color, bg, border } = pickHeadingStyle(textFromChildren(children))
            return (
              <h2
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '.65rem',
                  marginTop: '1.5rem',
                  marginBottom: '.65rem',
                }}
              >
                <span
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: 8,
                    background: bg,
                    border: `1px solid ${border}`,
                    color,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Icon />
                </span>
                <span>{children}</span>
              </h2>
            )
          },
          h3: ({ children }) => {
            const { Icon, color, bg, border } = pickHeadingStyle(textFromChildren(children))
            return (
              <h3
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '.55rem',
                  marginTop: '1.3rem',
                  marginBottom: '.55rem',
                }}
              >
                <span
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: 7,
                    background: bg,
                    border: `1px solid ${border}`,
                    color,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Icon />
                </span>
                <span>{children}</span>
              </h3>
            )
          },
          pre: ({ children }) => (
            <div
              style={{
                margin: '1rem 0',
                borderRadius: 12,
                overflow: 'hidden',
                border: '1px solid rgba(96, 165, 250, 0.25)',
                background: 'rgba(9, 14, 30, 0.85)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '.45rem',
                  padding: '.45rem .85rem',
                  fontSize: '.72rem',
                  fontWeight: 600,
                  letterSpacing: '.06em',
                  textTransform: 'uppercase',
                  color: '#60a5fa',
                  background: 'rgba(96, 165, 250, 0.08)',
                  borderBottom: '1px solid rgba(96, 165, 250, 0.16)',
                }}
              >
                <Icons.Code />
                Example
              </div>
              <pre
                style={{
                  margin: 0,
                  padding: '1rem',
                  overflowX: 'auto',
                  background: 'transparent',
                  border: 0,
                }}
              >
                {children}
              </pre>
            </div>
          ),
          blockquote: ({ children }) => (
            <blockquote
              style={{
                margin: '1rem 0',
                padding: '.85rem 1rem',
                borderRadius: 10,
                borderLeft: '3px solid #f5b942',
                background: 'rgba(245, 185, 66, 0.08)',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '.65rem',
              }}
            >
              <span style={{ color: '#f5b942', marginTop: 2, display: 'inline-flex' }}>
                <Icons.Bulb />
              </span>
              <div>{children}</div>
            </blockquote>
          ),
          li: ({ children }) => (
            <li
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '.45rem',
                listStyle: 'none',
                marginBottom: '.35rem',
              }}
            >
              <span style={{ color: '#60a5fa', marginTop: 4, display: 'inline-flex' }}>
                <Icons.Chevron />
              </span>
              <span>{children}</span>
            </li>
          ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  )
}