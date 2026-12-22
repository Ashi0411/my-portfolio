import { Suspense, lazy, useState } from 'react'
import { MotionConfig } from 'motion/react'
import Footer from './components/layout/Footer.jsx'
import Navbar from './components/layout/Navbar.jsx'
import UniverseBackground from './components/layout/UniverseBackground.jsx'
import { BackToTop, ProjectModal } from './components/ui/index.js'
import PortfolioProvider from './context/PortfolioProvider.jsx'
import { useTheme } from './hooks/useTheme.js'
import {
  BeyondClassroomSection,
  ContactSection,
  EducationSection,
  ExploreWorldSection,
  FeaturedProjectsSection,
  HeroSection,
  TechnicalSkillsSection,
} from './sections/index.js'
import { usePathname } from './utils/router.js'

const AdminApp = lazy(() => import('./admin/AdminApp.jsx'))

function PublicPortfolio({ theme, toggleTheme }) {
  const [selectedProject, setSelectedProject] = useState(null)

  return (
    <PortfolioProvider>
      <MotionConfig reducedMotion="user">
        <UniverseBackground pattern="dots" showOrbs>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[80] focus:rounded-xl focus:bg-deep-purple focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-cream"
          >
            Skip to main content
          </a>

          <Navbar theme={theme} onToggleTheme={toggleTheme} />

          <main id="main-content">
            <HeroSection onSelectProject={setSelectedProject} />
            <ExploreWorldSection />
            <FeaturedProjectsSection onSelectProject={setSelectedProject} />
            <TechnicalSkillsSection />
            <EducationSection />
            <BeyondClassroomSection />
            <ContactSection />
          </main>

          <Footer />
          <BackToTop />

          <ProjectModal
            project={selectedProject}
            onClose={() => setSelectedProject(null)}
          />
        </UniverseBackground>
      </MotionConfig>
    </PortfolioProvider>
  )
}

function App() {
  const { theme, toggleTheme } = useTheme()
  const pathname = usePathname()
  const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/')

  if (isAdminRoute) {
    return (
      <Suspense
        fallback={
          <div className="flex min-h-svh items-center justify-center bg-cream text-sm text-ink-muted">
            Loading admin workspace...
          </div>
        }
      >
        <AdminApp theme={theme} onToggleTheme={toggleTheme} />
      </Suspense>
    )
  }

  return <PublicPortfolio theme={theme} toggleTheme={toggleTheme} />
}

export default App
