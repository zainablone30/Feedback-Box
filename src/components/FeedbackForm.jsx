import { useState } from 'react'
import { supabase } from '../supabaseClient'
import './FeedbackForm.css'

const CATEGORIES = [
  { value: 'academic',     label: 'Academic',      icon: '📚' },
  { value: 'facilities',   label: 'Facilities',    icon: '🏛️' },
  { value: 'teaching',     label: 'Teaching',      icon: '🎓' },
  { value: 'administration', label: 'Admin',       icon: '📋' },
  { value: 'campus-life',  label: 'Campus Life',   icon: '🌿' },
  { value: 'other',        label: 'Other',         icon: '💬' },
]

export default function FeedbackForm({ onAdminClick }) {
  const [message, setMessage]   = useState('')
  const [category, setCategory] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted]   = useState(false)
  const [error, setError]           = useState(null)
  const [charCount, setCharCount]   = useState(0)

  const MAX_CHARS = 800

  function handleMessageChange(e) {
    const val = e.target.value
    if (val.length <= MAX_CHARS) {
      setMessage(val)
      setCharCount(val.length)
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!message.trim() || !category) return

    setSubmitting(true)
    setError(null)

    const { error: err } = await supabase
      .from('feedback')
      .insert([{ message: message.trim(), category }])

    setSubmitting(false)

    if (err) {
      setError('Submission failed. Please try again.')
      console.error(err)
    } else {
      setSubmitted(true)
    }
  }

  function handleReset() {
    setSubmitted(false)
    setMessage('')
    setCategory('')
    setCharCount(0)
    setError(null)
  }

  if (submitted) {
    return (
      <div className="fb-shell">
        <header className="fb-header">
          <div className="fb-logo">
            <span className="fb-logo-mark" />
            <span className="fb-logo-text">EchoBox</span>
          </div>
        </header>

        <main className="fb-main">
          <div className="fb-success" role="alert">
            <div className="fb-success-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <h2 className="fb-success-title display">Your voice was heard.</h2>
            <p className="fb-success-body">
              Your feedback has been submitted anonymously. No account,
              no trace — just your words reaching the people who need to hear them.
            </p>
            <button className="fb-btn-ghost" onClick={handleReset}>
              Submit another
            </button>
          </div>
        </main>

        <footer className="fb-footer">
          <button className="fb-admin-trigger" onClick={onAdminClick}>
            <span className="fb-admin-dot" />
            Admin access
          </button>
        </footer>
      </div>
    )
  }

  return (
    <div className="fb-shell">
      <header className="fb-header">
        <div className="fb-logo">
          <span className="fb-logo-mark" />
          <span className="fb-logo-text">EchoBox</span>
        </div>
        <span className="fb-badge">Anonymous</span>
      </header>

      <main className="fb-main">
        <div className="fb-hero">
          <p className="fb-hero-eyebrow mono">BSE-6 · Bahria University</p>
          <h1 className="fb-hero-title display">
            Speak freely.<br />
            <span className="fb-hero-accent">No identity required.</span>
          </h1>
          <p className="fb-hero-desc">
            Your feedback is completely anonymous. No login, no name, no trace.
            Submit anything you feel needs to be heard.
          </p>
        </div>

        <form className="fb-form" onSubmit={handleSubmit} noValidate>
          {/* Category selector */}
          <fieldset className="fb-fieldset">
            <legend className="fb-label">Category</legend>
            <div className="fb-categories">
              {CATEGORIES.map(cat => (
                <button
                  key={cat.value}
                  type="button"
                  className={`fb-cat-pill ${category === cat.value ? 'fb-cat-pill--active' : ''}`}
                  onClick={() => setCategory(cat.value)}
                >
                  <span className="fb-cat-icon">{cat.icon}</span>
                  {cat.label}
                </button>
              ))}
            </div>
          </fieldset>

          {/* Message textarea */}
          <div className="fb-fieldset">
            <label className="fb-label" htmlFor="fb-message">
              Your feedback
            </label>
            <div className={`fb-textarea-wrap ${message.length > 0 ? 'fb-textarea-wrap--active' : ''}`}>
              <textarea
                id="fb-message"
                className="fb-textarea"
                placeholder="Type your message here. Be honest — no one knows it's you."
                value={message}
                onChange={handleMessageChange}
                rows={6}
                required
              />
              <div className="fb-char-count mono">
                <span className={charCount > MAX_CHARS * 0.9 ? 'fb-char-warn' : ''}>
                  {charCount}
                </span>
                /{MAX_CHARS}
              </div>
            </div>
          </div>

          {error && (
            <div className="fb-error" role="alert">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              {error}
            </div>
          )}

          <button
            type="submit"
            className={`fb-btn-submit ${submitting ? 'fb-btn-submit--loading' : ''}`}
            disabled={submitting || !message.trim() || !category}
          >
            {submitting ? (
              <>
                <span className="fb-btn-spinner" />
                Submitting…
              </>
            ) : (
              <>
                Send feedback
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
                </svg>
              </>
            )}
          </button>

          <p className="fb-privacy-note mono">
            🔒 No cookies. No tracking. Completely anonymous.
          </p>
        </form>
      </main>

      <footer className="fb-footer">
        <button className="fb-admin-trigger" onClick={onAdminClick}>
          <span className="fb-admin-dot" />
          Admin access
        </button>
      </footer>
    </div>
  )
}
