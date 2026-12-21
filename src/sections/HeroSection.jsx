import { useState } from 'react'
import { motion } from 'motion/react'
import {
  ArrowRight,
  ArrowUpRight,
  BrainCircuit,
  Check,
  Copy,
  Download,
  Heart,
  Mail,
  ShieldCheck,
  Sparkles,
  Star,
  Wallet,
} from 'lucide-react'
import {
  CONTACT_INFO,
  HERO_CONTENT,
  PROJECTS,
  SITE_META,
} from '../data/portfolio.js'
import {
  Badge,
  Button,
  GitHubIcon,
  HeroVisual,
  LinkedInIcon,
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

const PREVIEW_IDS = [
  'zerotrust-platform',
  'personal-finance-tracker',
  'ai-recruitment-platform',
]

const PREVIEW_ICON_MAP = {
  'zerotrust-platform': {
    Icon: ShieldCheck,
    bg: 'bg-lavender-soft text-deep-purple',
  },
  'personal-finance-tracker': {
    Icon: Wallet,
    bg: 'bg-soft-pink-soft text-deep-purple',
  },
  'ai-recruitment-platform': {
    Icon: BrainCircuit,
    bg: 'bg-sky-blue-soft text-deep-purple',
  },
}

function HeroSection({ onOpenCv, onSelectProject }) {
  const [copied, setCopied] = useState(false)

  const featuredPreview = PREVIEW_IDS.map((id) =>
    PROJECTS.find((project) => project.id === id),
  ).filter(Boolean)

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_INFO.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section
      id="home"
      aria-labelledby="hero-heading"
      className="scroll-mt-24 pt-3 pb-4 sm:pt-4 sm:pb-6"
    >
      <div className="universe-container">
        {/* Full-Screen Inspired Pastel Window Stage */}
        <div className="hero-window-stage flex flex-col justify-between overflow-hidden lg:min-h-[calc(100svh-5.75rem)]">
          {/* Top Pastel Window Chrome Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-deep-purple/10 bg-gradient-to-r from-lavender/35 via-soft-pink/25 to-sky-blue/35 px-4 py-2.5 sm:px-6">
            <div className="inline-flex items-center gap-2 rounded-xl border border-deep-purple/15 bg-cream/92 px-3 py-1 shadow-bento">
              <span
                aria-hidden="true"
                className="inline-flex size-5 items-center justify-center rounded-md bg-lavender text-[#382B52]"
              >
                <Sparkles className="size-3" />
              </span>
              <span className="font-display text-xs sm:text-sm font-bold text-deep-purple">
                {SITE_META.displayName}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-deep-purple/12 bg-cream/85 px-3 py-0.5 font-mono text-[0.7rem] font-medium text-ink-muted">
                <span className="size-1.5 rounded-full bg-lavender" />
                {SITE_META.university} · Batch {SITE_META.batch}
              </span>
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="size-2.5 rounded-full bg-soft-pink border border-[#382B52]/20" />
                <span className="size-2.5 rounded-full bg-butter border border-[#382B52]/20" />
                <span className="size-2.5 rounded-full bg-sky-blue border border-[#382B52]/20" />
              </div>
            </div>
          </div>

          {/* 3-Column Balanced Stage */}
          <div className="relative z-10 grid flex-1 grid-cols-1 items-center gap-5 p-4 sm:p-6 lg:grid-cols-12 lg:gap-6 xl:p-8">
            {/* LEFT COLUMN — Notebook Profile Card + Quick Connect Underneath */}
            <motion.div
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, ease: EASE_SNAPPY }}
              className="order-2 space-y-4 lg:order-1 lg:col-span-4"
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
                  <h1
                    id="hero-heading"
                    className="font-display text-2xl sm:text-[1.95rem] xl:text-[2.15rem] font-bold leading-[1.1] tracking-tight text-deep-purple"
                  >
                    {HERO_CONTENT.headingPrefix}{' '}
                    <span className="relative inline-block">
                      <span className="relative z-10">
                        {HERO_CONTENT.headingName}
                      </span>
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-1 -z-0 h-2.5 rounded bg-lavender/75 -rotate-1"
                      />
                    </span>
                  </h1>

                  <p className="font-display text-base sm:text-lg font-semibold text-ink-muted">
                    {HERO_CONTENT.subheading}
                  </p>

                  <p className="text-sm sm:text-[0.94rem] leading-relaxed text-ink-muted">
                    {HERO_CONTENT.intro}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {HERO_CONTENT.tags.map((tag, idx) => (
                      <Badge
                        key={tag}
                        tone={idx === 0 ? 'lavender' : idx === 1 ? 'sky' : 'pink'}
                        size="sm"
                        mono
                      >
                        {tag}
                      </Badge>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1.5">
                    <Button
                      href={HERO_CONTENT.primaryCta.href}
                      variant="primary"
                      size="sm"
                      rightIcon={<ArrowRight className="size-3.5" />}
                    >
                      {HERO_CONTENT.primaryCta.label}
                    </Button>
                    <Button
                      href={HERO_CONTENT.secondaryCta.href}
                      variant="accent"
                      size="sm"
                      leftIcon={<Mail className="size-3.5" />}
                    >
                      {HERO_CONTENT.secondaryCta.label}
                    </Button>
                  </div>
                </div>
              </div>

              {/* Quick Connect Widget Beneath Left Profile Card */}
              <div className="surface-bento rounded-[1.35rem] border-deep-purple/15 bg-gradient-to-r from-lavender-soft/85 via-cream/95 to-soft-pink-soft/85 p-3.5 sm:p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-xs sm:text-sm font-bold text-deep-purple">
                    Quick Connect
                  </span>
                  <Heart
                    className="size-3.5 fill-soft-pink text-deep-purple/70"
                    aria-hidden="true"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <a
                    href={CONTACT_INFO.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-deep-purple/15 bg-cream px-2.5 py-1.5 text-xs font-semibold text-deep-purple transition-colors hover:bg-lavender-soft"
                  >
                    <GitHubIcon className="size-3.5" />
                    <span>GitHub</span>
                  </a>

                  <a
                    href={CONTACT_INFO.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-deep-purple/15 bg-cream px-2.5 py-1.5 text-xs font-semibold text-deep-purple transition-colors hover:bg-sky-blue-soft"
                  >
                    <LinkedInIcon className="size-3.5" />
                    <span>LinkedIn</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-deep-purple/15 bg-cream px-2.5 py-1.5 text-xs font-semibold text-deep-purple transition-colors hover:bg-butter-soft cursor-pointer"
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

                  <button
                    type="button"
                    onClick={onOpenCv}
                    className="inline-flex items-center gap-1.5 rounded-xl border-[1.5px] border-[#382B52] bg-lavender px-2.5 py-1.5 text-xs font-semibold text-[#382B52] transition-colors hover:bg-butter cursor-pointer"
                  >
                    <Download className="size-3.5" aria-hidden="true" />
                    <span>CV</span>
                  </button>
                </div>
              </div>
            </motion.div>

            {/* CENTER STAGE — Cartoon Girl Developer Illustration */}
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.06, ease: EASE_SNAPPY }}
              className="order-1 flex flex-col items-center justify-center lg:order-2 lg:col-span-4"
            >
              <HeroVisual />
            </motion.div>

            {/* RIGHT COLUMN — Animated Graduation Cap Card Above Projects Card */}
            <motion.div
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.1, ease: EASE_SNAPPY }}
              className="order-3 space-y-4 lg:col-span-4"
            >
              {/* Animated Graduation Cap Note Above Projects */}
              <motion.a
                href="#education"
                animate={{ y: [0, -4, 0], rotate: [-0.8, 0.6, -0.8] }}
                transition={{
                  duration: 5.5,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                whileHover={{ scale: 1.02, rotate: 0 }}
                className="relative mt-2 block rounded-2xl border-[1.5px] border-[#382B52]/30 bg-butter-soft/95 py-3.5 pr-4 pl-10 sm:pl-11 shadow-sticker-sm backdrop-blur-sm transition-shadow hover:shadow-sticker"
              >
                <CornerGradCap className="pointer-events-none absolute -top-5 -left-4 size-13 sm:size-14 -rotate-16 drop-shadow-[0_3px_0_rgba(56,43,82,0.25)]" />
                <div className="space-y-0.5 text-xs">
                  <p className="font-display text-sm font-bold text-deep-purple">
                    Computer Science Undergraduate
                  </p>
                  <p className="text-ink-muted">at {SITE_META.university}</p>
                </div>
              </motion.a>

              {/* Floating Projects Preview Card */}
              <div className="surface-bento rounded-[1.5rem] border-deep-purple/16 bg-cream/95 p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-base sm:text-lg font-bold text-deep-purple">
                    Projects
                  </h2>
                  <span className="font-mono text-[0.7rem] text-ink-subtle">
                    {SITE_META.logo}
                  </span>
                </div>

                <div className="space-y-2">
                  {featuredPreview.map((project) => {
                    const iconMeta = PREVIEW_ICON_MAP[project.id] ?? {
                      Icon: Sparkles,
                      bg: 'bg-lavender-soft text-deep-purple',
                    }
                    const IconComp = iconMeta.Icon

                    return (
                      <button
                        key={project.id}
                        type="button"
                        onClick={() => onSelectProject(project)}
                        className="group flex w-full items-center justify-between gap-3 rounded-xl border border-deep-purple/10 bg-cream-muted/75 p-2.5 text-left transition-all hover:-translate-y-0.5 hover:border-lavender hover:bg-cream cursor-pointer"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            className={`inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-deep-purple/12 ${iconMeta.bg}`}
                          >
                            <IconComp className="size-4" aria-hidden="true" />
                          </span>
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
                    )
                  })}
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
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HeroSection
