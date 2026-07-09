import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom'
import { useAuth, signOut } from './context/AuthContext'
import Login from './components/auth/Login'
import Dashboard from './components/Dashboard'
import Directory from './components/Directory'
import RecruitDetail from './components/RecruitDetail'
import RecruitForm from './components/RecruitForm'

function Shell({ children }) {
  return (
    <div className="min-h-screen bg-jets-navy">
      <header className="border-b border-jets-border bg-jets-surface text-jets-text shadow">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3">
          <Link to="/" className="flex flex-col leading-tight">
            <span className="text-lg font-bold tracking-tight text-jets-text">
              Ogden Jets <span className="font-normal text-jets-teal">Recruiting</span>
            </span>
            <span className="text-[11px] uppercase tracking-wide text-gray-400">
              Football · Education · Life Skills
            </span>
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link to="/" className="hover:text-jets-teal hover:underline">
              Dashboard
            </Link>
            <Link to="/directory" className="hover:text-jets-teal hover:underline">
              Directory
            </Link>
            <Link to="/recruits/new" className="hover:text-jets-teal hover:underline">
              + Add Recruit
            </Link>
            <button onClick={signOut} className="rounded bg-jets-navy px-3 py-1 text-jets-text hover:opacity-90">
              Sign Out
            </button>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
    </div>
  )
}

export default function App() {
  const { session, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-jets-navy text-gray-400">
        Loading…
      </div>
    )
  }

  if (!session) {
    return <Login />
  }

  return (
    <BrowserRouter>
      <Shell>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/directory" element={<Directory />} />
          <Route path="/recruits/new" element={<RecruitForm />} />
          <Route path="/recruits/:id" element={<RecruitDetail />} />
          <Route path="/recruits/:id/edit" element={<RecruitForm />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Shell>
    </BrowserRouter>
  )
}
