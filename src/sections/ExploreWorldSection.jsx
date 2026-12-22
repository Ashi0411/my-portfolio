import { motion } from 'motion/react'
import { usePortfolioData } from '../hooks/usePortfolioData.js'
import { Reveal, SectionHeading } from '../components/ui/index.js'
import { cn } from '../utils/cn.js'

function InterestLogo({ type }) {
  switch (type) {
    case 'devops':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className="size-6">
          <path
            d="M11 23C7.7 23 5 20.8 5 18C5 15.2 7.7 13 11 13C14.8 13 17.5 18 17.5 18C17.5 18 14.8 23 11 23Z"
            fill="#A9D6FF"
            stroke="#2563EB"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M25 23C28.3 23 31 20.8 31 18C31 15.2 28.3 13 25 13C21.2 13 18.5 18 18.5 18C18.5 18 21.2 23 25 23Z"
            fill="#BCA5F5"
            stroke="#7C3AED"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="11" cy="18" r="2" fill="#FFE89A" stroke="#382B52" strokeWidth="1.2" />
          <circle cx="25" cy="18" r="2" fill="#FFC2DD" stroke="#382B52" strokeWidth="1.2" />
        </svg>
      )
    case 'fullstack':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className="size-6">
          <rect
            x="4"
            y="6"
            width="28"
            height="24"
            rx="6"
            fill="#EFE9FD"
            stroke="#7C3AED"
            strokeWidth="2"
          />
          <path d="M4 13H32" stroke="#7C3AED" strokeWidth="1.8" />
          <circle cx="9.5" cy="9.5" r="1.5" fill="#F472B6" />
          <circle cx="14" cy="9.5" r="1.5" fill="#FBBF24" />
          <circle cx="18.5" cy="9.5" r="1.5" fill="#38BDF8" />
          <path
            d="M13 18L9.5 21.5L13 25M23 18L26.5 21.5L23 25M19.5 17L16.5 26"
            stroke="#382B52"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )
    case 'qa':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className="size-6">
          <path
            d="M14 6H22M15 6V14L8.5 25.5C7.6 27.1 8.8 29 10.6 29H25.4C27.2 29 28.4 27.1 27.5 25.5L21 14V6"
            fill="#FFF8DE"
            stroke="#D97706"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M11.5 22H24.5L26.8 26.2C27.2 27 26.6 28 25.7 28H10.3C9.4 28 8.8 27 9.2 26.2L11.5 22Z"
            fill="#34D399"
          />
          <circle cx="15.5" cy="24.5" r="1.5" fill="#FFE89A" />
          <circle cx="20.5" cy="25.5" r="1.2" fill="#FFFDF7" />
          <path
            d="M25 8L27.2 10.2L31 6.4"
            stroke="#10B981"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )
    case 'cybersecurity':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className="size-6">
          <path
            d="M18 4L30 9V17.5C30 24.7 24.8 29.8 18 32C11.2 29.8 6 24.7 6 17.5V9L18 4Z"
            fill="#FFC2DD"
            stroke="#DB2777"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <rect
            x="13.5"
            y="16.5"
            width="9"
            height="7.5"
            rx="2"
            fill="#FFE89A"
            stroke="#382B52"
            strokeWidth="1.8"
          />
          <path
            d="M15.5 16.5V14.2C15.5 12.8 16.6 11.7 18 11.7C19.4 11.7 20.5 12.8 20.5 14.2V16.5"
            stroke="#382B52"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle cx="18" cy="20.2" r="1.1" fill="#382B52" />
        </svg>
      )
    case 'uiux':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className="size-6">
          <path
            d="M18 5C10.8 5 5 10.6 5 17.6C5 24.6 10.8 30 17.8 30C20.2 30 21.8 28.5 21.8 26.6C21.8 25.6 21.4 24.8 20.8 24.1C20.3 23.5 20.7 22.5 21.6 22.5H24.2C28 22.5 31 19.6 31 15.8C31 9.8 25.2 5 18 5Z"
            fill="#FFF0F7"
            stroke="#EC4899"
            strokeWidth="2"
          />
          <circle cx="12" cy="14" r="2.3" fill="#F472B6" />
          <circle cx="17.5" cy="10.8" r="2.3" fill="#FBBF24" />
          <circle cx="23.5" cy="12.5" r="2.3" fill="#38BDF8" />
          <circle cx="12.5" cy="21" r="2.3" fill="#A78BFA" />
        </svg>
      )
    case 'aiml':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className="size-6">
          <circle cx="18" cy="18" r="11" fill="#EFE9FD" stroke="#7C3AED" strokeWidth="2" />
          <path
            d="M18 9L20.1 15.9L27 18L20.1 20.1L18 27L15.9 20.1L9 18L15.9 15.9L18 9Z"
            fill="#F472B6"
            stroke="#382B52"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle cx="28" cy="9" r="2.3" fill="#FBBF24" />
          <circle cx="8" cy="27" r="2" fill="#38BDF8" />
        </svg>
      )
    default:
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className="size-6">
          <path
            d="M11 24H25.5C28.5 24 31 21.7 31 18.8C31 16.1 28.9 14 26.2 13.8C25.2 9.9 21.7 7 17.5 7C12.7 7 8.8 10.7 8.6 15.4C6.5 16.1 5 18 5 20.3C5 22.4 7.7 24 11 24Z"
            fill="#A9D6FF"
            stroke="#0284C7"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <rect
            x="10"
            y="25.5"
            width="16"
            height="5.5"
            rx="2"
            fill="#BCA5F5"
            stroke="#382B52"
            strokeWidth="1.6"
          />
          <circle cx="14" cy="28.2" r="1" fill="#FFE89A" />
          <circle cx="18" cy="28.2" r="1" fill="#34D399" />
          <path d="M21 28.2H23.5" stroke="#382B52" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      )
  }
}

const BADGE_BG = {
  devops: 'bg-sky-blue-soft border-sky-blue/80',
  fullstack: 'bg-lavender-soft border-lavender/80',
  qa: 'bg-butter-soft border-butter',
  cybersecurity: 'bg-soft-pink-soft border-soft-pink/80',
  uiux: 'bg-soft-pink-soft border-soft-pink/80',
  aiml: 'bg-lavender-soft border-lavender/80',
  cloud: 'bg-sky-blue-soft border-sky-blue/80',
}

function ExploreWorldSection() {
  const { careerInterests } = usePortfolioData()

  if (!careerInterests || careerInterests.length === 0) return null

  return (
    <section
      id="interests"
      aria-labelledby="interests-heading"
      className="scroll-mt-24 py-[var(--space-section-y)]"
    >
      <div className="universe-container space-y-4">
        <Reveal>
          <div className="flex flex-col gap-1.5 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              id="interests-heading"
              eyebrow="CAREER INTERESTS"
              eyebrowTone="sky"
              title="What I'm"
              highlight="Exploring"
              highlightTone="lavender"
            />
            <p className="text-xs sm:text-sm text-ink-muted">
              IT paths I am actively exploring as an undergraduate.
            </p>
          </div>
        </Reveal>

        {/* Compact 3 + 4 Asymmetric Bento Mosaic */}
        <div className="grid grid-cols-1 gap-[var(--space-bento-gap)] sm:grid-cols-2 lg:grid-cols-12">
          {careerInterests.map((area, index) => {
            const spanClass = index < 3 ? 'lg:col-span-4' : 'lg:col-span-3'

            return (
              <Reveal
                key={area.id}
                delay={index * 0.03}
                className={cn('h-full', spanClass)}
              >
                <motion.article
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  className={cn(
                    'dark-card-surface group relative flex h-full flex-col gap-2.5 overflow-hidden rounded-[var(--radius-bento)] border p-4 shadow-bento transition-all hover:shadow-bento-hover',
                    area.cardClass,
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        'dark-elevated-tile inline-flex size-10 shrink-0 items-center justify-center rounded-xl border shadow-sticker-sm transition-transform duration-200 group-hover:scale-105 group-hover:-rotate-6',
                        BADGE_BG[area.icon] ?? BADGE_BG.devops,
                      )}
                    >
                      <InterestLogo type={area.icon} />
                    </span>
                    <h3 className="font-display text-sm sm:text-[0.95rem] font-bold leading-snug text-deep-purple">
                      {area.title}
                    </h3>
                  </div>

                  <p className="text-xs leading-relaxed text-ink-muted">
                    {area.note}
                  </p>
                </motion.article>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default ExploreWorldSection
