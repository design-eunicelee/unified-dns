import { createClient, type SupabaseClient } from '@supabase/supabase-js'

/**
 * Builds a Supabase client from an explicit URL/publishable key. Exposed
 * mainly so non-browser callers (e.g. scripts/verify-supabase.ts, run under
 * Node, where Vite's import.meta.env is not available) can construct a
 * client from their own environment without duplicating any query logic in
 * src/lib/supabase/repository.ts.
 */
export function createSupabaseClient(url: string, publishableKey: string): SupabaseClient {
  return createClient(url, publishableKey)
}

let cachedClient: SupabaseClient | undefined

/**
 * Lazily creates (and caches) the one browser Supabase client, reading
 * VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY via Vite's
 * import.meta.env. Only the browser-safe publishable key (Supabase's
 * current name for the client-safe anon-equivalent key) is ever used here —
 * this module must never read or embed a secret/service-role credential.
 *
 * Throws a clear, actionable error if configuration is missing, instead of
 * failing later with an opaque network error.
 */
export function getSupabaseClient(): SupabaseClient {
  if (cachedClient) return cachedClient

  const url = import.meta.env.VITE_SUPABASE_URL
  const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

  if (!url || !publishableKey) {
    throw new Error(
      'Supabase is not configured: VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY must ' +
        'both be set. Copy .env.example to .env.local, fill in the two values, and restart the ' +
        'dev server.',
    )
  }

  cachedClient = createSupabaseClient(url, publishableKey)
  return cachedClient
}
