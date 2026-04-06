import type { User as SupabaseUser } from "@supabase/supabase-js"
import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { supabase } from "@/lib/supabase"

export function isAdminProfile(user: SupabaseUser | null): boolean {
  if (!user) return false
  const appRole = user.app_metadata?.role as string | undefined
  const metaRole = user.user_metadata?.role as string | undefined
  const flag = user.user_metadata?.is_admin as boolean | undefined
  return appRole === "admin" || metaRole === "admin" || flag === true
}

export function useAdminAuth() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<SupabaseUser | null>(null)

  useEffect(() => {
    let cancelled = false
    void supabase.auth.getSession().then(({ data }) => {
      if (cancelled) return
      setUser(data.session?.user ?? null)
      setLoading(false)
    })
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })
    return () => {
      cancelled = true
      subscription.unsubscribe()
    }
  }, [])

  const isAdmin = isAdminProfile(user)

  useEffect(() => {
    if (loading) return
    if (user && !isAdmin) {
      void supabase.auth.signOut()
      navigate("/login", { replace: true })
    }
  }, [loading, user, isAdmin, navigate])

  async function signOut() {
    await supabase.auth.signOut()
    navigate("/login", { replace: true })
  }

  return { loading, user, isAdmin, signOut }
}
