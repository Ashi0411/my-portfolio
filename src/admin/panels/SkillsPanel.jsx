import { useCallback, useEffect, useState } from 'react'
import { Edit3, Plus, Save, Trash2 } from 'lucide-react'
import { Badge, Button } from '../../components/ui/index.js'
import {
  ALLOWED_TONES,
  deleteAdminSkill,
  deleteAdminSkillCategory,
  fetchAdminSkills,
  normalizeSlug,
  saveAdminSkill,
  saveAdminSkillCategory,
} from '../../services/adminService.js'
import {
  AdminAlert,
  AdminPanelHeader,
  AdminSpinner,
  ConfirmDialog,
  SelectField,
  TextField,
  ToggleField,
} from '../components/AdminPrimitives.jsx'

const TONE_OPTIONS = ALLOWED_TONES.map((t) => ({ value: t, label: t }))

function SkillsPanel() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [feedback, setFeedback] = useState({ type: 'info', message: '' })

  const [catForm, setCatForm] = useState(null)
  const [skillForm, setSkillForm] = useState(null)
  const [confirmTarget, setConfirmTarget] = useState(null) // { kind: 'category'|'skill', item }

  const load = useCallback(async () => {
    setLoading(true)
    const { data, error } = await fetchAdminSkills()
    if (error) {
      setFeedback({ type: 'error', message: error.message })
    } else {
      setCategories(data ?? [])
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    let active = true
    fetchAdminSkills().then(({ data, error }) => {
      if (!active) return
      if (error) {
        setFeedback({ type: 'error', message: error.message })
      } else {
        setCategories(data ?? [])
      }
      setLoading(false)
    })
    return () => {
      active = false
    }
  }, [])

  const handleSaveCategory = async (e) => {
    e.preventDefault()
    setSaving(true)
    setFeedback({ type: 'info', message: '' })
    const { error } = await saveAdminSkillCategory(catForm)
    setSaving(false)
    if (error) {
      setFeedback({ type: 'error', message: error.message })
      return
    }
    setCatForm(null)
    setFeedback({ type: 'success', message: 'Skill category saved.' })
    await load()
  }

  const handleSaveSkill = async (e) => {
    e.preventDefault()
    setSaving(true)
    setFeedback({ type: 'info', message: '' })
    const { error } = await saveAdminSkill(skillForm)
    setSaving(false)
    if (error) {
      setFeedback({ type: 'error', message: error.message })
      return
    }
    setSkillForm(null)
    setFeedback({ type: 'success', message: 'Skill saved.' })
    await load()
  }

  const handleConfirmDelete = async () => {
    if (!confirmTarget) return
    setDeleting(true)
    const res =
      confirmTarget.kind === 'category'
        ? await deleteAdminSkillCategory(confirmTarget.item.id)
        : await deleteAdminSkill(confirmTarget.item.id)
    setDeleting(false)
    setConfirmTarget(null)
    if (res.error) {
      setFeedback({ type: 'error', message: res.error.message })
      return
    }
    setFeedback({
      type: 'success',
      message: `Deleted ${confirmTarget.kind === 'category' ? confirmTarget.item.title : confirmTarget.item.name}.`,
    })
    await load()
  }

  return (
    <div className="space-y-5">
      <AdminPanelHeader
        title="Skills & Categories"
        description="Organize skill categories and manage individual skills within each category."
        actions={
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => {
              setSkillForm(null)
              setCatForm({
                id: null,
                slug: '',
                title: '',
                icon_key: 'Code2',
                tone: 'lavender',
                display_order: categories.length + 1,
                is_published: true,
              })
            }}
            leftIcon={<Plus className="size-3.5" />}
          >
            Add Category
          </Button>
        }
      />

      <AdminAlert
        type={feedback.type}
        message={feedback.message}
        onDismiss={() => setFeedback({ type: 'info', message: '' })}
      />

      {catForm ? (
        <form
          onSubmit={handleSaveCategory}
          className="space-y-3.5 rounded-2xl border border-lavender/80 bg-cream-muted/45 p-4"
        >
          <h2 className="font-display text-base font-bold text-deep-purple">
            {catForm.id ? `Edit Category: ${catForm.title}` : 'New Skill Category'}
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <TextField
              id="cat-title"
              label="Category Title"
              required
              value={catForm.title}
              onChange={(v) =>
                setCatForm((c) => ({
                  ...c,
                  title: v,
                  slug: c.id ? c.slug : normalizeSlug(v),
                }))
              }
            />
            <TextField
              id="cat-slug"
              label="Slug"
              required
              value={catForm.slug}
              onChange={(v) => setCatForm((c) => ({ ...c, slug: v }))}
            />
            <TextField
              id="cat-icon"
              label="Icon Key"
              required
              value={catForm.icon_key}
              onChange={(v) => setCatForm((c) => ({ ...c, icon_key: v }))}
              placeholder="Code2, Layout, Database, ShieldCheck, Cloud, Wrench"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <SelectField
                id="cat-tone"
                label="Tone"
                value={catForm.tone}
                onChange={(v) => setCatForm((c) => ({ ...c, tone: v }))}
                options={TONE_OPTIONS}
              />
              <TextField
                id="cat-order"
                label="Order"
                type="number"
                value={catForm.display_order}
                onChange={(v) => setCatForm((c) => ({ ...c, display_order: v }))}
              />
            </div>
          </div>
          <ToggleField
            id="cat-pub"
            label="Published"
            checked={catForm.is_published}
            onChange={(v) => setCatForm((c) => ({ ...c, is_published: v }))}
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={saving}
              onClick={() => setCatForm(null)}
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
              {saving ? 'Saving...' : 'Save Category'}
            </Button>
          </div>
        </form>
      ) : null}

      {skillForm ? (
        <form
          onSubmit={handleSaveSkill}
          className="space-y-3.5 rounded-2xl border border-sky-blue/85 bg-sky-blue-soft/35 p-4"
        >
          <h2 className="font-display text-base font-bold text-deep-purple">
            {skillForm.id ? `Edit Skill: ${skillForm.name}` : 'Add Skill'}
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <SelectField
              id="skill-cat"
              label="Category"
              value={skillForm.category_id}
              onChange={(v) => setSkillForm((s) => ({ ...s, category_id: v }))}
              options={categories.map((c) => ({ value: c.id, label: c.title }))}
            />
            <TextField
              id="skill-name"
              label="Skill Name"
              required
              value={skillForm.name}
              onChange={(v) => setSkillForm((s) => ({ ...s, name: v }))}
            />
            <TextField
              id="skill-order"
              label="Display Order"
              type="number"
              value={skillForm.display_order}
              onChange={(v) => setSkillForm((s) => ({ ...s, display_order: v }))}
            />
          </div>
          <ToggleField
            id="skill-pub"
            label="Published"
            checked={skillForm.is_published}
            onChange={(v) => setSkillForm((s) => ({ ...s, is_published: v }))}
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={saving}
              onClick={() => setSkillForm(null)}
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
              {saving ? 'Saving...' : 'Save Skill'}
            </Button>
          </div>
        </form>
      ) : null}

      {loading ? (
        <AdminSpinner label="Loading skills and categories..." />
      ) : categories.length === 0 ? (
        <p className="py-8 text-center text-sm text-ink-muted">
          No skill categories yet.
        </p>
      ) : (
        <div className="space-y-3.5">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="space-y-3 rounded-2xl border border-deep-purple/12 bg-cream-muted/40 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-sm sm:text-base font-bold text-deep-purple">
                    {cat.title}
                  </h3>
                  <Badge tone={cat.tone} size="sm" mono>
                    {cat.slug}
                  </Badge>
                  <Badge tone={cat.is_published ? 'sky' : 'pink'} size="sm" mono>
                    {cat.is_published ? 'Published' : 'Hidden'}
                  </Badge>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <Button
                    type="button"
                    variant="soft"
                    size="sm"
                    onClick={() => {
                      setCatForm(null)
                      setSkillForm({
                        id: null,
                        category_id: cat.id,
                        name: '',
                        display_order: (cat.skills?.length ?? 0) + 1,
                        is_published: true,
                      })
                    }}
                    leftIcon={<Plus className="size-3.5" />}
                  >
                    Add Skill
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setSkillForm(null)
                      setCatForm({ ...cat })
                    }}
                    leftIcon={<Edit3 className="size-3.5" />}
                  >
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setConfirmTarget({ kind: 'category', item: cat })}
                    leftIcon={<Trash2 className="size-3.5 text-[#BE185D]" />}
                  >
                    Delete
                  </Button>
                </div>
              </div>

              {cat.skills && cat.skills.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {cat.skills.map((skill) => (
                    <div
                      key={skill.id}
                      className="inline-flex items-center gap-1.5 rounded-full border border-deep-purple/15 bg-cream px-3 py-1 text-xs"
                    >
                      <span
                        className={
                          skill.is_published
                            ? 'font-mono font-medium text-deep-purple'
                            : 'font-mono text-ink-subtle line-through'
                        }
                      >
                        {skill.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setCatForm(null)
                          setSkillForm({ ...skill })
                        }}
                        aria-label={`Edit ${skill.name}`}
                        className="rounded p-0.5 text-ink-muted hover:bg-lavender-soft hover:text-deep-purple cursor-pointer"
                      >
                        <Edit3 className="size-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmTarget({ kind: 'skill', item: skill })}
                        aria-label={`Delete ${skill.name}`}
                        className="rounded p-0.5 text-[#BE185D] hover:bg-soft-pink-soft cursor-pointer"
                      >
                        <Trash2 className="size-3" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-ink-subtle">No skills in this category yet.</p>
              )}
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        title={
          confirmTarget?.kind === 'category'
            ? 'Delete Skill Category?'
            : 'Delete Skill?'
        }
        message={
          confirmTarget?.kind === 'category'
            ? `Permanently delete "${confirmTarget.item.title}" and ALL skills inside it?`
            : `Permanently delete skill "${confirmTarget?.item?.name}"?`
        }
        confirmLabel="Delete"
        danger
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmTarget(null)}
      />
    </div>
  )
}

export default SkillsPanel
