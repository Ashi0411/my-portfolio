import { Heart, Mail } from 'lucide-react'
import brandLogo from '../../assets/brand-logo.png'
import { usePortfolioData } from '../../hooks/usePortfolioData.js'
import { GitHubIcon, LinkedInIcon } from '../ui/SocialIcons.jsx'

const CURRENT_YEAR = new Date().getFullYear()

function Footer() {
  const { contactInfo, navLinks, siteMeta } = usePortfolioData()
  const logoRaw = siteMeta.logo?.trim() || ''
  const dotIdx = logoRaw.indexOf('.')
  const logoPrimary = dotIdx > 0 ? logoRaw.slice(0, dotIdx) : logoRaw
  const logoSuffix = dotIdx > 0 ? logoRaw.slice(dotIdx) : ''
  const hasSocialButtons = Boolean(
    contactInfo.githubUrl || contactInfo.linkedinUrl || contactInfo.email,
  )

  return (
    <footer className="pb-6 pt-2">
      <div className="universe-container">
        <div className="dark-card-surface relative overflow-hidden rounded-[1.5rem] border border-lavender/55 bg-gradient-to-r from-lavender-soft/75 via-cream/95 to-sky-blue-soft/75 shadow-bento backdrop-blur-md">
          {/* Top Pastel Accent Line */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#BCA5F5] via-[#FFC2DD] to-[#A9D6FF]"
          />

          <div className="relative z-10 px-5 py-6 sm:px-7">
            {/* Top Row — Brand | Quick Links | Colourful Socials */}
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              {/* Brand */}
              <div className="space-y-1">
                <a
                  href="#home"
                  className="group inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-deep-purple"
                >
                  <span
                    aria-hidden="true"
                    className="inline-flex size-8 sm:size-9 shrink-0 items-center justify-center overflow-hidden rounded-full ring-1 ring-lavender/55 shadow-sticker-sm transition-transform duration-200 group-hover:scale-105 group-hover:-rotate-3"
                  >
                    <img
                      src={brandLogo}
                      alt=""
                      width={36}
                      height={36}
                      className="size-full object-contain"
                    />
                  </span>
                  {logoPrimary ? (
                    <span>
                      {logoPrimary}
                      {logoSuffix ? (
                        <span className="text-ink-muted">{logoSuffix}</span>
                      ) : null}
                    </span>
                  ) : null}
                </a>
                {siteMeta.closingMessage ? (
                  <p className="text-xs sm:text-sm text-ink-muted">
                    {siteMeta.closingMessage}
                  </p>
                ) : null}
              </div>

              {/* Quick Section Navigation */}
              {navLinks.length > 0 ? (
                <nav
                  aria-label="Footer navigation"
                  className="flex flex-wrap items-center gap-x-1 gap-y-1"
                >
                  {navLinks.map((link) => (
                    <a
                      key={link.id}
                      href={link.href}
                      className="rounded-full px-2.5 py-1 text-xs font-medium text-ink-muted transition-colors hover:bg-cream-muted hover:text-deep-purple"
                    >
                      {link.label}
                    </a>
                  ))}
                </nav>
              ) : null}

              {/* Colourful Social Buttons (No Duplicate Up Arrow) */}
              {hasSocialButtons ? (
                <div className="flex flex-wrap items-center gap-2">
                  {contactInfo.githubUrl ? (
                    <a
                      href={contactInfo.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="GitHub profile"
                      className="dark-badge-soft inline-flex items-center gap-1.5 rounded-xl border border-lavender/80 bg-lavender-soft/90 px-3 py-1.5 text-xs font-semibold text-deep-purple shadow-bento transition-all hover:-translate-y-0.5 hover:border-lavender hover:bg-lavender hover:text-[#0B1020]"
                    >
                      <GitHubIcon className="size-3.5" />
                      <span>GitHub</span>
                    </a>
                  ) : null}

                  {contactInfo.linkedinUrl ? (
                    <a
                      href={contactInfo.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="LinkedIn profile"
                      className="dark-badge-soft inline-flex items-center gap-1.5 rounded-xl border border-sky-blue/85 bg-sky-blue-soft/90 px-3 py-1.5 text-xs font-semibold text-deep-purple shadow-bento transition-all hover:-translate-y-0.5 hover:border-sky-blue hover:bg-sky-blue hover:text-[#0B1020]"
                    >
                      <LinkedInIcon className="size-3.5" />
                      <span>LinkedIn</span>
                    </a>
                  ) : null}

                  {contactInfo.email ? (
                    <a
                      href={`mailto:${contactInfo.email}`}
                      aria-label="Email contact"
                      className="dark-badge-soft inline-flex items-center gap-1.5 rounded-xl border border-soft-pink/85 bg-soft-pink-soft/90 px-3 py-1.5 text-xs font-semibold text-deep-purple shadow-bento transition-all hover:-translate-y-0.5 hover:border-soft-pink hover:bg-soft-pink hover:text-[#0B1020]"
                    >
                      <Mail className="size-3.5" aria-hidden="true" />
                      <span>Email</span>
                    </a>
                  ) : null}
                </div>
              ) : null}
            </div>

            {/* Bottom Copyright & University Strip */}
            <div className="mt-5 flex flex-col gap-2 border-t border-[var(--border-card-divider)] pt-4 text-xs text-ink-subtle sm:flex-row sm:items-center sm:justify-between">
              <p>
                © {CURRENT_YEAR}
                {siteMeta.displayName ? ` ${siteMeta.displayName}.` : ''} All
                rights reserved.
              </p>
              <p className="inline-flex items-center gap-1.5 font-mono text-[0.72rem] text-ink-muted">
                <span>Crafted with</span>
                <Heart
                  className="size-3.5 fill-soft-pink text-[#DB2777]"
                  aria-hidden="true"
                />
                {siteMeta.university ? <span>· {siteMeta.university}</span> : null}
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
