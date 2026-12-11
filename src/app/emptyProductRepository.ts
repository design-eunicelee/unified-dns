import type { ProductRepository } from '../lib/supabase/repository.ts'
import type { CapacityContext } from '../domain/capacity.ts'
import type { DbQuarter } from '../lib/supabase/types.ts'

const unavailable = () => Promise.reject(new Error('Connect this product to shared Supabase before saving data.'))

function developmentQuarter(referenceDate = new Date()): DbQuarter {
  const year = referenceDate.getUTCFullYear()
  const quarter = Math.floor(referenceDate.getUTCMonth() / 3) + 1
  const startMonth = (quarter - 1) * 3
  const iso = (date: Date) => date.toISOString().slice(0, 10)
  return {
    id: `development-${year}-q${quarter}`,
    year,
    quarter,
    label: `${year}-Q${quarter}`,
    start_date: iso(new Date(Date.UTC(year, startMonth, 1))),
    end_date: iso(new Date(Date.UTC(year, startMonth + 3, 0))),
    created_at: '',
  }
}

const emptyCapacityContext = (quarter: CapacityContext['quarter']): CapacityContext => ({
  quarter,
  teamMembers: [],
  leaves: [],
  holidays: [],
  allocations: [],
})

/**
 * Development-only empty mode never creates a product or writes to Supabase.
 * It exposes only a derived current quarter so the shell can exercise
 * quarter-dependent empty states without carrying product fixture data.
 */
export function createEmptyProductRepository(productSlug: string): ProductRepository {
  const currentQuarter = developmentQuarter()
  return {
    productSlug,
    getProjects: async () => [],
    getProjectByKey: async () => null,
    getProjectEditByKey: async () => null,
    getPeople: async () => [],
    getQuarters: async () => [currentQuarter],
    getCurrentQuarter: async () => currentQuarter,
    getCapacityContext: async (quarter) => emptyCapacityContext(quarter),
    getProjectAllocations: async () => [],
    createProject: unavailable,
    saveProjectEditWithAllocations: unavailable,
    createUxAssessment: unavailable,
    deleteUxAssessment: unavailable,
    saveCapacityPlan: unavailable,
  }
}
