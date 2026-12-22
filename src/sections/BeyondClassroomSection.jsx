import { motion } from 'motion/react'
import { Sparkles } from 'lucide-react'
import { usePortfolioData } from '../hooks/usePortfolioData.js'
import { Badge, Reveal, SectionHeading } from '../components/ui/index.js'
import {
  applyLocalAssetFallback,
  resolveAsset,
} from '../utils/assetResolver.js'
import { cn } from '../utils/cn.js'

const LOGO_FRAME_CLASSES = {
  naia: 'bg-[#0e0622] border-lavender/45',
  ieee: 'bg-white border-deep-purple/15',
}

function BeyondClassroomSection() {
  const { activities } = usePortfolioData()

  if (!activities || activities.length === 0) return null

  return (
    <section
      id="activities"
      aria-labelledby="activities-heading"
      className="scroll-mt-24 py-[var(--space-section-y)]"
    >
      <div className="universe-container space-y-4">
        <Reveal>
          <div className="flex flex-col gap-1.5 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              id="activities-heading"
              eyebrow="ACTIVITIES"
              eyebrowTone="lavender"
              title="Beyond the"
              highlight="Classroom"
              highlightTone="pink"
            />
            <p className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-ink-muted">
              <Sparkles
                className="size-3.5 text-deep-purple/65"
                aria-hidden="true"
              />
              <span>University associations, volunteering &amp; teamwork.</span>
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 gap-[var(--space-bento-gap)] md:grid-cols-2">
          {activities.map((activity, index) => {
            const logoSrc = resolveAsset({
              url: activity.logoUrl,
              key: activity.logoKey,
            })
            const normalizedLogoKey =
              typeof activity.logoKey === 'string'
                ? activity.logoKey.trim().toLowerCase()
                : ''
            const frameClass =
              (normalizedLogoKey && LOGO_FRAME_CLASSES[normalizedLogoKey]) ||
              'bg-white border-deep-purple/15'

            return (
              <Reveal key={activity.id} delay={index * 0.05} className="h-full">
                <motion.article
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className={cn(
                    'dark-card-surface group relative flex h-full items-center gap-4 overflow-hidden rounded-[var(--radius-bento)] border p-4 sm:p-5 shadow-bento transition-all hover:shadow-bento-hover',
                    activity.cardClass,
                  )}
                >
                  <div
                    aria-hidden="true"
                    className="bg-dot-matrix pointer-events-none absolute inset-0 opacity-30"
                  />

                  {/* Full-Bleed Square Logo Box */}
                  {logoSrc ? (
                    <div
                      className={cn(
                        'relative z-10 size-16 sm:size-20 shrink-0 overflow-hidden rounded-2xl border shadow-sticker-sm transition-transform duration-200 group-hover:-rotate-3',
                        frameClass,
                      )}
                    >
                      <img
                        src={logoSrc}
                        alt={activity.logoAlt}
                        onError={(event) =>
                          applyLocalAssetFallback(event, activity.logoKey)
                        }
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : null}

                  {/* Compact Content */}
                  <div className="relative z-10 min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-base sm:text-[1.05rem] font-bold leading-snug text-deep-purple">
                        {activity.title}
                      </h3>
                      <Badge
                        tone={activity.tone}
                        variant="sticker"
                        size="sm"
                        mono
                      >
                        {activity.role}
                      </Badge>
                    </div>

                    <p className="text-xs sm:text-[0.82rem] leading-relaxed text-ink-muted">
                      {activity.note}
                    </p>

                    <div className="flex flex-wrap gap-1.5">
                      {activity.tags.map((tag) => (
                        <Badge key={tag} tone="neutral" size="sm" mono>
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </motion.article>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default BeyondClassroomSection
