import { useRef, useState } from 'react'
import { motion } from 'motion/react'
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Mail,
  Send,
  Sparkles,
} from 'lucide-react'
import { usePortfolioData } from '../hooks/usePortfolioData.js'
import { submitContactMessage } from '../services/contactService.js'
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
  const { contactInfo, siteMeta } = usePortfolioData()
  const [copied, setCopied] = useState(false)
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    message: '',
    website: '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const submittingRef = useRef(false)
  const [feedback, setFeedback] = useState({
    type: 'idle', // 'idle' | 'success' | 'validation_error' | 'error'
    message: '',
    mailtoHref: null,
  })

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contactInfo.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormState((prev) => ({ ...prev, [name]: value }))
    if (feedback.type !== 'idle') {
      setFeedback({ type: 'idle', message: '', mailtoHref: null })
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (submittingRef.current) return

    submittingRef.current = true
    setIsSubmitting(true)
    setFeedback({ type: 'idle', message: '', mailtoHref: null })

    try {
      const result = await submitContactMessage({
        name: formState.name,
        email: formState.email,
        message: formState.message,
        website: formState.website,
        recipient: contactInfo.email,
      })

      if (result.ok && result.saved) {
        setFormState({ name: '', email: '', message: '', website: '' })
        setFeedback({
          type: 'success',
          message:
            'Your message has been sent and saved. Thank you for reaching out!',
          mailtoHref: null,
        })
      } else if (result.code === 'validation_error') {
        setFeedback({
          type: 'validation_error',
          message: result.error,
          mailtoHref: null,
        })
      } else {
        setFeedback({
          type: 'error',
          message:
            result.error ||
            'Unable to send your message right now. Please use your email app instead.',
          mailtoHref: result.fallbackRequired ? result.mailtoHref : null,
        })
      }
    } finally {
      submittingRef.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="scroll-mt-24 pt-[var(--space-section-y)] pb-8 sm:pb-12"
    >
      <div className="universe-container">
        <Reveal>
          <div className="dark-card-surface relative overflow-hidden rounded-[1.75rem] border-[1.5px] border-lavender/65 bg-gradient-to-br from-lavender-soft/95 via-cream/95 to-soft-pink-soft/90 p-5 sm:p-7 lg:p-8 shadow-bento">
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
                {contactInfo.email ? (
                  <div className="dark-elevated-tile flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-butter/90 bg-gradient-to-r from-butter-soft/95 via-cream/95 to-cream p-3 shadow-bento">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-[#382B52] bg-butter text-[#0B1020] shadow-sticker-sm">
                        <Mail className="size-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-mono text-[0.65rem] font-semibold uppercase tracking-wider text-ink-subtle">
                          Email
                        </p>
                        <a
                          href={`mailto:${contactInfo.email}`}
                          className="block truncate font-mono text-xs font-semibold text-deep-purple hover:underline"
                        >
                          {contactInfo.email}
                        </a>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="dark-badge-soft inline-flex items-center gap-1 rounded-xl border border-deep-purple/15 bg-lavender-soft px-2.5 py-1.5 font-mono text-[0.7rem] font-semibold text-deep-purple transition-colors hover:border-lavender hover:bg-lavender hover:text-[#0B1020] cursor-pointer"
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
                ) : null}

                {/* Colourful Social Profile Cards */}
                {contactInfo.githubUrl || contactInfo.linkedinUrl ? (
                  <div
                    className={
                      contactInfo.githubUrl && contactInfo.linkedinUrl
                        ? 'grid grid-cols-1 gap-2.5 sm:grid-cols-2'
                        : 'grid grid-cols-1 gap-2.5'
                    }
                  >
                    {contactInfo.githubUrl ? (
                      <a
                        href={contactInfo.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="dark-elevated-tile group flex items-center justify-between gap-2 rounded-2xl border border-lavender/75 bg-gradient-to-br from-lavender-soft/95 to-cream p-3 shadow-bento transition-all hover:-translate-y-0.5 hover:shadow-bento-hover"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl border border-lavender/45 bg-[#2A2044] text-[#FFFDF7] shadow-sticker-sm">
                            <GitHubIcon className="size-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="font-display text-xs font-bold text-deep-purple">
                              GitHub
                            </p>
                            {contactInfo.githubHandle ? (
                              <p className="truncate font-mono text-[0.68rem] text-ink-muted">
                                {contactInfo.githubHandle}
                              </p>
                            ) : null}
                          </div>
                        </div>
                        <ArrowUpRight
                          className="size-4 shrink-0 text-ink-subtle transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-deep-purple"
                          aria-hidden="true"
                        />
                      </a>
                    ) : null}

                    {contactInfo.linkedinUrl ? (
                      <a
                        href={contactInfo.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="dark-elevated-tile group flex items-center justify-between gap-2 rounded-2xl border border-sky-blue/80 bg-gradient-to-br from-sky-blue-soft/95 to-cream p-3 shadow-bento transition-all hover:-translate-y-0.5 hover:shadow-bento-hover"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-[#382B52] bg-[#0A66C2] text-white shadow-sticker-sm">
                            <LinkedInIcon className="size-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="font-display text-xs font-bold text-deep-purple">
                              LinkedIn
                            </p>
                            {contactInfo.linkedinHandle || siteMeta.displayName ? (
                              <p className="truncate font-mono text-[0.68rem] text-ink-muted">
                                {contactInfo.linkedinHandle || siteMeta.displayName}
                              </p>
                            ) : null}
                          </div>
                        </div>
                        <ArrowUpRight
                          className="size-4 shrink-0 text-ink-subtle transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-deep-purple"
                          aria-hidden="true"
                        />
                      </a>
                    ) : null}
                  </div>
                ) : null}
              </div>

              {/* Right Column — Digital Postcard Composer Form */}
              <form
                onSubmit={handleSubmit}
                noValidate
                aria-busy={isSubmitting}
                className="relative rounded-2xl border border-[var(--border-subtle)] bg-cream/95 p-4 sm:p-6 shadow-bento space-y-3.5 lg:col-span-7"
              >
                {/* Honeypot trap for automated spam (inaccessible to normal visitors) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
                >
                  <label htmlFor="contact-website">Website</label>
                  <input
                    id="contact-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={formState.website}
                    onChange={handleChange}
                  />
                </div>
                {/* Postcard Header + Cute Pastel Stamp */}
                <div className="flex items-center justify-between gap-3 border-b border-dashed border-[var(--border-card-divider)] pb-3">
                  <div className="flex items-center gap-2">
                    <span className="dark-badge-soft inline-flex size-7 items-center justify-center rounded-lg bg-soft-pink-soft text-deep-purple border border-soft-pink/70">
                      <Sparkles className="size-3.5" aria-hidden="true" />
                    </span>
                    <h3 className="font-display text-sm sm:text-base font-bold text-deep-purple">
                      Send a Quick Note
                    </h3>
                  </div>

                  {/* Decorative Postage Stamp Badge */}
                  {siteMeta.logo ? (
                    <span
                      aria-hidden="true"
                      className="dark-postage-stamp inline-flex items-center gap-1 rounded-lg border-[1.5px] border-dashed border-[#382B52]/40 bg-gradient-to-br from-soft-pink/70 to-butter/70 px-2.5 py-1 font-mono text-[0.64rem] font-bold uppercase tracking-wider text-[#382B52] rotate-2"
                    >
                      {siteMeta.logo} ✦
                    </span>
                  ) : null}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <label
                      htmlFor="contact-name"
                      className="block font-mono text-[0.68rem] font-semibold uppercase tracking-wider text-ink-muted"
                    >
                      Name
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      required
                      minLength={2}
                      maxLength={100}
                      disabled={isSubmitting}
                      value={formState.name}
                      onChange={handleChange}
                      placeholder="Your name"
                      className="w-full rounded-xl border border-[var(--input-border)] bg-[var(--input-bg)] px-3.5 py-2.5 text-xs sm:text-sm text-deep-purple placeholder:text-ink-subtle transition-colors focus:border-[var(--input-focus-border)] focus:bg-[var(--input-focus-bg)] disabled:opacity-60"
                    />
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="contact-email"
                      className="block font-mono text-[0.68rem] font-semibold uppercase tracking-wider text-ink-muted"
                    >
                      Email
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      maxLength={254}
                      disabled={isSubmitting}
                      value={formState.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-[var(--input-border)] bg-[var(--input-bg)] px-3.5 py-2.5 text-xs sm:text-sm text-deep-purple placeholder:text-ink-subtle transition-colors focus:border-[var(--input-focus-border)] focus:bg-[var(--input-focus-bg)] disabled:opacity-60"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="contact-message"
                    className="block font-mono text-[0.68rem] font-semibold uppercase tracking-wider text-ink-muted"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={3}
                    required
                    minLength={5}
                    maxLength={3000}
                    disabled={isSubmitting}
                    value={formState.message}
                    onChange={handleChange}
                    placeholder="Write a friendly hello or share an idea..."
                    className="w-full resize-y rounded-xl border border-[var(--input-border)] bg-[var(--input-bg)] px-3.5 py-2.5 text-xs sm:text-sm text-deep-purple placeholder:text-ink-subtle transition-colors focus:border-[var(--input-focus-border)] focus:bg-[var(--input-focus-bg)] disabled:opacity-60"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <span className="text-[0.72rem] text-ink-subtle">
                    Sent securely — direct email fallback always available.
                  </span>
                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    disabled={isSubmitting}
                    leftIcon={
                      isSubmitting ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <Send className="size-3.5" />
                      )
                    }
                  >
                    {isSubmitting ? 'Sending...' : 'Send Message'}
                  </Button>
                </div>

                {feedback.type === 'success' ? (
                  <p
                    role="status"
                    aria-live="polite"
                    className="flex items-start gap-2 rounded-xl border border-sky-blue/70 bg-sky-blue-soft/85 px-3 py-2.5 text-xs font-medium text-deep-purple"
                  >
                    <CheckCircle2
                      className="mt-0.5 size-4 shrink-0 text-deep-purple"
                      aria-hidden="true"
                    />
                    <span>{feedback.message}</span>
                  </p>
                ) : null}

                {feedback.type === 'validation_error' || feedback.type === 'error' ? (
                  <div
                    role="alert"
                    aria-live="assertive"
                    className="space-y-2 rounded-xl border border-soft-pink/70 bg-soft-pink-soft/90 px-3 py-2.5 text-xs text-deep-purple"
                  >
                    <p className="flex items-start gap-2 font-medium">
                      <AlertCircle
                        className="mt-0.5 size-4 shrink-0 text-[var(--danger-ink)]"
                        aria-hidden="true"
                      />
                      <span>{feedback.message}</span>
                    </p>
                    {feedback.mailtoHref ? (
                      <div className="pt-0.5">
                        <a
                          href={feedback.mailtoHref}
                          className="dark-elevated-tile inline-flex items-center gap-1.5 rounded-lg border border-deep-purple/20 bg-cream px-2.5 py-1.5 font-mono text-[0.7rem] font-semibold text-deep-purple transition-colors hover:bg-butter-soft"
                        >
                          <Mail className="size-3.5" aria-hidden="true" />
                          <span>Open Email Draft Instead</span>
                        </a>
                      </div>
                    ) : null}
                  </div>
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
