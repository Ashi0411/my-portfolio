import { createContext } from 'react'
import { getLocalPortfolioSnapshot } from '../services/portfolioService.js'

const initialSnapshot = getLocalPortfolioSnapshot()

export const PortfolioContext = createContext({
  data: initialSnapshot,
  source: 'local',
  sectionSources: {
    profile: 'local',
    settings: 'local',
    socialLinks: 'local',
    careerInterests: 'local',
    projects: 'local',
    skills: 'local',
    education: 'local',
    certifications: 'local',
    activities: 'local',
  },
  isHydrating: false,
  errors: null,
})
