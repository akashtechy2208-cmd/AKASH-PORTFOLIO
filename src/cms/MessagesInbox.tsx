import { useCallback, useEffect, useState } from 'react'
import { Archive, CheckCheck, Mail, RefreshCw, Trash2 } from 'lucide-react'
import { supabaseClient } from './supabaseClient'

export type ContactMessageRow = {
  id: string
  name: string
  email: string
  subject: string
  message: string
  status: 'unread' | 'read' | 'archived'
  created_at: string
}

type FilterStatus = 'all' | 'unread' | 'read' | 'archived'

export default function MessagesInbox({
  isAdmin,
  onUnreadCount,
  onStatus,
}: {
  isAdmin: boolean
  onUnreadCount: (count: number) => void
  onStatus: (message: string) => void
}) {
  const [messages, setMessages] = useState<ContactMessageRow[]>([])
  const [filter, setFilter] = useState<FilterStatus>('all')
  const [loading, setLoading] = useState(true)

  const loadMessages = useCallback(async () => {
    if (!supabaseClient || !isAdmin) {
      setLoading(false)
      return
    }

    const { data, error } = await supabaseClient
      .from('contact_messages')
      .select('id, name, email, subject, message, status, created_at')
      .order('created_at', { ascending: false })
      .limit(100)

    setLoading(false)
    if (error) {
      onStatus(`Could not load inbox messages: ${error.message}`)
      return
    }

    const rows = (data ?? []) as ContactMessageRow[]
    setMessages(rows)
    onUnreadCount(rows.filter((row) => row.status === 'unread').length)
  }, [isAdmin, onStatus, onUnreadCount])

  useEffect(() => {
    let active = true
    const run = async () => {
      if (!active) return
      await loadMessages()
    }
    void run()
    return () => {
      active = false
    }
  }, [loadMessages])

  const updateStatus = async (id: string, status: ContactMessageRow['status']) => {
    if (!supabaseClient) return
    const { error } = await supabaseClient
      .from('contact_messages')
      .update({ status })
      .eq('id', id)

    if (error) {
      onStatus(`Failed to update message status: ${error.message}`)
      return
    }
    await loadMessages()
  }

  const removeMessage = async (id: string) => {
    if (!supabaseClient) return
    const { error } = await supabaseClient
      .from('contact_messages')
      .delete()
      .eq('id', id)

    if (error) {
      onStatus(`Failed to delete message: ${error.message}`)
      return
    }
    onStatus('Message deleted.')
    await loadMessages()
  }

  const visibleMessages = filter === 'all' ? messages : messages.filter((item) => item.status === filter)

  if (!isAdmin) {
    return <p className="cms-empty">Sign in with an allow-listed <code>public.cms_admins</code> account to read contact messages.</p>
  }

  return (
    <div className="cms-inbox">
      <div className="cms-toolbar">
        <div className="cms-section-pills" role="tablist" aria-label="Filter messages">
          {(['all', 'unread', 'read', 'archived'] as const).map((key) => (
            <button
              key={key}
              type="button"
              className={`cms-pill${filter === key ? ' is-active' : ''}`}
              onClick={() => setFilter(key)}
            >
              <span>{key}</span>
              <small>{key === 'all' ? messages.length : messages.filter((m) => m.status === key).length}</small>
            </button>
          ))}
        </div>
        <button className="button button-quiet" type="button" onClick={() => { setLoading(true); void loadMessages() }}>
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {loading ? (
        <p className="cms-empty">Loading contact messages…</p>
      ) : visibleMessages.length === 0 ? (
        <p className="cms-empty">No {filter === 'all' ? '' : `${filter} `}messages yet.</p>
      ) : (
        <div className="cms-message-list">
          {visibleMessages.map((item) => (
            <article className={`cms-message-card${item.status === 'unread' ? ' is-unread' : ''}`} key={item.id}>
              <header className="cms-message-card__header">
                <div>
                  <span className="eyebrow">{item.status.toUpperCase()} · {new Date(item.created_at).toLocaleString()}</span>
                  <h3>{item.subject}</h3>
                  <small>{item.name} &lt;{item.email}&gt;</small>
                </div>
                <div className="cms-message-card__actions">
                  <a
                    className="cms-text-btn"
                    href={`mailto:${item.email}?subject=${encodeURIComponent(`Re: ${item.subject}`)}`}
                  >
                    <Mail size={13} /> Reply
                  </a>
                  {item.status !== 'read' && (
                    <button className="cms-text-btn" type="button" onClick={() => void updateStatus(item.id, 'read')}>
                      <CheckCheck size={13} /> Mark read
                    </button>
                  )}
                  {item.status !== 'archived' && (
                    <button className="cms-text-btn" type="button" onClick={() => void updateStatus(item.id, 'archived')}>
                      <Archive size={13} /> Archive
                    </button>
                  )}
                  <button className="cms-icon-btn" type="button" onClick={() => void removeMessage(item.id)} title="Delete message">
                    <Trash2 size={13} />
                  </button>
                </div>
              </header>
              <p className="cms-message-card__body">{item.message}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
