import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom'
import { useAuth, signOut } from './context/AuthContext'
import Login from './components/auth/Login'
import Dashboard from './components/Dashboard'
import Directory from './components/Directory'
import RecruitDetail from './components/RecruitDetail'
import RecruitForm from './components/RecruitForm'

function Shell({ children }) {
  return (
    <div className="min-h-screen">
      <header className="bg-jets-green text-white shadow">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link to="/" className="text-lg font-bold tracking-tight">
            Ogden Jets <span className="font-normal text-jets-gold">Recruiting</span>
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link to="/" className="hover:underline">
              Dashboard
            </Link>
            <Link to="/directory" className="hover:underline">
              Directory
            </Link>
            <Link to="/recruits/new" className="hover:underline">
              + Add Recruit
            </Link>
            <button onClick={signOut} className="rounded bg-jets-dark px-3 py-1 hover:opacity-90">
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
      <div className="flex min-h-screen items-center justify-center text-gray-500">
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
