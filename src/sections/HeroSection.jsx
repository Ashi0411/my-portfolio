import { useState } from 'react'
import { motion } from 'motion/react'
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Heart,
  Mail,
  Sparkles,
  Star,
} from 'lucide-react'
import { usePortfolioData } from '../hooks/usePortfolioData.js'
import {
  Badge,
  Button,
  GitHubIcon,
  HeroVisual,
  LinkedInIcon,
  ProjectPreview,
} from '../components/ui/index.js'

const EASE_SNAPPY = [0.22, 1, 0.36, 1]

function CornerGradCap({ className = '' }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Cap Crown / Base */}
      <path
        d="M17 31V42C17 45.8 23.7 49 32 49C40.3 49 47 45.8 47 42V31"
        fill="#BCA5F5"
        stroke="#382B52"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Top Mortarboard Diamond */}
      <path
        d="M32 13L58 25.5L32 38L6 25.5L32 13Z"
        fill="#382B52"
        stroke="#382B52"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Soft Pastel Highlight on Board */}
      <path
        d="M32 17.5L49 25.5L32 33.5L15 25.5L32 17.5Z"
        fill="#534077"
      />
      {/* Tassel Cord & Gold Drop */}
      <path
        d="M32 25.5L51 31V44"
        stroke="#FFE89A"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="25.5" r="3" fill="#FFE89A" stroke="#382B52" strokeWidth="1.5" />
      <path
        d="M48 44H54L55.5 52H46.5L48 44Z"
        fill="#FFE89A"
        stroke="#382B52"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function HeroSection({ onSelectProject }) {
  const { contactInfo, heroContent, heroProjects, siteMeta } = usePortfolioData()
  const [copied, setCopied] = useState(false)

  const hasHeroContent = Boolean(heroContent)
  const hasHeroProjects = Array.isArray(heroProjects) && heroProjects.length > 0
  const hasGradNote = Boolean(siteMeta.university || siteMeta.degree)
  const hasQuickConnect = Boolean(
    contactInfo.githubUrl || contactInfo.linkedinUrl || contactInfo.email,
  )
  const hasRightColumn = hasGradNote || hasHeroProjects || hasQuickConnect

  if (!hasHeroContent && !hasRightColumn) return null

  const hasPrimaryCta = Boolean(heroContent?.primaryCta?.label && heroContent?.primaryCta?.href)
  const hasSecondaryCta = Boolean(heroContent?.secondaryCta?.label && heroContent?.secondaryCta?.href)
  const hasTraits = Array.isArray(heroContent?.traits) && heroContent.traits.length > 0

  const handleCopyEmail = async () => {
    if (!contactInfo.email) return
    try {
      await navigator.clipboard.writeText(contactInfo.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section
      id="home"
      aria-labelledby={hasHeroContent ? 'hero-heading' : undefined}
      className="scroll-mt-24 pt-3 pb-4 sm:pt-4 sm:pb-6"
    >
      <div className="universe-container">
        {/* Full-Screen Inspired Pastel Window Stage */}
        <div className="hero-window-stage flex flex-col justify-between overflow-hidden lg:min-h-[calc(100svh-5.75rem)]">
          {/* Top Pastel Window Chrome Bar */}
          <div className="dark-hero-chrome flex flex-wrap items-center justify-between gap-2 border-b border-deep-purple/10 bg-gradient-to-r from-lavender/35 via-soft-pink/25 to-sky-blue/35 px-4 py-2.5 sm:px-6">
            {siteMeta.displayName ? (
              <div className="dark-elevated-tile inline-flex items-center gap-2 rounded-xl border border-deep-purple/15 bg-cream/92 px-3 py-1 shadow-bento">
                <span
                  aria-hidden="true"
                  className="inline-flex size-5 items-center justify-center rounded-md bg-lavender text-[#0B1020]"
                >
                  <Sparkles className="size-3" />
                </span>
                <span className="font-display text-xs sm:text-sm font-bold text-deep-purple">
                  {siteMeta.displayName}
                </span>
              </div>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2.5">
              {siteMeta.university ? (
                <span className="dark-elevated-tile hidden sm:inline-flex items-center gap-1.5 rounded-full border border-deep-purple/12 bg-cream/85 px-3 py-0.5 font-mono text-[0.7rem] font-medium text-ink-muted">
                  <span className="size-1.5 rounded-full bg-lavender" />
                  {siteMeta.university}
                  {siteMeta.batch ? ` · Batch ${siteMeta.batch}` : ''}
                </span>
              ) : null}
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="size-2.5 rounded-full bg-soft-pink border border-[#382B52]/20" />
                <span className="size-2.5 rounded-full bg-butter border border-[#382B52]/20" />
                <span className="size-2.5 rounded-full bg-sky-blue border border-[#382B52]/20" />
              </div>
            </div>
          </div>

          {/* 3-Column Balanced Stage */}
          <div className="relative z-10 grid flex-1 grid-cols-1 items-center gap-5 p-4 sm:p-6 lg:grid-cols-12 lg:gap-6 xl:p-8">
            {/* LEFT COLUMN — Notebook Profile Card */}
            {hasHeroContent ? (
              <motion.div
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, ease: EASE_SNAPPY }}
                className={
                  hasRightColumn
                    ? 'order-2 space-y-4 lg:order-1 lg:col-span-4'
                    : 'order-2 space-y-4 lg:order-1 lg:col-span-6'
                }
              >
                {/* Scrapbook Notebook Card */}
                <div className="surface-bento relative rounded-[1.5rem] border-deep-purple/16 bg-cream/95 p-5 sm:p-6">
                  {/* Floating Yellow Star Pin (Top-Left) */}
                  <span
                    aria-hidden="true"
                    className="absolute -top-3 -left-2 inline-flex size-8 items-center justify-center rounded-xl border-[1.5px] border-[#382B52] bg-butter text-[#382B52] shadow-sticker-sm -rotate-6"
                  >
                    <Star className="size-4 fill-current" />
                  </span>

                  {/* Mini Notebook Dots (Top-Right) */}
                  <div
                    aria-hidden="true"
                    className="absolute top-4 right-4 flex items-center gap-1"
                  >
                    <span className="size-1.5 rounded-full bg-lavender" />
                    <span className="size-1.5 rounded-full bg-soft-pink" />
                    <span className="size-1.5 rounded-full bg-sky-blue" />
                  </div>

                  <div className="space-y-3 pt-1">
                    {heroContent.headingPrefix || heroContent.headingName ? (
                      <h1
                        id="hero-heading"
                        className="font-display text-2xl sm:text-[1.95rem] xl:text-[2.15rem] font-bold leading-[1.1] tracking-tight text-deep-purple"
                      >
                        {[heroContent.headingPrefix, heroContent.headingName]
                          .filter(Boolean)
                          .join(' ')}
                      </h1>
                    ) : null}

                    {heroContent.subheading ? (
                      <p className="font-display text-base sm:text-lg font-semibold text-ink-muted">
                        {heroContent.subheading}
                      </p>
                    ) : null}

                    {siteMeta.displayName && siteMeta.degree ? (
                      <p className="text-sm sm:text-[0.94rem] leading-relaxed text-ink-muted">
                        I&apos;m{' '}
                        <strong className="rounded bg-lavender-soft px-1.5 py-0.5 font-semibold text-deep-purple">
                          {siteMeta.displayName}
                        </strong>
                        , pursuing a{' '}
                        <strong className="rounded bg-sky-blue-soft px-1.5 py-0.5 font-semibold text-deep-purple">
                          {siteMeta.degree}
                        </strong>{' '}
                        — a curious, practical builder who enjoys learning new
                        technologies, designing approachable interfaces, and
                        collaborating on individual &amp; team projects.
                      </p>
                    ) : heroContent.intro ? (
                      <p className="text-sm sm:text-[0.94rem] leading-relaxed text-ink-muted">
                        {heroContent.intro}
                      </p>
                    ) : null}

                    {hasTraits ? (
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {heroContent.traits.map((trait) => (
                          <Badge
                            key={trait.label}
                            tone={trait.tone}
                            size="sm"
                            icon={<Sparkles className="size-3" />}
                          >
                            {trait.label}
                          </Badge>
                        ))}
                      </div>
                    ) : null}

                    {hasPrimaryCta || hasSecondaryCta ? (
                      <div className="flex flex-wrap items-center gap-2 pt-1.5">
                        {hasPrimaryCta ? (
                          <Button
                            href={heroContent.primaryCta.href}
                            variant="primary"
                            size="sm"
                            rightIcon={<ArrowRight className="size-3.5" />}
                          >
                            {heroContent.primaryCta.label}
                          </Button>
                        ) : null}
                        {hasSecondaryCta ? (
                          <Button
                            href={heroContent.secondaryCta.href}
                            variant="accent"
                            size="sm"
                            leftIcon={<Mail className="size-3.5" />}
                          >
                            {heroContent.secondaryCta.label}
                          </Button>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                </div>
              </motion.div>
            ) : null}

            {/* CENTER STAGE — Cartoon Girl Developer Illustration */}
            {hasHeroContent ? (
              <motion.div
                initial={{ opacity: 0, y: 18, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.06, ease: EASE_SNAPPY }}
                className={
                  hasRightColumn
                    ? 'order-1 flex flex-col items-center justify-center lg:order-2 lg:col-span-4'
                    : 'order-1 flex flex-col items-center justify-center lg:order-2 lg:col-span-6'
                }
              >
                <HeroVisual
                  imageKey={heroContent.heroImageKey}
                  imageUrl={heroContent.heroImageUrl}
                />
              </motion.div>
            ) : null}

            {/* RIGHT COLUMN — Graduation Cap Note, Projects Card & Quick Connect */}
            {hasRightColumn ? (
              <motion.div
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.1, ease: EASE_SNAPPY }}
                className={
                  hasHeroContent
                    ? 'order-3 space-y-3.5 lg:col-span-4'
                    : 'order-3 space-y-3.5 lg:col-span-12'
                }
              >
                {/* Animated Graduation Cap Note Above Projects */}
                {hasGradNote ? (
                  <motion.a
                    href="#education"
                    animate={{ y: [0, -4, 0], rotate: [-0.8, 0.6, -0.8] }}
                    transition={{
                      duration: 5.5,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    whileHover={{ scale: 1.02, rotate: 0 }}
                    className="dark-grad-note relative mt-2 block rounded-2xl border-[1.5px] border-[#382B52]/30 bg-butter-soft/95 py-3 pr-4 pl-10 sm:pl-11 shadow-sticker-sm backdrop-blur-sm transition-all hover:shadow-sticker"
                  >
                    <CornerGradCap className="pointer-events-none absolute -top-5 -left-4 size-13 sm:size-14 -rotate-16 drop-shadow-[0_3px_0_rgba(56,43,82,0.25)]" />
                    <div className="space-y-0.5 text-xs">
                      <p className="font-display text-sm font-bold text-deep-purple">
                        Computer Science Undergraduate
                      </p>
                      {siteMeta.university ? (
                        <p className="text-ink-muted">at {siteMeta.university}</p>
                      ) : null}
                    </div>
                  </motion.a>
                ) : null}

                {/* Floating Projects Preview Card */}
                {hasHeroProjects ? (
                  <div className="surface-bento rounded-[1.5rem] border-deep-purple/16 bg-cream/95 p-4 sm:p-5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-display text-base sm:text-lg font-bold text-deep-purple">
                        Projects
                      </h2>
                      {siteMeta.logo ? (
                        <span className="font-mono text-[0.7rem] text-ink-subtle">
                          {siteMeta.logo}
                        </span>
                      ) : null}
                    </div>

                    <div className="space-y-2">
                      {heroProjects.map((project) => (
                        <button
                          key={project.id}
                          type="button"
                          onClick={() => onSelectProject(project)}
                          className="dark-elevated-tile group flex w-full items-center justify-between gap-3 rounded-xl border border-deep-purple/10 bg-cream-muted/75 p-2 text-left transition-all hover:-translate-y-0.5 hover:border-lavender hover:bg-cream cursor-pointer"
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <ProjectPreview project={project} size="sm" />
                            <div className="min-w-0">
                              <p className="truncate font-display text-xs sm:text-[0.84rem] font-bold text-deep-purple">
                                {project.title}
                              </p>
                              <p className="truncate font-mono text-[0.68rem] text-ink-muted">
                                {project.techTags.slice(0, 2).join(' · ') ||
                                  project.category}
                              </p>
                            </div>
                          </div>

                          <ArrowUpRight
                            className="size-4 shrink-0 text-ink-subtle transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-deep-purple"
                            aria-hidden="true"
                          />
                        </button>
                      ))}
                    </div>

                    <Button
                      href="#projects"
                      variant="soft"
                      size="sm"
                      fullWidth
                      rightIcon={<ArrowRight className="size-3.5" />}
                    >
                      View All Projects
                    </Button>
                  </div>
                ) : null}

                {/* Quick Connect Widget Beneath Projects on Right Column */}
                {hasQuickConnect ? (
                  <div className="surface-bento dark-card-surface rounded-[1.35rem] border-deep-purple/15 bg-gradient-to-r from-lavender-soft/85 via-cream/95 to-soft-pink-soft/85 p-3.5 sm:p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-xs sm:text-sm font-bold text-deep-purple">
                        Quick Connect
                      </span>
                      <Heart
                        className="size-3.5 fill-soft-pink text-soft-pink"
                        aria-hidden="true"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {contactInfo.githubUrl ? (
                        <a
                          href={contactInfo.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="dark-elevated-tile inline-flex items-center gap-1.5 rounded-xl border border-deep-purple/15 bg-cream px-2.5 py-1.5 text-xs font-semibold text-deep-purple transition-colors hover:border-lavender hover:bg-lavender-soft"
                        >
                          <GitHubIcon className="size-3.5" />
                          <span>GitHub</span>
                        </a>
                      ) : null}

                      {contactInfo.linkedinUrl ? (
                        <a
                          href={contactInfo.linkedinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="dark-elevated-tile inline-flex items-center gap-1.5 rounded-xl border border-deep-purple/15 bg-cream px-2.5 py-1.5 text-xs font-semibold text-deep-purple transition-colors hover:border-sky-blue hover:bg-sky-blue-soft"
                        >
                          <LinkedInIcon className="size-3.5" />
                          <span>LinkedIn</span>
                        </a>
                      ) : null}

                      {contactInfo.email ? (
                        <button
                          type="button"
                          onClick={handleCopyEmail}
                          className="dark-elevated-tile inline-flex items-center gap-1.5 rounded-xl border border-deep-purple/15 bg-cream px-2.5 py-1.5 text-xs font-semibold text-deep-purple transition-colors hover:border-butter hover:bg-butter-soft cursor-pointer"
                        >
                          {copied ? (
                            <>
                              <Check className="size-3.5" aria-hidden="true" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="size-3.5" aria-hidden="true" />
                              <span>Email</span>
                            </>
                          )}
                        </button>
                      ) : null}
                    </div>
                  </div>
                ) : null}
              </motion.div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  )
}

export default HeroSection
