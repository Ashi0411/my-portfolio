import { useState } from 'react'
import { ArrowUpRight, Check, Copy, Mail, Send } from 'lucide-react'
import { CONTACT_INFO } from '../data/portfolio.js'
import {
  Button,
  GitHubIcon,
  LinkedInIcon,
  Reveal,
  SectionHeading,
} from '../components/ui/index.js'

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
    setDraftNote('Opened your default email client with this draft.')
  }

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="scroll-mt-24 pt-[var(--space-section-y)] pb-8 sm:pb-10"
    >
      <div className="universe-container">
        <Reveal>
          <div className="relative overflow-hidden rounded-[var(--radius-bento)] border border-deep-purple/15 bg-gradient-to-br from-lavender-soft/90 via-cream/95 to-soft-pink-soft/85 p-5 sm:p-6 shadow-bento">
            <div
              aria-hidden="true"
              className="bg-dot-matrix pointer-events-none absolute inset-0 opacity-35"
            />

            <div className="relative z-10 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
              {/* Left — Direct Email, GitHub, LinkedIn */}
              <div className="space-y-4 lg:col-span-5">
                <SectionHeading
                  id="contact-heading"
                  eyebrow="CONTACT"
                  eyebrowTone="sky"
                  title="Let's"
                  highlight="Connect"
                  highlightTone="lavender"
                  description="Always happy to connect about IT opportunities or collaborations."
                />

                <div className="surface-scrapbook inline-flex max-w-full flex-wrap items-center gap-2 px-3 py-2">
                  <Mail
                    className="size-3.5 shrink-0 text-deep-purple/80"
                    aria-hidden="true"
                  />
                  <span className="font-mono text-xs font-medium text-deep-purple break-all">
                    {CONTACT_INFO.email}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-1 rounded-lg border border-deep-purple/15 bg-lavender-soft/90 px-2 py-0.5 font-mono text-[0.68rem] font-semibold text-deep-purple transition-colors hover:bg-lavender hover:text-[#382B52] cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="size-3" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="size-3" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    href={CONTACT_INFO.githubUrl}
                    target="_blank"
                    variant="secondary"
                    size="sm"
                    leftIcon={<GitHubIcon className="size-4" />}
                    rightIcon={<ArrowUpRight className="size-3.5" />}
                  >
                    GitHub
                  </Button>
                  <Button
                    href={CONTACT_INFO.linkedinUrl}
                    target="_blank"
                    variant="soft"
                    size="sm"
                    leftIcon={<LinkedInIcon className="size-4" />}
                    rightIcon={<ArrowUpRight className="size-3.5" />}
                  >
                    LinkedIn
                  </Button>
                </div>
              </div>

              {/* Right — Compact Mailto Draft Form */}
              <form
                onSubmit={handleComposeMailto}
                className="rounded-2xl border border-deep-purple/12 bg-cream/92 p-4 shadow-bento space-y-2.5 lg:col-span-7"
              >
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="sr-only"
                    >
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      required
                      value={formState.name}
                      onChange={handleChange}
                      placeholder="Your name"
                      className="w-full rounded-xl border border-deep-purple/18 bg-cream px-3 py-2 text-xs sm:text-sm text-deep-purple placeholder:text-ink-subtle/75 focus:border-lavender"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="sr-only"
                    >
                      Your Email
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      value={formState.email}
                      onChange={handleChange}
                      placeholder="Your email"
                      className="w-full rounded-xl border border-deep-purple/18 bg-cream px-3 py-2 text-xs sm:text-sm text-deep-purple placeholder:text-ink-subtle/75 focus:border-lavender"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-message" className="sr-only">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={2}
                    required
                    value={formState.message}
                    onChange={handleChange}
                    placeholder="Write a short message..."
                    className="w-full resize-y rounded-xl border border-deep-purple/18 bg-cream px-3 py-2 text-xs sm:text-sm text-deep-purple placeholder:text-ink-subtle/75 focus:border-lavender"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[0.7rem] text-ink-subtle">
                    Opens your email app with this draft.
                  </span>
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    leftIcon={<Send className="size-3.5" />}
                  >
                    Compose Email
                  </Button>
                </div>

                {draftNote ? (
                  <p
                    role="status"
                    className="rounded-lg bg-lavender-soft/80 px-2.5 py-1.5 text-xs font-medium text-deep-purple"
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
