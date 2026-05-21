import { useState } from 'react'
import './FeedbackItem.css'

const CAT_COLORS = {
  academic:       { bg: 'rgba(92,169,255,0.1)',  border: 'rgba(92,169,255,0.3)',  text: '#5ca9ff' },
  facilities:     { bg: 'rgba(251,191,36,0.1)',  border: 'rgba(251,191,36,0.3)',  text: '#fbbf24' },
  teaching:       { bg: 'rgba(200,240,96,0.08)', border: 'rgba(200,240,96,0.3)',  text: '#c8f060' },
  administration: { bg: 'rgba(167,139,250,0.1)', border: 'rgba(167,139,250,0.3)', text: '#a78bfa' },
  'campus-life':  { bg: 'rgba(52,211,153,0.1)',  border: 'rgba(52,211,153,0.3)',  text: '#34d399' },
  other:          { bg: 'rgba(156,163,175,0.1)', border: 'rgba(156,163,175,0.3)', text: '#9ca3af' },
}

const CAT_ICONS = {
  academic: '📚', facilities: '🏛️', teaching: '🎓',
  administration: '📋', 'campus-life': '🌿', other: '💬',
}

function formatDate(iso) {
  const d = new Date(iso)
  return d.toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  })
}

function timeAgo(iso) {
  const now  = Date.now()
  const then = new Date(iso).getTime()
  const diff = Math.floor((now - then) / 1000)

  if (diff < 60)    return `${diff}s ago`
  if (diff < 3600)  return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}

export default function FeedbackItem({ item, index, onToggleReviewed, onDelete }) {
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting,      setDeleting]      = useState(false)
  const [toggling,      setToggling]      = useState(false)
  const [expanded,      setExpanded]      = useState(false)

  const catStyle = CAT_COLORS[item.category] ?? CAT_COLORS.other

  async function handleDelete() {
    if (!confirmDelete) { setConfirmDelete(true); return }
    setDeleting(true)
    await onDelete(item.id)
    // Item removed from parent state by realtime
  }

  async function handleToggle() {
    setToggling(true)
    await onToggleReviewed(item.id, item.is_reviewed)
    setToggling(false)
  }

  const isLong = item.message.length > 220

  return (
    <div
      className={`fi-card ${item.is_reviewed ? 'fi-card--reviewed' : ''}`}
      style={{ animationDelay: `${index * 0.04}s` }}
    >
      {/* Top row */}
      <div className="fi-top">
        {/* Category badge */}
        <span
          className="fi-cat-badge"
          style={{
            background: catStyle.bg,
            borderColor: catStyle.border,
            color: catStyle.text,
          }}
        >
          <span>{CAT_ICONS[item.category] ?? '💬'}</span>
          {item.category.charAt(0).toUpperCase() + item.category.slice(1).replace('-', ' ')}
        </span>

        {/* Status badge */}
        <span className={`fi-status-badge ${item.is_reviewed ? 'fi-status-badge--reviewed' : 'fi-status-badge--pending'}`}>
          {item.is_reviewed ? (
            <>
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
              Reviewed
            </>
          ) : (
            <>
              <span className="fi-pending-dot" />
              Pending
            </>
          )}
        </span>

        {/* Spacer */}
        <div className="fi-top-spacer" />

        {/* Timestamp */}
        <span className="fi-time mono" title={formatDate(item.created_at)}>
          {timeAgo(item.created_at)}
        </span>

        {/* ID */}
        <span className="fi-id mono">#{item.id}</span>
      </div>

      {/* Message */}
      <div className="fi-message-wrap">
        <p className={`fi-message ${isLong && !expanded ? 'fi-message--truncated' : ''}`}>
          {item.message}
        </p>
        {isLong && (
          <button className="fi-expand-btn mono" onClick={() => setExpanded(e => !e)}>
            {expanded ? '↑ Show less' : '↓ Show more'}
          </button>
        )}
      </div>

      {/* Full timestamp */}
      <div className="fi-meta mono">
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
        </svg>
        {formatDate(item.created_at)}
      </div>

      {/* Actions */}
      <div className="fi-actions">
        {/* Toggle reviewed */}
        <button
          className={`fi-btn fi-btn--toggle ${item.is_reviewed ? 'fi-btn--unmark' : 'fi-btn--mark'}`}
          onClick={handleToggle}
          disabled={toggling}
          title={item.is_reviewed ? 'Mark as pending' : 'Mark as reviewed'}
        >
          {toggling ? (
            <span className="fi-spinner" />
          ) : item.is_reviewed ? (
            <>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/><line x1="8" y1="12" x2="16" y2="12"/>
              </svg>
              Unmark
            </>
          ) : (
            <>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
              Mark reviewed
            </>
          )}
        </button>

        {/* Delete */}
        {confirmDelete ? (
          <div className="fi-confirm-row">
            <span className="fi-confirm-text mono">Delete permanently?</span>
            <button
              className="fi-btn fi-btn--confirm-delete"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? <span className="fi-spinner fi-spinner--white" /> : 'Yes, delete'}
            </button>
            <button
              className="fi-btn fi-btn--cancel"
              onClick={() => setConfirmDelete(false)}
              disabled={deleting}
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            className="fi-btn fi-btn--delete"
            onClick={handleDelete}
            title="Delete this feedback"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="3 6 5 6 21 6"/>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
            </svg>
            Delete
          </button>
        )}
      </div>
    </div>
  )
}
