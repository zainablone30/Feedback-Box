import { useState, useEffect } from 'react'
import { supabase, supabaseConfigError } from './supabaseClient'
import FeedbackForm from './components/FeedbackForm'
import AdminLogin from './components/AdminLogin'
import AdminDashboard from './components/AdminDashboard'
import './App.css'

export default function App() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showAdminLogin, setShowAdminLogin] = useState(false)

  useEffect(() => {
    if (supabaseConfigError || !supabase) {
      setLoading(false)
      return undefined
    }
    // Check existing session on mount
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setLoading(false)
    })

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      if (session) setShowAdminLogin(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  if (supabaseConfigError) {
    return (
      <div className="config-error">
        <div className="config-error__inner">
          <p className="config-error__title">Supabase not configured</p>
          <p className="config-error__text">{supabaseConfigError}</p>
          <p className="config-error__hint">Restart the dev server after adding the .env.local file.</p>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>INITIALISING ECHOBOX...</p>
      </div>
    )
  }

  return (
    <>
      <div className="noise-overlay" />
      {session ? (
        <AdminDashboard session={session} />
      ) : showAdminLogin ? (
        <AdminLogin onBack={() => setShowAdminLogin(false)} />
      ) : (
        <FeedbackForm onAdminClick={() => setShowAdminLogin(true)} />
      )}
    </>
  )
}
