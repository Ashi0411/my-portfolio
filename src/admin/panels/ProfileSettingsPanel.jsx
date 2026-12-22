import { useCallback, useEffect, useState } from 'react'
import { Plus, Save, Trash2 } from 'lucide-react'
import { Badge, Button } from '../../components/ui/index.js'
import {
  ALLOWED_TONES,
  deleteAdminSetting,
  fetchAdminProfileAndSettings,
  saveAdminProfile,
  saveAdminSetting,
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

function emptyProfile() {
  return {
    id: null,
    slug: 'primary',
    brand_logo: 'ashi.dev',
    display_name: '',
    short_name: '',
    hero_greeting: '',
    hero_heading_prefix: '',
    hero_heading_name: '',
    professional_title: '',
    degree: '',
    university: '',
    batch: '',
    intro: '',
    traits: [],
    email: '',
    hero_image_key: 'hero-developer',
    hero_image_url: '',
    closing_message: '',
    is_published: true,
  }
}

function ProfileSettingsPanel() {
  const [loading, setLoading] = useState(true)
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingSetting, setSavingSetting] = useState(false)
  const [feedback, setFeedback] = useState({ type: 'info', message: '' })

  const [initialProfile, setInitialProfile] = useState(emptyProfile())
  const [profile, setProfile] = useState(emptyProfile())
  const [settings, setSettings] = useState([])

  // Setting editor state
  const [editingSetting, setEditingSetting] = useState(null)
  const [settingJsonText, setSettingJsonText] = useState('')
  const [confirmDeleteSetting, setConfirmDeleteSetting] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const applyLoaded = useCallback((data, error) => {
    if (error) {
      setFeedback({ type: 'error', message: error.message })
    } else {
      const loaded = data.profile
        ? {
            ...emptyProfile(),
            ...data.profile,
            hero_image_url: data.profile.hero_image_url ?? '',
            traits: Array.isArray(data.profile.traits) ? data.profile.traits : [],
          }
        : emptyProfile()
      setProfile(loaded)
      setInitialProfile(loaded)
      setSettings(data.settings ?? [])
    }
    setLoading(false)
  }, [])

  const load = useCallback(async () => {
    setLoading(true)
    const { data, error } = await fetchAdminProfileAndSettings()
    applyLoaded(data, error)
  }, [applyLoaded])

  useEffect(() => {
    let active = true
    fetchAdminProfileAndSettings().then(({ data, error }) => {
      if (!active) return
      applyLoaded(data, error)
    })
    return () => {
      active = false
    }
  }, [applyLoaded])

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    setSavingProfile(true)
    setFeedback({ type: 'info', message: '' })
    const { data, error } = await saveAdminProfile(profile)
    setSavingProfile(false)
    if (error) {
      setFeedback({ type: 'error', message: error.message })
      return
    }
    const saved = {
      ...emptyProfile(),
      ...data,
      hero_image_url: data.hero_image_url ?? '',
      traits: Array.isArray(data.traits) ? data.traits : [],
    }
    setProfile(saved)
    setInitialProfile(saved)
    setFeedback({ type: 'success', message: 'Profile saved successfully.' })
  }

  const addTrait = () => {
    setProfile((prev) => ({
      ...prev,
      traits: [...prev.traits, { label: '', tone: 'lavender' }],
    }))
  }

  const updateTrait = (index, field, value) => {
    setProfile((prev) => ({
      ...prev,
      traits: prev.traits.map((t, i) => (i === index ? { ...t, [field]: value } : t)),
    }))
  }

  const removeTrait = (index) => {
    setProfile((prev) => ({
      ...prev,
      traits: prev.traits.filter((_, i) => i !== index),
    }))
  }

  const openSettingEditor = (setting) => {
    if (setting) {
      setEditingSetting({ ...setting })
      setSettingJsonText(JSON.stringify(setting.setting_value, null, 2))
    } else {
      setEditingSetting({ id: null, setting_key: '', is_public: true })
      setSettingJsonText('{}')
    }
    setFeedback({ type: 'info', message: '' })
  }

  const handleSaveSetting = async (e) => {
    e.preventDefault()
    let parsedValue
    try {
      parsedValue = JSON.parse(settingJsonText)
    } catch {
      setFeedback({
        type: 'error',
        message: 'Setting value must be valid JSON.',
      })
      return
    }

    setSavingSetting(true)
    setFeedback({ type: 'info', message: '' })
    const { error } = await saveAdminSetting({
      ...editingSetting,
      setting_value: parsedValue,
    })
    setSavingSetting(false)
    if (error) {
      setFeedback({ type: 'error', message: error.message })
      return
    }
    setEditingSetting(null)
    setFeedback({ type: 'success', message: 'Website setting saved.' })
    await load()
  }

  const handleConfirmDeleteSetting = async () => {
    if (!confirmDeleteSetting) return
    setDeleting(true)
    const { error } = await deleteAdminSetting(confirmDeleteSetting.id)
    setDeleting(false)
    setConfirmDeleteSetting(null)
    if (error) {
      setFeedback({ type: 'error', message: error.message })
      return
    }
    setFeedback({ type: 'success', message: 'Setting deleted.' })
    await load()
  }

  if (loading) return <AdminSpinner label="Loading profile and settings..." />

  return (
    <div className="space-y-6">
      <AdminPanelHeader
        title="Profile & Website Settings"
        description="Update hero identity, personal copy, traits, and public JSON settings (hero_ctas, cert_platforms)."
      />

      <AdminAlert
        type={feedback.type}
        message={feedback.message}
        onDismiss={() => setFeedback({ type: 'info', message: '' })}
      />

      {/* Profile Form */}
      <form onSubmit={handleSaveProfile} className="space-y-4 rounded-2xl border border-deep-purple/12 bg-cream-muted/40 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base sm:text-lg font-bold text-deep-purple">
            Primary Profile
          </h2>
          <Badge tone={profile.is_published ? 'sky' : 'pink'} size="sm" mono>
            {profile.is_published ? 'Published' : 'Hidden'}
          </Badge>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <TextField
            id="prof-brand"
            label="Brand Logo"
            required
            value={profile.brand_logo}
            onChange={(v) => setProfile((p) => ({ ...p, brand_logo: v }))}
          />
          <TextField
            id="prof-display"
            label="Display Name"
            required
            value={profile.display_name}
            onChange={(v) => setProfile((p) => ({ ...p, display_name: v }))}
          />
          <TextField
            id="prof-short"
            label="Short Name"
            required
            value={profile.short_name}
            onChange={(v) => setProfile((p) => ({ ...p, short_name: v }))}
          />
          <TextField
            id="prof-email"
            label="Public Email"
            type="email"
            required
            value={profile.email}
            onChange={(v) => setProfile((p) => ({ ...p, email: v }))}
          />
          <TextField
            id="prof-greeting"
            label="Hero Greeting"
            required
            value={profile.hero_greeting}
            onChange={(v) => setProfile((p) => ({ ...p, hero_greeting: v }))}
          />
          <TextField
            id="prof-title"
            label="Professional Title"
            required
            value={profile.professional_title}
            onChange={(v) => setProfile((p) => ({ ...p, professional_title: v }))}
          />
          <TextField
            id="prof-prefix"
            label="Hero Heading Prefix"
            required
            value={profile.hero_heading_prefix}
            onChange={(v) => setProfile((p) => ({ ...p, hero_heading_prefix: v }))}
          />
          <TextField
            id="prof-hname"
            label="Hero Heading Name"
            required
            value={profile.hero_heading_name}
            onChange={(v) => setProfile((p) => ({ ...p, hero_heading_name: v }))}
          />
          <TextField
            id="prof-degree"
            label="Degree"
            required
            value={profile.degree}
            onChange={(v) => setProfile((p) => ({ ...p, degree: v }))}
          />
          <TextField
            id="prof-uni"
            label="University"
            required
            value={profile.university}
            onChange={(v) => setProfile((p) => ({ ...p, university: v }))}
          />
          <TextField
            id="prof-batch"
            label="Batch"
            required
            value={profile.batch}
            onChange={(v) => setProfile((p) => ({ ...p, batch: v }))}
          />
          <TextField
            id="prof-closing"
            label="Footer Closing Message"
            required
            value={profile.closing_message}
            onChange={(v) => setProfile((p) => ({ ...p, closing_message: v }))}
          />
          <TextField
            id="prof-img-key"
            label="Local Hero Image Key"
            value={profile.hero_image_key}
            onChange={(v) => setProfile((p) => ({ ...p, hero_image_key: v }))}
            helper="Default bundled key: hero-developer"
          />
          <TextField
            id="prof-img-url"
            label="Custom Hero Image URL (HTTPS)"
            value={profile.hero_image_url}
            onChange={(v) => setProfile((p) => ({ ...p, hero_image_url: v }))}
            placeholder="https://..."
            helper="Optional HTTPS Storage URL overriding the local illustration."
          />
        </div>

        <TextAreaField
          id="prof-intro"
          label="Introduction"
          required
          rows={3}
          value={profile.intro}
          onChange={(v) => setProfile((p) => ({ ...p, intro: v }))}
        />

        {/* Traits Editor */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[0.68rem] font-semibold uppercase tracking-wider text-ink-subtle">
              Hero Trait Badges
            </span>
            <Button
              type="button"
              variant="soft"
              size="sm"
              onClick={addTrait}
              leftIcon={<Plus className="size-3.5" />}
            >
              Add Trait
            </Button>
          </div>
          {profile.traits.length === 0 ? (
            <p className="text-xs text-ink-muted">No traits configured.</p>
          ) : (
            <div className="space-y-2">
              {profile.traits.map((trait, idx) => (
                <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-12 items-end">
                  <div className="sm:col-span-7">
                    <TextField
                      id={`trait-label-${idx}`}
                      label={`Trait ${idx + 1}`}
                      value={trait.label}
                      onChange={(v) => updateTrait(idx, 'label', v)}
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <SelectField
                      id={`trait-tone-${idx}`}
                      label="Tone"
                      value={trait.tone}
                      onChange={(v) => updateTrait(idx, 'tone', v)}
                      options={TONE_OPTIONS}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      fullWidth
                      onClick={() => removeTrait(idx)}
                      leftIcon={<Trash2 className="size-3.5" />}
                    >
                      Remove
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <ToggleField
          id="prof-published"
          label="Publish primary profile on public portfolio"
          description="Unchecking hides profile text and hero bio from public visitors."
          checked={profile.is_published}
          onChange={(v) => setProfile((p) => ({ ...p, is_published: v }))}
        />

        <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={savingProfile}
            onClick={() => {
              setProfile(initialProfile)
              setFeedback({ type: 'info', message: 'Reverted unsaved profile changes.' })
            }}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={savingProfile}
            leftIcon={<Save className="size-3.5" />}
          >
            {savingProfile ? 'Saving...' : 'Save Profile'}
          </Button>
        </div>
      </form>

      {/* Website Settings (`portfolio_settings`) */}
      <div className="space-y-4 rounded-2xl border border-deep-purple/12 bg-cream-muted/40 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base sm:text-lg font-bold text-deep-purple">
              Website Settings
            </h2>
            <p className="text-xs text-ink-muted">
              Manage JSON configuration records like <code className="font-mono">hero_ctas</code> and{' '}
              <code className="font-mono">cert_platforms</code>.
            </p>
          </div>
          <Button
            type="button"
            variant="accent"
            size="sm"
            onClick={() => openSettingEditor(null)}
            leftIcon={<Plus className="size-3.5" />}
          >
            Add Setting
          </Button>
        </div>

        {editingSetting ? (
          <form
            onSubmit={handleSaveSetting}
            className="space-y-3 rounded-2xl border border-lavender/75 bg-cream p-4"
          >
            <h3 className="font-display text-sm font-bold text-deep-purple">
              {editingSetting.id ? `Edit Setting: ${editingSetting.setting_key}` : 'New Setting'}
            </h3>
            <TextField
              id="setting-key"
              label="Setting Key"
              required
              disabled={Boolean(editingSetting.id)}
              value={editingSetting.setting_key}
              onChange={(v) =>
                setEditingSetting((s) => ({ ...s, setting_key: v }))
              }
              placeholder="e.g. hero_ctas"
              helper="Lowercase letters, numbers, and underscores only."
            />
            <TextAreaField
              id="setting-json"
              label="JSON Value"
              required
              rows={6}
              value={settingJsonText}
              onChange={setSettingJsonText}
            />
            <ToggleField
              id="setting-public"
              label="Publicly readable"
              description="Expose this setting to public portfolio visitors."
              checked={editingSetting.is_public}
              onChange={(v) =>
                setEditingSetting((s) => ({ ...s, is_public: v }))
              }
            />
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={savingSetting}
                onClick={() => setEditingSetting(null)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={savingSetting}
                leftIcon={<Save className="size-3.5" />}
              >
                {savingSetting ? 'Saving...' : 'Save Setting'}
              </Button>
            </div>
          </form>
        ) : null}

        {settings.length === 0 ? (
          <p className="text-xs text-ink-muted">No website settings stored yet.</p>
        ) : (
          <div className="space-y-2.5">
            {settings.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-3 rounded-xl border border-deep-purple/10 bg-cream p-3.5 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs sm:text-sm font-bold text-deep-purple">
                      {item.setting_key}
                    </span>
                    <Badge tone={item.is_public ? 'sky' : 'neutral'} size="sm" mono>
                      {item.is_public ? 'Public' : 'Private'}
                    </Badge>
                  </div>
                  <pre className="max-h-28 overflow-auto rounded-lg bg-cream-muted/75 p-2 font-mono text-[0.7rem] text-ink-muted">
                    {JSON.stringify(item.setting_value, null, 2)}
                  </pre>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => openSettingEditor(item)}
                  >
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setConfirmDeleteSetting(item)}
                    leftIcon={<Trash2 className="size-3.5 text-[#BE185D]" />}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(confirmDeleteSetting)}
        title="Delete Website Setting?"
        message={`Permanently delete setting "${confirmDeleteSetting?.setting_key}"? This cannot be undone.`}
        confirmLabel="Delete Setting"
        danger
        busy={deleting}
        onConfirm={handleConfirmDeleteSetting}
        onCancel={() => setConfirmDeleteSetting(null)}
      />
    </div>
  )
}

export default ProfileSettingsPanel
