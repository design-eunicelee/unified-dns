import { designHubConfig } from '../../design-hub.config.ts'
import { createEmptyProductRepository } from './emptyProductRepository.ts'
import { createProductRepository, type ProductRepository } from '../lib/supabase/repository.ts'

// This local switch is deliberately outside product configuration: it can only
// select the empty adapter in a Vite development build, never in production.
const useEmptyDevelopmentData = import.meta.env.DEV && import.meta.env.VITE_DESIGN_HUB_DATA_MODE !== 'supabase'

/** The shell's single product-scoped data boundary. */
export const productRepository: ProductRepository = useEmptyDevelopmentData
  ? createEmptyProductRepository(designHubConfig.product.slug)
  : createProductRepository(designHubConfig.product.slug)
