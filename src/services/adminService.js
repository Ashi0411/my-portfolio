import { isSupabaseConfigured, supabase } from '../lib/supabase.js'
import { resetPortfolioDataCache } from './portfolioService.js'

export const MEDIA_BUCKET = 'portfolio-media'
export const MEDIA_MAX_BYTES = 5 * 1024 * 1024 // 5 MB (matches migration 003)
export const ALLOWED_MEDIA_MIMES = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/svg+xml',
]

export const ALLOWED_TONES = ['lavender', 'sky', 'pink', 'butter', 'neutral']
export const ALLOWED_MESSAGE_STATUSES = ['unread', 'read', 'archived', 'spam']

const SLUG_PATTERN = /^[a-z0-9-]+$/
const SETTING_KEY_PATTERN = /^[a-z0-9_]+$/
const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/

// Explicit profile column list — never selects or writes `cv_url`.
const PROFILE_COLUMNS =
  'id, slug, brand_logo, display_name, short_name, hero_greeting, hero_heading_prefix, hero_heading_name, professional_title, degree, university, batch, intro, traits, email, hero_image_key, hero_image_url, closing_message, is_published, created_at, updated_at'

function getClient(client) {
  const active = client ?? supabase
  if (!active || (!client && !isSupabaseConfigured)) {
    throw new Error('Supabase is not configured.')
  }
  return active
}

export function normalizeSlug(value) {
  return String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-|-$/g, '')
}

export function validateOptionalHttpsUrl(value, fieldLabel = 'URL') {
  const trimmed = typeof value === 'string' ? value.trim() : ''
  if (!trimmed) return { valid: true, value: null, error: null }
  if (!trimmed.startsWith('https://')) {
    return {
      valid: false,
      value: null,
      error: `${fieldLabel} must start with https:// (local http:// URLs are rejected by the database schema).`,
    }
  }
  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol !== 'https:') {
      return { valid: false, value: null, error: `${fieldLabel} must be a valid https:// URL.` }
    }
  } catch {
    return { valid: false, value: null, error: `${fieldLabel} must be a valid https:// URL.` }
  }
  return { valid: true, value: trimmed, error: null }
}

export function validateSocialUrl(value) {
  const trimmed = typeof value === 'string' ? value.trim() : ''
  if (!trimmed) {
    return { valid: false, value: '', error: 'URL is required.' }
  }
  if (!trimmed.startsWith('https://') && !trimmed.startsWith('mailto:')) {
    return {
      valid: false,
      value: '',
      error: 'Social URL must start with https:// or mailto:.',
    }
  }
  return { valid: true, value: trimmed, error: null }
}

function assertSlug(slug, label = 'Slug') {
  const clean = String(slug ?? '').trim().toLowerCase()
  if (!SLUG_PATTERN.test(clean)) {
    throw new Error(`${label} must use lowercase letters, numbers, and hyphens only.`)
  }
  return clean
}

function assertTone(tone) {
  const clean = String(tone ?? 'lavender').trim().toLowerCase()
  if (!ALLOWED_TONES.includes(clean)) {
    throw new Error(`Tone must be one of: ${ALLOWED_TONES.join(', ')}.`)
  }
  return clean
}

function toInt(value, fallback = 0) {
  const parsed = Number.parseInt(String(value ?? ''), 10)
  return Number.isFinite(parsed) ? parsed : fallback
}

function sanitizeStorageFileName(fileName) {
  const raw = String(fileName ?? 'image.png').trim()
  const lastDot = raw.lastIndexOf('.')
  const baseRaw = lastDot > 0 ? raw.slice(0, lastDot) : raw
  const extRaw = lastDot > 0 ? raw.slice(lastDot + 1).toLowerCase() : 'png'

  const safeBase =
    baseRaw
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, '-')
      .replace(/-{2,}/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 60) || 'asset'

  const safeExt = extRaw.replace(/[^a-z0-9]/g, '').slice(0, 8) || 'png'
  return `${safeBase}.${safeExt}`
}

async function runQuery(fn, { invalidatePublicCache = false } = {}) {
  try {
    const data = await fn()
    if (invalidatePublicCache) resetPortfolioDataCache()
    return { data, error: null }
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err : new Error(String(err)),
    }
  }
}

// =============================================================================
// 1. Dashboard Overview
// =============================================================================
export async function fetchAdminOverview({ client } = {}) {
  return runQuery(async () => {
    const db = getClient(client)
    const [
      profiles,
      projects,
      skills,
      skillCategories,
      education,
      certifications,
      interests,
      activities,
      socialLinks,
      messages,
      mediaObjects,
    ] = await Promise.all([
      db.from('profiles').select('id, display_name, is_published'),
      db.from('projects').select('id, project_type, is_published, show_in_hero'),
      db.from('skills').select('id, is_published'),
      db.from('skill_categories').select('id, is_published'),
      db.from('education').select('id, is_published'),
      db.from('certifications').select('id, is_published'),
      db.from('career_interests').select('id, is_published'),
      db.from('activities').select('id, is_published'),
      db.from('social_links').select('id, is_published'),
      db.from('contact_messages').select('id, status, created_at').order('created_at', { ascending: false }),
      db.storage.from(MEDIA_BUCKET).list('uploads', { limit: 100 }),
    ])

    const checks = [
      profiles,
      projects,
      skills,
      skillCategories,
      education,
      certifications,
      interests,
      activities,
      socialLinks,
      messages,
    ]
    for (const res of checks) {
      if (res.error) throw new Error(res.error.message)
    }

    const msgList = messages.data ?? []
    const projList = projects.data ?? []
    const mediaList = (mediaObjects.data ?? []).filter((f) => f.name && !f.name.startsWith('.'))

    return {
      profilePublished: Boolean(profiles.data?.some((p) => p.is_published)),
      projectsTotal: projList.length,
      projectsPublished: projList.filter((p) => p.is_published).length,
      heroProjectsCount: projList.filter((p) => p.is_published && p.show_in_hero).length,
      skillCategoriesTotal: (skillCategories.data ?? []).length,
      skillsTotal: (skills.data ?? []).length,
      educationTotal: (education.data ?? []).length,
      certificationsTotal: (certifications.data ?? []).length,
      interestsTotal: (interests.data ?? []).length,
      activitiesTotal: (activities.data ?? []).length,
      socialLinksTotal: (socialLinks.data ?? []).length,
      messagesTotal: msgList.length,
      messagesUnread: msgList.filter((m) => m.status === 'unread').length,
      mediaFilesCount: mediaList.length,
    }
  })
}

// =============================================================================
// 2. Profile & Website Settings
// =============================================================================
export async function fetchAdminProfileAndSettings({ client } = {}) {
  return runQuery(async () => {
    const db = getClient(client)
    const [profileRes, settingsRes] = await Promise.all([
      db.from('profiles').select(PROFILE_COLUMNS).order('created_at', { ascending: true }),
      db.from('portfolio_settings').select('*').order('setting_key', { ascending: true }),
    ])
    if (profileRes.error) throw new Error(profileRes.error.message)
    if (settingsRes.error) throw new Error(settingsRes.error.message)

    const primaryProfile =
      profileRes.data?.find((p) => p.slug === 'primary') ?? profileRes.data?.[0] ?? null
    return {
      profile: primaryProfile,
      settings: settingsRes.data ?? [],
    }
  })
}

export async function saveAdminProfile(payload, { client } = {}) {
  return runQuery(
    async () => {
      const db = getClient(client)
      const email = String(payload.email ?? '').trim()
      if (email.length < 5 || email.length > 254 || !EMAIL_PATTERN.test(email)) {
        throw new Error('Please enter a valid email address.')
      }
      const heroUrlCheck = validateOptionalHttpsUrl(payload.hero_image_url, 'Hero image URL')
      if (!heroUrlCheck.valid) throw new Error(heroUrlCheck.error)

      const traits = Array.isArray(payload.traits)
        ? payload.traits
            .filter((t) => t && String(t.label ?? '').trim())
            .map((t) => ({
              label: String(t.label).trim(),
              tone: ALLOWED_TONES.includes(t.tone) ? t.tone : 'lavender',
            }))
        : []

      const record = {
        slug: assertSlug(payload.slug || 'primary', 'Profile slug'),
        brand_logo: String(payload.brand_logo ?? '').trim(),
        display_name: String(payload.display_name ?? '').trim(),
        short_name: String(payload.short_name ?? '').trim(),
        hero_greeting: String(payload.hero_greeting ?? '').trim(),
        hero_heading_prefix: String(payload.hero_heading_prefix ?? '').trim(),
        hero_heading_name: String(payload.hero_heading_name ?? '').trim(),
        professional_title: String(payload.professional_title ?? '').trim(),
        degree: String(payload.degree ?? '').trim(),
        university: String(payload.university ?? '').trim(),
        batch: String(payload.batch ?? '').trim(),
        intro: String(payload.intro ?? '').trim(),
        traits,
        email,
        hero_image_key: String(payload.hero_image_key ?? 'hero-developer').trim() || 'hero-developer',
        hero_image_url: heroUrlCheck.value,
        closing_message: String(payload.closing_message ?? '').trim(),
        is_published: Boolean(payload.is_published),
      }

      if (!record.display_name || !record.brand_logo) {
        throw new Error('Display name and brand logo are required.')
      }

      const query = payload.id
        ? db.from('profiles').update(record).eq('id', payload.id).select(PROFILE_COLUMNS).single()
        : db.from('profiles').insert(record).select(PROFILE_COLUMNS).single()

      const { data, error } = await query
      if (error) throw new Error(error.message)
      return data
    },
    { invalidatePublicCache: true },
  )
}

export async function saveAdminSetting(payload, { client } = {}) {
  return runQuery(
    async () => {
      const db = getClient(client)
      const settingKey = String(payload.setting_key ?? '').trim().toLowerCase()
      if (!SETTING_KEY_PATTERN.test(settingKey)) {
        throw new Error('Setting key must use lowercase letters, numbers, and underscores only.')
      }
      if (payload.setting_value === undefined) {
        throw new Error('Setting value is required.')
      }

      const record = {
        setting_key: settingKey,
        setting_value: payload.setting_value,
        is_public: Boolean(payload.is_public),
      }

      const query = payload.id
        ? db.from('portfolio_settings').update(record).eq('id', payload.id).select('*').single()
        : db
            .from('portfolio_settings')
            .upsert(record, { onConflict: 'setting_key' })
            .select('*')
            .single()

      const { data, error } = await query
      if (error) throw new Error(error.message)
      return data
    },
    { invalidatePublicCache: true },
  )
}

export async function deleteAdminSetting(id, { client } = {}) {
  return runQuery(
    async () => {
      const db = getClient(client)
      const { error } = await db.from('portfolio_settings').delete().eq('id', id)
      if (error) throw new Error(error.message)
      return { id }
    },
    { invalidatePublicCache: true },
  )
}

// =============================================================================
// 3. Projects & Project Technologies
// =============================================================================
export async function fetchAdminProjects({ client } = {}) {
  return runQuery(async () => {
    const db = getClient(client)
    const [projectsRes, techRes] = await Promise.all([
      db.from('projects').select('*').order('display_order', { ascending: true }).order('created_at', { ascending: true }),
      db.from('project_technologies').select('*').order('display_order', { ascending: true }),
    ])
    if (projectsRes.error) throw new Error(projectsRes.error.message)
    if (techRes.error) throw new Error(techRes.error.message)

    const techMap = new Map()
    for (const row of techRes.data ?? []) {
      if (!techMap.has(row.project_id)) techMap.set(row.project_id, [])
      techMap.get(row.project_id).push(row)
    }

    return (projectsRes.data ?? []).map((project) => ({
      ...project,
      technologies: techMap.get(project.id) ?? [],
    }))
  })
}

export async function saveAdminProject(payload, techNames = null, { client } = {}) {
  return runQuery(
    async () => {
      const db = getClient(client)
      const title = String(payload.title ?? '').trim()
      const description = String(payload.description ?? '').trim()
      const role = String(payload.role ?? '').trim()
      const category = String(payload.category ?? '').trim()
      const ownershipLabel = String(payload.ownership_label ?? '').trim()
      if (!title || !description || !role || !category || !ownershipLabel) {
        throw new Error('Title, category, ownership label, role, and description are required.')
      }

      const projectType = payload.project_type === 'group' ? 'group' : 'individual'
      const slug = assertSlug(payload.slug || normalizeSlug(title), 'Project slug')

      const imgCheck = validateOptionalHttpsUrl(payload.image_url, 'Image URL')
      if (!imgCheck.valid) throw new Error(imgCheck.error)
      const ghCheck = validateOptionalHttpsUrl(payload.github_url, 'GitHub URL')
      if (!ghCheck.valid) throw new Error(ghCheck.error)
      const secGhCheck = validateOptionalHttpsUrl(payload.secondary_github_url, 'Secondary GitHub URL')
      if (!secGhCheck.valid) throw new Error(secGhCheck.error)
      const liveCheck = validateOptionalHttpsUrl(payload.live_url, 'Live URL')
      if (!liveCheck.valid) throw new Error(liveCheck.error)

      const record = {
        slug,
        project_type: projectType,
        ownership_label: ownershipLabel,
        platform_badge: String(payload.platform_badge ?? '').trim() || null,
        title,
        category,
        description,
        role,
        tone: assertTone(payload.tone),
        preview_type: String(payload.preview_type ?? slug).trim() || slug,
        image_key: String(payload.image_key ?? '').trim() || null,
        image_url: imgCheck.value,
        github_url: ghCheck.value,
        secondary_github_url: secGhCheck.value,
        secondary_github_label: String(payload.secondary_github_label ?? '').trim() || null,
        live_url: liveCheck.value,
        repo_private_note: Boolean(payload.repo_private_note),
        show_in_hero: Boolean(payload.show_in_hero),
        hero_order: toInt(payload.hero_order, 0),
        display_order: toInt(payload.display_order, 0),
        is_published: Boolean(payload.is_published),
      }

      const query = payload.id
        ? db.from('projects').update(record).eq('id', payload.id).select('*').single()
        : db.from('projects').insert(record).select('*').single()

      const { data: savedProject, error } = await query
      if (error) throw new Error(error.message)

      // Sync project technologies when provided
      if (Array.isArray(techNames)) {
        const cleaned = []
        const seen = new Set()
        for (const raw of techNames) {
          const name = String(raw ?? '').trim()
          if (!name) continue
          const key = name.toLowerCase()
          if (seen.has(key)) continue
          seen.add(key)
          cleaned.push(name)
        }

        const { error: delErr } = await db
          .from('project_technologies')
          .delete()
          .eq('project_id', savedProject.id)
        if (delErr) throw new Error(delErr.message)

        if (cleaned.length > 0) {
          const rows = cleaned.map((name, idx) => ({
            project_id: savedProject.id,
            name,
            display_order: idx + 1,
          }))
          const { error: insErr } = await db.from('project_technologies').insert(rows)
          if (insErr) throw new Error(insErr.message)
        }
      }

      const { data: finalTech, error: techErr } = await db
        .from('project_technologies')
        .select('*')
        .eq('project_id', savedProject.id)
        .order('display_order', { ascending: true })
      if (techErr) throw new Error(techErr.message)

      return { ...savedProject, technologies: finalTech ?? [] }
    },
    { invalidatePublicCache: true },
  )
}

export async function deleteAdminProject(id, { client } = {}) {
  return runQuery(
    async () => {
      const db = getClient(client)
      const { error } = await db.from('projects').delete().eq('id', id)
      if (error) throw new Error(error.message)
      return { id }
    },
    { invalidatePublicCache: true },
  )
}

// =============================================================================
// 4. Skill Categories & Skills
// =============================================================================
export async function fetchAdminSkills({ client } = {}) {
  return runQuery(async () => {
    const db = getClient(client)
    const [catsRes, skillsRes] = await Promise.all([
      db.from('skill_categories').select('*').order('display_order', { ascending: true }),
      db.from('skills').select('*').order('display_order', { ascending: true }),
    ])
    if (catsRes.error) throw new Error(catsRes.error.message)
    if (skillsRes.error) throw new Error(skillsRes.error.message)

    const byCat = new Map()
    for (const s of skillsRes.data ?? []) {
      if (!byCat.has(s.category_id)) byCat.set(s.category_id, [])
      byCat.get(s.category_id).push(s)
    }

    return (catsRes.data ?? []).map((cat) => ({
      ...cat,
      skills: byCat.get(cat.id) ?? [],
    }))
  })
}

export async function saveAdminSkillCategory(payload, { client } = {}) {
  return runQuery(
    async () => {
      const db = getClient(client)
      const title = String(payload.title ?? '').trim()
      if (!title) throw new Error('Category title is required.')
      const record = {
        slug: assertSlug(payload.slug || normalizeSlug(title), 'Category slug'),
        title,
        icon_key: String(payload.icon_key ?? 'Code2').trim() || 'Code2',
        tone: assertTone(payload.tone),
        display_order: toInt(payload.display_order, 0),
        is_published: Boolean(payload.is_published),
      }
      const query = payload.id
        ? db.from('skill_categories').update(record).eq('id', payload.id).select('*').single()
        : db.from('skill_categories').insert(record).select('*').single()
      const { data, error } = await query
      if (error) throw new Error(error.message)
      return data
    },
    { invalidatePublicCache: true },
  )
}

export async function deleteAdminSkillCategory(id, { client } = {}) {
  return runQuery(
    async () => {
      const db = getClient(client)
      const { error } = await db.from('skill_categories').delete().eq('id', id)
      if (error) throw new Error(error.message)
      return { id }
    },
    { invalidatePublicCache: true },
  )
}

export async function saveAdminSkill(payload, { client } = {}) {
  return runQuery(
    async () => {
      const db = getClient(client)
      const name = String(payload.name ?? '').trim()
      if (!name) throw new Error('Skill name is required.')
      if (!payload.category_id) throw new Error('Skill category is required.')

      const record = {
        category_id: payload.category_id,
        name,
        display_order: toInt(payload.display_order, 0),
        is_published: Boolean(payload.is_published),
      }
      const query = payload.id
        ? db.from('skills').update(record).eq('id', payload.id).select('*').single()
        : db.from('skills').insert(record).select('*').single()
      const { data, error } = await query
      if (error) throw new Error(error.message)
      return data
    },
    { invalidatePublicCache: true },
  )
}

export async function deleteAdminSkill(id, { client } = {}) {
  return runQuery(
    async () => {
      const db = getClient(client)
      const { error } = await db.from('skills').delete().eq('id', id)
      if (error) throw new Error(error.message)
      return { id }
    },
    { invalidatePublicCache: true },
  )
}

// =============================================================================
// 5. Education
// =============================================================================
export async function fetchAdminEducation({ client } = {}) {
  return runQuery(async () => {
    const db = getClient(client)
    const { data, error } = await db
      .from('education')
      .select('*')
      .order('display_order', { ascending: true })
    if (error) throw new Error(error.message)
    return data ?? []
  })
}

export async function saveAdminEducation(payload, { client } = {}) {
  return runQuery(
    async () => {
      const db = getClient(client)
      const degree = String(payload.degree ?? '').trim()
      const institution = String(payload.institution ?? '').trim()
      const status = String(payload.status ?? '').trim()
      const monogram = String(payload.monogram ?? '').trim()
      if (!degree || !institution || !status || !monogram) {
        throw new Error('Monogram, degree, institution, and status are required.')
      }
      const urlCheck = validateOptionalHttpsUrl(payload.logo_url, 'Logo URL')
      if (!urlCheck.valid) throw new Error(urlCheck.error)

      const record = {
        slug: assertSlug(payload.slug || normalizeSlug(institution), 'Education slug'),
        monogram,
        degree,
        institution,
        status,
        logo_key: String(payload.logo_key ?? '').trim() || null,
        logo_url: urlCheck.value,
        tone: assertTone(payload.tone),
        display_order: toInt(payload.display_order, 0),
        is_published: Boolean(payload.is_published),
      }
      const query = payload.id
        ? db.from('education').update(record).eq('id', payload.id).select('*').single()
        : db.from('education').insert(record).select('*').single()
      const { data, error } = await query
      if (error) throw new Error(error.message)
      return data
    },
    { invalidatePublicCache: true },
  )
}

export async function deleteAdminEducation(id, { client } = {}) {
  return runQuery(
    async () => {
      const db = getClient(client)
      const { error } = await db.from('education').delete().eq('id', id)
      if (error) throw new Error(error.message)
      return { id }
    },
    { invalidatePublicCache: true },
  )
}

// =============================================================================
// 6. Certifications
// =============================================================================
export async function fetchAdminCertifications({ client } = {}) {
  return runQuery(async () => {
    const db = getClient(client)
    const { data, error } = await db
      .from('certifications')
      .select('*')
      .order('display_order', { ascending: true })
    if (error) throw new Error(error.message)
    return data ?? []
  })
}

export async function saveAdminCertification(payload, { client } = {}) {
  return runQuery(
    async () => {
      const db = getClient(client)
      const title = String(payload.title ?? '').trim()
      const issuer = String(payload.issuer ?? '').trim()
      if (!title || !issuer) throw new Error('Title and issuer are required.')

      const credCheck = validateOptionalHttpsUrl(payload.credential_url, 'Credential URL')
      if (!credCheck.valid) throw new Error(credCheck.error)
      const imgCheck = validateOptionalHttpsUrl(payload.certificate_image_url, 'Certificate image URL')
      if (!imgCheck.valid) throw new Error(imgCheck.error)

      const record = {
        slug: assertSlug(payload.slug || normalizeSlug(title), 'Certification slug'),
        title,
        issuer,
        icon_type: String(payload.icon_type ?? 'ml').trim() || 'ml',
        tone: assertTone(payload.tone),
        credential_url: credCheck.value,
        certificate_image_url: imgCheck.value,
        display_order: toInt(payload.display_order, 0),
        is_published: Boolean(payload.is_published),
      }
      const query = payload.id
        ? db.from('certifications').update(record).eq('id', payload.id).select('*').single()
        : db.from('certifications').insert(record).select('*').single()
      const { data, error } = await query
      if (error) throw new Error(error.message)
      return data
    },
    { invalidatePublicCache: true },
  )
}

export async function deleteAdminCertification(id, { client } = {}) {
  return runQuery(
    async () => {
      const db = getClient(client)
      const { error } = await db.from('certifications').delete().eq('id', id)
      if (error) throw new Error(error.message)
      return { id }
    },
    { invalidatePublicCache: true },
  )
}

// =============================================================================
// 7. Career Interests
// =============================================================================
export async function fetchAdminCareerInterests({ client } = {}) {
  return runQuery(async () => {
    const db = getClient(client)
    const { data, error } = await db
      .from('career_interests')
      .select('*')
      .order('display_order', { ascending: true })
    if (error) throw new Error(error.message)
    return data ?? []
  })
}

export async function saveAdminCareerInterest(payload, { client } = {}) {
  return runQuery(
    async () => {
      const db = getClient(client)
      const title = String(payload.title ?? '').trim()
      const note = String(payload.note ?? '').trim()
      if (!title || !note) throw new Error('Title and note are required.')

      const record = {
        slug: assertSlug(payload.slug || normalizeSlug(title), 'Interest slug'),
        title,
        note,
        icon_key: String(payload.icon_key ?? 'devops').trim() || 'devops',
        tone: assertTone(payload.tone),
        display_order: toInt(payload.display_order, 0),
        is_published: Boolean(payload.is_published),
      }
      const query = payload.id
        ? db.from('career_interests').update(record).eq('id', payload.id).select('*').single()
        : db.from('career_interests').insert(record).select('*').single()
      const { data, error } = await query
      if (error) throw new Error(error.message)
      return data
    },
    { invalidatePublicCache: true },
  )
}

export async function deleteAdminCareerInterest(id, { client } = {}) {
  return runQuery(
    async () => {
      const db = getClient(client)
      const { error } = await db.from('career_interests').delete().eq('id', id)
      if (error) throw new Error(error.message)
      return { id }
    },
    { invalidatePublicCache: true },
  )
}

// =============================================================================
// 8. Activities ("Beyond the Classroom")
// =============================================================================
export async function fetchAdminActivities({ client } = {}) {
  return runQuery(async () => {
    const db = getClient(client)
    const { data, error } = await db
      .from('activities')
      .select('*')
      .order('display_order', { ascending: true })
    if (error) throw new Error(error.message)
    return data ?? []
  })
}

export async function saveAdminActivity(payload, { client } = {}) {
  return runQuery(
    async () => {
      const db = getClient(client)
      const title = String(payload.title ?? '').trim()
      const role = String(payload.role ?? '').trim()
      const note = String(payload.note ?? '').trim()
      if (!title || !role || !note) throw new Error('Title, role, and note are required.')

      const urlCheck = validateOptionalHttpsUrl(payload.logo_url, 'Logo URL')
      if (!urlCheck.valid) throw new Error(urlCheck.error)

      const tags = Array.isArray(payload.tags)
        ? payload.tags.map((t) => String(t ?? '').trim()).filter(Boolean)
        : String(payload.tags ?? '')
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean)

      const record = {
        slug: assertSlug(payload.slug || normalizeSlug(title), 'Activity slug'),
        title,
        role,
        note,
        logo_key: String(payload.logo_key ?? '').trim() || null,
        logo_url: urlCheck.value,
        logo_alt: String(payload.logo_alt ?? '').trim() || null,
        tags,
        tone: assertTone(payload.tone),
        display_order: toInt(payload.display_order, 0),
        is_published: Boolean(payload.is_published),
      }
      const query = payload.id
        ? db.from('activities').update(record).eq('id', payload.id).select('*').single()
        : db.from('activities').insert(record).select('*').single()
      const { data, error } = await query
      if (error) throw new Error(error.message)
      return data
    },
    { invalidatePublicCache: true },
  )
}

export async function deleteAdminActivity(id, { client } = {}) {
  return runQuery(
    async () => {
      const db = getClient(client)
      const { error } = await db.from('activities').delete().eq('id', id)
      if (error) throw new Error(error.message)
      return { id }
    },
    { invalidatePublicCache: true },
  )
}

// =============================================================================
// 9. Social Links
// =============================================================================
export async function fetchAdminSocialLinks({ client } = {}) {
  return runQuery(async () => {
    const db = getClient(client)
    const [linksRes, profileRes] = await Promise.all([
      db.from('social_links').select('*').order('display_order', { ascending: true }),
      db.from('profiles').select('id, slug').order('created_at', { ascending: true }),
    ])
    if (linksRes.error) throw new Error(linksRes.error.message)
    if (profileRes.error) throw new Error(profileRes.error.message)
    const primaryProfile =
      profileRes.data?.find((p) => p.slug === 'primary') ?? profileRes.data?.[0] ?? null
    return {
      links: linksRes.data ?? [],
      primaryProfileId: primaryProfile?.id ?? null,
    }
  })
}

export async function saveAdminSocialLink(payload, { client } = {}) {
  return runQuery(
    async () => {
      const db = getClient(client)
      const platform = String(payload.platform ?? '').trim()
      const label = String(payload.label ?? platform).trim()
      if (!platform || !label) throw new Error('Platform and label are required.')
      if (!payload.profile_id) {
        throw new Error('A profile record must exist before creating a social link.')
      }

      const urlCheck = validateSocialUrl(payload.url)
      if (!urlCheck.valid) throw new Error(urlCheck.error)

      const record = {
        profile_id: payload.profile_id,
        slug: assertSlug(payload.slug || normalizeSlug(platform), 'Social slug'),
        platform,
        label,
        handle: String(payload.handle ?? '').trim() || null,
        url: urlCheck.value,
        icon_key: String(payload.icon_key ?? 'globe').trim() || 'globe',
        tone: assertTone(payload.tone),
        display_order: toInt(payload.display_order, 0),
        is_published: Boolean(payload.is_published),
      }
      const query = payload.id
        ? db.from('social_links').update(record).eq('id', payload.id).select('*').single()
        : db.from('social_links').insert(record).select('*').single()
      const { data, error } = await query
      if (error) throw new Error(error.message)
      return data
    },
    { invalidatePublicCache: true },
  )
}

export async function deleteAdminSocialLink(id, { client } = {}) {
  return runQuery(
    async () => {
      const db = getClient(client)
      const { error } = await db.from('social_links').delete().eq('id', id)
      if (error) throw new Error(error.message)
      return { id }
    },
    { invalidatePublicCache: true },
  )
}

// =============================================================================
// 10. Media Storage (`portfolio-media` bucket ONLY — never touches `portfolio-cv`)
// =============================================================================
export async function listMediaFiles({ folder = 'uploads', client } = {}) {
  return runQuery(async () => {
    const db = getClient(client)
    const prefix = String(folder ?? '').replace(/^\/+|\/+$/g, '')
    const { data, error } = await db.storage.from(MEDIA_BUCKET).list(prefix, {
      limit: 100,
      sortBy: { column: 'created_at', order: 'desc' },
    })
    if (error) throw new Error(error.message)

    return (data ?? [])
      .filter((item) => item.name && item.id && !item.name.startsWith('.'))
      .map((item) => {
        const objectPath = prefix ? `${prefix}/${item.name}` : item.name
        const { data: pub } = db.storage.from(MEDIA_BUCKET).getPublicUrl(objectPath)
        return {
          id: item.id,
          name: item.name,
          path: objectPath,
          publicUrl: pub?.publicUrl ?? '',
          mimeType: item.metadata?.mimetype ?? 'image/*',
          sizeBytes: item.metadata?.size ?? 0,
          createdAt: item.created_at ?? null,
        }
      })
  })
}

export async function uploadMediaFile(file, { folder = 'uploads', client } = {}) {
  return runQuery(async () => {
    const db = getClient(client)
    if (!file) throw new Error('Please choose an image file to upload.')

    const mimeType = file.type || ''
    if (!ALLOWED_MEDIA_MIMES.includes(mimeType)) {
      throw new Error('Unsupported file type. Allowed formats: PNG, JPEG, WebP, SVG.')
    }

    const sizeBytes = file.size ?? 0
    if (sizeBytes <= 0 || sizeBytes > MEDIA_MAX_BYTES) {
      throw new Error('File size must be between 1 byte and 5 MB.')
    }

    const prefix = String(folder ?? 'uploads').replace(/[^a-z0-9/_-]+/gi, '').replace(/^\/+|\/+$/g, '') || 'uploads'
    const safeName = sanitizeStorageFileName(file.name)
    const objectPath = `${prefix}/${Date.now()}-${safeName}`

    const { error: uploadError } = await db.storage
      .from(MEDIA_BUCKET)
      .upload(objectPath, file, {
        contentType: mimeType,
        upsert: false,
      })
    if (uploadError) throw new Error(uploadError.message)

    const { data: pub } = db.storage.from(MEDIA_BUCKET).getPublicUrl(objectPath)
    return {
      name: safeName,
      path: objectPath,
      publicUrl: pub?.publicUrl ?? '',
      mimeType,
      sizeBytes,
    }
  })
}

export async function deleteMediaFile(objectPath, { client } = {}) {
  return runQuery(async () => {
    const db = getClient(client)
    const cleanPath = String(objectPath ?? '').trim()
    if (!cleanPath || cleanPath.includes('..')) {
      throw new Error('Invalid storage object path.')
    }
    const { error } = await db.storage.from(MEDIA_BUCKET).remove([cleanPath])
    if (error) throw new Error(error.message)
    return { path: cleanPath }
  })
}

// =============================================================================
// 11. Contact Messages Inbox (Admin-only SELECT / UPDATE status / DELETE)
// =============================================================================
export async function fetchAdminMessages({ status = 'all', client } = {}) {
  return runQuery(async () => {
    const db = getClient(client)
    let query = db
      .from('contact_messages')
      .select('id, sender_name, sender_email, message, status, created_at, updated_at')
      .order('created_at', { ascending: false })

    if (status !== 'all' && ALLOWED_MESSAGE_STATUSES.includes(status)) {
      query = query.eq('status', status)
    }

    const { data, error } = await query
    if (error) throw new Error(error.message)
    return data ?? []
  })
}

export async function updateAdminMessageStatus(id, status, { client } = {}) {
  return runQuery(async () => {
    const db = getClient(client)
    if (!ALLOWED_MESSAGE_STATUSES.includes(status)) {
      throw new Error(`Invalid status. Expected one of: ${ALLOWED_MESSAGE_STATUSES.join(', ')}.`)
    }
    const { data, error } = await db
      .from('contact_messages')
      .update({ status })
      .eq('id', id)
      .select('id, sender_name, sender_email, message, status, created_at, updated_at')
      .single()
    if (error) throw new Error(error.message)
    return data
  })
}

export async function deleteAdminMessage(id, { client } = {}) {
  return runQuery(async () => {
    const db = getClient(client)
    const { error } = await db.from('contact_messages').delete().eq('id', id)
    if (error) throw new Error(error.message)
    return { id }
  })
}
