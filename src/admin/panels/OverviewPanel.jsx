import { useCallback, useEffect, useState } from 'react'
import {
  ArrowRight,
  Award,
  Briefcase,
  Compass,
  FolderKanban,
  GraduationCap,
  Image as ImageIcon,
  Link2,
  Mail,
  RefreshCw,
  Settings,
  Wrench,
} from 'lucide-react'
import { Badge, Button } from '../../components/ui/index.js'
import { fetchAdminOverview } from '../../services/adminService.js'
import { navigate } from '../../utils/router.js'
import {
  AdminAlert,
  AdminPanelHeader,
  AdminSpinner,
} from '../components/AdminPrimitives.jsx'

function OverviewPanel({ onUnreadCountChange }) {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    const { data, error: err } = await fetchAdminOverview()
    if (err) {
      setError(err.message)
    } else {
      setStats(data)
      onUnreadCountChange?.(data.messagesUnread ?? 0)
    }
    setLoading(false)
  }, [onUnreadCountChange])

  useEffect(() => {
    let active = true
    fetchAdminOverview().then(({ data, error: err }) => {
      if (!active) return
      if (err) {
        setError(err.message)
      } else {
        setStats(data)
        onUnreadCountChange?.(data.messagesUnread ?? 0)
      }
      setLoading(false)
    })
    return () => {
      active = false
    }
  }, [onUnreadCountChange])

  const cards = stats
    ? [
        {
          label: 'Inbox Messages',
          value: `${stats.messagesUnread} unread`,
          sub: `${stats.messagesTotal} total messages`,
          path: '/admin/messages',
          icon: Mail,
          tone: stats.messagesUnread > 0 ? 'pink' : 'sky',
        },
        {
          label: 'Projects',
          value: `${stats.projectsPublished} / ${stats.projectsTotal}`,
          sub: `${stats.heroProjectsCount} featured in Hero`,
          path: '/admin/projects',
          icon: FolderKanban,
          tone: 'lavender',
        },
        {
          label: 'Skills',
          value: `${stats.skillsTotal}`,
          sub: `across ${stats.skillCategoriesTotal} categories`,
          path: '/admin/skills',
          icon: Wrench,
          tone: 'sky',
        },
        {
          label: 'Education',
          value: `${stats.educationTotal}`,
          sub: 'Academic records',
          path: '/admin/education',
          icon: GraduationCap,
          tone: 'butter',
        },
        {
          label: 'Certifications',
          value: `${stats.certificationsTotal}`,
          sub: 'Courses & credentials',
          path: '/admin/certifications',
          icon: Award,
          tone: 'pink',
        },
        {
          label: 'Career Interests',
          value: `${stats.interestsTotal}`,
          sub: "What I'm Exploring items",
          path: '/admin/interests',
          icon: Compass,
          tone: 'lavender',
        },
        {
          label: 'Activities',
          value: `${stats.activitiesTotal}`,
          sub: 'Beyond the Classroom',
          path: '/admin/activities',
          icon: Briefcase,
          tone: 'sky',
        },
        {
          label: 'Social Links',
          value: `${stats.socialLinksTotal}`,
          sub: 'GitHub, LinkedIn & Email',
          path: '/admin/social',
          icon: Link2,
          tone: 'butter',
        },
        {
          label: 'Media Library',
          value: `${stats.mediaFilesCount}`,
          sub: 'Files in portfolio-media',
          path: '/admin/media',
          icon: ImageIcon,
          tone: 'pink',
        },
      ]
    : []

  return (
    <div className="space-y-5">
      <AdminPanelHeader
        title="Dashboard Overview"
        description="Manage published portfolio content, uploaded media, and visitor messages."
        actions={
          <Button
            variant="secondary"
            size="sm"
            onClick={load}
            disabled={loading}
            leftIcon={<RefreshCw className="size-3.5" />}
          >
            Refresh
          </Button>
        }
      />

      {error ? <AdminAlert type="error" message={error} /> : null}

      {loading && !stats ? (
        <AdminSpinner label="Loading dashboard metrics..." />
      ) : stats ? (
        <>
          {/* Profile Status Banner */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-lavender/65 bg-gradient-to-r from-lavender-soft/85 via-cream to-sky-blue-soft/75 p-4">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="font-display text-sm sm:text-base font-bold text-deep-purple">
                  Primary Profile &amp; Site Settings
                </span>
                <Badge tone={stats.profilePublished ? 'sky' : 'pink'} size="sm" mono>
                  {stats.profilePublished ? 'Published' : 'Unpublished'}
                </Badge>
              </div>
              <p className="text-xs text-ink-muted">
                Edit hero copy, personal details, traits, CTAs, and certification platform logos.
              </p>
            </div>
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate('/admin/settings')}
              leftIcon={<Settings className="size-3.5" />}
              rightIcon={<ArrowRight className="size-3.5" />}
            >
              Manage Profile &amp; Settings
            </Button>
          </div>

          {/* Section Cards */}
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
            {cards.map((card) => {
              const Icon = card.icon
              return (
                <button
                  key={card.path}
                  type="button"
                  onClick={() => navigate(card.path)}
                  className="group flex flex-col justify-between gap-3 rounded-2xl border border-deep-purple/12 bg-cream-muted/55 p-4 text-left transition-all hover:-translate-y-0.5 hover:border-lavender hover:bg-cream hover:shadow-bento cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex size-9 items-center justify-center rounded-xl border border-deep-purple/15 bg-lavender-soft text-deep-purple">
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <Badge tone={card.tone} size="sm" mono>
                      {card.value}
                    </Badge>
                  </div>
                  <div>
                    <p className="font-display text-sm font-bold text-deep-purple">
                      {card.label}
                    </p>
                    <p className="text-xs text-ink-muted">{card.sub}</p>
                  </div>
                </button>
              )
            })}
          </div>
        </>
      ) : null}
    </div>
  )
}

export default OverviewPanel
