import { createSupabaseClient } from '../src/lib/supabase/client.ts'
import { getProductBySlug, getProjects } from '../src/lib/supabase/repository.ts'

const slug = process.env.VITE_DESIGN_HUB_PRODUCT_SLUG
const url = process.env.VITE_SUPABASE_URL
const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY
if (!slug || !url || !key) throw new Error('Set VITE_DESIGN_HUB_PRODUCT_SLUG, VITE_SUPABASE_URL, and VITE_SUPABASE_PUBLISHABLE_KEY for this read-only compatibility check.')

const client = createSupabaseClient(url, key)
const product = await getProductBySlug(slug, client)
if (!product) throw new Error('Configured product was not found.')
const projects = await getProjects(slug, undefined, client)
console.log(`Read-only compatibility check passed for configured product; ${projects.length} projects loaded.`)
