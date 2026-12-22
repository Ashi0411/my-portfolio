import { motion } from 'motion/react'
import { usePortfolioData } from '../hooks/usePortfolioData.js'
import { Reveal, SectionHeading } from '../components/ui/index.js'
import { cn } from '../utils/cn.js'

function SkillCategoryIcon({ id }) {
  switch (id) {
    case 'languages':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className="size-6">
          <rect x="4" y="6" width="28" height="24" rx="6" fill="#EFE9FD" stroke="#7C3AED" strokeWidth="2" />
          <path d="M13 14L8.5 18L13 22M23 14L27.5 18L23 22M20 12.5L16 23.5" stroke="#4C1D95" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="28" cy="9" r="2.2" fill="#F472B6" />
        </svg>
      )
    case 'frontend':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className="size-6">
          <rect x="4" y="6" width="28" height="24" rx="6" fill="#E8F4FF" stroke="#0284C7" strokeWidth="2" />
          <path d="M4 13H32" stroke="#0284C7" strokeWidth="1.8" />
          <circle cx="9.5" cy="9.5" r="1.5" fill="#F472B6" />
          <circle cx="14" cy="9.5" r="1.5" fill="#FBBF24" />
          <circle cx="18.5" cy="9.5" r="1.5" fill="#34D399" />
          <rect x="8.5" y="16.5" width="9" height="9" rx="2.5" fill="#A9D6FF" stroke="#0284C7" strokeWidth="1.5" />
          <rect x="20.5" y="16.5" width="7" height="3.8" rx="1.5" fill="#BCA5F5" />
          <rect x="20.5" y="22" width="7" height="3.5" rx="1.5" fill="#FFC2DD" />
        </svg>
      )
    case 'backend-db':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className="size-6">
          <ellipse cx="18" cy="10" rx="11" ry="4.5" fill="#FFC2DD" stroke="#DB2777" strokeWidth="2" />
          <path d="M7 10V18C7 20.5 11.9 22.5 18 22.5C24.1 22.5 29 20.5 29 18V10" fill="#FFF0F7" stroke="#DB2777" strokeWidth="2" />
          <path d="M7 18V26C7 28.5 11.9 30.5 18 30.5C24.1 30.5 29 28.5 29 26V18" fill="#EFE9FD" stroke="#7C3AED" strokeWidth="2" />
          <circle cx="23.5" cy="17.5" r="1.4" fill="#34D399" />
          <circle cx="23.5" cy="25.5" r="1.4" fill="#FBBF24" />
        </svg>
      )
    case 'cybersecurity':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className="size-6">
          <path d="M18 4L30 9V17.5C30 24.7 24.8 29.8 18 32C11.2 29.8 6 24.7 6 17.5V9L18 4Z" fill="#FFC2DD" stroke="#DB2777" strokeWidth="2" strokeLinejoin="round" />
          <rect x="13.5" y="16" width="9" height="7.5" rx="2" fill="#FFE89A" stroke="#382B52" strokeWidth="1.7" />
          <path d="M15.5 16V14C15.5 12.6 16.6 11.5 18 11.5C19.4 11.5 20.5 12.6 20.5 14V16" stroke="#382B52" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      )
    case 'devops-cloud':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className="size-6">
          <path d="M11 24H25.5C28.5 24 31 21.7 31 18.8C31 16.1 28.9 14 26.2 13.8C25.2 9.9 21.7 7 17.5 7C12.7 7 8.8 10.7 8.6 15.4C6.5 16.1 5 18 5 20.3C5 22.4 7.7 24 11 24Z" fill="#A9D6FF" stroke="#0284C7" strokeWidth="2" strokeLinejoin="round" />
          <path d="M13 28.5H23" stroke="#7C3AED" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="13" cy="28.5" r="2.2" fill="#34D399" stroke="#382B52" strokeWidth="1.2" />
          <circle cx="23" cy="28.5" r="2.2" fill="#FFE89A" stroke="#382B52" strokeWidth="1.2" />
        </svg>
      )
    default:
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className="size-6">
          <circle cx="18" cy="18" r="11" fill="#FFF8DE" stroke="#D97706" strokeWidth="2" />
          <path d="M18 9.5L20 16L26.5 18L20 20L18 26.5L16 20L9.5 18L16 16L18 9.5Z" fill="#F472B6" stroke="#382B52" strokeWidth="1.4" strokeLinejoin="round" />
          <circle cx="27.5" cy="9.5" r="2.2" fill="#38BDF8" />
          <circle cx="8.5" cy="26.5" r="2" fill="#A78BFA" />
        </svg>
      )
  }
}

const CARD_THEMES = {
  languages: {
    card: 'bg-gradient-to-br from-lavender-soft/95 via-cream/95 to-sky-blue-soft/45 border-lavender/70',
    topBar: 'from-[#8B5CF6] via-[#BCA5F5] to-[#38BDF8]',
    iconBox: 'bg-lavender-soft border-lavender',
    pill: 'bg-lavender/30 border-lavender/80 text-deep-purple hover:bg-lavender/55',
    dot: 'bg-[#7C3AED]',
  },
  frontend: {
    card: 'bg-gradient-to-br from-sky-blue-soft/95 via-cream/95 to-lavender-soft/45 border-sky-blue/75',
    topBar: 'from-[#0284C7] via-[#38BDF8] to-[#BCA5F5]',
    iconBox: 'bg-sky-blue-soft border-sky-blue',
    pill: 'bg-sky-blue/35 border-sky-blue/85 text-deep-purple hover:bg-sky-blue/60',
    dot: 'bg-[#0284C7]',
  },
  'backend-db': {
    card: 'bg-gradient-to-br from-soft-pink-soft/95 via-cream/95 to-lavender-soft/50 border-soft-pink/75',
    topBar: 'from-[#EC4899] via-[#FFC2DD] to-[#8B5CF6]',
    iconBox: 'bg-soft-pink-soft border-soft-pink',
    pill: 'bg-soft-pink/35 border-soft-pink/85 text-deep-purple hover:bg-soft-pink/60',
    dot: 'bg-[#DB2777]',
  },
  cybersecurity: {
    card: 'bg-gradient-to-br from-soft-pink-soft/90 via-cream/95 to-butter-soft/55 border-soft-pink/75',
    topBar: 'from-[#DB2777] via-[#F472B6] to-[#FBBF24]',
    iconBox: 'bg-soft-pink-soft border-soft-pink',
    pill: 'bg-soft-pink/35 border-soft-pink/85 text-deep-purple hover:bg-soft-pink/60',
    dot: 'bg-[#E11D48]',
  },
  'devops-cloud': {
    card: 'bg-gradient-to-br from-sky-blue-soft/90 via-cream/95 to-butter-soft/50 border-sky-blue/75',
    topBar: 'from-[#0EA5E9] via-[#34D399] to-[#FBBF24]',
    iconBox: 'bg-sky-blue-soft border-sky-blue',
    pill: 'bg-sky-blue/35 border-sky-blue/85 text-deep-purple hover:bg-sky-blue/60',
    dot: 'bg-[#0D9488]',
  },
  'ai-ui-tools': {
    card: 'bg-gradient-to-br from-butter-soft/95 via-cream/95 to-soft-pink-soft/55 border-butter/90',
    topBar: 'from-[#F59E0B] via-[#FFE89A] to-[#F472B6]',
    iconBox: 'bg-butter-soft border-butter',
    pill: 'bg-butter/45 border-butter text-deep-purple hover:bg-butter/75',
    dot: 'bg-[#D97706]',
  },
}

const CARD_THEMES_BY_TONE = {
  lavender: CARD_THEMES.languages,
  sky: CARD_THEMES.frontend,
  pink: CARD_THEMES['backend-db'],
  butter: CARD_THEMES['ai-ui-tools'],
  neutral: CARD_THEMES.languages,
}

function TechnicalSkillsSection() {
  const { skillCategories } = usePortfolioData()

  if (!skillCategories || skillCategories.length === 0) return null

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="scroll-mt-24 py-[var(--space-section-y)]"
    >
      <div className="universe-container space-y-4">
        <Reveal>
          <SectionHeading
            id="skills-heading"
            eyebrow="SKILLS"
            eyebrowTone="lavender"
            title="Technical"
            highlight="Toolkit"
            highlightTone="sky"
          />
        </Reveal>

        <div className="grid grid-cols-1 gap-[var(--space-bento-gap)] sm:grid-cols-2 lg:grid-cols-3">
          {skillCategories.map((category, index) => {
            const theme =
              CARD_THEMES[category.id] ??
              CARD_THEMES_BY_TONE[category.tone] ??
              CARD_THEMES.languages

            return (
              <Reveal key={category.id} delay={index * 0.03} className="h-full">
                <motion.article
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className={cn(
                    'dark-card-surface group relative h-full overflow-hidden rounded-[var(--radius-bento)] border p-4 sm:p-5 shadow-bento transition-all hover:shadow-bento-hover space-y-3',
                    theme.card,
                  )}
                >
                  {/* Vibrant Top Gradient Accent Stripe */}
                  <div
                    aria-hidden="true"
                    className={cn(
                      'absolute inset-x-0 top-0 h-1 bg-gradient-to-r',
                      theme.topBar,
                    )}
                  />
                  <div
                    aria-hidden="true"
                    className="bg-dot-matrix pointer-events-none absolute inset-0 opacity-25"
                  />

                  <div className="relative z-10 flex items-center gap-3 pt-0.5">
                    <span
                      className={cn(
                        'dark-elevated-tile inline-flex size-10 shrink-0 items-center justify-center rounded-xl border shadow-sticker-sm transition-transform duration-200 group-hover:scale-105 group-hover:-rotate-6',
                        theme.iconBox,
                      )}
                    >
                      <SkillCategoryIcon id={category.id} />
                    </span>
                    <h3 className="font-display text-sm sm:text-[0.96rem] font-bold text-deep-purple">
                      {category.title}
                    </h3>
                  </div>

                  <ul className="relative z-10 flex flex-wrap gap-1.5">
                    {category.items.map((item) => (
                      <motion.li
                        key={item}
                        whileHover={{ y: -1.5, scale: 1.03 }}
                        transition={{ duration: 0.14 }}
                      >
                        <span
                          className={cn(
                            'dark-skill-pill inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-xs font-medium transition-colors',
                            theme.pill,
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className={cn('size-1.5 rounded-full', theme.dot)}
                          />
                          {item}
                        </span>
                      </motion.li>
                    ))}
                  </ul>
                </motion.article>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default TechnicalSkillsSection
