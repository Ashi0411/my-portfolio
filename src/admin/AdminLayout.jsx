import { useState } from 'react'
import {
  Award,
  Briefcase,
  Compass,
  ExternalLink,
  FolderKanban,
  GraduationCap,
  Image as ImageIcon,
  LayoutDashboard,
  Link2,
  LogOut,
  Mail,
  Menu,
  Moon,
  Settings,
  ShieldCheck,
  Sun,
  Wrench,
  X,
} from 'lucide-react'
import brandLogo from '../assets/brand-logo.png'
import { Badge } from '../components/ui/index.js'
import { cn } from '../utils/cn.js'
import { navigate } from '../utils/router.js'
import { useAdminAuth } from './adminAuthContext.js'

const NAV_ITEMS = [
  { path: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard },
  { path: '/admin/settings', label: 'Profile & Settings', icon: Settings },
  { path: '/admin/projects', label: 'Projects', icon: FolderKanban },
  { path: '/admin/skills', label: 'Skills', icon: Wrench },
  { path: '/admin/education', label: 'Education', icon: GraduationCap },
  { path: '/admin/certifications', label: 'Certifications', icon: Award },
  { path: '/admin/interests', label: 'Career Interests', icon: Compass },
  { path: '/admin/activities', label: 'Activities', icon: Briefcase },
  { path: '/admin/social', label: 'Social Links', icon: Link2 },
  { path: '/admin/media', label: 'Media Library', icon: ImageIcon },
  { path: '/admin/messages', label: 'Inbox', icon: Mail },
]

function AdminLayout({ currentPath, theme, onToggleTheme, unreadCount = 0, children }) {
  const { user, role, signOut } = useAdminAuth()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  const handleLogout = async () => {
    setSigningOut(true)
    try {
      await signOut()
      navigate('/admin/login', { replace: true })
    } finally {
      setSigningOut(false)
    }
  }

  const handleSelectNav = (path) => {
    setDrawerOpen(false)
    navigate(path)
  }

  const normalizedPath =
    currentPath === '/admin/profile' ? '/admin/settings' : currentPath

  const renderNavList = () => (
    <nav aria-label="Admin dashboard navigation" className="space-y-1">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon
        const active = normalizedPath === item.path
        return (
          <button
            key={item.path}
            type="button"
            onClick={() => handleSelectNav(item.path)}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-xs sm:text-sm font-medium transition-colors cursor-pointer',
              active
                ? 'border border-lavender/75 bg-gradient-to-r from-lavender-soft via-soft-pink-soft/75 to-sky-blue-soft/75 font-semibold text-deep-purple shadow-bento'
                : 'border border-transparent text-ink-muted hover:bg-cream-muted/80 hover:text-deep-purple',
            )}
          >
            <span className="flex items-center gap-2.5 truncate">
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </span>
            {item.path === '/admin/messages' && unreadCount > 0 ? (
              <Badge tone="pink" size="sm" mono>
                {unreadCount}
              </Badge>
            ) : null}
          </button>
        )
      })}
    </nav>
  )

  return (
    <div className="min-h-svh pb-10">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-deep-purple/10 bg-cream/88 backdrop-blur-md">
        <div className="mx-auto flex h-15 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setDrawerOpen((prev) => !prev)}
              aria-label={drawerOpen ? 'Close admin menu' : 'Open admin menu'}
              aria-expanded={drawerOpen}
              className="inline-flex size-9 items-center justify-center rounded-xl border border-deep-purple/15 bg-cream text-deep-purple hover:bg-lavender-soft lg:hidden cursor-pointer"
            >
              {drawerOpen ? <X className="size-4" /> : <Menu className="size-4" />}
            </button>

            <button
              type="button"
              onClick={() => handleSelectNav('/admin/dashboard')}
              className="group inline-flex min-w-0 items-center gap-2.5 font-display text-sm sm:text-base font-bold text-deep-purple cursor-pointer"
            >
              <span className="inline-flex size-8 sm:size-9 shrink-0 items-center justify-center overflow-hidden rounded-full ring-1 ring-lavender/55 shadow-sticker-sm transition-transform duration-200 group-hover:scale-105 group-hover:-rotate-3">
                <img
                  src={brandLogo}
                  alt=""
                  width={36}
                  height={36}
                  className="size-full object-contain"
                />
              </span>
              <span className="truncate">
                Admin{' '}
                <span className="text-ink-muted font-semibold">
                  Savishka Ashinshana
                </span>
              </span>
            </button>

            <Badge tone="lavender" size="sm" mono className="hidden sm:inline-flex">
              <ShieldCheck className="mr-1 size-3" aria-hidden="true" />
              {role || 'admin'}
            </Badge>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden md:inline-block max-w-[14rem] truncate font-mono text-[0.7rem] text-ink-muted">
              {user?.email}
            </span>

            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-deep-purple/15 bg-cream px-2.5 py-1.5 text-xs font-semibold text-deep-purple transition-colors hover:bg-sky-blue-soft cursor-pointer"
            >
              <ExternalLink className="size-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">View Site</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex size-9 items-center justify-center rounded-xl border border-deep-purple/15 bg-cream-muted/85 text-deep-purple hover:bg-lavender-soft cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              disabled={signingOut}
              className="inline-flex items-center gap-1.5 rounded-xl border border-soft-pink/80 bg-soft-pink-soft px-2.5 py-1.5 text-xs font-semibold text-deep-purple transition-colors hover:bg-soft-pink cursor-pointer disabled:opacity-60"
            >
              <LogOut className="size-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">
                {signingOut ? 'Signing out...' : 'Logout'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {drawerOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            onClick={() => setDrawerOpen(false)}
            className="absolute inset-0 bg-[#151022]/55 backdrop-blur-xs"
          />
          <aside className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col gap-4 border-r border-deep-purple/15 bg-cream p-4 shadow-bento-hover overflow-y-auto">
            <div className="flex items-center justify-between border-b border-deep-purple/10 pb-3">
              <span className="font-display text-sm font-bold text-deep-purple">
                Dashboard Menu
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-lg p-1 text-ink-muted hover:bg-deep-purple/10"
              >
                <X className="size-4" />
              </button>
            </div>
            {renderNavList()}
          </aside>
        </div>
      ) : null}

      {/* Main Responsive Workspace */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 pt-6 sm:px-6 lg:grid-cols-12">
        <aside className="hidden lg:block lg:col-span-3">
          <div className="surface-bento sticky top-20 space-y-3 bg-cream/95 p-3.5">
            {renderNavList()}
          </div>
        </aside>

        <main className="min-w-0 lg:col-span-9">
          <div className="surface-bento bg-cream/95 p-4 sm:p-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}

export default AdminLayout
