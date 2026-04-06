import { Navigate, Outlet } from "react-router-dom"
import { useAdminAuth } from "@/hooks/useAdminAuth"

export function ProtectedRoute() {
  const { loading, user, isAdmin } = useAdminAuth()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div
          className="size-8 animate-spin rounded-full border-2 border-muted-foreground border-t-transparent"
          aria-hidden
        />
      </div>
    )
  }

  if (!user || !isAdmin) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}
