import { useEffect, useState } from 'react'
import { MotionConfig } from 'motion/react'
import UniverseBackground from '../components/layout/UniverseBackground.jsx'
import { navigate, usePathname } from '../utils/router.js'
import AdminAuthProvider from './AdminAuthProvider.jsx'
import { useAdminAuth } from './adminAuthContext.js'
import AdminLayout from './AdminLayout.jsx'
import AdminLoginPage from './AdminLoginPage.jsx'
import { AdminSpinner } from './components/AdminPrimitives.jsx'
import {
  ActivitiesPanel,
  CertificationsPanel,
  EducationPanel,
  InterestsPanel,
  SocialLinksPanel,
} from './panels/CollectionPanels.jsx'
import MediaPanel from './panels/MediaPanel.jsx'
import MessagesPanel from './panels/MessagesPanel.jsx'
import OverviewPanel from './panels/OverviewPanel.jsx'
import ProfileSettingsPanel from './panels/ProfileSettingsPanel.jsx'
import ProjectsPanel from './panels/ProjectsPanel.jsx'
import SkillsPanel from './panels/SkillsPanel.jsx'

function AdminRouter({ theme, onToggleTheme }) {
  const pathname = usePathname()
  const { status, isAdmin } = useAdminAuth()
  const [unreadCount, setUnreadCount] = useState(0)

  const cleanPath = pathname.replace(/\/+$/, '') || '/admin'
  const isLoginRoute = cleanPath === '/admin/login'

  // Strict route guard: redirect unauthenticated/non-admin users to /admin/login,
  // and redirect authenticated verified admins away from /admin or /admin/login.
  useEffect(() => {
    if (status === 'checking') return
    if (!isAdmin) {
      if (!isLoginRoute) navigate('/admin/login', { replace: true })
      return
    }
    if (cleanPath === '/admin' || isLoginRoute) {
      navigate('/admin/dashboard', { replace: true })
    }
  }, [status, isAdmin, cleanPath, isLoginRoute])

  if (status === 'checking') {
    return (
      <div className="flex min-h-svh items-center justify-center px-4">
        <AdminSpinner label="Verifying administrator session..." />
      </div>
    )
  }

  if (!isAdmin) {
    return <AdminLoginPage />
  }

  let activePanel
  switch (cleanPath) {
    case '/admin/dashboard':
      activePanel = <OverviewPanel onUnreadCountChange={setUnreadCount} />
      break
    case '/admin/profile':
    case '/admin/settings':
      activePanel = <ProfileSettingsPanel />
      break
    case '/admin/projects':
      activePanel = <ProjectsPanel />
      break
    case '/admin/skills':
      activePanel = <SkillsPanel />
      break
    case '/admin/education':
      activePanel = <EducationPanel />
      break
    case '/admin/certifications':
      activePanel = <CertificationsPanel />
      break
    case '/admin/interests':
      activePanel = <InterestsPanel />
      break
    case '/admin/activities':
      activePanel = <ActivitiesPanel />
      break
    case '/admin/social':
      activePanel = <SocialLinksPanel />
      break
    case '/admin/media':
      activePanel = <MediaPanel />
      break
    case '/admin/messages':
      activePanel = <MessagesPanel onUnreadCountChange={setUnreadCount} />
      break
    default:
      activePanel = <OverviewPanel onUnreadCountChange={setUnreadCount} />
      break
  }

  return (
    <AdminLayout
      currentPath={cleanPath}
      theme={theme}
      onToggleTheme={onToggleTheme}
      unreadCount={unreadCount}
    >
      {activePanel}
    </AdminLayout>
  )
}

function AdminApp({ theme, onToggleTheme }) {
  useEffect(() => {
    const previousTitle = document.title
    document.title = 'Admin Savishka Ashinshana'
    return () => {
      document.title = previousTitle || 'Savishka Ashinshana'
    }
  }, [])

  return (
    <AdminAuthProvider>
      <MotionConfig reducedMotion="user">
        <UniverseBackground pattern="dots" showOrbs={false}>
          <AdminRouter theme={theme} onToggleTheme={onToggleTheme} />
        </UniverseBackground>
      </MotionConfig>
    </AdminAuthProvider>
  )
}

export default AdminApp
