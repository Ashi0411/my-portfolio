import { useContext } from 'react'
import { PortfolioContext } from '../context/portfolioContext.js'

/**
 * Consumes the shared hydrated portfolio state.
 */
export function usePortfolioData() {
  const context = useContext(PortfolioContext)
  return {
    ...context.data,
    status: context.status,
    source: context.source,
    sectionSources: context.sectionSources,
    isHydrating: context.isHydrating,
    errors: context.errors,
    retry: context.retry,
  }
}
