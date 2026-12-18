const configuredApiUrl = import.meta.env?.VITE_API_URL?.trim()

export const API_BASE_URL = configuredApiUrl
  ? configuredApiUrl.replace(/\/$/, '')
  : import.meta.env.DEV
    ? 'http://localhost:8000/api/v1'
    : ''

if (!configuredApiUrl && !import.meta.env.DEV) {
  console.error('Missing VITE_API_URL. Set VITE_API_URL to the WingLabs backend API base URL.')
}

export const TOKEN_STORAGE_KEY = 'winglabs_token'
export const LANGUAGE_STORAGE_KEY = 'winglabs_lang'

export const LEADERBOARD_SIZE = 20
export const QUIZ_QUESTION_COUNTS = [3, 5, 10, 15]
export const TIME_TRAVEL_ANSWER_CHARACTER_LIMIT = 4000
export const GOOGLE_CLIENT_ID = import.meta.env?.VITE_GOOGLE_CLIENT_ID?.trim() || ''
export const GOOGLE_SCRIPT_URL = 'https://accounts.google.com/gsi/client'

export const PASSWORD_MIN_LENGTH = 8
export const PASSWORD_MAX_LENGTH = 128

export const LOGIN_PATH = '/login'
export const REGISTER_PATH = '/register'
export const FORGOT_PASSWORD_PATH = '/forgot-password'
export const RESET_PASSWORD_PATH = '/reset-password'
export const HOME_PATH = '/'
export const RESET_TOKEN_QUERY_PARAM = 'token'

export const AUTH_ENDPOINTS = {
  googleLogin: '/auth/google',
  forgotPassword: '/auth/forgot-password',
  resetPassword: '/auth/reset-password',
  changePassword: '/auth/change-password',
}

export const LANGUAGES = [
  { value: 'english', label: 'English' },
  { value: 'roman_urdu', label: 'Roman Urdu' },
]
export const DEFAULT_LANGUAGE = 'english'
