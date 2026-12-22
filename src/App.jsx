import { Suspense, lazy, useState } from 'react'
import { MotionConfig } from 'motion/react'
import { AlertCircle, Loader2, RefreshCw } from 'lucide-react'
import Footer from './components/layout/Footer.jsx'
import Navbar from './components/layout/Navbar.jsx'
import UniverseBackground from './components/layout/UniverseBackground.jsx'
import { BackToTop, Button, ProjectModal } from './components/ui/index.js'
import PortfolioProvider from './context/PortfolioProvider.jsx'
import { usePortfolioData } from './hooks/usePortfolioData.js'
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

function PublicPortfolioShell({ theme, toggleTheme }) {
  const { status, isHydrating, retry } = usePortfolioData()
  const [selectedProject, setSelectedProject] = useState(null)

  if (status === 'loading') {
    return (
      <main
        id="main-content"
        role="status"
        aria-live="polite"
        className="flex min-h-svh items-center justify-center px-4"
      >
        <div className="surface-bento inline-flex items-center gap-3 rounded-2xl border-lavender/65 bg-cream/95 px-5 py-3.5 shadow-bento">
          <Loader2
            className="size-4 animate-spin text-deep-purple"
            aria-hidden="true"
          />
          <span className="font-display text-sm font-semibold text-deep-purple">
            Loading portfolio...
          </span>
        </div>
      </main>
    )
  }

  if (status === 'unavailable') {
    return (
      <main
        id="main-content"
        role="alert"
        className="flex min-h-svh items-center justify-center px-4 py-12"
      >
        <div className="surface-bento max-w-md space-y-4 rounded-[1.5rem] border-soft-pink/75 bg-cream/95 p-6 text-center shadow-bento">
          <div className="mx-auto inline-flex size-11 items-center justify-center rounded-2xl border border-soft-pink/60 bg-soft-pink-soft text-[var(--danger-ink)]">
            <AlertCircle className="size-5" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h1 className="font-display text-lg font-bold text-deep-purple">
              Portfolio temporarily unavailable
            </h1>
            <p className="text-xs sm:text-sm leading-relaxed text-ink-muted">
              We couldn&apos;t load the latest portfolio content right now.
              Please try again in a moment.
            </p>
          </div>
          <div className="pt-1">
            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={isHydrating}
              onClick={retry}
              leftIcon={
                isHydrating ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="size-3.5" />
                )
              }
            >
              {isHydrating ? 'Retrying...' : 'Try Again'}
            </Button>
          </div>
        </div>
      </main>
    )
  }

  return (
    <>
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
    </>
  )
}

function PublicPortfolio({ theme, toggleTheme }) {
  return (
    <PortfolioProvider>
      <MotionConfig reducedMotion="user">
        <UniverseBackground pattern="dots" showOrbs>
          <PublicPortfolioShell theme={theme} toggleTheme={toggleTheme} />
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
