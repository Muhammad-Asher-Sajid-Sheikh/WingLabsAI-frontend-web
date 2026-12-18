import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { courses } from '../api/api'
import { useAsync, useDocumentTitle } from '../hooks'
import { Async, ErrorBox, PageHeader, ProgressBar } from '../components/ui'
import Icon from '../components/Icon'

export default function CourseDetail() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const state = useAsync(() => courses.detail(slug), [slug])
  useDocumentTitle(state.data?.title || 'Course')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const start = async (course) => {
    const pages = course.modules.flatMap((m) => m.pages)
    const target = pages.find((p) => !p.is_read) || pages[0]
    if (!target) return
    setBusy(true)
    try {
      if (!course.is_enrolled) await courses.enroll(slug)
      navigate(`/courses/${slug}/lesson/${target.id}`)
    } catch (e) { setError(e); setBusy(false) }
  }

  return (
    <Async state={state}>{(c) => (
      <>
        <PageHeader title={c.title} subtitle={c.description}
          action={<button className="btn" disabled={busy || c.total_pages === 0} onClick={() => start(c)}>
            {c.completed_pages === 0 ? 'Start course' : c.is_completed ? 'Review course' : 'Continue'} <Icon name="arrowRight" size={18} />
          </button>} />
        {error && <ErrorBox error={error} />}
        <div className="card" style={{ marginBottom: '1rem' }}>
          <div className="row row-between small"><span>{c.completed_pages} of {c.total_pages} pages read</span><strong>{c.progress_percent}%</strong></div>
          <ProgressBar value={c.progress_percent} tone={c.is_completed ? 'green' : ''} />
          <div className="row" style={{ marginTop: '1rem' }}>
            <Link className="btn btn-ghost btn-small" to={`/courses/${slug}/quiz`}>Take a quiz</Link>
            <Link className="btn btn-ghost btn-small" to={`/study-lab?course=${slug}`}>AI Study Lab</Link>
            <Link className="btn btn-ghost btn-small" to={`/projects?course=${slug}`}>Project lab</Link>
            {c.is_completed && <Link className="btn btn-small" to={`/certificates?course=${slug}`}>Get certificate</Link>}
          </div>
        </div>
        <div className="stack">
          {c.modules.map((m) => (
            <div className="card" key={m.id}>
              <h3>{m.order}. {m.title}</h3>
              <div className="side-list">
                {m.pages.map((p) => (
                  <Link key={p.id} to={`/courses/${slug}/lesson/${p.id}`}>
                    <span className={`dot ${p.is_read ? 'done' : ''}`}>{p.is_read && <Icon name="check" size={10} />}</span>{p.title}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </>
    )}</Async>
  )
}
