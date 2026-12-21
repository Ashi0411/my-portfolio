import { useEffect } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Printer, X } from 'lucide-react'
import {
  CERTIFICATIONS,
  CONTACT_INFO,
  EDUCATION_ITEMS,
  HERO_CONTENT,
  PROJECTS,
  SITE_META,
  TECHNICAL_SKILL_CATEGORIES,
} from '../../data/portfolio.js'
import Button from './Button.jsx'

function CvModal({ open, onClose }) {
  useEffect(() => {
    if (!open) return undefined

    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onClose])

  const handlePrint = () => {
    window.print()
  }

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cv-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#151022]/65 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(event) => event.stopPropagation()}
            className="surface-bento relative max-h-[88vh] w-full max-w-2xl overflow-y-auto border-deep-purple/20 bg-cream p-5 sm:p-7"
          >
            {/* Action Header */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-deep-purple/12 pb-3">
              <div>
                <h3
                  id="cv-modal-title"
                  className="font-display text-lg font-bold text-deep-purple"
                >
                  Curriculum Vitae Summary
                </h3>
                <p className="text-xs text-ink-muted">
                  Print or save directly as PDF via your browser.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="primary"
                  onClick={handlePrint}
                  leftIcon={<Printer className="size-3.5" />}
                >
                  Print / Save PDF
                </Button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close CV preview"
                  className="inline-flex size-9 items-center justify-center rounded-xl border border-deep-purple/20 bg-cream text-deep-purple hover:bg-lavender-soft cursor-pointer"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Printable Verified CV Content */}
            <div id="printable-cv-sheet" className="space-y-4 text-sm text-deep-purple">
              <div className="border-b border-deep-purple/15 pb-3">
                <h4 className="font-display text-xl font-bold">
                  {SITE_META.displayName} ({SITE_META.shortName})
                </h4>
                <p className="font-medium text-ink-muted">
                  {SITE_META.role} · {SITE_META.degree}
                </p>
                <p className="mt-1 font-mono text-xs text-ink-subtle">
                  {CONTACT_INFO.email} · github.com/Ashi0411 ·
                  linkedin.com/in/savishka-ashinshana
                </p>
              </div>

              <div>
                <h5 className="font-mono text-xs font-bold uppercase tracking-wider text-ink-subtle">
                  Profile
                </h5>
                <p className="mt-1 text-xs sm:text-sm leading-relaxed text-ink-muted">
                  {HERO_CONTENT.intro}
                </p>
              </div>

              <div>
                <h5 className="font-mono text-xs font-bold uppercase tracking-wider text-ink-subtle">
                  Education
                </h5>
                <ul className="mt-1.5 space-y-1.5 text-xs sm:text-sm">
                  {EDUCATION_ITEMS.map((edu) => (
                    <li
                      key={edu.id}
                      className="flex flex-wrap items-baseline justify-between gap-2"
                    >
                      <span>
                        <strong>{edu.degree}</strong> — {edu.institution}
                      </span>
                      <span className="font-mono text-xs text-ink-subtle">
                        {edu.status}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h5 className="font-mono text-xs font-bold uppercase tracking-wider text-ink-subtle">
                  Selected Projects
                </h5>
                <ul className="mt-1.5 space-y-1.5 text-xs">
                  {PROJECTS.filter((p) => !p.repoPrivateNote).map((project) => (
                    <li key={project.id} className="text-ink-muted">
                      <strong className="text-deep-purple">{project.title}</strong>{' '}
                      ({project.ownershipLabel}) — {project.role}.
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h5 className="font-mono text-xs font-bold uppercase tracking-wider text-ink-subtle">
                  Technical Skills
                </h5>
                <div className="mt-1.5 space-y-1 text-xs text-ink-muted">
                  {TECHNICAL_SKILL_CATEGORIES.slice(0, 6).map((cat) => (
                    <p key={cat.id}>
                      <strong className="text-deep-purple">{cat.title}:</strong>{' '}
                      {cat.items.join(', ')}
                    </p>
                  ))}
                </div>
              </div>

              <div>
                <h5 className="font-mono text-xs font-bold uppercase tracking-wider text-ink-subtle">
                  Certifications &amp; Courses
                </h5>
                <ul className="mt-1.5 grid grid-cols-1 gap-1 text-xs text-ink-muted sm:grid-cols-2">
                  {CERTIFICATIONS.map((cert) => (
                    <li key={cert.id}>
                      • <strong className="text-deep-purple">{cert.title}</strong> ({cert.issuer})
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}

export default CvModal
