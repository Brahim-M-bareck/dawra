import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as
  string | undefined

if (!supabaseUrl || !supabaseAnonKey) {
  // This will be visible in the console; the app shows a friendly message too.
  console.warn('Variables Supabase manquantes. Vérifiez votre fichier .env.')
}

export const supabase = createClient(
  supabaseUrl ?? 'https://placeholder.supabase.co',
  supabaseAnonKey ?? 'placeholder-key',
)

export const supabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)
