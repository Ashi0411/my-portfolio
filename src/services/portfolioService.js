import {
  BEYOND_THE_CLASSROOM,
  CAREER_INTERESTS,
  CERTIFICATIONS,
  CONTACT_INFO,
  EDUCATION_ITEMS,
  HERO_CONTENT,
  NAV_LINKS,
  PROJECTS,
  SITE_META,
  TECHNICAL_SKILL_CATEGORIES,
} from '../data/portfolio.js'
import { isSupabaseConfigured, supabase } from '../lib/supabase.js'

const DEFAULT_HERO_PROJECT_IDS = [
  'zerotrust-platform',
  'personal-finance-tracker',
  'studymate',
]

const DEFAULT_CERT_PLATFORMS = [
  { key: 'uom', label: 'UoM', title: 'University of Moratuwa Open Learning' },
  { key: 'uniathena', label: 'UniAthena', title: 'UniAthena' },
  { key: 'oracle', label: 'Oracle', title: 'Oracle' },
]

// Tailwind v4 purge-safe static class mappings reconstructed from DB `tone` / `slug`
const INTEREST_CARD_BY_SLUG = {
  'devops-engineer':
    'bg-gradient-to-br from-sky-blue-soft via-cream/95 to-lavender-soft/35 border-sky-blue/70',
  'full-stack-developer':
    'bg-gradient-to-br from-lavender-soft via-cream/95 to-sky-blue-soft/35 border-lavender/65',
  'qa-engineer':
    'bg-gradient-to-br from-butter-soft via-cream/95 to-soft-pink-soft/35 border-butter/85',
  'cybersecurity-engineer':
    'bg-gradient-to-br from-soft-pink-soft via-cream/95 to-lavender-soft/35 border-soft-pink/65',
  'uiux-designer':
    'bg-gradient-to-br from-soft-pink-soft via-cream/95 to-butter-soft/40 border-soft-pink/70',
  'ai-ml-engineer':
    'bg-gradient-to-br from-lavender-soft via-cream/95 to-soft-pink-soft/35 border-lavender/65',
  'cloud-infra-engineer':
    'bg-gradient-to-br from-sky-blue-soft via-cream/95 to-butter-soft/35 border-sky-blue/70',
}

const INTEREST_CARD_BY_TONE = {
  sky: 'bg-gradient-to-br from-sky-blue-soft via-cream/95 to-lavender-soft/35 border-sky-blue/70',
  lavender:
    'bg-gradient-to-br from-lavender-soft via-cream/95 to-sky-blue-soft/35 border-lavender/65',
  butter:
    'bg-gradient-to-br from-butter-soft via-cream/95 to-soft-pink-soft/35 border-butter/85',
  pink: 'bg-gradient-to-br from-soft-pink-soft via-cream/95 to-lavender-soft/35 border-soft-pink/65',
  neutral:
    'bg-gradient-to-br from-cream via-cream/95 to-lavender-soft/30 border-deep-purple/15',
}

const ACTIVITY_CARD_BY_TONE = {
  lavender:
    'bg-gradient-to-br from-lavender-soft/90 via-cream/95 to-soft-pink-soft/45 border-lavender/65',
  sky: 'bg-gradient-to-br from-sky-blue-soft/90 via-cream/95 to-lavender-soft/45 border-sky-blue/70',
  pink: 'bg-gradient-to-br from-soft-pink-soft/90 via-cream/95 to-lavender-soft/45 border-soft-pink/65',
  butter:
    'bg-gradient-to-br from-butter-soft/90 via-cream/95 to-soft-pink-soft/45 border-butter/85',
  neutral:
    'bg-gradient-to-br from-cream via-cream/95 to-lavender-soft/30 border-deep-purple/15',
}

function selectHeroProjects(projects, { authoritative = false } = {}) {
  const flagged = projects
    .filter((project) => project.showInHero)
    .sort((a, b) => (a.heroOrder ?? 0) - (b.heroOrder ?? 0))

  // When data comes authoritatively from Supabase, never synthesize hero cards
  // for projects whose `show_in_hero` flag was intentionally disabled.
  if (authoritative) return flagged
  if (flagged.length > 0) return flagged

  const byDefaultIds = DEFAULT_HERO_PROJECT_IDS.map((id) =>
    projects.find((project) => project.id === id),
  ).filter(Boolean)

  if (byDefaultIds.length > 0) return byDefaultIds
  return projects.slice(0, 3)
}

function normalizeLocalProjects() {
  return PROJECTS.map((project, index) => {
    const heroIdx = DEFAULT_HERO_PROJECT_IDS.indexOf(project.id)
    return {
      ...project,
      imageUrl: null,
      showInHero: heroIdx !== -1,
      heroOrder: heroIdx !== -1 ? heroIdx + 1 : 0,
      displayOrder: index + 1,
    }
  })
}

function normalizeLocalEducation() {
  return EDUCATION_ITEMS.map((item) => ({
    ...item,
    logoKey: item.id,
    logoUrl: null,
  }))
}

function normalizeLocalActivities() {
  return BEYOND_THE_CLASSROOM.map((item) => ({
    ...item,
    logoUrl: null,
  }))
}

function buildVisibleNavLinks(data) {
  const hasQuickConnect = Boolean(
    data.contactInfo?.githubUrl ||
      data.contactInfo?.linkedinUrl ||
      data.contactInfo?.email,
  )
  const hasHome = Boolean(
    data.heroContent || data.heroProjects?.length > 0 || hasQuickConnect,
  )
  const hasInterests = Boolean(data.careerInterests?.length > 0)
  const hasProjects = Boolean(data.projects?.length > 0)
  const hasSkills = Boolean(data.skillCategories?.length > 0)
  const hasEducation = Boolean(
    data.education?.length > 0 || data.certifications?.length > 0,
  )

  return NAV_LINKS.filter((link) => {
    if (link.id === 'home') return hasHome
    if (link.id === 'interests') return hasInterests
    if (link.id === 'projects') return hasProjects
    if (link.id === 'skills') return hasSkills
    if (link.id === 'education') return hasEducation
    return true
  })
}

const EMPTY_SITE_META = {
  logo: '',
  displayName: '',
  shortName: '',
  role: '',
  degree: '',
  university: '',
  batch: '',
  closingMessage: '',
}

const EMPTY_CONTACT_INFO = {
  email: '',
  githubUrl: '',
  githubHandle: '',
  linkedinUrl: '',
  linkedinHandle: '',
}

/**
 * Neutral empty portfolio state used while an initial Supabase fetch is pending
 * or when a cold-start Supabase fetch fails (never exposes stale static data).
 */
export function getEmptyPortfolioState() {
  return {
    siteMeta: { ...EMPTY_SITE_META },
    navLinks: [],
    contactInfo: { ...EMPTY_CONTACT_INFO },
    heroContent: null,
    heroProjects: [],
    careerInterests: [],
    projects: [],
    skillCategories: [],
    education: [],
    certifications: [],
    certPlatforms: [],
    activities: [],
  }
}

/**
 * Returns the verified local portfolio snapshot.
 * Used ONLY when Supabase is not configured (local development without DB).
 */
export function getLocalPortfolioSnapshot() {
  const projects = normalizeLocalProjects()
  const snapshot = {
    siteMeta: { ...SITE_META },
    navLinks: NAV_LINKS,
    contactInfo: {
      ...CONTACT_INFO,
      linkedinHandle: SITE_META.displayName,
    },
    heroContent: {
      ...HERO_CONTENT,
      heroImageKey: 'hero-developer',
      heroImageUrl: null,
    },
    heroProjects: selectHeroProjects(projects),
    careerInterests: CAREER_INTERESTS,
    projects,
    skillCategories: TECHNICAL_SKILL_CATEGORIES,
    education: normalizeLocalEducation(),
    certifications: CERTIFICATIONS,
    certPlatforms: DEFAULT_CERT_PLATFORMS,
    activities: normalizeLocalActivities(),
  }
  snapshot.navLinks = buildVisibleNavLinks(snapshot)
  return snapshot
}

function extractSettled(settled) {
  if (settled.status !== 'fulfilled') {
    return { data: null, error: settled.reason ?? new Error('Query rejected') }
  }
  const { data, error } = settled.value ?? {}
  if (error) {
    return { data: null, error }
  }
  return { data, error: null }
}

function isValidCta(cta) {
  return Boolean(
    cta &&
      typeof cta.label === 'string' &&
      cta.label.trim() &&
      typeof cta.href === 'string' &&
      cta.href.trim(),
  )
}

function normalizeTraits(rawTraits) {
  if (!Array.isArray(rawTraits) || rawTraits.length === 0) return []
  return rawTraits
    .filter((t) => t && typeof t.label === 'string' && t.label.trim())
    .map((t) => ({
      label: t.label.trim(),
      tone: typeof t.tone === 'string' && t.tone.trim() ? t.tone.trim() : 'lavender',
    }))
}

function normalizeCertPlatforms(rawPlatforms) {
  if (!Array.isArray(rawPlatforms) || rawPlatforms.length === 0) {
    return []
  }
  return rawPlatforms
    .filter((p) => p && typeof p.key === 'string' && p.key.trim())
    .map((p) => ({
      key: p.key.trim().toLowerCase(),
      label: typeof p.label === 'string' ? p.label.trim() : p.key.trim(),
      title: typeof p.title === 'string' ? p.title.trim() : p.label || p.key,
      logoUrl:
        typeof p.logoUrl === 'string'
          ? p.logoUrl
          : typeof p.logo_url === 'string'
            ? p.logo_url
            : null,
    }))
}

function mapSocialLinksToContactInfo(rows, { profileEmail = '' } = {}) {
  const next = {
    email: profileEmail || '',
    githubUrl: '',
    githubHandle: '',
    linkedinUrl: '',
    linkedinHandle: '',
  }

  if (!Array.isArray(rows) || rows.length === 0) return next

  for (const row of rows) {
    const slug = row.slug?.toLowerCase()
    if (slug === 'github' && row.url) {
      next.githubUrl = row.url
      if (row.handle) next.githubHandle = row.handle
    } else if (slug === 'linkedin' && row.url) {
      next.linkedinUrl = row.url
      if (row.handle) next.linkedinHandle = row.handle
    } else if (slug === 'email' && row.url) {
      next.email = row.url.replace(/^mailto:/i, '').trim() || next.email
    }
  }

  return next
}

function mapCareerInterests(rows) {
  return rows.map((row) => ({
    id: row.slug,
    title: row.title,
    icon: row.icon_key,
    tone: row.tone || 'lavender',
    cardClass:
      INTEREST_CARD_BY_SLUG[row.slug] ??
      INTEREST_CARD_BY_TONE[row.tone] ??
      INTEREST_CARD_BY_TONE.lavender,
    note: row.note,
  }))
}

function mapProjects(projectRows, techRows, fallbackProjects = []) {
  const techByProjectId = new Map()
  if (Array.isArray(techRows)) {
    for (const row of techRows) {
      if (!row.project_id || !row.name) continue
      if (!techByProjectId.has(row.project_id)) {
        techByProjectId.set(row.project_id, [])
      }
      techByProjectId.get(row.project_id).push(row.name)
    }
  }
  const fallbackBySlug = new Map(fallbackProjects.map((p) => [p.id, p]))

  return projectRows.map((row) => {
    const fallbackProject = fallbackBySlug.get(row.slug)
    const trimmedKey =
      typeof row.image_key === 'string' ? row.image_key.trim() : ''
    return {
      id: row.slug,
      type: row.project_type,
      ownershipLabel: row.ownership_label,
      platformBadge: row.platform_badge || undefined,
      title: row.title,
      category: row.category,
      tone: row.tone || 'lavender',
      previewType: row.preview_type,
      imageKey: trimmedKey || fallbackProject?.imageKey || null,
      imageUrl: row.image_url ?? null,
      description: row.description,
      role: row.role,
      techTags: techByProjectId.get(row.id) ?? [],
      githubUrl: row.github_url ?? '',
      secondaryGithubUrl: row.secondary_github_url ?? '',
      secondaryGithubLabel: row.secondary_github_label ?? '',
      liveUrl: row.live_url ?? '',
      repoPrivateNote: Boolean(row.repo_private_note),
      showInHero: Boolean(row.show_in_hero),
      heroOrder: row.hero_order ?? 0,
      displayOrder: row.display_order ?? 0,
    }
  })
}

function mapSkillCategories(categoryRows, skillRows) {
  const itemsByCategoryId = new Map()
  if (Array.isArray(skillRows)) {
    for (const row of skillRows) {
      if (!row.category_id || !row.name) continue
      if (!itemsByCategoryId.has(row.category_id)) {
        itemsByCategoryId.set(row.category_id, [])
      }
      itemsByCategoryId.get(row.category_id).push(row.name)
    }
  }

  return categoryRows
    .map((row) => ({
      id: row.slug,
      title: row.title,
      icon: row.icon_key,
      tone: row.tone || 'lavender',
      items: itemsByCategoryId.get(row.id) ?? [],
    }))
    .filter((cat) => cat.items.length > 0)
}

function mapEducation(rows, fallbackEducation = []) {
  const fallbackBySlug = new Map(fallbackEducation.map((e) => [e.id, e]))
  return rows.map((row) => {
    const trimmedKey =
      typeof row.logo_key === 'string' ? row.logo_key.trim() : ''
    const fallbackItem = fallbackBySlug.get(row.slug)
    return {
      id: row.slug,
      monogram: row.monogram,
      degree: row.degree,
      institution: row.institution,
      status: row.status,
      logoKey: trimmedKey || fallbackItem?.logoKey || row.slug,
      logoUrl: row.logo_url ?? null,
      tone: row.tone || 'lavender',
    }
  })
}

function mapCertifications(rows) {
  return rows.map((row) => ({
    id: row.slug,
    title: row.title,
    issuer: row.issuer,
    iconType: row.icon_type,
    tone: row.tone || 'lavender',
    credentialUrl: row.credential_url ?? null,
    certificateImageUrl: row.certificate_image_url ?? null,
  }))
}

function mapActivities(rows, fallbackActivities = []) {
  const fallbackBySlug = new Map(fallbackActivities.map((a) => [a.id, a]))
  return rows.map((row) => {
    const trimmedKey =
      typeof row.logo_key === 'string' ? row.logo_key.trim() : ''
    const fallbackItem = fallbackBySlug.get(row.slug)
    return {
      id: row.slug,
      title: row.title,
      role: row.role,
      note: row.note,
      logoKey: trimmedKey || fallbackItem?.logoKey || null,
      logoUrl: row.logo_url ?? null,
      logoAlt: row.logo_alt || fallbackItem?.logoAlt || `${row.title} logo`,
      tone: row.tone || 'lavender',
      cardClass:
        ACTIVITY_CARD_BY_TONE[row.tone] ?? ACTIVITY_CARD_BY_TONE.lavender,
      tags: Array.isArray(row.tags) ? row.tags : [],
    }
  })
}

// Deduplicates concurrent initial fetches (e.g., React 19 StrictMode dev double-effect)
let inFlightDefaultFetch = null
let cachedDefaultResult = null

export function resetPortfolioDataCache() {
  inFlightDefaultFetch = null
  cachedDefaultResult = null
}

/**
 * Fetches published portfolio content from Supabase using `Promise.allSettled`.
 *
 * Production hardening & authoritative empty-state rules:
 * - Unconfigured Supabase (`!isSupabaseConfigured` without an explicit client):
 *   returns the verified local static snapshot for local development.
 * - Configured Supabase, cold-start total failure (all queries fail and no
 *   prior authoritative DB state exists): returns `status: 'unavailable'` with
 *   a neutral empty state — NEVER displays stale static snapshot content.
 * - Configured Supabase, failure after prior authoritative DB load in the same
 *   session: preserves the last successfully loaded DB data.
 * - Successful empty responses (`error === null` with `[]` or `null`):
 *   authoritative across all sections and nested relations.
 * - Partial failures: healthy tables hydrate normally while failed tables
 *   preserve prior authoritative DB state or remain empty (never stale static).
 * - Never selects `profiles.cv_url`.
 */
export async function getPortfolioData({
  client,
  forceRefresh = false,
  previousResult: explicitPrevious = null,
} = {}) {
  const activeClient = client ?? supabase
  const isDefaultSingleton = !client

  if (!activeClient || (!client && !isSupabaseConfigured)) {
    return {
      status: 'ready',
      data: getLocalPortfolioSnapshot(),
      source: 'local',
      sectionSources: {
        profile: 'local',
        settings: 'local',
        socialLinks: 'local',
        careerInterests: 'local',
        projects: 'local',
        skills: 'local',
        education: 'local',
        certifications: 'local',
        activities: 'local',
      },
      supabaseReady: false,
      errors: null,
    }
  }

  if (isDefaultSingleton && !forceRefresh) {
    if (cachedDefaultResult) return cachedDefaultResult
    if (inFlightDefaultFetch) return inFlightDefaultFetch
  }

  const previousResult =
    explicitPrevious ?? (isDefaultSingleton ? cachedDefaultResult : null)

  const executeFetch = async () => {
    const fallback = getLocalPortfolioSnapshot()

    const settled = await Promise.allSettled([
      // 0. profiles — explicitly omit `cv_url`
      activeClient
        .from('profiles')
        .select(
          'id, slug, brand_logo, display_name, short_name, hero_greeting, hero_heading_prefix, hero_heading_name, professional_title, degree, university, batch, intro, traits, email, hero_image_key, hero_image_url, closing_message',
        )
        .eq('slug', 'primary')
        .eq('is_published', true)
        .maybeSingle(),
      // 1. portfolio_settings
      activeClient
        .from('portfolio_settings')
        .select('setting_key, setting_value')
        .eq('is_public', true),
      // 2. social_links
      activeClient
        .from('social_links')
        .select('slug, platform, label, handle, url, icon_key, tone, display_order')
        .eq('is_published', true)
        .order('display_order', { ascending: true }),
      // 3. career_interests
      activeClient
        .from('career_interests')
        .select('slug, title, note, icon_key, tone, display_order')
        .eq('is_published', true)
        .order('display_order', { ascending: true }),
      // 4. projects
      activeClient
        .from('projects')
        .select(
          'id, slug, project_type, ownership_label, platform_badge, title, category, description, role, tone, preview_type, image_key, image_url, github_url, secondary_github_url, secondary_github_label, live_url, repo_private_note, show_in_hero, hero_order, display_order',
        )
        .eq('is_published', true)
        .order('display_order', { ascending: true }),
      // 5. project_technologies
      activeClient
        .from('project_technologies')
        .select('project_id, name, display_order')
        .order('display_order', { ascending: true }),
      // 6. skill_categories
      activeClient
        .from('skill_categories')
        .select('id, slug, title, icon_key, tone, display_order')
        .eq('is_published', true)
        .order('display_order', { ascending: true }),
      // 7. skills
      activeClient
        .from('skills')
        .select('category_id, name, display_order')
        .eq('is_published', true)
        .order('display_order', { ascending: true }),
      // 8. education
      activeClient
        .from('education')
        .select('slug, monogram, degree, institution, status, logo_key, logo_url, tone, display_order')
        .eq('is_published', true)
        .order('display_order', { ascending: true }),
      // 9. certifications
      activeClient
        .from('certifications')
        .select('slug, title, issuer, icon_type, tone, credential_url, certificate_image_url, display_order')
        .eq('is_published', true)
        .order('display_order', { ascending: true }),
      // 10. activities
      activeClient
        .from('activities')
        .select('slug, title, role, note, logo_key, logo_url, logo_alt, tags, tone, display_order')
        .eq('is_published', true)
        .order('display_order', { ascending: true }),
    ])

    const [
      profileRes,
      settingsRes,
      socialRes,
      interestsRes,
      projectsRes,
      projectTechRes,
      skillCatRes,
      skillsRes,
      educationRes,
      certsRes,
      activitiesRes,
    ] = settled.map(extractSettled)

    const allResults = [
      profileRes,
      settingsRes,
      socialRes,
      interestsRes,
      projectsRes,
      projectTechRes,
      skillCatRes,
      skillsRes,
      educationRes,
      certsRes,
      activitiesRes,
    ]

    const errors = {}
    const recordError = (key, err) => {
      if (err) errors[key] = err.message || String(err)
    }
    recordError('profiles', profileRes.error)
    recordError('portfolio_settings', settingsRes.error)
    recordError('social_links', socialRes.error)
    recordError('career_interests', interestsRes.error)
    recordError('projects', projectsRes.error)
    recordError('project_technologies', projectTechRes.error)
    recordError('skill_categories', skillCatRes.error)
    recordError('skills', skillsRes.error)
    recordError('education', educationRes.error)
    recordError('certifications', certsRes.error)
    recordError('activities', activitiesRes.error)

    const anyQuerySucceeded = allResults.some((r) => !r.error)

    // Complete Supabase outage / failure when Supabase IS configured:
    // - If authoritative DB data was already loaded in this session, preserve it.
    // - On cold start (no prior authoritative DB data), return a neutral
    //   `unavailable` state instead of showing stale static snapshot content.
    if (!anyQuerySucceeded) {
      if (
        previousResult &&
        (previousResult.source === 'supabase' ||
          previousResult.source === 'partial')
      ) {
        return {
          ...previousResult,
          status: 'ready',
          errors,
        }
      }
      return {
        status: 'unavailable',
        data: getEmptyPortfolioState(),
        source: 'error',
        sectionSources: {
          profile: 'error',
          settings: 'error',
          socialLinks: 'error',
          careerInterests: 'error',
          projects: 'error',
          skills: 'error',
          education: 'error',
          certifications: 'error',
          activities: 'error',
        },
        supabaseReady: true,
        errors,
      }
    }

    // Supabase IS reachable: build the hydrated model cleanly so that:
    // 1. Successful empty responses are authoritative (never restored from static snapshot).
    // 2. Partial query failures prefer prior authoritative DB state or an empty state
    //    rather than risking restoring previously deleted/unpublished static content.
    const prevData =
      previousResult &&
      (previousResult.source === 'supabase' ||
        previousResult.source === 'partial')
        ? previousResult.data
        : null
    const prevSources =
      previousResult &&
      (previousResult.source === 'supabase' ||
        previousResult.source === 'partial')
        ? previousResult.sectionSources
        : null

    const merged = getEmptyPortfolioState()

    const sectionSources = {
      profile: 'empty',
      settings: 'empty',
      socialLinks: 'empty',
      careerInterests: 'empty',
      projects: 'empty',
      skills: 'empty',
      education: 'empty',
      certifications: 'empty',
      activities: 'empty',
    }

    let resolvedProfileEmail = ''

    // 1. Profile
    if (!profileRes.error) {
      sectionSources.profile = 'supabase'
      if (profileRes.data) {
        const p = profileRes.data
        resolvedProfileEmail = p.email?.trim() || ''
        merged.siteMeta = {
          logo: p.brand_logo ?? '',
          displayName: p.display_name ?? '',
          shortName: p.short_name ?? '',
          role: p.professional_title ?? '',
          degree: p.degree ?? '',
          university: p.university ?? '',
          batch: p.batch ?? '',
          closingMessage: p.closing_message ?? '',
        }
        merged.heroContent = {
          greeting: p.hero_greeting ?? '',
          headingPrefix: p.hero_heading_prefix ?? '',
          headingName: p.hero_heading_name ?? '',
          subheading: p.professional_title ?? '',
          degree: p.degree ?? '',
          intro: p.intro ?? '',
          traits: normalizeTraits(p.traits),
          primaryCta: null,
          secondaryCta: null,
          heroImageKey: p.hero_image_key?.trim() || 'hero-developer',
          heroImageUrl: p.hero_image_url ?? null,
        }
      }
      // If profileRes.data === null (unpublished/deleted), heroContent stays null
      // and siteMeta stays empty — never restored from static snapshot.
    } else if (prevData && prevSources?.profile === 'supabase') {
      merged.siteMeta = prevData.siteMeta
      merged.heroContent = prevData.heroContent
      resolvedProfileEmail = prevData.contactInfo?.email || ''
      sectionSources.profile = 'supabase'
    } else {
      sectionSources.profile = 'error'
    }

    // 2. Portfolio Settings (`hero_ctas`, `cert_platforms`)
    if (!settingsRes.error) {
      sectionSources.settings = 'supabase'
      const rows = Array.isArray(settingsRes.data) ? settingsRes.data : []
      const settingsMap = new Map(
        rows.map((row) => [row.setting_key, row.setting_value]),
      )

      if (merged.heroContent) {
        const heroCtas = settingsMap.get('hero_ctas')
        if (heroCtas && typeof heroCtas === 'object') {
          merged.heroContent = {
            ...merged.heroContent,
            primaryCta: isValidCta(heroCtas.primary) ? heroCtas.primary : null,
            secondaryCta: isValidCta(heroCtas.secondary)
              ? heroCtas.secondary
              : null,
          }
        }
      }

      const certPlatforms = settingsMap.get('cert_platforms')
      merged.certPlatforms = certPlatforms
        ? normalizeCertPlatforms(certPlatforms)
        : []
    } else if (prevData && prevSources?.settings === 'supabase') {
      merged.certPlatforms = prevData.certPlatforms
      if (merged.heroContent && prevData.heroContent) {
        merged.heroContent = {
          ...merged.heroContent,
          primaryCta: prevData.heroContent.primaryCta,
          secondaryCta: prevData.heroContent.secondaryCta,
        }
      }
      sectionSources.settings = 'supabase'
    } else {
      sectionSources.settings = 'error'
    }

    // 3. Social Links
    if (!socialRes.error) {
      sectionSources.socialLinks = 'supabase'
      const rows = Array.isArray(socialRes.data) ? socialRes.data : []
      merged.contactInfo = mapSocialLinksToContactInfo(rows, {
        profileEmail: resolvedProfileEmail,
      })
    } else if (prevData && prevSources?.socialLinks === 'supabase') {
      merged.contactInfo = prevData.contactInfo
      sectionSources.socialLinks = 'supabase'
    } else {
      merged.contactInfo = {
        ...EMPTY_CONTACT_INFO,
        email: resolvedProfileEmail,
      }
      sectionSources.socialLinks = 'error'
    }

    // 4. Career Interests
    if (!interestsRes.error) {
      sectionSources.careerInterests = 'supabase'
      const rows = Array.isArray(interestsRes.data) ? interestsRes.data : []
      merged.careerInterests = mapCareerInterests(rows)
    } else if (prevData && prevSources?.careerInterests === 'supabase') {
      merged.careerInterests = prevData.careerInterests
      sectionSources.careerInterests = 'supabase'
    } else {
      sectionSources.careerInterests = 'error'
    }

    // 5. Projects + Technologies
    if (!projectsRes.error) {
      sectionSources.projects = 'supabase'
      const rows = Array.isArray(projectsRes.data) ? projectsRes.data : []
      // If `project_technologies` succeeded, use its exact rows (including empty `[]`).
      // If `project_technologies` failed, keep `techTags` empty rather than restoring
      // stale/deleted tags from the static snapshot.
      const techRows =
        !projectTechRes.error && Array.isArray(projectTechRes.data)
          ? projectTechRes.data
          : []
      const mappedProjects = mapProjects(rows, techRows, fallback.projects)
      merged.projects = mappedProjects
      merged.heroProjects = selectHeroProjects(mappedProjects, {
        authoritative: true,
      })
    } else if (prevData && prevSources?.projects === 'supabase') {
      merged.projects = prevData.projects
      merged.heroProjects = prevData.heroProjects
      sectionSources.projects = 'supabase'
    } else {
      sectionSources.projects = 'error'
    }

    // 6. Skill Categories + Skills
    if (!skillCatRes.error && !skillsRes.error) {
      sectionSources.skills = 'supabase'
      const catRows = Array.isArray(skillCatRes.data) ? skillCatRes.data : []
      const skillRows = Array.isArray(skillsRes.data) ? skillsRes.data : []
      merged.skillCategories = mapSkillCategories(catRows, skillRows)
    } else if (!skillCatRes.error && Array.isArray(skillCatRes.data) && skillCatRes.data.length === 0) {
      // Categories are confirmed empty even if child skills query errored.
      sectionSources.skills = 'supabase'
      merged.skillCategories = []
    } else if (prevData && prevSources?.skills === 'supabase') {
      merged.skillCategories = prevData.skillCategories
      sectionSources.skills = 'supabase'
    } else {
      sectionSources.skills = 'error'
    }

    // 7. Education
    if (!educationRes.error) {
      sectionSources.education = 'supabase'
      const rows = Array.isArray(educationRes.data) ? educationRes.data : []
      merged.education = mapEducation(rows, fallback.education)
    } else if (prevData && prevSources?.education === 'supabase') {
      merged.education = prevData.education
      sectionSources.education = 'supabase'
    } else {
      sectionSources.education = 'error'
    }

    // 8. Certifications
    if (!certsRes.error) {
      sectionSources.certifications = 'supabase'
      const rows = Array.isArray(certsRes.data) ? certsRes.data : []
      merged.certifications = mapCertifications(rows)
    } else if (prevData && prevSources?.certifications === 'supabase') {
      merged.certifications = prevData.certifications
      sectionSources.certifications = 'supabase'
    } else {
      sectionSources.certifications = 'error'
    }

    // 9. Activities
    if (!activitiesRes.error) {
      sectionSources.activities = 'supabase'
      const rows = Array.isArray(activitiesRes.data) ? activitiesRes.data : []
      merged.activities = mapActivities(rows, fallback.activities)
    } else if (prevData && prevSources?.activities === 'supabase') {
      merged.activities = prevData.activities
      sectionSources.activities = 'supabase'
    } else {
      sectionSources.activities = 'error'
    }

    merged.navLinks = buildVisibleNavLinks(merged)

    const sourceValues = Object.values(sectionSources)
    const supabaseCount = sourceValues.filter((s) => s === 'supabase').length
    const overallSource =
      supabaseCount === sourceValues.length
        ? 'supabase'
        : supabaseCount > 0
          ? 'partial'
          : 'local'

    return {
      status: 'ready',
      data: merged,
      source: overallSource,
      sectionSources,
      supabaseReady: true,
      errors: Object.keys(errors).length > 0 ? errors : null,
    }
  }

  if (isDefaultSingleton) {
    inFlightDefaultFetch = executeFetch()
      .then((result) => {
        // Cache only authoritative DB responses so cold-start outages can retry cleanly.
        if (result.status === 'ready') {
          cachedDefaultResult = result
        }
        return result
      })
      .finally(() => {
        inFlightDefaultFetch = null
      })
    return inFlightDefaultFetch
  }

  return executeFetch()
}
