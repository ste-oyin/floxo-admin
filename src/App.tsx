import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"
import { AdminShell } from "@/components/layout/AdminShell"
import { ProtectedRoute } from "@/components/layout/ProtectedRoute"
import { LoginPage } from "@/pages/auth/LoginPage"
import { AdminDashboardPage } from "@/pages/dashboard/AdminDashboardPage"
import { JobDetailPage } from "@/pages/jobs/JobDetailPage"
import { JobsPage } from "@/pages/jobs/JobsPage"
import { OrganizationsPage } from "@/pages/organizations/OrganizationsPage"
import { SystemHealthPage } from "@/pages/system/SystemHealthPage"
import { UserDetailPage } from "@/pages/users/UserDetailPage"
import { UsersPage } from "@/pages/users/UsersPage"
import "./App.css"

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AdminShell />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="users" element={<UsersPage />} />
            <Route path="users/:id" element={<UserDetailPage />} />
            <Route path="jobs" element={<JobsPage />} />
            <Route path="jobs/:id" element={<JobDetailPage />} />
            <Route path="organizations" element={<OrganizationsPage />} />
            <Route path="system" element={<SystemHealthPage />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
