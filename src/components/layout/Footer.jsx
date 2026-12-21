import { ArrowUp, Mail, Sparkles } from 'lucide-react'
import { CONTACT_INFO, SITE_META } from '../../data/portfolio.js'
import { GitHubIcon, LinkedInIcon } from '../ui/SocialIcons.jsx'

const CURRENT_YEAR = new Date().getFullYear()

function Footer() {
  const hasLinkedIn = Boolean(CONTACT_INFO.linkedinUrl?.trim())

  return (
    <footer className="border-t border-deep-purple/12 bg-cream/75 backdrop-blur-sm">
      <div className="universe-container py-7 sm:py-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          {/* Brand & Closing Note */}
          <div className="space-y-2">
            <a
              href="#home"
              className="inline-flex items-center gap-2 font-display text-lg font-bold text-deep-purple"
            >
              <span
                aria-hidden="true"
                className="inline-flex size-7 items-center justify-center rounded-lg border-[1.5px] border-[#382B52] bg-lavender text-[#382B52] shadow-sticker-sm"
              >
                <Sparkles className="size-3.5" />
              </span>
              <span>{SITE_META.logo}</span>
            </a>
            <p className="max-w-md text-sm text-ink-muted">
              {SITE_META.closingMessage}
            </p>
          </div>

          {/* Social Links & Back to Top */}
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={CONTACT_INFO.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile"
              className="inline-flex items-center gap-2 rounded-xl border border-deep-purple/15 bg-cream px-3.5 py-2 text-xs font-semibold text-deep-purple transition-colors hover:bg-lavender-soft"
            >
              <GitHubIcon className="size-4" />
              <span>GitHub</span>
            </a>

            {hasLinkedIn ? (
              <a
                href={CONTACT_INFO.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn profile"
                className="inline-flex items-center gap-2 rounded-xl border border-deep-purple/15 bg-cream px-3.5 py-2 text-xs font-semibold text-deep-purple transition-colors hover:bg-sky-blue-soft"
              >
                <LinkedInIcon className="size-4" />
                <span>LinkedIn</span>
              </a>
            ) : (
              <span
                title="Configure linkedinUrl in src/data/portfolio.js"
                className="inline-flex items-center gap-2 rounded-xl border border-dashed border-deep-purple/20 bg-cream/60 px-3.5 py-2 text-xs font-medium text-ink-subtle"
              >
                <LinkedInIcon className="size-4" />
                <span>LinkedIn</span>
              </span>
            )}

            <a
              href={`mailto:${CONTACT_INFO.email}`}
              aria-label="Email contact"
              className="inline-flex items-center gap-2 rounded-xl border border-deep-purple/15 bg-cream px-3.5 py-2 text-xs font-semibold text-deep-purple transition-colors hover:bg-butter-soft"
            >
              <Mail className="size-4" aria-hidden="true" />
              <span>Email</span>
            </a>

            <a
              href="#home"
              aria-label="Back to top"
              className="inline-flex size-9 items-center justify-center rounded-xl border border-deep-purple/15 bg-lavender-soft/80 text-deep-purple transition-transform hover:-translate-y-0.5 hover:bg-lavender"
            >
              <ArrowUp className="size-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2 border-t border-deep-purple/10 pt-4 text-xs text-ink-subtle sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {CURRENT_YEAR} {SITE_META.displayName}. All rights reserved.
          </p>
          <p className="font-mono">
            {SITE_META.university} · Batch {SITE_META.batch}
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
