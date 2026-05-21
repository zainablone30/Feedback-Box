import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../supabaseClient'
import FeedbackItem from './FeedbackItem'
import './AdminDashboard.css'

const CATEGORIES = ['all', 'academic', 'facilities', 'teaching', 'administration', 'campus-life', 'other']
const STATUSES   = ['all', 'pending', 'reviewed']

const CAT_LABELS = {
  all: 'All',
  academic: 'Academic',
  facilities: 'Facilities',
  teaching: 'Teaching',
  administration: 'Admin',
  'campus-life': 'Campus Life',
  other: 'Other',
}

export default function AdminDashboard({ session }) {
  const [feedback,       setFeedback]       = useState([])
  const [loading,        setLoading]        = useState(true)
  const [filterCategory, setFilterCategory] = useState('all')
  const [filterStatus,   setFilterStatus]   = useState('all')
  const [searchQuery,    setSearchQuery]    = useState('')
  const [realtimePulse,  setRealtimePulse]  = useState(false)
  const [newCount,       setNewCount]       = useState(0)
  const [sortOrder,      setSortOrder]      = useState('desc') // newest first

  // ── Fetch all feedback ──────────────────────────────
  const fetchFeedback = useCallback(async () => {
    const { data, error } = await supabase
      .from('feedback')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Fetch error:', error)
    } else {
      setFeedback(data ?? [])
    }
    setLoading(false)
  }, [])

  // ── Initial fetch ───────────────────────────────────
  useEffect(() => {
    fetchFeedback()
  }, [fetchFeedback])

  // ── Realtime subscription ───────────────────────────
  useEffect(() => {
    const channel = supabase
      .channel('feedback-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'feedback' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setFeedback(prev => [payload.new, ...prev])
            setNewCount(n => n + 1)
            // Pulse indicator
            setRealtimePulse(true)
            setTimeout(() => setRealtimePulse(false), 2000)
          }
          if (payload.eventType === 'UPDATE') {
            setFeedback(prev =>
              prev.map(item => item.id === payload.new.id ? payload.new : item)
            )
          }
          if (payload.eventType === 'DELETE') {
            setFeedback(prev => prev.filter(item => item.id !== payload.old.id))
          }
        }
      )
      .subscribe()

    return () => supabase.removeChannel(channel)
  }, [])

  // ── Sign out ────────────────────────────────────────
  async function handleSignOut() {
    await supabase.auth.signOut()
  }

  // ── Toggle reviewed ─────────────────────────────────
  async function handleToggleReviewed(id, currentValue) {
    const { error } = await supabase
      .from('feedback')
      .update({ is_reviewed: !currentValue })
      .eq('id', id)

    if (error) console.error('Update error:', error)
    // Realtime will update the UI automatically
  }

  // ── Delete ───────────────────────────────────────────
  async function handleDelete(id) {
    // Confirm destructive action
    if (!window.confirm('Delete this feedback? This action cannot be undone.')) return

    const { error } = await supabase
      .from('feedback')
      .delete()
      .eq('id', id)

    if (error) console.error('Delete error:', error)
    // Realtime will remove item from UI automatically
  }

  // ── Mark all reviewed ─────────────────────────────────
  async function handleMarkAllReviewed() {
    if (!window.confirm('Mark all feedback as reviewed?')) return
    const { error } = await supabase
      .from('feedback')
      .update({ is_reviewed: true })
      .eq('is_reviewed', false)

    if (error) console.error('Mark all reviewed error:', error)
  }

  // ── Export visible feedback as CSV ────────────────────
  function handleExportCSV() {
    const rows = filtered.map(f => ({
      id: f.id,
      message: f.message.replace(/\n/g, ' '),
      category: f.category,
      is_reviewed: f.is_reviewed,
      created_at: f.created_at,
    }))
    if (rows.length === 0) {
      alert('No rows to export')
      return
    }
    const header = Object.keys(rows[0]).join(',')
    const csv = rows.map(r => Object.values(r).map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob = new Blob([header + '\n' + csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `feedback_export_${new Date().toISOString()}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  // ── Filtering & searching ───────────────────────────
  const filtered = feedback
    .filter(item => {
      if (filterCategory !== 'all' && item.category !== filterCategory) return false
      if (filterStatus === 'pending'  && item.is_reviewed)  return false
      if (filterStatus === 'reviewed' && !item.is_reviewed) return false
      if (searchQuery.trim() &&
          !item.message.toLowerCase().includes(searchQuery.toLowerCase())) return false
      return true
    })
    .sort((a, b) => {
      const da = new Date(a.created_at)
      const db = new Date(b.created_at)
      return sortOrder === 'desc' ? db - da : da - db
    })

  const pendingCount  = feedback.filter(f => !f.is_reviewed).length
  const reviewedCount = feedback.filter(f =>  f.is_reviewed).length

  // ── Category breakdown ──────────────────────────────
  const catCounts = {}
  const CATEGORY_ORDER = ['academic', 'facilities', 'teaching', 'administration', 'campus-life', 'other']
  CATEGORY_ORDER.forEach(cat => { catCounts[cat] = feedback.filter(f => f.category === cat).length })

  // ── Most recent feedback ────────────────────────────
  const mostRecent = feedback[0] ? feedback[0] : null

  // ── Category colors for chart ──────────────────────
  const CAT_CHART_COLORS = {
    academic: '#5ca9ff',
    facilities: '#fbbf24',
    teaching: '#c8f060',
    administration: '#a78bfa',
    'campus-life': '#34d399',
    other: '#9ca3af',
  }

  return (
    <div className="ad-shell">
      {/* ── Top Navigation ── */}
      <header className="ad-nav">
        <div className="ad-nav-left">
          <div className="ad-logo">
            <span className="ad-logo-mark" />
            <span className="ad-logo-text">EchoBox</span>
          </div>
          <span className="ad-nav-divider" />
          <span className="ad-nav-section mono">Admin Dashboard</span>
        </div>

        <div className="ad-nav-right">
          {/* Realtime indicator */}
          <div className={`ad-realtime-badge ${realtimePulse ? 'ad-realtime-badge--pulse' : ''}`}>
            <span className="ad-rt-dot" />
            <span className="mono">Live</span>
            {newCount > 0 && (
              <span className="ad-rt-count">{newCount} new</span>
            )}
          </div>

          <div className="ad-user-pill">
            <span className="ad-user-avatar">
              {session.user.email?.[0]?.toUpperCase()}
            </span>
            <span className="ad-user-email">
              {session.user.email}
            </span>
          </div>

          <button className="ad-signout-btn" onClick={handleSignOut}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
            Sign out
          </button>
        </div>
      </header>

      <div className="ad-body">
        {/* ── Stats bar ── */}
        <div className="ad-stats">
          <div className="ad-stat">
            <span className="ad-stat-num display">{feedback.length}</span>
            <span className="ad-stat-label mono">Total</span>
          </div>
          <div className="ad-stat-divider" />
          <div className="ad-stat">
            <span className="ad-stat-num display" style={{ color: '#f59e0b' }}>{pendingCount}</span>
            <span className="ad-stat-label mono">Pending</span>
          </div>
          <div className="ad-stat-divider" />
          <div className="ad-stat">
            <span className="ad-stat-num display" style={{ color: 'var(--accent)' }}>{reviewedCount}</span>
            <span className="ad-stat-label mono">Reviewed</span>
          </div>
          <div className="ad-stat-divider" />
          <div className="ad-stat">
            <span className="ad-stat-num display" style={{ color: 'var(--blue)' }}>{filtered.length}</span>
            <span className="ad-stat-label mono">Showing</span>
          </div>
        </div>

        {/* ── Insights & Category breakdown ── */}
        <div className="ad-insights">
          {/* Category breakdown */}
          <div className="ad-insight-card">
            <div className="ad-insight-title">
              <span>📊</span>
              Feedback by Category
            </div>
            <div className="ad-insight-content">
              {CATEGORY_ORDER.map(cat => {
                const count = catCounts[cat]
                const total = feedback.length || 1
                const pct = Math.round((count / total) * 100)
                return (
                  <div key={cat}>
                    <div className="ad-insight-row">
                      <div className="ad-insight-label">
                        {CAT_LABELS[cat]}
                      </div>
                      <div className="ad-insight-value">{count}</div>
                    </div>
                    <div className="ad-cat-bar">
                      <div
                        className="ad-cat-bar-segment"
                        style={{
                          flex: count,
                          background: CAT_CHART_COLORS[cat],
                          opacity: 0.8,
                        }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Quick insights & actions */}
          <div className="ad-insight-card">
            <div className="ad-insight-title">
              <span>⚡</span>
              Quick Insights
            </div>
            <div className="ad-insight-content">
              <div className="ad-insight-row">
                <div className="ad-insight-label">Response Rate</div>
                <div className="ad-insight-value">
                  {feedback.length > 0 ? Math.round((reviewedCount / feedback.length) * 100) : 0}%
                </div>
              </div>
              <div className="ad-insight-row">
                <div className="ad-insight-label">Avg per Category</div>
                <div className="ad-insight-value">
                  {feedback.length > 0 ? (feedback.length / CATEGORY_ORDER.length).toFixed(1) : 0}
                </div>
              </div>
              {mostRecent && (
                <div className="ad-insight-row">
                  <div className="ad-insight-label">Latest Submission</div>
                  <div className="ad-insight-value" style={{ fontSize: '12px', color: 'var(--text-2)' }}>
                    {new Date(mostRecent.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              )}
            </div>
            <div className="ad-quick-actions">
              <button className="ad-quick-btn" onClick={handleMarkAllReviewed} title="Mark all feedback as reviewed">
                ✓ Mark All
              </button>
              <button className="ad-quick-btn" onClick={handleExportCSV} title="Export feedback as CSV">
                ↓ Export
              </button>
              <button
                className="ad-quick-btn"
                onClick={() => { setFilterCategory('all'); setFilterStatus('all'); setSearchQuery('') }}
                title="Clear all filters"
              >
                ⟳ Reset
              </button>
              <button
                className="ad-quick-btn"
                onClick={() => setFilterStatus(filterStatus === 'pending' ? 'all' : 'pending')}
                title="View pending feedback"
              >
                ⏱ Pending
              </button>
            </div>
          </div>
        </div>
        <div className="ad-filters">
          {/* Search */}
          <div className="ad-search-wrap">
            <svg className="ad-search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input
              type="text"
              className="ad-search"
              placeholder="Search messages…"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button className="ad-search-clear" onClick={() => setSearchQuery('')}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            )}
          </div>

          {/* Category filter */}
          <div className="ad-filter-group">
            <span className="ad-filter-label mono">Category</span>
            <div className="ad-filter-pills">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  className={`ad-pill ${filterCategory === cat ? 'ad-pill--active' : ''}`}
                  onClick={() => setFilterCategory(cat)}
                >
                  {CAT_LABELS[cat]}
                </button>
              ))}
            </div>
          </div>

          {/* Status filter */}
          <div className="ad-filter-group">
            <span className="ad-filter-label mono">Status</span>
            <div className="ad-filter-pills">
              {STATUSES.map(s => (
                <button
                  key={s}
                  className={`ad-pill ${filterStatus === s ? 'ad-pill--active' : ''}`}
                  onClick={() => setFilterStatus(s)}
                >
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Sort */}
          <button
            className="ad-sort-btn"
            onClick={() => setSortOrder(o => o === 'desc' ? 'asc' : 'desc')}
            title="Toggle sort order"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {sortOrder === 'desc' ? (
                <>
                  <line x1="12" y1="5" x2="12" y2="19"/>
                  <polyline points="19 12 12 19 5 12"/>
                </>
              ) : (
                <>
                  <line x1="12" y1="19" x2="12" y2="5"/>
                  <polyline points="5 12 12 5 19 12"/>
                </>
              )}
            </svg>
            {sortOrder === 'desc' ? 'Newest first' : 'Oldest first'}
          </button>
          <button
            className="ad-sort-btn"
            onClick={handleExportCSV}
            title="Export visible feedback as CSV"
            style={{ marginLeft: 8 }}
          >
            Export CSV
          </button>

          <button
            className="ad-sort-btn"
            onClick={handleMarkAllReviewed}
            title="Mark all visible feedback as reviewed"
            style={{ marginLeft: 8 }}
          >
            Mark all reviewed
          </button>
        </div>

        {/* ── Feedback list ── */}
        <div className="ad-list">
          {loading ? (
            <div className="ad-loading">
              <div className="spinner" />
              <p className="mono">Loading feedback…</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="ad-empty">
              <div className="ad-empty-icon">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                </svg>
              </div>
              <p className="ad-empty-title display">No feedback found</p>
              <p className="ad-empty-sub">
                {feedback.length === 0
                  ? 'No submissions yet. Share the form link to start collecting feedback.'
                  : 'No items match your current filters.'}
              </p>
              {(filterCategory !== 'all' || filterStatus !== 'all' || searchQuery) && (
                <button
                  className="ad-clear-filters"
                  onClick={() => { setFilterCategory('all'); setFilterStatus('all'); setSearchQuery('') }}
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            filtered.map((item, i) => (
              <FeedbackItem
                key={item.id}
                item={item}
                index={i}
                onToggleReviewed={handleToggleReviewed}
                onDelete={handleDelete}
              />
            ))
          )}
        </div>
      </div>
    </div>
  )
}
