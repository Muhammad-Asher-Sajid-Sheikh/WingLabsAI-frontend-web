import { Link } from 'react-router-dom'
import Icon from './Icon'
import { LANGUAGES } from '../config'

export const Spinner = ({ label = 'Loading…' }) => (
  <div className="center-box" role="status"><div className="spinner" /><span className="muted">{label}</span></div>
)

export const ErrorBox = ({ error, onRetry }) => (
  <div className="alert alert-error" role="alert">
    <span>{error?.message || String(error)}</span>
    {onRetry && <button className="btn btn-small btn-ghost" onClick={onRetry}>Try again</button>}
  </div>
)

// Shows a spinner / error / the content. `state` is the object returned by useAsync.
export function Async({ state, children, label }) {
  if (state.loading && state.data == null) return <Spinner label={label} />
  if (state.error) return <ErrorBox error={state.error} onRetry={state.reload} />
  return state.data ? children(state.data) : null
}

export const ProgressBar = ({ value, tone }) => (
  <div className={`progress ${tone || ''}`} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
    <div style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
  </div>
)

export const PageHeader = ({ title, subtitle, action }) => (
  <div className="page-header">
    <div><h1>{title}</h1>{subtitle && <p className="muted">{subtitle}</p>}</div>
    {action}
  </div>
)

export const StatCard = ({ icon, label, value, tone }) => (
  <div className={`stat ${tone || ''}`}>
    <div className="stat-icon"><Icon name={icon} /></div>
    <div><div className="stat-value">{value}</div><div className="muted small">{label}</div></div>
  </div>
)

export const Empty = ({ title, text, to, cta }) => (
  <div className="empty card">
    <h3>{title}</h3>
    {text && <p className="muted">{text}</p>}
    {to && <Link className="btn" to={to}>{cta}</Link>}
  </div>
)

export const LanguageToggle = ({ value, onChange }) => (
  <div className="seg" role="group" aria-label="Language">
    {LANGUAGES.map(({ value: languageValue, label }) => (
      <button key={languageValue} type="button" className={value === languageValue ? 'on' : ''} onClick={() => onChange(languageValue)}>{label}</button>
    ))}
  </div>
)
