import { motion } from 'motion/react'
import {
  Cloud,
  Code2,
  Database,
  Layout,
  ShieldCheck,
  Wrench,
} from 'lucide-react'
import { TECHNICAL_SKILL_CATEGORIES } from '../data/portfolio.js'
import { Badge, Reveal, SectionHeading } from '../components/ui/index.js'
import { cn } from '../utils/cn.js'

const SKILL_ICONS = {
  Code2,
  Layout,
  Database,
  ShieldCheck,
  Cloud,
  Wrench,
}

const ICON_BG = {
  lavender: 'bg-lavender-soft text-deep-purple',
  sky: 'bg-sky-blue-soft text-deep-purple',
  pink: 'bg-soft-pink-soft text-deep-purple',
  butter: 'bg-butter-soft text-deep-purple',
}

function TechnicalSkillsSection() {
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
          {TECHNICAL_SKILL_CATEGORIES.map((category, index) => {
            const IconComp = SKILL_ICONS[category.icon] ?? Code2

            return (
              <Reveal key={category.id} delay={index * 0.03} className="h-full">
                <article className="surface-bento surface-bento--interactive h-full p-4 space-y-2.5">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={cn(
                        'inline-flex size-8 items-center justify-center rounded-xl border border-deep-purple/12',
                        ICON_BG[category.tone] ?? ICON_BG.lavender,
                      )}
                    >
                      <IconComp className="size-4" aria-hidden="true" />
                    </span>
                    <h3 className="font-display text-sm font-bold text-deep-purple">
                      {category.title}
                    </h3>
                  </div>

                  <ul className="flex flex-wrap gap-1.5">
                    {category.items.map((item) => (
                      <motion.li
                        key={item}
                        whileHover={{ y: -1.5 }}
                        transition={{ duration: 0.14 }}
                      >
                        <Badge tone={category.tone} size="sm" mono>
                          {item}
                        </Badge>
                      </motion.li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default TechnicalSkillsSection
