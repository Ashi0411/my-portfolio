import { Sparkles } from 'lucide-react'
import { ABOUT_ME } from '../data/portfolio.js'
import { Badge, Reveal, SectionHeading } from '../components/ui/index.js'

function AboutPreviewSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="scroll-mt-24 py-[var(--space-section-y)]"
    >
      <div className="universe-container">
        <Reveal>
          <article className="surface-bento relative overflow-hidden p-5 sm:p-6">
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-lavender via-soft-pink to-sky-blue"
            />

            <div className="grid grid-cols-1 items-center gap-5 lg:grid-cols-12">
              <div className="space-y-2.5 lg:col-span-8">
                <SectionHeading
                  id="about-heading"
                  eyebrow={ABOUT_ME.eyebrow}
                  eyebrowTone="lavender"
                  title={ABOUT_ME.title}
                  highlight={ABOUT_ME.highlight}
                  highlightTone="sky"
                />
                <p className="max-w-2xl text-sm sm:text-[0.95rem] leading-relaxed text-ink-muted">
                  {ABOUT_ME.summary}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 lg:col-span-4 lg:justify-end">
                {ABOUT_ME.traits.map((trait) => (
                  <Badge
                    key={trait.label}
                    tone={trait.tone}
                    variant="sticker"
                    size="sm"
                    icon={<Sparkles className="size-3" />}
                  >
                    {trait.label}
                  </Badge>
                ))}
              </div>
            </div>
          </article>
        </Reveal>
      </div>
    </section>
  )
}

export default AboutPreviewSection
