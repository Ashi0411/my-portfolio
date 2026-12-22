import { useState } from 'react'
import { motion } from 'motion/react'
import {
  ArrowUpRight,
  Eye,
  FolderGit2,
  Smartphone,
  User,
  Users,
} from 'lucide-react'
import { usePortfolioData } from '../hooks/usePortfolioData.js'
import {
  Badge,
  Button,
  GitHubIcon,
  ProjectPreview,
  Reveal,
  SectionHeading,
} from '../components/ui/index.js'
import { cn } from '../utils/cn.js'

const FILTERS = [
  { id: 'all', label: 'All Projects' },
  { id: 'individual', label: 'Individual' },
  { id: 'group', label: 'Group' },
]

function ProjectCard({ project, onSelect }) {
  const isCollabPersonal =
    project.id === 'zerotrust-platform' && project.ownershipLabel

  return (
    <motion.article
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="surface-bento group flex h-full flex-col justify-between gap-3 p-4 transition-shadow hover:shadow-bento-hover"
    >
      <div className="space-y-2.5">
        {/* Compact Logo + Title Header */}
        <div className="flex items-center gap-3">
          <ProjectPreview project={project} size="card" />

          <div className="min-w-0 flex-1 space-y-1">
            {isCollabPersonal ? (
              <Badge tone="lavender" size="sm" mono>
                {project.ownershipLabel}
              </Badge>
            ) : project.platformBadge ? (
              <Badge
                tone={project.tone}
                size="sm"
                mono
                icon={<Smartphone className="size-3" />}
              >
                {project.platformBadge}
              </Badge>
            ) : null}
            <h4 className="font-display text-sm sm:text-[0.98rem] font-bold leading-snug text-deep-purple">
              {project.title}
            </h4>
            <p className="text-xs leading-snug text-ink-muted line-clamp-2">
              {project.description}
            </p>
          </div>
        </div>

        {/* Concise Tech Tags */}
        {project.techTags.length > 0 ? (
          <div className="flex flex-wrap gap-1">
            {project.techTags.slice(0, 3).map((tag) => (
              <Badge key={tag} tone="neutral" size="sm" mono>
                {tag}
              </Badge>
            ))}
          </div>
        ) : null}
      </div>

      {/* Compact Action Footer */}
      <div className="flex items-center justify-between gap-2 border-t border-[var(--border-card-divider)] pt-2.5">
        <div className="flex items-center gap-1.5">
          {project.githubUrl ? (
            <Button
              href={project.githubUrl}
              target="_blank"
              variant="secondary"
              size="sm"
              leftIcon={<GitHubIcon className="size-3.5" />}
              rightIcon={<ArrowUpRight className="size-3.5" />}
            >
              GitHub
            </Button>
          ) : null}

          {project.secondaryGithubUrl ? (
            <Button
              href={project.secondaryGithubUrl}
              target="_blank"
              variant="ghost"
              size="sm"
              leftIcon={<FolderGit2 className="size-3.5" />}
            >
              {project.secondaryGithubLabel || 'Web'}
            </Button>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => onSelect(project)}
          aria-label={`Quick info for ${project.title}`}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-ink-muted transition-colors hover:bg-lavender-soft hover:text-deep-purple cursor-pointer"
        >
          <Eye className="size-3.5" aria-hidden="true" />
          <span>Info</span>
        </button>
      </div>
    </motion.article>
  )
}

function FeaturedProjectsSection({ onSelectProject }) {
  const { projects } = usePortfolioData()
  const [filter, setFilter] = useState('all')

  const individualProjects = projects.filter((p) => p.type === 'individual')
  const groupProjects = projects.filter((p) => p.type === 'group')

  if (individualProjects.length === 0 && groupProjects.length === 0) {
    return null
  }

  const hasBothTypes =
    individualProjects.length > 0 && groupProjects.length > 0
  const effectiveFilter = hasBothTypes ? filter : 'all'

  const showIndividual =
    individualProjects.length > 0 &&
    (effectiveFilter === 'all' || effectiveFilter === 'individual')
  const showGroup =
    groupProjects.length > 0 &&
    (effectiveFilter === 'all' || effectiveFilter === 'group')

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="scroll-mt-24 py-[var(--space-section-y)]"
    >
      <div className="universe-container space-y-4">
        <Reveal>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              id="projects-heading"
              eyebrow="PROJECTS"
              eyebrowTone="pink"
              title="Selected"
              highlight="Work"
              highlightTone="lavender"
            />

            {hasBothTypes ? (
              <div
                role="tablist"
                aria-label="Filter projects by category"
                className="dark-nav-track inline-flex items-center gap-1 self-start rounded-2xl border border-deep-purple/12 bg-cream/85 p-1 shadow-bento sm:self-auto"
              >
                {FILTERS.map((item) => {
                  const active = effectiveFilter === item.id
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setFilter(item.id)}
                      className={cn(
                        'relative rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                        active
                          ? 'text-deep-purple'
                          : 'text-ink-muted hover:text-deep-purple',
                      )}
                    >
                      {active ? (
                        <motion.span
                          layoutId="project-filter-pill"
                          transition={{
                            type: 'spring',
                            stiffness: 420,
                            damping: 32,
                          }}
                          className="dark-nav-active absolute inset-0 rounded-xl border border-lavender/70 bg-lavender-soft"
                        />
                      ) : null}
                      <span className="relative z-10">{item.label}</span>
                    </button>
                  )
                })}
              </div>
            ) : null}
          </div>
        </Reveal>

        {/* Individual Projects (Compact 3-Column Row) */}
        {showIndividual ? (
          <div className="space-y-2.5">
            <div className="flex items-center gap-2">
              <span className="inline-flex size-6 items-center justify-center rounded-lg border border-deep-purple/15 bg-lavender-soft text-deep-purple">
                <User className="size-3.5" aria-hidden="true" />
              </span>
              <h3 className="font-display text-sm sm:text-base font-bold text-deep-purple">
                Individual Projects
              </h3>
              <span
                aria-hidden="true"
                className="h-px flex-1 bg-[var(--border-card-divider)]"
              />
            </div>

            <div className="grid grid-cols-1 gap-[var(--space-bento-gap)] md:grid-cols-3">
              {individualProjects.map((project, idx) => (
                <Reveal key={project.id} delay={idx * 0.04} className="h-full">
                  <ProjectCard project={project} onSelect={onSelectProject} />
                </Reveal>
              ))}
            </div>
          </div>
        ) : null}

        {/* Group Projects (Compact 2x2 / 4-Column Row) */}
        {showGroup ? (
          <div className="space-y-2.5 pt-1">
            <div className="flex items-center gap-2">
              <span className="inline-flex size-6 items-center justify-center rounded-lg border border-deep-purple/15 bg-sky-blue-soft text-deep-purple">
                <Users className="size-3.5" aria-hidden="true" />
              </span>
              <h3 className="font-display text-sm sm:text-base font-bold text-deep-purple">
                Group Projects
              </h3>
              <span
                aria-hidden="true"
                className="h-px flex-1 bg-[var(--border-card-divider)]"
              />
            </div>

            <div className="grid grid-cols-1 gap-[var(--space-bento-gap)] sm:grid-cols-2 xl:grid-cols-4">
              {groupProjects.map((project, idx) => (
                <Reveal key={project.id} delay={idx * 0.04} className="h-full">
                  <ProjectCard project={project} onSelect={onSelectProject} />
                </Reveal>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  )
}

export default FeaturedProjectsSection
