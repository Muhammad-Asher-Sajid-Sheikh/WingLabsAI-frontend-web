import { request, blobRequest, streamLines } from './client'
import { AUTH_ENDPOINTS } from '../config'

const post = (path, body, extra) => request(path, { method: 'POST', body, ...extra })

export const auth = {
  register: (data) => post('/auth/register', data, { auth: false }),
  login: (data) => post('/auth/login', data, { auth: false }),
  googleLogin: (credential) => post(AUTH_ENDPOINTS.googleLogin, { id_token: credential }, { auth: false }),
  forgotPassword: (email) => post(AUTH_ENDPOINTS.forgotPassword, { email }, { auth: false }),
  resetPassword: (token, newPassword) => post(AUTH_ENDPOINTS.resetPassword, { token, new_password: newPassword }, { auth: false }),
  changePassword: (currentPassword, newPassword) => post(AUTH_ENDPOINTS.changePassword, {
    current_password: currentPassword,
    new_password: newPassword,
  }),
}

export const profile = {
  get: () => request('/profile'),
  update: (data) => request('/profile', { method: 'PATCH', body: data }),
}

export const courses = {
  list: async () => {
    const data = await request('/courses')
    if (Array.isArray(data)) return data
    if (Array.isArray(data?.courses)) return data.courses
    if (Array.isArray(data?.items)) return data.items
    if (data == null) return []
    throw new ApiError('The courses endpoint returned an unexpected response.', 200)
  },
  detail: (slug) => request(`/courses/${slug}`),
  page: (id) => request(`/courses/pages/${id}`),
  enroll: (slug) => post(`/courses/${slug}/enroll`),
}

export const progress = {
  markRead: (pageId) => post(`/progress/pages/${pageId}/read`),
  summary: () => request('/progress/summary'),
  activity: (days = 30) => request(`/progress/activity?days=${days}`),
  leaderboard: (limit = 10) => request(`/progress/leaderboard?limit=${limit}`),
}

export const ai = {
  analogy: (data) => post('/ai/analogy', data),
  example: (data) => post('/ai/example', data),
  quizFromText: (data) => post('/ai/quiz-from-text', data),
  ask: (data) => post('/ai/ask', data),
  lab: (data) => post('/ai/lab', data),
  labStream: (data, onPiece, signal) => streamLines('/ai/lab/stream', data, onPiece, signal),
}

export const quiz = {
  start: (data) => post('/quiz/start', data),
  submit: (attemptId, answers) => post(`/quiz/${attemptId}/submit`, { answers }),
  history: () => request('/quiz/history'),
}

export const certificates = {
  list: () => request('/certificates'),
  eligibility: (slug) => request(`/certificates/eligibility/${slug}`),
  issue: (slug) => post(`/certificates/${slug}`),
  pdf: (code) => blobRequest(`/certificates/${code}/pdf`),
  verify: (code) => request(`/certificates/verify/${encodeURIComponent(code)}`, { auth: false }),
}

export const projects = {
  list: (courseSlug) => request(`/projects${courseSlug ? `?course_slug=${courseSlug}` : ''}`),
  submit: (id, data) => post(`/projects/${id}/submit`, data),
  submissions: (id) => request(`/projects/${id}/submissions`),
  review: (submissionId) => post(`/projects/submissions/${submissionId}/review`),
}

export const timeTravel = {
  topics: () => request('/simulation/time-travel/topics'),
  start: (topic) => post('/simulation/time-travel/start', { topic }),
  attempt: (sessionId, data) => post(`/simulation/time-travel/sessions/${sessionId}/attempts`, data),
  history: () => request('/simulation/time-travel/attempts'),
  transcribe: (blob) => {
    const form = new FormData()
    form.append('audio', blob, 'answer.webm')
    return request('/simulation/time-travel/transcribe', { method: 'POST', form })
  },
}

export const puzzle = {
  today: () => request('/puzzle/today'),
  guess: (guess) => post('/puzzle/guess', { guess }),
  stats: () => request('/puzzle/stats'),
}