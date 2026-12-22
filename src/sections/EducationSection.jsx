import { motion } from 'motion/react'
import { BadgeCheck } from 'lucide-react'
import { usePortfolioData } from '../hooks/usePortfolioData.js'
import { Badge, Reveal, SectionHeading } from '../components/ui/index.js'
import {
  applyLocalAssetFallback,
  resolveAsset,
} from '../utils/assetResolver.js'
import { cn } from '../utils/cn.js'

const EDU_LOGO_ALTS = {
  nsbm: 'NSBM Green University official logo',
  ims: 'IMS Campus official logo',
}

const PLATFORM_STYLE_META = {
  uom: {
    alt: 'University of Moratuwa official crest',
    imgClass: 'h-7 w-auto object-contain',
    showLabel: true,
    pillClass: 'gap-1.5 px-2.5',
  },
  uniathena: {
    alt: 'UniAthena official logo',
    imgClass: 'h-6 w-auto object-contain',
    showLabel: false,
    pillClass: 'px-2.5',
  },
  oracle: {
    alt: 'Oracle official logo',
    imgClass: 'h-3 w-auto object-contain',
    showLabel: false,
    pillClass: 'px-3',
  },
}

/**
 * Six unique, colourful custom icons — one distinct icon per course.
 */
function CourseIcon({ type }) {
  switch (type) {
    case 'ml':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className="size-6">
          <path
            d="M10 11L18 18M10 25L18 18M18 18L26 11M18 18L26 25M10 11V25M26 11V25"
            stroke="#8B5CF6"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="10" cy="11" r="3.2" fill="#F472B6" stroke="#382B52" strokeWidth="1.5" />
          <circle cx="10" cy="25" r="3.2" fill="#38BDF8" stroke="#382B52" strokeWidth="1.5" />
          <circle cx="18" cy="18" r="3.8" fill="#FFE89A" stroke="#382B52" strokeWidth="1.6" />
          <circle cx="26" cy="11" r="3.2" fill="#34D399" stroke="#382B52" strokeWidth="1.5" />
          <circle cx="26" cy="25" r="3.2" fill="#BCA5F5" stroke="#382B52" strokeWidth="1.5" />
        </svg>
      )
    case 'ai':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className="size-6">
          <rect
            x="9"
            y="9"
            width="18"
            height="18"
            rx="5"
            fill="#E8F4FF"
            stroke="#0284C7"
            strokeWidth="2"
          />
          <path
            d="M14 5V9M22 5V9M14 27V31M22 27V31M5 14H9M5 22H9M27 14H31M27 22H31"
            stroke="#7C3AED"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M18 12.5L19.4 16.6L23.5 18L19.4 19.4L18 23.5L16.6 19.4L12.5 18L16.6 16.6L18 12.5Z"
            fill="#F472B6"
            stroke="#382B52"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
        </svg>
      )
    case 'python':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className="size-6">
          <path
            d="M18 6C12.8 6 13 8.4 13 8.4V11.5H18.2V12.8H10.5C10.5 12.8 7 12.4 7 17.8C7 23.2 10.1 23 10.1 23H12.2V19.9C12.2 19.9 12.1 16.8 15.2 16.8H20.3C20.3 16.8 23.1 16.9 23.1 14V9.3C23.1 9.3 23.5 6 18 6Z"
            fill="#3B82F6"
            stroke="#1E3A8A"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path
            d="M18 30C23.2 30 23 27.6 23 27.6V24.5H17.8V23.2H25.5C25.5 23.2 29 23.6 29 18.2C29 12.8 25.9 13 25.9 13H23.8V16.1C23.8 16.1 23.9 19.2 20.8 19.2H15.7C15.7 19.2 12.9 19.1 12.9 22V26.7C12.9 26.7 12.5 30 18 30Z"
            fill="#FACC15"
            stroke="#92400E"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <circle cx="15.4" cy="9.2" r="1.2" fill="#FFFDF7" />
          <circle cx="20.6" cy="26.8" r="1.2" fill="#382B52" />
        </svg>
      )
    case 'dataviz':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className="size-6">
          <rect x="6" y="20" width="5.5" height="10" rx="2" fill="#F472B6" stroke="#382B52" strokeWidth="1.5" />
          <rect x="15.2" y="14" width="5.5" height="16" rx="2" fill="#8B5CF6" stroke="#382B52" strokeWidth="1.5" />
          <rect x="24.5" y="9" width="5.5" height="21" rx="2" fill="#38BDF8" stroke="#382B52" strokeWidth="1.5" />
          <path d="M7.5 14L17 9.5L27 5.5" stroke="#10B981" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'webdesign':
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className="size-6">
          <rect x="4" y="6" width="28" height="24" rx="6" fill="#E8F4FF" stroke="#0284C7" strokeWidth="2" />
          <path d="M4 13H32" stroke="#0284C7" strokeWidth="1.8" />
          <circle cx="9.5" cy="9.5" r="1.4" fill="#F472B6" />
          <circle cx="14" cy="9.5" r="1.4" fill="#FBBF24" />
          <circle cx="18.5" cy="9.5" r="1.4" fill="#34D399" />
          <rect x="8.5" y="16.5" width="10" height="8.5" rx="2" fill="#FFC2DD" />
          <rect x="21" y="16.5" width="6.5" height="8.5" rx="2" fill="#BCA5F5" />
        </svg>
      )
    default:
      return (
        <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className="size-6">
          <rect x="5" y="6" width="26" height="24" rx="6" fill="#FFF8DE" stroke="#D97706" strokeWidth="2" />
          <rect x="9" y="11" width="6" height="11" rx="2" fill="#BCA5F5" stroke="#382B52" strokeWidth="1.3" />
          <rect x="17" y="11" width="10" height="5" rx="2" fill="#38BDF8" stroke="#382B52" strokeWidth="1.3" />
          <path d="M18 22.5L21 25.2L26.5 19.5" stroke="#10B981" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
  }
}

const EDU_CARD_THEMES = {
  lavender:
    'border-lavender/55 bg-gradient-to-br from-cream/96 via-cream/95 to-lavender-soft/45',
  sky: 'border-sky-blue/65 bg-gradient-to-br from-cream/96 via-cream/95 to-sky-blue-soft/45',
  pink: 'border-soft-pink/65 bg-gradient-to-br from-cream/96 via-cream/95 to-soft-pink-soft/45',
  butter:
    'border-butter/80 bg-gradient-to-br from-cream/96 via-cream/95 to-butter-soft/45',
  neutral: 'border-deep-purple/12 bg-cream/95',
}

const CERT_CARD_THEMES = {
  lavender:
    'bg-gradient-to-br from-lavender-soft/95 via-cream/95 to-sky-blue-soft/45 border-lavender/70',
  sky: 'bg-gradient-to-br from-sky-blue-soft/95 via-cream/95 to-lavender-soft/45 border-sky-blue/75',
  butter:
    'bg-gradient-to-br from-butter-soft/95 via-cream/95 to-soft-pink-soft/45 border-butter/90',
  pink: 'bg-gradient-to-br from-soft-pink-soft/95 via-cream/95 to-lavender-soft/45 border-soft-pink/75',
}

function EducationSection() {
  const { certPlatforms, certifications, education } = usePortfolioData()

  const hasEducation = Array.isArray(education) && education.length > 0
  const hasCertifications =
    Array.isArray(certifications) && certifications.length > 0

  if (!hasEducation && !hasCertifications) return null

  const hasPlatforms = Array.isArray(certPlatforms) && certPlatforms.length > 0

  return (
    <section
      id="education"
      aria-labelledby={hasEducation ? 'education-heading' : 'certifications-heading'}
      className="scroll-mt-24 py-[var(--space-section-y)]"
    >
      <div className="universe-container">
        <div className="flex flex-col gap-[var(--space-bento-gap)]">
          {/* Row 1 — Education */}
          {hasEducation ? (
            <Reveal>
              <div className="surface-bento dark-card-surface relative overflow-hidden bg-gradient-to-br from-sky-blue-soft/60 via-cream/95 to-lavender-soft/55 p-5 sm:p-6 space-y-4">
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#38BDF8] via-[#BCA5F5] to-[#F472B6]"
                />

                <SectionHeading
                  id="education-heading"
                  eyebrow="EDUCATION"
                  eyebrowTone="sky"
                  title="Academic"
                  highlight="Background"
                  highlightTone="lavender"
                />

                <div
                  className={cn(
                    'grid grid-cols-1 gap-3.5',
                    education.length > 1 && 'md:grid-cols-2',
                  )}
                >
                  {education.map((edu) => {
                    const logoSrc = resolveAsset({
                      url: edu.logoUrl,
                      key: edu.logoKey || edu.id,
                    })
                    const logoAlt =
                      EDU_LOGO_ALTS[edu.id] ?? `${edu.institution} logo`
                    return (
                      <article
                        key={edu.id}
                        className={cn(
                          'dark-elevated-tile group flex items-center justify-between gap-3.5 rounded-2xl border p-4 shadow-bento transition-all hover:-translate-y-0.5 hover:shadow-bento-hover',
                          EDU_CARD_THEMES[edu.tone] ?? EDU_CARD_THEMES.neutral,
                        )}
                      >
                        <div className="flex min-w-0 items-center gap-3.5">
                          {logoSrc ? (
                            <div className="inline-flex h-12 w-20 sm:h-13 sm:w-22 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-deep-purple/14 bg-white p-1.5 shadow-sticker-sm transition-transform duration-200 group-hover:-rotate-2">
                              <img
                                src={logoSrc}
                                alt={logoAlt}
                                onError={(event) =>
                                  applyLocalAssetFallback(
                                    event,
                                    edu.logoKey,
                                    edu.id,
                                  )
                                }
                                className="h-full w-full object-contain"
                              />
                            </div>
                          ) : null}
                          <div className="min-w-0">
                            <h3 className="font-display text-sm sm:text-[0.95rem] font-bold leading-snug text-deep-purple">
                              {edu.degree}
                            </h3>
                            <p className="mt-0.5 text-xs sm:text-[0.82rem] text-ink-muted">
                              {edu.institution}
                            </p>
                          </div>
                        </div>

                        <Badge tone={edu.tone} size="sm" mono className="shrink-0">
                          {edu.status}
                        </Badge>
                      </article>
                    )
                  })}
                </div>
              </div>
            </Reveal>
          ) : null}

          {/* Row 2 — Certifications with Official Platform Logos + Unique Course Icons */}
          {hasCertifications ? (
            <Reveal delay={hasEducation ? 0.05 : 0}>
              <div
                id="certifications"
                className="surface-bento dark-card-surface relative overflow-hidden bg-gradient-to-br from-soft-pink-soft/35 via-cream/95 to-butter-soft/45 p-5 sm:p-6 space-y-4 scroll-mt-24"
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#F472B6] via-[#FFE89A] to-[#8B5CF6]"
                />

                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <SectionHeading
                    id="certifications-heading"
                    eyebrow="CERTIFICATIONS"
                    eyebrowTone="pink"
                    title="Courses &"
                    highlight="Credentials"
                    highlightTone="butter"
                  />

                  {/* Official Platform Logos Bar */}
                  {hasPlatforms ? (
                    <div className="flex flex-wrap items-center gap-2">
                      {certPlatforms.map((platform) => {
                        const normalizedPlatformKey =
                          typeof platform.key === 'string'
                            ? platform.key.trim().toLowerCase()
                            : ''
                        const meta = PLATFORM_STYLE_META[
                          normalizedPlatformKey
                        ] ?? {
                          alt: `${platform.title || platform.label} logo`,
                          imgClass: 'h-6 w-auto object-contain',
                          showLabel: true,
                          pillClass: 'gap-1.5 px-2.5',
                        }
                        const platformSrc = resolveAsset({
                          url: platform.logoUrl,
                          key: platform.key,
                        })
                        if (!platformSrc) return null

                        return (
                          <div
                            key={platform.key}
                            title={platform.title || platform.label}
                            className={cn(
                              'inline-flex h-9 items-center rounded-xl border border-deep-purple/14 bg-white shadow-bento',
                              meta.pillClass,
                            )}
                          >
                            <img
                              src={platformSrc}
                              alt={meta.alt}
                              onError={(event) =>
                                applyLocalAssetFallback(event, platform.key)
                              }
                              className={meta.imgClass}
                            />
                            {meta.showLabel && platform.label ? (
                              <span className="font-mono text-[0.68rem] font-semibold text-[#382B52]">
                                {platform.label}
                              </span>
                            ) : null}
                          </div>
                        )
                      })}
                    </div>
                  ) : null}
                </div>

                <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {certifications.map((cert) => (
                    <motion.li
                      key={cert.id}
                      whileHover={{ y: -2 }}
                      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                      className={cn(
                        'dark-elevated-tile group flex items-center gap-3 rounded-2xl border p-3.5 shadow-bento transition-all hover:shadow-bento-hover',
                        CERT_CARD_THEMES[cert.tone] ?? CERT_CARD_THEMES.lavender,
                      )}
                    >
                      <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-cream/95 shadow-sticker-sm transition-transform duration-200 group-hover:-rotate-6">
                        <CourseIcon type={cert.iconType} />
                      </span>
                      <div className="min-w-0">
                        <p className="font-display text-xs sm:text-[0.86rem] font-bold leading-snug text-deep-purple">
                          {cert.title}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 text-[0.72rem] text-ink-muted">
                          <BadgeCheck
                            className="size-3 shrink-0 text-deep-purple/70"
                            aria-hidden="true"
                          />
                          <span className="truncate">{cert.issuer}</span>
                        </p>
                      </div>
                    </motion.li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ) : null}
        </div>
      </div>
    </section>
  )
}

export default EducationSection
