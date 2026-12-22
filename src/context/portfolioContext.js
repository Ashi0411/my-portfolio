import { createContext } from 'react'
import { getEmptyPortfolioState } from '../services/portfolioService.js'

const emptyState = getEmptyPortfolioState()

export const PortfolioContext = createContext({
  status: 'loading', // 'loading' | 'ready' | 'unavailable'
  data: emptyState,
  source: 'loading',
  sectionSources: {
    profile: 'loading',
    settings: 'loading',
    socialLinks: 'loading',
    careerInterests: 'loading',
    projects: 'loading',
    skills: 'loading',
    education: 'loading',
    certifications: 'loading',
    activities: 'loading',
  },
  isHydrating: true,
  errors: null,
  retry: async () => {},
})
