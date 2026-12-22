import { useEffect } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowUpRight, FolderGit2, Globe, X } from 'lucide-react'
import Badge from './Badge.jsx'
import Button from './Button.jsx'
import ProjectPreview from './ProjectPreview.jsx'
import { GitHubIcon } from './SocialIcons.jsx'

function ProjectModal({ project, onClose }) {
  useEffect(() => {
    if (!project) return undefined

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
  }, [project, onClose])

  return (
    <AnimatePresence>
      {project ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#060913]/75 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(event) => event.stopPropagation()}
            className="surface-bento relative max-h-[86vh] w-full max-w-lg overflow-y-auto border-[var(--border-subtle)] bg-cream"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close project overview"
              className="absolute top-3 right-3 z-20 inline-flex size-8 items-center justify-center rounded-xl border border-[var(--btn-secondary-border)] bg-[var(--btn-secondary-bg)] text-deep-purple shadow-bento hover:bg-[var(--btn-secondary-hover)] cursor-pointer"
            >
              <X className="size-4" aria-hidden="true" />
            </button>

            <div className="space-y-4 p-5">
              <div className="flex items-start gap-3.5 pr-8">
                <ProjectPreview project={project} size="modal" />
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge tone={project.tone} variant="sticker" size="sm" mono>
                      {project.ownershipLabel}
                    </Badge>
                    <Badge tone="neutral" size="sm" mono>
                      {project.category}
                    </Badge>
                  </div>

                  <h3
                    id="project-modal-title"
                    className="font-display text-lg sm:text-xl font-bold text-deep-purple"
                  >
                    {project.title}
                  </h3>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-ink-muted">
                {project.description}
              </p>

              <div className="dark-elevated-tile rounded-xl border border-[var(--border-card-divider)] bg-cream-muted/75 px-3.5 py-2.5 text-xs">
                <span className="font-mono text-[0.66rem] uppercase tracking-wider text-ink-subtle">
                  Role:{' '}
                </span>
                <span className="font-semibold text-deep-purple">
                  {project.role}
                </span>
              </div>

              {project.techTags.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {project.techTags.map((tag) => (
                    <Badge key={tag} tone="lavender" size="sm" mono>
                      {tag}
                    </Badge>
                  ))}
                </div>
              ) : null}

              <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border-card-divider)] pt-3.5">
                {project.githubUrl ? (
                  <Button
                    href={project.githubUrl}
                    target="_blank"
                    variant="primary"
                    size="sm"
                    leftIcon={<GitHubIcon className="size-4" />}
                    rightIcon={<ArrowUpRight className="size-3.5" />}
                  >
                    {project.repoPrivateNote
                      ? 'Repository (Private)'
                      : 'Inspect on GitHub'}
                  </Button>
                ) : null}

                {project.secondaryGithubUrl ? (
                  <Button
                    href={project.secondaryGithubUrl}
                    target="_blank"
                    variant="secondary"
                    size="sm"
                    leftIcon={<FolderGit2 className="size-4" />}
                    rightIcon={<ArrowUpRight className="size-3.5" />}
                  >
                    {project.secondaryGithubLabel || 'Web Repo'}
                  </Button>
                ) : null}

                {project.liveUrl ? (
                  <Button
                    href={project.liveUrl}
                    target="_blank"
                    variant="accent"
                    size="sm"
                    leftIcon={<Globe className="size-4" />}
                    rightIcon={<ArrowUpRight className="size-3.5" />}
                  >
                    Live Demo
                  </Button>
                ) : null}
              </div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}

export default ProjectModal
