import { useCallback, useEffect, useState } from 'react'
import type { ProductRepository } from '../../lib/supabase/repository.ts'
import type { DomainProject } from '../../domain/project.ts'

export type ProjectsLoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; projects: DomainProject[] }

/**
 * Loads projects from the configured repository layer. A database error is
 * surfaced as an explicit retryable state; there is no static data fallback.
 */
export function useProjects(repository: ProductRepository): ProjectsLoadState & {
  retry: () => void
  refresh: () => Promise<DomainProject[]>
} {
  const [state, setState] = useState<ProjectsLoadState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  const retry = useCallback(() => {
    setState({ status: 'loading' })
    setAttempt((value) => value + 1)
  }, [])

  const refresh = useCallback(async () => {
    const projects = await repository.getProjects()
    setState({ status: 'ready', projects })
    return projects
  }, [repository])

  useEffect(() => {
    let cancelled = false

    repository.getProjects()
      .then((projects) => {
        if (!cancelled) setState({ status: 'ready', projects })
      })
      .catch((error: unknown) => {
        if (cancelled) return
        const message = error instanceof Error ? error.message : 'Unknown error loading projects.'
        setState({ status: 'error', message })
      })

    return () => {
      cancelled = true
    }
  }, [attempt, repository])

  return { ...state, retry, refresh }
}
