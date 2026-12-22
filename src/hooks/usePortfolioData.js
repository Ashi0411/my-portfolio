import { useContext } from 'react'
import { PortfolioContext } from '../context/portfolioContext.js'

/**
 * Consumes the shared hydrated portfolio state (with synchronous local fallback).
 */
export function usePortfolioData() {
  const context = useContext(PortfolioContext)
  return {
    ...context.data,
    source: context.source,
    sectionSources: context.sectionSources,
    isHydrating: context.isHydrating,
    errors: context.errors,
  }
}
