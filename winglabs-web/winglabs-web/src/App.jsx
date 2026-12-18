import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import { Spinner } from './components/ui'
import Login from './pages/Login'
import Register from './pages/Register'
import Home from './pages/Home'
import Courses from './pages/Courses'
import CourseDetail from './pages/CourseDetail'
import Lesson from './pages/Lesson'
import Quiz from './pages/Quiz'
import StudyLab from './pages/StudyLab'
import Projects from './pages/Projects'
import Certificates from './pages/Certificates'
import VerifyCertificate from './pages/VerifyCertificate'
import Puzzle from './pages/Puzzle'
import TimeTravel from './pages/TimeTravel'
import Leaderboard from './pages/Leaderboard'
import Profile from './pages/Profile'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import {
  FORGOT_PASSWORD_PATH,
  HOME_PATH,
  LOGIN_PATH,
  REGISTER_PATH,
  RESET_PASSWORD_PATH,
} from './config'

function Protected({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <Spinner />
  return user ? children : <Navigate to={LOGIN_PATH} replace state={{ from: location.pathname }} />
}

function GuestOnly({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <Spinner />
  return user ? <Navigate to={HOME_PATH} replace /> : children
}

export default function App() {
  return (
    <Routes>
      <Route path={LOGIN_PATH} element={<GuestOnly><Login /></GuestOnly>} />
      <Route path={REGISTER_PATH} element={<GuestOnly><Register /></GuestOnly>} />
      <Route path={FORGOT_PASSWORD_PATH} element={<GuestOnly><ForgotPassword /></GuestOnly>} />
      <Route path={RESET_PASSWORD_PATH} element={<GuestOnly><ResetPassword /></GuestOnly>} />
      <Route path="/verify/:code?" element={<VerifyCertificate />} />
      <Route element={<Protected><Layout /></Protected>}>
        <Route index element={<Home />} />
        <Route path="courses" element={<Courses />} />
        <Route path="courses/:slug" element={<CourseDetail />} />
        <Route path="courses/:slug/lesson/:pageId" element={<Lesson />} />
        <Route path="courses/:slug/quiz" element={<Quiz />} />
        <Route path="study-lab" element={<StudyLab />} />
        <Route path="projects" element={<Projects />} />
        <Route path="certificates" element={<Certificates />} />
        <Route path="puzzle" element={<Puzzle />} />
        <Route path="time-travel" element={<TimeTravel />} />
        <Route path="leaderboard" element={<Leaderboard />} />
        <Route path="profile" element={<Profile />} />
      </Route>
      <Route path="*" element={<Navigate to={HOME_PATH} replace />} />
    </Routes>
  )
}
