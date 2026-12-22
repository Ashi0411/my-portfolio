import { useEffect, useMemo, useState } from 'react'
import { isSupabaseConfigured } from '../lib/supabase.js'
import {
  getLocalPortfolioSnapshot,
  getPortfolioData,
} from '../services/portfolioService.js'
import { PortfolioContext } from './portfolioContext.js'

const INITIAL_SECTION_SOURCES = {
  profile: 'local',
  settings: 'local',
  socialLinks: 'local',
  careerInterests: 'local',
  projects: 'local',
  skills: 'local',
  education: 'local',
  certifications: 'local',
  activities: 'local',
}

/**
 * Provides immediate local portfolio data on frame 1 (zero blank sections or
 * layout shift) and asynchronously hydrates published records from Supabase,
 * merging per-section with safe local fallback.
 */
function PortfolioProvider({ children }) {
  const [state, setState] = useState(() => ({
    data: getLocalPortfolioSnapshot(),
    source: 'local',
    sectionSources: INITIAL_SECTION_SOURCES,
    isHydrating: isSupabaseConfigured,
    errors: null,
  }))

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined

    let active = true

    getPortfolioData()
      .then((result) => {
        if (!active) return
        setState({
          data: result.data,
          source: result.source,
          sectionSources: result.sectionSources,
          isHydrating: false,
          errors: result.errors,
        })
      })
      .catch(() => {
        if (!active) return
        setState((prev) => ({
          ...prev,
          isHydrating: false,
        }))
      })

    return () => {
      active = false
    }
  }, [])

  const value = useMemo(() => state, [state])

  return (
    <PortfolioContext.Provider value={value}>
      {children}
    </PortfolioContext.Provider>
  )
}

export default PortfolioProvider
