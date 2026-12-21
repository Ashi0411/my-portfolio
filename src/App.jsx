import { useState } from 'react'
import { MotionConfig } from 'motion/react'
import Footer from './components/layout/Footer.jsx'
import Navbar from './components/layout/Navbar.jsx'
import UniverseBackground from './components/layout/UniverseBackground.jsx'
import { BackToTop, CvModal, ProjectModal } from './components/ui/index.js'
import { useTheme } from './hooks/useTheme.js'
import {
  AboutPreviewSection,
  BeyondClassroomSection,
  ContactSection,
  EducationSection,
  ExploreWorldSection,
  FeaturedProjectsSection,
  HeroSection,
  TechnicalSkillsSection,
} from './sections/index.js'

function App() {
  const { theme, toggleTheme } = useTheme()
  const [selectedProject, setSelectedProject] = useState(null)
  const [cvOpen, setCvOpen] = useState(false)

  return (
    <MotionConfig reducedMotion="user">
      <UniverseBackground pattern="dots" showOrbs>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[80] focus:rounded-xl focus:bg-deep-purple focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-cream"
        >
          Skip to main content
        </a>

        <Navbar
          theme={theme}
          onToggleTheme={toggleTheme}
          onOpenCv={() => setCvOpen(true)}
        />

        <main id="main-content">
          <HeroSection
            onOpenCv={() => setCvOpen(true)}
            onSelectProject={setSelectedProject}
          />
          <AboutPreviewSection />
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
        <CvModal open={cvOpen} onClose={() => setCvOpen(false)} />
      </UniverseBackground>
    </MotionConfig>
  )
}

export default App
