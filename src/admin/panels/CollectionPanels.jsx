import { useCallback, useEffect, useState } from 'react'
import { Edit3, Plus, Save, Trash2 } from 'lucide-react'
import { Badge, Button } from '../../components/ui/index.js'
import {
  ALLOWED_TONES,
  deleteAdminActivity,
  deleteAdminCareerInterest,
  deleteAdminCertification,
  deleteAdminEducation,
  deleteAdminSocialLink,
  fetchAdminActivities,
  fetchAdminCareerInterests,
  fetchAdminCertifications,
  fetchAdminEducation,
  fetchAdminSocialLinks,
  normalizeSlug,
  saveAdminActivity,
  saveAdminCareerInterest,
  saveAdminCertification,
  saveAdminEducation,
  saveAdminSocialLink,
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

function useCrudCollection({ fetchFn, saveFn, deleteFn, itemLabel }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [feedback, setFeedback] = useState({ type: 'info', message: '' })
  const [form, setForm] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    const res = await fetchFn()
    if (res.error) {
      setFeedback({ type: 'error', message: res.error.message })
    } else {
      setItems(res.data ?? [])
    }
    setLoading(false)
  }, [fetchFn])

  useEffect(() => {
    let active = true
    fetchFn().then((res) => {
      if (!active) return
      if (res.error) {
        setFeedback({ type: 'error', message: res.error.message })
      } else {
        setItems(res.data ?? [])
      }
      setLoading(false)
    })
    return () => {
      active = false
    }
  }, [fetchFn])

  const handleSave = async (e, payloadOverride) => {
    e.preventDefault()
    setSaving(true)
    setFeedback({ type: 'info', message: '' })
    const { error } = await saveFn(payloadOverride ?? form)
    setSaving(false)
    if (error) {
      setFeedback({ type: 'error', message: error.message })
      return
    }
    setForm(null)
    setFeedback({ type: 'success', message: `${itemLabel} saved.` })
    await load()
  }

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return
    setDeleting(true)
    const { error } = await deleteFn(confirmDelete.id)
    setDeleting(false)
    setConfirmDelete(null)
    if (error) {
      setFeedback({ type: 'error', message: error.message })
      return
    }
    setFeedback({ type: 'success', message: `${itemLabel} deleted.` })
    await load()
  }

  return {
    items,
    loading,
    saving,
    deleting,
    feedback,
    setFeedback,
    form,
    setForm,
    confirmDelete,
    setConfirmDelete,
    handleSave,
    handleConfirmDelete,
  }
}

// =============================================================================
// Education Panel
// =============================================================================
export function EducationPanel() {
  const crud = useCrudCollection({
    fetchFn: fetchAdminEducation,
    saveFn: saveAdminEducation,
    deleteFn: deleteAdminEducation,
    itemLabel: 'Education record',
  })

  return (
    <div className="space-y-5">
      <AdminPanelHeader
        title="Education"
        description="Manage academic qualifications and institution logos."
        actions={
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() =>
              crud.setForm({
                id: null,
                slug: '',
                monogram: '',
                degree: '',
                institution: '',
                status: 'Undergraduate',
                logo_key: '',
                logo_url: '',
                tone: 'lavender',
                display_order: crud.items.length + 1,
                is_published: true,
              })
            }
            leftIcon={<Plus className="size-3.5" />}
          >
            Add Education
          </Button>
        }
      />

      <AdminAlert
        type={crud.feedback.type}
        message={crud.feedback.message}
        onDismiss={() => crud.setFeedback({ type: 'info', message: '' })}
      />

      {crud.form ? (
        <form
          onSubmit={crud.handleSave}
          className="space-y-3.5 rounded-2xl border border-lavender/80 bg-cream-muted/45 p-4"
        >
          <h2 className="font-display text-base font-bold text-deep-purple">
            {crud.form.id ? 'Edit Education' : 'New Education'}
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <TextField
              id="edu-degree"
              label="Degree / Qualification"
              required
              value={crud.form.degree}
              onChange={(v) => crud.setForm((f) => ({ ...f, degree: v }))}
            />
            <TextField
              id="edu-inst"
              label="Institution"
              required
              value={crud.form.institution}
              onChange={(v) =>
                crud.setForm((f) => ({
                  ...f,
                  institution: v,
                  slug: f.id ? f.slug : normalizeSlug(v),
                }))
              }
            />
            <TextField
              id="edu-slug"
              label="Slug"
              required
              value={crud.form.slug}
              onChange={(v) => crud.setForm((f) => ({ ...f, slug: v }))}
            />
            <TextField
              id="edu-mono"
              label="Monogram"
              required
              value={crud.form.monogram}
              onChange={(v) => crud.setForm((f) => ({ ...f, monogram: v }))}
              placeholder="e.g. NSBM, IMS"
            />
            <TextField
              id="edu-status"
              label="Status"
              required
              value={crud.form.status}
              onChange={(v) => crud.setForm((f) => ({ ...f, status: v }))}
              placeholder="Undergraduate / Completed"
            />
            <TextField
              id="edu-key"
              label="Local Logo Key (Optional)"
              value={crud.form.logo_key}
              onChange={(v) => crud.setForm((f) => ({ ...f, logo_key: v }))}
              placeholder="nsbm / ims"
            />
            <TextField
              id="edu-url"
              label="Logo URL (HTTPS, Optional)"
              value={crud.form.logo_url}
              onChange={(v) => crud.setForm((f) => ({ ...f, logo_url: v }))}
              placeholder="https://..."
            />
            <div className="grid grid-cols-2 gap-2.5">
              <SelectField
                id="edu-tone"
                label="Tone"
                value={crud.form.tone}
                onChange={(v) => crud.setForm((f) => ({ ...f, tone: v }))}
                options={TONE_OPTIONS}
              />
              <TextField
                id="edu-order"
                label="Order"
                type="number"
                value={crud.form.display_order}
                onChange={(v) => crud.setForm((f) => ({ ...f, display_order: v }))}
              />
            </div>
          </div>
          <ToggleField
            id="edu-pub"
            label="Published"
            checked={crud.form.is_published}
            onChange={(v) => crud.setForm((f) => ({ ...f, is_published: v }))}
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={crud.saving}
              onClick={() => crud.setForm(null)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={crud.saving}
              leftIcon={<Save className="size-3.5" />}
            >
              {crud.saving ? 'Saving...' : 'Save Education'}
            </Button>
          </div>
        </form>
      ) : null}

      {crud.loading ? (
        <AdminSpinner label="Loading education records..." />
      ) : crud.items.length === 0 ? (
        <p className="py-8 text-center text-sm text-ink-muted">No education records yet.</p>
      ) : (
        <div className="space-y-2.5">
          {crud.items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-3 rounded-2xl border border-deep-purple/12 bg-cream-muted/45 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-sm font-bold text-deep-purple">
                    {item.degree}
                  </span>
                  <Badge tone={item.tone} size="sm" mono>
                    {item.status}
                  </Badge>
                  <Badge tone={item.is_published ? 'sky' : 'pink'} size="sm" mono>
                    {item.is_published ? 'Published' : 'Draft'}
                  </Badge>
                </div>
                <p className="text-xs text-ink-muted">
                  {item.institution} ({item.monogram})
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    crud.setForm({
                      ...item,
                      logo_key: item.logo_key ?? '',
                      logo_url: item.logo_url ?? '',
                    })
                  }
                  leftIcon={<Edit3 className="size-3.5" />}
                >
                  Edit
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => crud.setConfirmDelete(item)}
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
        open={Boolean(crud.confirmDelete)}
        title="Delete Education Record?"
        message={`Permanently delete "${crud.confirmDelete?.degree}"?`}
        confirmLabel="Delete"
        danger
        busy={crud.deleting}
        onConfirm={crud.handleConfirmDelete}
        onCancel={() => crud.setConfirmDelete(null)}
      />
    </div>
  )
}

// =============================================================================
// Certifications Panel
// =============================================================================
const CERT_ICON_OPTIONS = [
  { value: 'ml', label: 'Machine Learning (ml)' },
  { value: 'ai', label: 'Artificial Intelligence (ai)' },
  { value: 'python', label: 'Python (python)' },
  { value: 'dataviz', label: 'Data Visualization (dataviz)' },
  { value: 'webdesign', label: 'Web Design (webdesign)' },
  { value: 'pm', label: 'Project Management (pm)' },
]

export function CertificationsPanel() {
  const crud = useCrudCollection({
    fetchFn: fetchAdminCertifications,
    saveFn: saveAdminCertification,
    deleteFn: deleteAdminCertification,
    itemLabel: 'Certification',
  })

  return (
    <div className="space-y-5">
      <AdminPanelHeader
        title="Certifications & Courses"
        description="Manage courses, issuing organizations, icons, and optional credential URLs."
        actions={
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() =>
              crud.setForm({
                id: null,
                slug: '',
                title: '',
                issuer: '',
                icon_type: 'ml',
                tone: 'lavender',
                credential_url: '',
                certificate_image_url: '',
                display_order: crud.items.length + 1,
                is_published: true,
              })
            }
            leftIcon={<Plus className="size-3.5" />}
          >
            Add Certification
          </Button>
        }
      />

      <AdminAlert
        type={crud.feedback.type}
        message={crud.feedback.message}
        onDismiss={() => crud.setFeedback({ type: 'info', message: '' })}
      />

      {crud.form ? (
        <form
          onSubmit={crud.handleSave}
          className="space-y-3.5 rounded-2xl border border-lavender/80 bg-cream-muted/45 p-4"
        >
          <h2 className="font-display text-base font-bold text-deep-purple">
            {crud.form.id ? 'Edit Certification' : 'New Certification'}
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <TextField
              id="cert-title"
              label="Course / Certificate Title"
              required
              value={crud.form.title}
              onChange={(v) =>
                crud.setForm((f) => ({
                  ...f,
                  title: v,
                  slug: f.id ? f.slug : normalizeSlug(v),
                }))
              }
            />
            <TextField
              id="cert-slug"
              label="Slug"
              required
              value={crud.form.slug}
              onChange={(v) => crud.setForm((f) => ({ ...f, slug: v }))}
            />
            <TextField
              id="cert-issuer"
              label="Issuing Organization"
              required
              value={crud.form.issuer}
              onChange={(v) => crud.setForm((f) => ({ ...f, issuer: v }))}
            />
            <SelectField
              id="cert-icon"
              label="Course Icon"
              value={crud.form.icon_type}
              onChange={(v) => crud.setForm((f) => ({ ...f, icon_type: v }))}
              options={CERT_ICON_OPTIONS}
            />
            <TextField
              id="cert-url"
              label="Credential URL (HTTPS, Optional)"
              value={crud.form.credential_url}
              onChange={(v) => crud.setForm((f) => ({ ...f, credential_url: v }))}
              placeholder="https://..."
            />
            <TextField
              id="cert-img"
              label="Certificate Image URL (HTTPS, Optional)"
              value={crud.form.certificate_image_url}
              onChange={(v) =>
                crud.setForm((f) => ({ ...f, certificate_image_url: v }))
              }
              placeholder="https://..."
            />
            <SelectField
              id="cert-tone"
              label="Tone"
              value={crud.form.tone}
              onChange={(v) => crud.setForm((f) => ({ ...f, tone: v }))}
              options={TONE_OPTIONS}
            />
            <TextField
              id="cert-order"
              label="Display Order"
              type="number"
              value={crud.form.display_order}
              onChange={(v) => crud.setForm((f) => ({ ...f, display_order: v }))}
            />
          </div>
          <ToggleField
            id="cert-pub"
            label="Published"
            checked={crud.form.is_published}
            onChange={(v) => crud.setForm((f) => ({ ...f, is_published: v }))}
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={crud.saving}
              onClick={() => crud.setForm(null)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={crud.saving}
              leftIcon={<Save className="size-3.5" />}
            >
              {crud.saving ? 'Saving...' : 'Save Certification'}
            </Button>
          </div>
        </form>
      ) : null}

      {crud.loading ? (
        <AdminSpinner label="Loading certifications..." />
      ) : crud.items.length === 0 ? (
        <p className="py-8 text-center text-sm text-ink-muted">No certifications yet.</p>
      ) : (
        <div className="space-y-2.5">
          {crud.items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-3 rounded-2xl border border-deep-purple/12 bg-cream-muted/45 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-sm font-bold text-deep-purple">
                    {item.title}
                  </span>
                  <Badge tone={item.tone} size="sm" mono>
                    {item.icon_type}
                  </Badge>
                  <Badge tone={item.is_published ? 'sky' : 'pink'} size="sm" mono>
                    {item.is_published ? 'Published' : 'Draft'}
                  </Badge>
                </div>
                <p className="text-xs text-ink-muted">{item.issuer}</p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    crud.setForm({
                      ...item,
                      credential_url: item.credential_url ?? '',
                      certificate_image_url: item.certificate_image_url ?? '',
                    })
                  }
                  leftIcon={<Edit3 className="size-3.5" />}
                >
                  Edit
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => crud.setConfirmDelete(item)}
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
        open={Boolean(crud.confirmDelete)}
        title="Delete Certification?"
        message={`Permanently delete "${crud.confirmDelete?.title}"?`}
        confirmLabel="Delete"
        danger
        busy={crud.deleting}
        onConfirm={crud.handleConfirmDelete}
        onCancel={() => crud.setConfirmDelete(null)}
      />
    </div>
  )
}

// =============================================================================
// Career Interests Panel
// =============================================================================
const INTEREST_ICON_OPTIONS = [
  { value: 'devops', label: 'DevOps (devops)' },
  { value: 'fullstack', label: 'Full Stack (fullstack)' },
  { value: 'qa', label: 'QA Testing (qa)' },
  { value: 'cybersecurity', label: 'Cybersecurity (cybersecurity)' },
  { value: 'uiux', label: 'UI/UX Design (uiux)' },
  { value: 'aiml', label: 'AI / ML (aiml)' },
  { value: 'cloud', label: 'Cloud Infra (cloud)' },
]

export function InterestsPanel() {
  const crud = useCrudCollection({
    fetchFn: fetchAdminCareerInterests,
    saveFn: saveAdminCareerInterest,
    deleteFn: deleteAdminCareerInterest,
    itemLabel: 'Career interest',
  })

  return (
    <div className="space-y-5">
      <AdminPanelHeader
        title="Career Interests"
        description={`Manage items shown in the "What I'm Exploring" Bento mosaic.`}
        actions={
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() =>
              crud.setForm({
                id: null,
                slug: '',
                title: '',
                note: '',
                icon_key: 'devops',
                tone: 'sky',
                display_order: crud.items.length + 1,
                is_published: true,
              })
            }
            leftIcon={<Plus className="size-3.5" />}
          >
            Add Interest
          </Button>
        }
      />

      <AdminAlert
        type={crud.feedback.type}
        message={crud.feedback.message}
        onDismiss={() => crud.setFeedback({ type: 'info', message: '' })}
      />

      {crud.form ? (
        <form
          onSubmit={crud.handleSave}
          className="space-y-3.5 rounded-2xl border border-lavender/80 bg-cream-muted/45 p-4"
        >
          <h2 className="font-display text-base font-bold text-deep-purple">
            {crud.form.id ? 'Edit Career Interest' : 'New Career Interest'}
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <TextField
              id="int-title"
              label="Title"
              required
              value={crud.form.title}
              onChange={(v) =>
                crud.setForm((f) => ({
                  ...f,
                  title: v,
                  slug: f.id ? f.slug : normalizeSlug(v),
                }))
              }
            />
            <TextField
              id="int-slug"
              label="Slug"
              required
              value={crud.form.slug}
              onChange={(v) => crud.setForm((f) => ({ ...f, slug: v }))}
            />
            <SelectField
              id="int-icon"
              label="Icon"
              value={crud.form.icon_key}
              onChange={(v) => crud.setForm((f) => ({ ...f, icon_key: v }))}
              options={INTEREST_ICON_OPTIONS}
            />
            <div className="grid grid-cols-2 gap-2.5">
              <SelectField
                id="int-tone"
                label="Tone"
                value={crud.form.tone}
                onChange={(v) => crud.setForm((f) => ({ ...f, tone: v }))}
                options={TONE_OPTIONS}
              />
              <TextField
                id="int-order"
                label="Order"
                type="number"
                value={crud.form.display_order}
                onChange={(v) => crud.setForm((f) => ({ ...f, display_order: v }))}
              />
            </div>
          </div>
          <TextAreaField
            id="int-note"
            label="Short Note"
            required
            rows={2}
            value={crud.form.note}
            onChange={(v) => crud.setForm((f) => ({ ...f, note: v }))}
          />
          <ToggleField
            id="int-pub"
            label="Published"
            checked={crud.form.is_published}
            onChange={(v) => crud.setForm((f) => ({ ...f, is_published: v }))}
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={crud.saving}
              onClick={() => crud.setForm(null)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={crud.saving}
              leftIcon={<Save className="size-3.5" />}
            >
              {crud.saving ? 'Saving...' : 'Save Interest'}
            </Button>
          </div>
        </form>
      ) : null}

      {crud.loading ? (
        <AdminSpinner label="Loading career interests..." />
      ) : crud.items.length === 0 ? (
        <p className="py-8 text-center text-sm text-ink-muted">No career interests yet.</p>
      ) : (
        <div className="space-y-2.5">
          {crud.items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-3 rounded-2xl border border-deep-purple/12 bg-cream-muted/45 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-sm font-bold text-deep-purple">
                    {item.title}
                  </span>
                  <Badge tone={item.tone} size="sm" mono>
                    #{item.display_order}
                  </Badge>
                  <Badge tone={item.is_published ? 'sky' : 'pink'} size="sm" mono>
                    {item.is_published ? 'Published' : 'Draft'}
                  </Badge>
                </div>
                <p className="text-xs text-ink-muted">{item.note}</p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => crud.setForm({ ...item })}
                  leftIcon={<Edit3 className="size-3.5" />}
                >
                  Edit
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => crud.setConfirmDelete(item)}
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
        open={Boolean(crud.confirmDelete)}
        title="Delete Career Interest?"
        message={`Permanently delete "${crud.confirmDelete?.title}"?`}
        confirmLabel="Delete"
        danger
        busy={crud.deleting}
        onConfirm={crud.handleConfirmDelete}
        onCancel={() => crud.setConfirmDelete(null)}
      />
    </div>
  )
}

// =============================================================================
// Activities Panel ("Beyond the Classroom")
// =============================================================================
export function ActivitiesPanel() {
  const crud = useCrudCollection({
    fetchFn: fetchAdminActivities,
    saveFn: saveAdminActivity,
    deleteFn: deleteAdminActivity,
    itemLabel: 'Activity',
  })

  return (
    <div className="space-y-5">
      <AdminPanelHeader
        title="Beyond the Classroom"
        description="Manage student associations, volunteering, logos, and activity tags."
        actions={
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() =>
              crud.setForm({
                id: null,
                slug: '',
                title: '',
                role: '',
                note: '',
                logo_key: '',
                logo_url: '',
                logo_alt: '',
                tags: '',
                tone: 'lavender',
                display_order: crud.items.length + 1,
                is_published: true,
              })
            }
            leftIcon={<Plus className="size-3.5" />}
          >
            Add Activity
          </Button>
        }
      />

      <AdminAlert
        type={crud.feedback.type}
        message={crud.feedback.message}
        onDismiss={() => crud.setFeedback({ type: 'info', message: '' })}
      />

      {crud.form ? (
        <form
          onSubmit={crud.handleSave}
          className="space-y-3.5 rounded-2xl border border-lavender/80 bg-cream-muted/45 p-4"
        >
          <h2 className="font-display text-base font-bold text-deep-purple">
            {crud.form.id ? 'Edit Activity' : 'New Activity'}
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <TextField
              id="act-title"
              label="Organization / Title"
              required
              value={crud.form.title}
              onChange={(v) =>
                crud.setForm((f) => ({
                  ...f,
                  title: v,
                  slug: f.id ? f.slug : normalizeSlug(v),
                }))
              }
            />
            <TextField
              id="act-slug"
              label="Slug"
              required
              value={crud.form.slug}
              onChange={(v) => crud.setForm((f) => ({ ...f, slug: v }))}
            />
            <TextField
              id="act-role"
              label="Role"
              required
              value={crud.form.role}
              onChange={(v) => crud.setForm((f) => ({ ...f, role: v }))}
              placeholder="Member / Volunteer"
            />
            <TextField
              id="act-tags"
              label="Tags (Comma-separated)"
              value={crud.form.tags}
              onChange={(v) => crud.setForm((f) => ({ ...f, tags: v }))}
              placeholder="AI Community, Teamwork"
            />
            <TextField
              id="act-key"
              label="Local Logo Key (Optional)"
              value={crud.form.logo_key}
              onChange={(v) => crud.setForm((f) => ({ ...f, logo_key: v }))}
              placeholder="naia / ieee"
            />
            <TextField
              id="act-url"
              label="Logo URL (HTTPS, Optional)"
              value={crud.form.logo_url}
              onChange={(v) => crud.setForm((f) => ({ ...f, logo_url: v }))}
              placeholder="https://..."
            />
            <TextField
              id="act-alt"
              label="Logo Alt Text (Optional)"
              value={crud.form.logo_alt}
              onChange={(v) => crud.setForm((f) => ({ ...f, logo_alt: v }))}
            />
            <div className="grid grid-cols-2 gap-2.5">
              <SelectField
                id="act-tone"
                label="Tone"
                value={crud.form.tone}
                onChange={(v) => crud.setForm((f) => ({ ...f, tone: v }))}
                options={TONE_OPTIONS}
              />
              <TextField
                id="act-order"
                label="Order"
                type="number"
                value={crud.form.display_order}
                onChange={(v) => crud.setForm((f) => ({ ...f, display_order: v }))}
              />
            </div>
          </div>
          <TextAreaField
            id="act-note"
            label="Short Description"
            required
            rows={2}
            value={crud.form.note}
            onChange={(v) => crud.setForm((f) => ({ ...f, note: v }))}
          />
          <ToggleField
            id="act-pub"
            label="Published"
            checked={crud.form.is_published}
            onChange={(v) => crud.setForm((f) => ({ ...f, is_published: v }))}
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={crud.saving}
              onClick={() => crud.setForm(null)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={crud.saving}
              leftIcon={<Save className="size-3.5" />}
            >
              {crud.saving ? 'Saving...' : 'Save Activity'}
            </Button>
          </div>
        </form>
      ) : null}

      {crud.loading ? (
        <AdminSpinner label="Loading activities..." />
      ) : crud.items.length === 0 ? (
        <p className="py-8 text-center text-sm text-ink-muted">No activities yet.</p>
      ) : (
        <div className="space-y-2.5">
          {crud.items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-3 rounded-2xl border border-deep-purple/12 bg-cream-muted/45 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-sm font-bold text-deep-purple">
                    {item.title}
                  </span>
                  <Badge tone={item.tone} size="sm" mono>
                    {item.role}
                  </Badge>
                  <Badge tone={item.is_published ? 'sky' : 'pink'} size="sm" mono>
                    {item.is_published ? 'Published' : 'Draft'}
                  </Badge>
                </div>
                <p className="text-xs text-ink-muted">{item.note}</p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    crud.setForm({
                      ...item,
                      logo_key: item.logo_key ?? '',
                      logo_url: item.logo_url ?? '',
                      logo_alt: item.logo_alt ?? '',
                      tags: Array.isArray(item.tags) ? item.tags.join(', ') : '',
                    })
                  }
                  leftIcon={<Edit3 className="size-3.5" />}
                >
                  Edit
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => crud.setConfirmDelete(item)}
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
        open={Boolean(crud.confirmDelete)}
        title="Delete Activity?"
        message={`Permanently delete "${crud.confirmDelete?.title}"?`}
        confirmLabel="Delete"
        danger
        busy={crud.deleting}
        onConfirm={crud.handleConfirmDelete}
        onCancel={() => crud.setConfirmDelete(null)}
      />
    </div>
  )
}

// =============================================================================
// Social Links Panel
// =============================================================================
export function SocialLinksPanel() {
  const [links, setLinks] = useState([])
  const [primaryProfileId, setPrimaryProfileId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [feedback, setFeedback] = useState({ type: 'info', message: '' })
  const [form, setForm] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    const { data, error } = await fetchAdminSocialLinks()
    if (error) {
      setFeedback({ type: 'error', message: error.message })
    } else {
      setLinks(data.links ?? [])
      setPrimaryProfileId(data.primaryProfileId ?? null)
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    let active = true
    fetchAdminSocialLinks().then(({ data, error }) => {
      if (!active) return
      if (error) {
        setFeedback({ type: 'error', message: error.message })
      } else {
        setLinks(data.links ?? [])
        setPrimaryProfileId(data.primaryProfileId ?? null)
      }
      setLoading(false)
    })
    return () => {
      active = false
    }
  }, [])

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setFeedback({ type: 'info', message: '' })
    const { error } = await saveAdminSocialLink({
      ...form,
      profile_id: form.profile_id || primaryProfileId,
    })
    setSaving(false)
    if (error) {
      setFeedback({ type: 'error', message: error.message })
      return
    }
    setForm(null)
    setFeedback({ type: 'success', message: 'Social link saved.' })
    await load()
  }

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return
    setDeleting(true)
    const { error } = await deleteAdminSocialLink(confirmDelete.id)
    setDeleting(false)
    setConfirmDelete(null)
    if (error) {
      setFeedback({ type: 'error', message: error.message })
      return
    }
    setFeedback({ type: 'success', message: 'Social link deleted.' })
    await load()
  }

  return (
    <div className="space-y-5">
      <AdminPanelHeader
        title="Social Links"
        description="Manage GitHub, LinkedIn, Email, and other public profile links."
        actions={
          <Button
            type="button"
            variant="primary"
            size="sm"
            disabled={!primaryProfileId}
            onClick={() =>
              setForm({
                id: null,
                profile_id: primaryProfileId,
                slug: '',
                platform: '',
                label: '',
                handle: '',
                url: '',
                icon_key: 'globe',
                tone: 'lavender',
                display_order: links.length + 1,
                is_published: true,
              })
            }
            leftIcon={<Plus className="size-3.5" />}
          >
            Add Social Link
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
          className="space-y-3.5 rounded-2xl border border-lavender/80 bg-cream-muted/45 p-4"
        >
          <h2 className="font-display text-base font-bold text-deep-purple">
            {form.id ? `Edit Link: ${form.platform}` : 'New Social Link'}
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <TextField
              id="soc-platform"
              label="Platform"
              required
              value={form.platform}
              onChange={(v) =>
                setForm((f) => ({
                  ...f,
                  platform: v,
                  label: f.label || v,
                  slug: f.id ? f.slug : normalizeSlug(v),
                }))
              }
              placeholder="GitHub, LinkedIn, Email"
            />
            <TextField
              id="soc-slug"
              label="Slug"
              required
              value={form.slug}
              onChange={(v) => setForm((f) => ({ ...f, slug: v }))}
              helper="Use github, linkedin, or email for primary slots."
            />
            <TextField
              id="soc-label"
              label="Display Label"
              required
              value={form.label}
              onChange={(v) => setForm((f) => ({ ...f, label: v }))}
            />
            <TextField
              id="soc-handle"
              label="Handle (Optional)"
              value={form.handle}
              onChange={(v) => setForm((f) => ({ ...f, handle: v }))}
              placeholder="@Ashi0411"
            />
            <TextField
              id="soc-url"
              label="URL (https:// or mailto:)"
              required
              value={form.url}
              onChange={(v) => setForm((f) => ({ ...f, url: v }))}
              placeholder="https://... or mailto:..."
            />
            <TextField
              id="soc-icon"
              label="Icon Key"
              required
              value={form.icon_key}
              onChange={(v) => setForm((f) => ({ ...f, icon_key: v }))}
              placeholder="github, linkedin, mail"
            />
            <SelectField
              id="soc-tone"
              label="Tone"
              value={form.tone}
              onChange={(v) => setForm((f) => ({ ...f, tone: v }))}
              options={TONE_OPTIONS}
            />
            <TextField
              id="soc-order"
              label="Display Order"
              type="number"
              value={form.display_order}
              onChange={(v) => setForm((f) => ({ ...f, display_order: v }))}
            />
          </div>
          <ToggleField
            id="soc-pub"
            label="Published"
            checked={form.is_published}
            onChange={(v) => setForm((f) => ({ ...f, is_published: v }))}
          />
          <div className="flex justify-end gap-2">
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
              {saving ? 'Saving...' : 'Save Social Link'}
            </Button>
          </div>
        </form>
      ) : null}

      {loading ? (
        <AdminSpinner label="Loading social links..." />
      ) : links.length === 0 ? (
        <p className="py-8 text-center text-sm text-ink-muted">No social links yet.</p>
      ) : (
        <div className="space-y-2.5">
          {links.map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-3 rounded-2xl border border-deep-purple/12 bg-cream-muted/45 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-sm font-bold text-deep-purple">
                    {item.platform}
                  </span>
                  {item.handle ? (
                    <Badge tone={item.tone} size="sm" mono>
                      {item.handle}
                    </Badge>
                  ) : null}
                  <Badge tone={item.is_published ? 'sky' : 'pink'} size="sm" mono>
                    {item.is_published ? 'Published' : 'Draft'}
                  </Badge>
                </div>
                <p className="truncate font-mono text-xs text-ink-muted">{item.url}</p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    setForm({
                      ...item,
                      handle: item.handle ?? '',
                    })
                  }
                  leftIcon={<Edit3 className="size-3.5" />}
                >
                  Edit
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setConfirmDelete(item)}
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
        title="Delete Social Link?"
        message={`Permanently delete "${confirmDelete?.platform}"?`}
        confirmLabel="Delete"
        danger
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  )
}
