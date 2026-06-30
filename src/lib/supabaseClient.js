import { createClient } from '@supabase/supabase-js'

// Single shared Supabase client. All components import this — never call createClient
// elsewhere. Values come from Vite env vars (see .env.example).
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  // Warn loudly in dev but don't hard-crash — the app still renders the login shell,
  // and network calls fail gracefully until a real project is wired in.
  console.warn(
    '[supabaseClient] Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. ' +
      'Copy .env.example to .env and fill in your project values.'
  )
}

export const supabase = createClient(supabaseUrl ?? '', supabaseAnonKey ?? '')

// URL for invoking the email Edge Function (derived from the project URL).
export const sendEmailFunctionUrl = supabaseUrl
  ? `${supabaseUrl}/functions/v1/send-recruit-email`
  : ''
