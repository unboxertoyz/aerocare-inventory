import { useEffect, useState } from 'react'
import { supabase } from './supabaseClient'

import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Production from './pages/Production'
import Packing from './pages/Packing'
import Dispatch from './pages/Dispatch'
import Layout from './components/Layout'


export default function App() {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  // 1️⃣ LOAD SESSION CORRECTLY
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
    })

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session)
      }
    )

    return () => listener.subscription.unsubscribe()
  }, [])

  // 2️⃣ LOAD PROFILE ONLY AFTER SESSION EXISTS
  useEffect(() => {
    if (!session?.user) {
      setProfile(null)
      setLoading(false)
      return
    }

    loadProfile(session.user.id)
  }, [session])

  async function loadProfile(userId) {
    setLoading(true)

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()

    if (error) {
      console.error('Profile load error:', error)
      setProfile(null)
    } else {
      setProfile(data)
    }

    setLoading(false)
  }

  // 🔄 LOADING STATE
  if (loading) {
    return <p className="p-6">Loading…</p>
  }

  // 🔐 NOT LOGGED IN
  if (!session) {
    return <Login />
  }

  // ❌ PROFILE MISSING (REAL ERROR NOW)
  if (!profile) {
    return (
      <div className="p-6">
        <p className="text-red-600 font-semibold">
          Profile exists in DB but could not be loaded.
        </p>
        <p className="text-sm text-gray-500 mt-1">
          This is usually an RLS or session issue.
        </p>
        <button
          className="mt-3 text-blue-600 underline"
          onClick={async () => {
            await supabase.auth.signOut()
            location.reload()
          }}
        >
          Logout
        </button>
      </div>
    )
  }

  // ✅ ROLE BASED ROUTING
 return <Layout profile={profile} />



}
