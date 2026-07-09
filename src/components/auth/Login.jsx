import { useState } from 'react'
import { supabase } from '../../lib/supabaseClient'

// Email/password sign-in for coaching staff. Accounts are provisioned in the Supabase
// dashboard (Authentication -> Users) — there is no public sign-up.
export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setError(error.message)
    setBusy(false)
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-jets-navy px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-xl border border-jets-border bg-jets-surface p-8 shadow-2xl"
      >
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-jets-teal">Ogden Jets</h1>
          <p className="text-sm text-gray-400">Recruiting CRM</p>
          <p className="mt-2 text-xs uppercase tracking-wide text-gray-500">
            Your Next Level Starts Right Here.
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-md bg-red-500/10 px-3 py-2 text-sm text-red-400">
            {error}
          </div>
        )}

        <label className="mb-1 block text-sm font-medium text-gray-300">Email</label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mb-4 w-full rounded-md border border-jets-border bg-jets-navy px-3 py-2 text-jets-text placeholder-gray-500 focus:border-jets-teal focus:outline-none focus:ring-1 focus:ring-jets-teal"
          placeholder="coach@ogdenjets.com"
        />

        <label className="mb-1 block text-sm font-medium text-gray-300">Password</label>
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mb-6 w-full rounded-md border border-jets-border bg-jets-navy px-3 py-2 text-jets-text placeholder-gray-500 focus:border-jets-teal focus:outline-none focus:ring-1 focus:ring-jets-teal"
          placeholder="••••••••"
        />

        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-md bg-jets-teal py-2 font-semibold text-jets-navy transition hover:opacity-90 disabled:opacity-60"
        >
          {busy ? 'Signing in…' : 'Sign In'}
        </button>
      </form>
    </div>
  )
}
