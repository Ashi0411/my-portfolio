import { useCallback, useEffect, useRef, useState } from 'react'
import { Check, Copy, Image as ImageIcon, RefreshCw, Trash2, Upload } from 'lucide-react'
import { Badge, Button } from '../../components/ui/index.js'
import {
  ALLOWED_MEDIA_MIMES,
  MEDIA_BUCKET,
  deleteMediaFile,
  listMediaFiles,
  uploadMediaFile,
} from '../../services/adminService.js'
import {
  AdminAlert,
  AdminPanelHeader,
  AdminSpinner,
  ConfirmDialog,
} from '../components/AdminPrimitives.jsx'

function formatBytes(bytes) {
  if (!bytes) return '0 B'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function MediaPanel() {
  const [files, setFiles] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [copiedPath, setCopiedPath] = useState('')
  const [feedback, setFeedback] = useState({ type: 'info', message: '' })
  const [confirmDelete, setConfirmDelete] = useState(null)
  const fileInputRef = useRef(null)

  const load = useCallback(async () => {
    setLoading(true)
    const { data, error } = await listMediaFiles({ folder: 'uploads' })
    if (error) {
      setFeedback({ type: 'error', message: error.message })
    } else {
      setFiles(data ?? [])
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    let active = true
    listMediaFiles({ folder: 'uploads' }).then(({ data, error }) => {
      if (!active) return
      if (error) {
        setFeedback({ type: 'error', message: error.message })
      } else {
        setFiles(data ?? [])
      }
      setLoading(false)
    })
    return () => {
      active = false
    }
  }, [])

  const handleFileSelected = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    setUploading(true)
    setFeedback({ type: 'info', message: '' })
    const { data, error } = await uploadMediaFile(file, { folder: 'uploads' })
    setUploading(false)
    if (fileInputRef.current) fileInputRef.current.value = ''

    if (error) {
      setFeedback({ type: 'error', message: error.message })
      return
    }
    setFeedback({
      type: 'success',
      message: `Uploaded "${data.name}" to ${MEDIA_BUCKET}.`,
    })
    await load()
  }

  const handleCopyUrl = async (file) => {
    try {
      await navigator.clipboard.writeText(file.publicUrl)
      setCopiedPath(file.path)
      window.setTimeout(() => setCopiedPath(''), 2000)
    } catch {
      setFeedback({ type: 'error', message: 'Could not copy URL to clipboard.' })
    }
  }

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return
    setDeleting(true)
    const { error } = await deleteMediaFile(confirmDelete.path)
    setDeleting(false)
    setConfirmDelete(null)
    if (error) {
      setFeedback({ type: 'error', message: error.message })
      return
    }
    setFeedback({ type: 'success', message: `Deleted "${confirmDelete.name}".` })
    await load()
  }

  return (
    <div className="space-y-5">
      <AdminPanelHeader
        title="Media Library"
        description={`Upload and manage public images in the "${MEDIA_BUCKET}" Storage bucket (PNG, JPEG, WebP, SVG up to 5 MB).`}
        actions={
          <>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={load}
              disabled={loading}
              leftIcon={<RefreshCw className="size-3.5" />}
            >
              Refresh
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              leftIcon={<Upload className="size-3.5" />}
            >
              {uploading ? 'Uploading...' : 'Upload Image'}
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept={ALLOWED_MEDIA_MIMES.join(',')}
              onChange={handleFileSelected}
              className="hidden"
              aria-label="Upload image to portfolio-media"
            />
          </>
        }
      />

      <AdminAlert
        type={feedback.type}
        message={feedback.message}
        onDismiss={() => setFeedback({ type: 'info', message: '' })}
      />

      {loading ? (
        <AdminSpinner label="Loading portfolio-media files..." />
      ) : files.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-deep-purple/20 bg-cream-muted/40 py-12 text-center">
          <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-lavender-soft text-deep-purple">
            <ImageIcon className="size-6" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <p className="font-display text-sm font-bold text-deep-purple">
              No uploaded images yet
            </p>
            <p className="text-xs text-ink-muted">
              Upload PNG, JPEG, WebP, or SVG files (max 5 MB) to use across projects, logos, or profile.
            </p>
          </div>
          <Button
            type="button"
            variant="accent"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            leftIcon={<Upload className="size-3.5" />}
          >
            Choose an Image
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {files.map((file) => (
            <div
              key={file.path}
              className="flex flex-col justify-between overflow-hidden rounded-2xl border border-deep-purple/12 bg-cream-muted/45 shadow-bento"
            >
              <div className="flex h-40 items-center justify-center bg-cream p-3">
                <img
                  src={file.publicUrl}
                  alt={file.name}
                  className="max-h-full max-w-full rounded-lg object-contain"
                />
              </div>

              <div className="space-y-2.5 border-t border-deep-purple/10 p-3.5">
                <div className="space-y-1">
                  <p
                    title={file.name}
                    className="truncate font-mono text-xs font-semibold text-deep-purple"
                  >
                    {file.name}
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge tone="neutral" size="sm" mono>
                      {formatBytes(file.sizeBytes)}
                    </Badge>
                    <Badge tone="sky" size="sm" mono>
                      {file.mimeType}
                    </Badge>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => handleCopyUrl(file)}
                    leftIcon={
                      copiedPath === file.path ? (
                        <Check className="size-3.5" />
                      ) : (
                        <Copy className="size-3.5" />
                      )
                    }
                  >
                    {copiedPath === file.path ? 'Copied' : 'Copy URL'}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setConfirmDelete(file)}
                    leftIcon={<Trash2 className="size-3.5 text-[#BE185D]" />}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title="Delete Media File?"
        message={`Permanently delete "${confirmDelete?.name}" from ${MEDIA_BUCKET}? Any record referencing this URL will fall back to its local asset if configured.`}
        confirmLabel="Delete File"
        danger
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  )
}

export default MediaPanel
