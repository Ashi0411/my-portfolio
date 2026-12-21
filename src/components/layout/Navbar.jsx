import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Download, Menu, Moon, Sparkles, Sun, X } from 'lucide-react'
import { NAV_LINKS, SITE_META } from '../../data/portfolio.js'
import { useActiveSection } from '../../hooks/useActiveSection.js'
import { cn } from '../../utils/cn.js'

const SECTION_IDS = NAV_LINKS.map((item) => item.id)

function Navbar({ theme, onToggleTheme, onOpenCv }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const activeId = useActiveSection(SECTION_IDS)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 14)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!menuOpen) return undefined

    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [menuOpen])

  return (
    <header className="sticky top-2.5 z-50 px-3 sm:px-4">
      <div className="mx-auto max-w-[var(--space-container-max)]">
        <div
          className={cn(
            'relative flex h-14 items-center justify-between gap-2.5 rounded-2xl sm:rounded-full border px-3 sm:px-4 transition-all duration-200',
            scrolled
              ? 'border-deep-purple/15 bg-cream/88 shadow-[0_10px_30px_-14px_rgba(56,43,82,0.25)] backdrop-blur-md'
              : 'border-deep-purple/10 bg-cream/78 shadow-bento backdrop-blur-md',
          )}
        >
          {/* Brand Logo */}
          <a
            href="#home"
            className="group inline-flex shrink-0 items-center gap-2 rounded-full py-1 pr-2 font-display text-base sm:text-lg font-bold tracking-tight text-deep-purple"
          >
            <span
              aria-hidden="true"
              className="inline-flex size-8 items-center justify-center rounded-xl border-[1.5px] border-[#382B52] bg-gradient-to-br from-lavender via-soft-pink/80 to-sky-blue/85 text-[#382B52] shadow-sticker-sm transition-transform duration-200 group-hover:-rotate-6"
            >
              <Sparkles className="size-4" />
            </span>
            <span>
              {SITE_META.logo.split('.')[0]}
              <span className="text-ink-muted">.dev</span>
            </span>
          </a>

          {/* Desktop Navigation Pill */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-0.5 rounded-full border border-deep-purple/10 bg-cream-muted/75 p-1"
          >
            {NAV_LINKS.map((link) => {
              const isActive = activeId === link.id
              return (
                <a
                  key={link.id}
                  href={link.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'relative rounded-full px-2.5 xl:px-3 py-1.5 text-xs xl:text-[0.8125rem] font-medium transition-colors duration-200',
                    isActive
                      ? 'text-deep-purple font-semibold'
                      : 'text-ink-muted hover:text-deep-purple',
                  )}
                >
                  {isActive ? (
                    <motion.span
                      layoutId="active-nav-pill"
                      transition={{
                        type: 'spring',
                        stiffness: 420,
                        damping: 32,
                      }}
                      className="absolute inset-0 -z-0 rounded-full border border-lavender/70 bg-gradient-to-r from-lavender-soft via-soft-pink-soft/80 to-sky-blue-soft/80"
                    />
                  ) : null}
                  <span className="relative z-10">{link.label}</span>
                </a>
              )
            })}
          </nav>

          {/* Right Controls: Theme Toggle, CV Button, Mobile Menu */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={
                theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
              }
              title={
                theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
              }
              className="inline-flex size-9 items-center justify-center rounded-full border border-deep-purple/15 bg-cream-muted/85 text-deep-purple transition-colors hover:bg-lavender-soft cursor-pointer"
            >
              {theme === 'dark' ? (
                <Sun className="size-4" aria-hidden="true" />
              ) : (
                <Moon className="size-4" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenCv}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#382B52] bg-lavender px-3.5 py-1.5 font-display text-xs font-semibold text-[#382B52] shadow-sticker-sm transition-all hover:-translate-y-0.5 hover:bg-butter cursor-pointer"
            >
              <Download className="size-3.5" aria-hidden="true" />
              <span>CV</span>
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-menu"
              aria-label={
                menuOpen ? 'Close navigation menu' : 'Open navigation menu'
              }
              className="inline-flex size-9 items-center justify-center rounded-xl border border-deep-purple/15 bg-cream/95 text-deep-purple transition-colors hover:bg-lavender-soft lg:hidden cursor-pointer"
            >
              {menuOpen ? (
                <X className="size-5" aria-hidden="true" />
              ) : (
                <Menu className="size-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Dropdown */}
        <AnimatePresence>
          {menuOpen ? (
            <motion.nav
              id="mobile-nav-menu"
              aria-label="Mobile navigation"
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="mt-2 overflow-hidden rounded-2xl border border-deep-purple/15 bg-cream/95 p-3 shadow-bento-hover backdrop-blur-md lg:hidden"
            >
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                {NAV_LINKS.map((link) => {
                  const isActive = activeId === link.id
                  return (
                    <a
                      key={link.id}
                      href={link.href}
                      onClick={() => setMenuOpen(false)}
                      aria-current={isActive ? 'page' : undefined}
                      className={cn(
                        'flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition-colors',
                        isActive
                          ? 'border border-lavender/50 bg-lavender-soft font-semibold text-deep-purple'
                          : 'text-ink-muted hover:bg-deep-purple/6 hover:text-deep-purple',
                      )}
                    >
                      <span>{link.label}</span>
                      {isActive ? (
                        <span
                          aria-hidden="true"
                          className="size-1.5 rounded-full bg-deep-purple"
                        />
                      ) : null}
                    </a>
                  )
                })}
              </div>
              <div className="mt-2.5 border-t border-deep-purple/10 pt-2.5 sm:hidden">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false)
                    onOpenCv()
                  }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border-[1.5px] border-[#382B52] bg-lavender px-4 py-2 font-display text-xs font-semibold text-[#382B52] shadow-sticker-sm cursor-pointer"
                >
                  <Download className="size-3.5" aria-hidden="true" />
                  <span>Preview &amp; Download CV</span>
                </button>
              </div>
            </motion.nav>
          ) : null}
        </AnimatePresence>
      </div>
    </header>
  )
}

export default Navbar
