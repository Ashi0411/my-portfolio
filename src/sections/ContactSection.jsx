import { useState } from 'react'
import { motion } from 'motion/react'
import { ArrowUpRight, Check, Copy, Mail, Send, Sparkles } from 'lucide-react'
import { CONTACT_INFO, SITE_META } from '../data/portfolio.js'
import {
  Button,
  GitHubIcon,
  LinkedInIcon,
  Reveal,
  SectionHeading,
} from '../components/ui/index.js'

function SparkleStar({ className = '' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
    </svg>
  )
}

function ContactSection() {
  const [copied, setCopied] = useState(false)
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    message: '',
  })
  const [draftNote, setDraftNote] = useState('')

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_INFO.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormState((prev) => ({ ...prev, [name]: value }))
    if (draftNote) setDraftNote('')
  }

  const handleComposeMailto = (event) => {
    event.preventDefault()
    const subject = encodeURIComponent(
      `Portfolio Message from ${formState.name.trim() || 'Visitor'}`,
    )
    const body = encodeURIComponent(
      `Hi Ashi,\n\n${formState.message.trim()}\n\nFrom: ${formState.name.trim()} (${formState.email.trim()})`,
    )
    window.location.href = `mailto:${CONTACT_INFO.email}?subject=${subject}&body=${body}`
    setDraftNote('Opened your default email app with this draft ready to send.')
  }

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="scroll-mt-24 pt-[var(--space-section-y)] pb-8 sm:pb-12"
    >
      <div className="universe-container">
        <Reveal>
          <div className="relative overflow-hidden rounded-[1.75rem] border-[1.5px] border-lavender/65 bg-gradient-to-br from-lavender-soft/95 via-cream/95 to-soft-pink-soft/90 p-5 sm:p-7 lg:p-8 shadow-bento">
            {/* Top Colourful Pastel Gradient Ribbon */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#BCA5F5] via-[#FFC2DD] via-55% to-[#A9D6FF]"
            />

            {/* Ambient Glows, Dot Texture & Floating Sparkles */}
            <div
              aria-hidden="true"
              className="bg-dot-matrix pointer-events-none absolute inset-0 opacity-35"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -left-16 size-56 rounded-full bg-lavender/35 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 -right-12 size-56 rounded-full bg-sky-blue/40 blur-3xl"
            />
            <motion.div
              aria-hidden="true"
              animate={{ y: [0, -5, 0], rotate: [0, 10, 0] }}
              transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute top-5 right-6 hidden text-butter drop-shadow-[0_2px_0_rgba(56,43,82,0.55)] sm:block"
            >
              <SparkleStar className="size-5" />
            </motion.div>

            <div className="relative z-10 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center lg:gap-8">
              {/* Left Column — Warm Invitation & Colourful Direct Contact Tiles */}
              <div className="space-y-4 lg:col-span-5">
                <SectionHeading
                  id="contact-heading"
                  eyebrow="CONTACT"
                  eyebrowTone="sky"
                  title="Let's"
                  highlight="Connect"
                  highlightTone="pink"
                  description="Always happy to chat about IT opportunities, interesting projects, or student tech collaborations."
                />

                {/* Direct Email Card */}
                <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-butter/90 bg-gradient-to-r from-butter-soft/95 via-cream/95 to-cream p-3 shadow-bento">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-[#382B52] bg-butter text-[#382B52] shadow-sticker-sm">
                      <Mail className="size-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-mono text-[0.65rem] font-semibold uppercase tracking-wider text-ink-subtle">
                        Email
                      </p>
                      <a
                        href={`mailto:${CONTACT_INFO.email}`}
                        className="block truncate font-mono text-xs font-semibold text-deep-purple hover:underline"
                      >
                        {CONTACT_INFO.email}
                      </a>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-1 rounded-xl border border-deep-purple/15 bg-lavender-soft px-2.5 py-1.5 font-mono text-[0.7rem] font-semibold text-deep-purple transition-colors hover:bg-lavender hover:text-[#382B52] cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="size-3.5" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="size-3.5" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Colourful Social Profile Cards */}
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <a
                    href={CONTACT_INFO.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-2 rounded-2xl border border-lavender/75 bg-gradient-to-br from-lavender-soft/95 to-cream p-3 shadow-bento transition-all hover:-translate-y-0.5 hover:shadow-bento-hover"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-[#382B52] bg-[#382B52] text-[#FFFDF7] shadow-sticker-sm">
                        <GitHubIcon className="size-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-display text-xs font-bold text-deep-purple">
                          GitHub
                        </p>
                        <p className="truncate font-mono text-[0.68rem] text-ink-muted">
                          {CONTACT_INFO.githubHandle}
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight
                      className="size-4 shrink-0 text-ink-subtle transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-deep-purple"
                      aria-hidden="true"
                    />
                  </a>

                  <a
                    href={CONTACT_INFO.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-2 rounded-2xl border border-sky-blue/80 bg-gradient-to-br from-sky-blue-soft/95 to-cream p-3 shadow-bento transition-all hover:-translate-y-0.5 hover:shadow-bento-hover"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-[#382B52] bg-[#0A66C2] text-white shadow-sticker-sm">
                        <LinkedInIcon className="size-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-display text-xs font-bold text-deep-purple">
                          LinkedIn
                        </p>
                        <p className="truncate font-mono text-[0.68rem] text-ink-muted">
                          Savishka Ashinshana
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight
                      className="size-4 shrink-0 text-ink-subtle transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-deep-purple"
                      aria-hidden="true"
                    />
                  </a>
                </div>
              </div>

              {/* Right Column — Digital Postcard Composer Form */}
              <form
                onSubmit={handleComposeMailto}
                className="relative rounded-2xl border-[1.5px] border-deep-purple/15 bg-cream/95 p-4 sm:p-6 shadow-bento space-y-3.5 lg:col-span-7"
              >
                {/* Postcard Header + Cute Pastel Stamp */}
                <div className="flex items-center justify-between gap-3 border-b border-dashed border-deep-purple/15 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex size-7 items-center justify-center rounded-lg bg-soft-pink-soft text-deep-purple border border-soft-pink/70">
                      <Sparkles className="size-3.5" aria-hidden="true" />
                    </span>
                    <h3 className="font-display text-sm sm:text-base font-bold text-deep-purple">
                      Send a Quick Note
                    </h3>
                  </div>

                  {/* Decorative Postage Stamp Badge */}
                  <span
                    aria-hidden="true"
                    className="inline-flex items-center gap-1 rounded-lg border-[1.5px] border-dashed border-[#382B52]/40 bg-gradient-to-br from-soft-pink/70 to-butter/70 px-2.5 py-1 font-mono text-[0.64rem] font-bold uppercase tracking-wider text-[#382B52] rotate-2"
                  >
                    {SITE_META.logo} ✦
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <label
                      htmlFor="contact-name"
                      className="block font-mono text-[0.68rem] font-semibold uppercase tracking-wider text-ink-subtle"
                    >
                      Name
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      required
                      value={formState.name}
                      onChange={handleChange}
                      placeholder="Your name"
                      className="w-full rounded-xl border border-deep-purple/15 bg-cream-muted/55 px-3.5 py-2.5 text-xs sm:text-sm text-deep-purple placeholder:text-ink-subtle/70 transition-colors focus:border-lavender focus:bg-cream"
                    />
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="contact-email"
                      className="block font-mono text-[0.68rem] font-semibold uppercase tracking-wider text-ink-subtle"
                    >
                      Email
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      value={formState.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-deep-purple/15 bg-cream-muted/55 px-3.5 py-2.5 text-xs sm:text-sm text-deep-purple placeholder:text-ink-subtle/70 transition-colors focus:border-lavender focus:bg-cream"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="contact-message"
                    className="block font-mono text-[0.68rem] font-semibold uppercase tracking-wider text-ink-subtle"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={3}
                    required
                    value={formState.message}
                    onChange={handleChange}
                    placeholder="Write a friendly hello or share an idea..."
                    className="w-full resize-y rounded-xl border border-deep-purple/15 bg-cream-muted/55 px-3.5 py-2.5 text-xs sm:text-sm text-deep-purple placeholder:text-ink-subtle/70 transition-colors focus:border-lavender focus:bg-cream"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <span className="text-[0.72rem] text-ink-subtle">
                    Opens your email app with this draft pre-filled.
                  </span>
                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    leftIcon={<Send className="size-3.5" />}
                  >
                    Compose Email
                  </Button>
                </div>

                {draftNote ? (
                  <p
                    role="status"
                    className="rounded-xl border border-lavender/60 bg-lavender-soft/80 px-3 py-2 text-xs font-medium text-deep-purple"
                  >
                    {draftNote}
                  </p>
                ) : null}
              </form>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

export default ContactSection
