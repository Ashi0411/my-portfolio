import { motion } from 'motion/react'
import {
  BrainCircuit,
  Code2,
  FlaskConical,
  Palette,
  Server,
  ShieldCheck,
  Workflow,
} from 'lucide-react'
import { CAREER_INTERESTS } from '../data/portfolio.js'
import { Reveal, SectionHeading } from '../components/ui/index.js'
import { cn } from '../utils/cn.js'

const INTEREST_ICONS = {
  ShieldCheck,
  Code2,
  Workflow,
  FlaskConical,
  Palette,
  BrainCircuit,
  Server,
}

function ExploreWorldSection() {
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
          {CAREER_INTERESTS.map((area, index) => {
            const IconComp = INTEREST_ICONS[area.icon] ?? ShieldCheck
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
                    'group relative flex h-full flex-col gap-2.5 overflow-hidden rounded-[var(--radius-bento)] border p-4 shadow-bento transition-shadow hover:shadow-bento-hover',
                    area.cardClass,
                  )}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-xl border border-deep-purple/15 bg-cream/90 text-deep-purple shadow-sticker-sm transition-transform duration-200 group-hover:-rotate-6">
                      <IconComp className="size-4" aria-hidden="true" />
                    </span>
                    <h3 className="font-display text-sm sm:text-[0.94rem] font-bold leading-snug text-deep-purple">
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
