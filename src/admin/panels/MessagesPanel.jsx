import { useCallback, useEffect, useState } from 'react'
import {
  Archive,
  Mail,
  MailOpen,
  RefreshCw,
  ShieldAlert,
  Trash2,
} from 'lucide-react'
import { Badge, Button } from '../../components/ui/index.js'
import {
  deleteAdminMessage,
  fetchAdminMessages,
  updateAdminMessageStatus,
} from '../../services/adminService.js'
import { cn } from '../../utils/cn.js'
import {
  AdminAlert,
  AdminPanelHeader,
  AdminSpinner,
  ConfirmDialog,
} from '../components/AdminPrimitives.jsx'

const STATUS_TABS = [
  { id: 'all', label: 'All' },
  { id: 'unread', label: 'Unread' },
  { id: 'read', label: 'Read' },
  { id: 'archived', label: 'Archived' },
  { id: 'spam', label: 'Spam' },
]

const STATUS_TONES = {
  unread: 'pink',
  read: 'sky',
  archived: 'neutral',
  spam: 'butter',
}

function formatDate(iso) {
  if (!iso) return ''
  try {
    return new Date(iso).toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    })
  } catch {
    return iso
  }
}

function MessagesPanel({ onUnreadCountChange }) {
  const [filter, setFilter] = useState('all')
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [feedback, setFeedback] = useState({ type: 'info', message: '' })
  const [confirmDelete, setConfirmDelete] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    const { data, error } = await fetchAdminMessages({ status: 'all' })
    if (error) {
      setFeedback({ type: 'error', message: error.message })
    } else {
      const list = data ?? []
      setMessages(list)
      onUnreadCountChange?.(list.filter((m) => m.status === 'unread').length)
    }
    setLoading(false)
  }, [onUnreadCountChange])

  useEffect(() => {
    let active = true
    fetchAdminMessages({ status: 'all' }).then(({ data, error }) => {
      if (!active) return
      if (error) {
        setFeedback({ type: 'error', message: error.message })
      } else {
        const list = data ?? []
        setMessages(list)
        onUnreadCountChange?.(list.filter((m) => m.status === 'unread').length)
      }
      setLoading(false)
    })
    return () => {
      active = false
    }
  }, [onUnreadCountChange])

  const handleSetStatus = async (msg, nextStatus) => {
    setUpdatingId(msg.id)
    setFeedback({ type: 'info', message: '' })
    const { error } = await updateAdminMessageStatus(msg.id, nextStatus)
    setUpdatingId(null)
    if (error) {
      setFeedback({ type: 'error', message: error.message })
      return
    }
    setFeedback({
      type: 'success',
      message: `Marked message from ${msg.sender_name} as ${nextStatus}.`,
    })
    await load()
  }

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return
    setDeleting(true)
    const { error } = await deleteAdminMessage(confirmDelete.id)
    setDeleting(false)
    setConfirmDelete(null)
    if (error) {
      setFeedback({ type: 'error', message: error.message })
      return
    }
    setFeedback({
      type: 'success',
      message: `Deleted message from ${confirmDelete.sender_name}.`,
    })
    await load()
  }

  const filtered =
    filter === 'all' ? messages : messages.filter((m) => m.status === filter)

  return (
    <div className="space-y-5">
      <AdminPanelHeader
        title="Contact Inbox"
        description="Private visitor messages submitted through the secure contact form."
        actions={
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
        }
      />

      <AdminAlert
        type={feedback.type}
        message={feedback.message}
        onDismiss={() => setFeedback({ type: 'info', message: '' })}
      />

      {/* Status Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filter inbox messages by status"
        className="flex flex-wrap gap-1.5"
      >
        {STATUS_TABS.map((tab) => {
          const count =
            tab.id === 'all'
              ? messages.length
              : messages.filter((m) => m.status === tab.id).length
          const active = filter === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(tab.id)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                active
                  ? 'border-lavender bg-lavender-soft text-deep-purple'
                  : 'border-deep-purple/12 bg-cream-muted/50 text-ink-muted hover:text-deep-purple',
              )}
            >
              <span>{tab.label}</span>
              <span className="font-mono text-[0.68rem] opacity-80">({count})</span>
            </button>
          )
        })}
      </div>

      {loading ? (
        <AdminSpinner label="Loading contact messages..." />
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-deep-purple/20 bg-cream-muted/40 py-10 text-center text-sm text-ink-muted">
          No messages in &ldquo;{filter}&rdquo;.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((msg) => {
            const busy = updatingId === msg.id
            const isUnread = msg.status === 'unread'
            return (
              <article
                key={msg.id}
                className={cn(
                  'space-y-3 rounded-2xl border p-4 transition-colors',
                  isUnread
                    ? 'border-soft-pink/85 bg-soft-pink-soft/35'
                    : 'border-deep-purple/12 bg-cream-muted/45',
                )}
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-sm sm:text-base font-bold text-deep-purple">
                        {msg.sender_name}
                      </h3>
                      <Badge
                        tone={STATUS_TONES[msg.status] ?? 'neutral'}
                        size="sm"
                        mono
                      >
                        {msg.status}
                      </Badge>
                    </div>
                    <p className="font-mono text-xs text-ink-muted">
                      <a
                        href={`mailto:${msg.sender_email}`}
                        className="hover:underline"
                      >
                        {msg.sender_email}
                      </a>
                      {msg.created_at ? ` · ${formatDate(msg.created_at)}` : ''}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      disabled={busy}
                      onClick={() =>
                        handleSetStatus(msg, isUnread ? 'read' : 'unread')
                      }
                      leftIcon={
                        isUnread ? (
                          <MailOpen className="size-3.5" />
                        ) : (
                          <Mail className="size-3.5" />
                        )
                      }
                    >
                      {isUnread ? 'Mark Read' : 'Mark Unread'}
                    </Button>

                    {msg.status !== 'archived' ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={busy}
                        onClick={() => handleSetStatus(msg, 'archived')}
                        leftIcon={<Archive className="size-3.5" />}
                      >
                        Archive
                      </Button>
                    ) : null}

                    {msg.status !== 'spam' ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={busy}
                        onClick={() => handleSetStatus(msg, 'spam')}
                        leftIcon={<ShieldAlert className="size-3.5" />}
                      >
                        Spam
                      </Button>
                    ) : null}

                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={busy}
                      onClick={() => setConfirmDelete(msg)}
                      leftIcon={<Trash2 className="size-3.5 text-[#BE185D]" />}
                    >
                      Delete
                    </Button>
                  </div>
                </div>

                <p className="whitespace-pre-wrap rounded-xl border border-deep-purple/10 bg-cream p-3 text-xs sm:text-sm leading-relaxed text-deep-purple">
                  {msg.message}
                </p>
              </article>
            )
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title="Delete Contact Message?"
        message={`Permanently delete the message from ${confirmDelete?.sender_name} (${confirmDelete?.sender_email})?`}
        confirmLabel="Delete Message"
        danger
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  )
}

export default MessagesPanel
