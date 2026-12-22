import { useCallback, useEffect, useState } from 'react'
import { Edit3, Plus, Save, Star, Trash2, X } from 'lucide-react'
import { Badge, Button } from '../../components/ui/index.js'
import {
  ALLOWED_TONES,
  deleteAdminProject,
  fetchAdminProjects,
  normalizeSlug,
  saveAdminProject,
} from '../../services/adminService.js'
import {
  AdminAlert,
  AdminPanelHeader,
  AdminSpinner,
  ConfirmDialog,
  SelectField,
  TextAreaField,
  TextField,
  ToggleField,
} from '../components/AdminPrimitives.jsx'

const TONE_OPTIONS = ALLOWED_TONES.map((t) => ({ value: t, label: t }))
const TYPE_OPTIONS = [
  { value: 'individual', label: 'Individual Project' },
  { value: 'group', label: 'Group Project' },
]

function emptyProject(nextOrder = 1) {
  return {
    id: null,
    slug: '',
    project_type: 'individual',
    ownership_label: 'Personal Project',
    platform_badge: '',
    title: '',
    category: '',
    description: '',
    role: '',
    tone: 'lavender',
    preview_type: '',
    image_key: '',
    image_url: '',
    github_url: '',
    secondary_github_url: '',
    secondary_github_label: '',
    live_url: '',
    repo_private_note: false,
    show_in_hero: false,
    hero_order: 0,
    display_order: nextOrder,
    is_published: true,
  }
}

function ProjectsPanel() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [feedback, setFeedback] = useState({ type: 'info', message: '' })

  const [form, setForm] = useState(null)
  const [techTags, setTechTags] = useState([])
  const [newTagInput, setNewTagInput] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    const { data, error } = await fetchAdminProjects()
    if (error) {
      setFeedback({ type: 'error', message: error.message })
    } else {
      setProjects(data ?? [])
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    let active = true
    fetchAdminProjects().then(({ data, error }) => {
      if (!active) return
      if (error) {
        setFeedback({ type: 'error', message: error.message })
      } else {
        setProjects(data ?? [])
      }
      setLoading(false)
    })
    return () => {
      active = false
    }
  }, [])

  const openCreate = () => {
    setForm(emptyProject(projects.length + 1))
    setTechTags([])
    setNewTagInput('')
    setFeedback({ type: 'info', message: '' })
  }

  const openEdit = (project) => {
    setForm({
      ...emptyProject(),
      ...project,
      platform_badge: project.platform_badge ?? '',
      image_key: project.image_key ?? '',
      image_url: project.image_url ?? '',
      github_url: project.github_url ?? '',
      secondary_github_url: project.secondary_github_url ?? '',
      secondary_github_label: project.secondary_github_label ?? '',
      live_url: project.live_url ?? '',
    })
    setTechTags((project.technologies ?? []).map((t) => t.name))
    setNewTagInput('')
    setFeedback({ type: 'info', message: '' })
  }

  const addTechTag = () => {
    const clean = newTagInput.trim()
    if (!clean) return
    if (!techTags.some((t) => t.toLowerCase() === clean.toLowerCase())) {
      setTechTags((prev) => [...prev, clean])
    }
    setNewTagInput('')
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setFeedback({ type: 'info', message: '' })

    // Include any pending typed tag if user clicked Save directly
    const finalTags = [...techTags]
    if (
      newTagInput.trim() &&
      !finalTags.some((t) => t.toLowerCase() === newTagInput.trim().toLowerCase())
    ) {
      finalTags.push(newTagInput.trim())
    }

    const { error } = await saveAdminProject(form, finalTags)
    setSaving(false)
    if (error) {
      setFeedback({ type: 'error', message: error.message })
      return
    }
    setForm(null)
    setTechTags([])
    setNewTagInput('')
    setFeedback({ type: 'success', message: 'Project and technologies saved.' })
    await load()
  }

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return
    setDeleting(true)
    const { error } = await deleteAdminProject(confirmDelete.id)
    setDeleting(false)
    setConfirmDelete(null)
    if (error) {
      setFeedback({ type: 'error', message: error.message })
      return
    }
    setFeedback({ type: 'success', message: `Deleted "${confirmDelete.title}".` })
    await load()
  }

  return (
    <div className="space-y-5">
      <AdminPanelHeader
        title="Projects & Technologies"
        description="Manage individual and group projects, technology tags, hero featured order, and publish visibility."
        actions={
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={openCreate}
            leftIcon={<Plus className="size-3.5" />}
          >
            Add Project
          </Button>
        }
      />

      <AdminAlert
        type={feedback.type}
        message={feedback.message}
        onDismiss={() => setFeedback({ type: 'info', message: '' })}
      />

      {form ? (
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-2xl border border-lavender/80 bg-cream-muted/45 p-4 sm:p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-deep-purple">
              {form.id ? `Edit Project: ${form.title}` : 'New Project'}
            </h2>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setForm(null)}
            >
              Cancel
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <TextField
              id="proj-title"
              label="Title"
              required
              value={form.title}
              onChange={(v) =>
                setForm((p) => ({
                  ...p,
                  title: v,
                  slug: p.id ? p.slug : normalizeSlug(v),
                  preview_type: p.preview_type || normalizeSlug(v),
                }))
              }
            />
            <TextField
              id="proj-slug"
              label="Slug"
              required
              value={form.slug}
              onChange={(v) => setForm((p) => ({ ...p, slug: v }))}
              helper="Lowercase letters, numbers, and hyphens."
            />
            <SelectField
              id="proj-type"
              label="Project Type"
              value={form.project_type}
              onChange={(v) => setForm((p) => ({ ...p, project_type: v }))}
              options={TYPE_OPTIONS}
            />
            <TextField
              id="proj-category"
              label="Category"
              required
              value={form.category}
              onChange={(v) => setForm((p) => ({ ...p, category: v }))}
              placeholder="e.g. Cybersecurity, Mobile App"
            />
            <TextField
              id="proj-ownership"
              label="Ownership Label"
              required
              value={form.ownership_label}
              onChange={(v) => setForm((p) => ({ ...p, ownership_label: v }))}
            />
            <TextField
              id="proj-platform"
              label="Platform Badge (Optional)"
              value={form.platform_badge}
              onChange={(v) => setForm((p) => ({ ...p, platform_badge: v }))}
              placeholder="e.g. Mobile App"
            />
            <TextField
              id="proj-role"
              label="Your Role"
              required
              value={form.role}
              onChange={(v) => setForm((p) => ({ ...p, role: v }))}
            />
            <SelectField
              id="proj-tone"
              label="Pastel Tone"
              value={form.tone}
              onChange={(v) => setForm((p) => ({ ...p, tone: v }))}
              options={TONE_OPTIONS}
            />
            <TextField
              id="proj-preview"
              label="Preview Artwork Key"
              required
              value={form.preview_type}
              onChange={(v) => setForm((p) => ({ ...p, preview_type: v }))}
              helper="e.g. zerotrust, finance, studymate, recruitment, smartnest, fixit, shakya"
            />
            <TextField
              id="proj-img-key"
              label="Local Image Key (Optional)"
              value={form.image_key}
              onChange={(v) => setForm((p) => ({ ...p, image_key: v }))}
              placeholder="zerotrust / finance / studymate"
            />
            <TextField
              id="proj-img-url"
              label="Image URL (HTTPS, Optional)"
              value={form.image_url}
              onChange={(v) => setForm((p) => ({ ...p, image_url: v }))}
              placeholder="https://..."
            />
            <TextField
              id="proj-gh"
              label="GitHub URL (HTTPS, Optional)"
              value={form.github_url}
              onChange={(v) => setForm((p) => ({ ...p, github_url: v }))}
              placeholder="https://github.com/..."
            />
            <TextField
              id="proj-sec-gh"
              label="Secondary GitHub URL (Optional)"
              value={form.secondary_github_url}
              onChange={(v) => setForm((p) => ({ ...p, secondary_github_url: v }))}
              placeholder="https://github.com/..."
            />
            <TextField
              id="proj-sec-gh-label"
              label="Secondary GitHub Label (Optional)"
              value={form.secondary_github_label}
              onChange={(v) =>
                setForm((p) => ({ ...p, secondary_github_label: v }))
              }
              placeholder="e.g. Web Repo"
            />
            <TextField
              id="proj-live"
              label="Live Demo URL (HTTPS, Optional)"
              value={form.live_url}
              onChange={(v) => setForm((p) => ({ ...p, live_url: v }))}
              placeholder="https://..."
            />
            <div className="grid grid-cols-2 gap-2.5">
              <TextField
                id="proj-order"
                label="Display Order"
                type="number"
                value={form.display_order}
                onChange={(v) => setForm((p) => ({ ...p, display_order: v }))}
              />
              <TextField
                id="proj-hero-order"
                label="Hero Order"
                type="number"
                value={form.hero_order}
                onChange={(v) => setForm((p) => ({ ...p, hero_order: v }))}
              />
            </div>
          </div>

          <TextAreaField
            id="proj-desc"
            label="Short Description"
            required
            rows={2}
            value={form.description}
            onChange={(v) => setForm((p) => ({ ...p, description: v }))}
          />

          {/* Nested Project Technologies Editor */}
          <div className="space-y-2 rounded-xl border border-deep-purple/12 bg-cream p-3.5">
            <span className="block font-mono text-[0.68rem] font-semibold uppercase tracking-wider text-ink-subtle">
              Project Technologies ({techTags.length})
            </span>
            <div className="flex flex-wrap gap-1.5">
              {techTags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 rounded-full border border-lavender bg-lavender-soft px-2.5 py-1 font-mono text-xs font-medium text-deep-purple"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() =>
                      setTechTags((prev) => prev.filter((t) => t !== tag))
                    }
                    aria-label={`Remove ${tag}`}
                    className="rounded-full p-0.5 hover:bg-deep-purple/15 cursor-pointer"
                  >
                    <X className="size-3" />
                  </button>
                </span>
              ))}
              {techTags.length === 0 ? (
                <span className="text-xs text-ink-subtle">No technology tags yet.</span>
              ) : null}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newTagInput}
                onChange={(e) => setNewTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addTechTag()
                  }
                }}
                placeholder="Add technology (e.g. React Native, Spring Boot)..."
                className="flex-1 rounded-xl border border-deep-purple/15 bg-cream-muted/55 px-3 py-1.5 text-xs sm:text-sm text-deep-purple"
              />
              <Button
                type="button"
                variant="soft"
                size="sm"
                onClick={addTechTag}
                leftIcon={<Plus className="size-3.5" />}
              >
                Add Tag
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <ToggleField
              id="proj-pub"
              label="Published"
              checked={form.is_published}
              onChange={(v) => setForm((p) => ({ ...p, is_published: v }))}
            />
            <ToggleField
              id="proj-hero"
              label="Show in Hero"
              checked={form.show_in_hero}
              onChange={(v) => setForm((p) => ({ ...p, show_in_hero: v }))}
            />
            <ToggleField
              id="proj-private"
              label="Private Repo Note"
              checked={form.repo_private_note}
              onChange={(v) => setForm((p) => ({ ...p, repo_private_note: v }))}
            />
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={saving}
              onClick={() => setForm(null)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={saving}
              leftIcon={<Save className="size-3.5" />}
            >
              {saving ? 'Saving...' : 'Save Project'}
            </Button>
          </div>
        </form>
      ) : null}

      {loading ? (
        <AdminSpinner label="Loading projects..." />
      ) : projects.length === 0 ? (
        <p className="py-8 text-center text-sm text-ink-muted">
          No projects found. Click &ldquo;Add Project&rdquo; to create one.
        </p>
      ) : (
        <div className="space-y-2.5">
          {projects.map((project) => (
            <div
              key={project.id}
              className="flex flex-col gap-3 rounded-2xl border border-deep-purple/12 bg-cream-muted/45 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-display text-sm sm:text-base font-bold text-deep-purple">
                    {project.title}
                  </span>
                  <Badge tone={project.project_type === 'individual' ? 'lavender' : 'sky'} size="sm" mono>
                    {project.project_type}
                  </Badge>
                  <Badge tone={project.is_published ? 'sky' : 'pink'} size="sm" mono>
                    {project.is_published ? 'Published' : 'Draft'}
                  </Badge>
                  {project.show_in_hero ? (
                    <Badge tone="butter" size="sm" mono icon={<Star className="size-3" />}>
                      Hero #{project.hero_order}
                    </Badge>
                  ) : null}
                </div>
                <p className="text-xs text-ink-muted line-clamp-2">
                  {project.description}
                </p>
                <div className="flex flex-wrap items-center gap-1">
                  {(project.technologies ?? []).map((t) => (
                    <Badge key={t.id} tone="neutral" size="sm" mono>
                      {t.name}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => openEdit(project)}
                  leftIcon={<Edit3 className="size-3.5" />}
                >
                  Edit
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setConfirmDelete(project)}
                  leftIcon={<Trash2 className="size-3.5 text-[#BE185D]" />}
                >
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title="Delete Project?"
        message={`Permanently delete "${confirmDelete?.title}" and all its associated technology tags?`}
        confirmLabel="Delete Project"
        danger
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  )
}

export default ProjectsPanel
