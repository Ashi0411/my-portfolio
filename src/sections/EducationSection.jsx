import { Award, BadgeCheck } from 'lucide-react'
import { CERTIFICATIONS, EDUCATION_ITEMS } from '../data/portfolio.js'
import { Badge, Reveal, SectionHeading } from '../components/ui/index.js'
import { cn } from '../utils/cn.js'

const EMBLEM_STYLES = {
  lavender: 'bg-lavender text-[#382B52] border-[#382B52]',
  sky: 'bg-sky-blue text-[#382B52] border-[#382B52]',
}

function EducationSection() {
  return (
    <section
      id="education"
      aria-labelledby="education-heading"
      className="scroll-mt-24 py-[var(--space-section-y)]"
    >
      <div className="universe-container">
        <div className="grid grid-cols-1 gap-[var(--space-bento-gap)] lg:grid-cols-12">
          {/* Left Column — Education */}
          <Reveal className="lg:col-span-5">
            <div className="surface-bento h-full p-5 space-y-4">
              <SectionHeading
                id="education-heading"
                eyebrow="EDUCATION"
                eyebrowTone="sky"
                title="Academic"
                highlight="Background"
                highlightTone="lavender"
              />

              <div className="space-y-2.5">
                {EDUCATION_ITEMS.map((edu) => (
                  <article
                    key={edu.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-deep-purple/12 bg-cream/90 p-3.5"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        aria-hidden="true"
                        className={cn(
                          'inline-flex h-10 min-w-11 shrink-0 items-center justify-center rounded-xl border-[1.5px] px-1.5 font-mono text-[0.7rem] font-bold shadow-sticker-sm',
                          EMBLEM_STYLES[edu.tone] ?? EMBLEM_STYLES.lavender,
                        )}
                      >
                        {edu.monogram}
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-display text-sm font-bold leading-snug text-deep-purple">
                          {edu.degree}
                        </h3>
                        <p className="text-xs text-ink-muted">
                          {edu.institution}
                        </p>
                      </div>
                    </div>

                    <Badge tone={edu.tone} size="sm" mono>
                      {edu.status}
                    </Badge>
                  </article>
                ))}
              </div>
            </div>
          </Reveal>

          {/* Right Column — Certifications (Paired to Avoid Extra Vertical Bloat) */}
          <Reveal delay={0.05} className="lg:col-span-7">
            <div
              id="certifications"
              className="surface-bento bg-scrapbook-stripes h-full p-5 space-y-4 scroll-mt-24"
            >
              <SectionHeading
                eyebrow="CERTIFICATIONS"
                eyebrowTone="pink"
                title="Courses &"
                highlight="Credentials"
                highlightTone="butter"
              />

              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {CERTIFICATIONS.map((cert) => (
                  <li
                    key={cert.id}
                    className="flex items-start gap-2.5 rounded-xl border border-deep-purple/12 bg-cream/92 p-3 transition-colors hover:border-deep-purple/22"
                  >
                    <span className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-lg border border-deep-purple/12 bg-lavender-soft/80 text-deep-purple">
                      <Award className="size-3.5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-display text-xs sm:text-[0.82rem] font-bold leading-snug text-deep-purple">
                        {cert.title}
                      </p>
                      <p className="mt-0.5 inline-flex items-center gap-1 text-[0.72rem] text-ink-muted">
                        <BadgeCheck
                          className="size-3 shrink-0 text-deep-purple/65"
                          aria-hidden="true"
                        />
                        <span>{cert.issuer}</span>
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

export default EducationSection
