import { supabase } from "@/lib/supabase"
import type {
  Job,
  Organization,
  SystemHealth,
  SystemMetrics,
  User,
  UserDetail,
} from "@/types"

function baseUrl(): string {
  const raw = import.meta.env.VITE_API_URL ?? ""
  return raw.replace(/\/$/, "")
}

export async function apiFetch<T>(
  path: string,
  init?: RequestInit
): Promise<T> {
  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token
  const url = `${baseUrl()}${path.startsWith("/") ? path : `/${path}`}`
  const headers = new Headers(init?.headers)
  if (!headers.has("Content-Type") && init?.body) {
    headers.set("Content-Type", "application/json")
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`)
  }
  const res = await fetch(url, { ...init, headers })
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText)
    throw new Error(text || `${res.status}`)
  }
  if (res.status === 204) {
    return undefined as T
  }
  return (await res.json()) as T
}

export async function getUsers(): Promise<User[]> {
  return apiFetch<User[]>("/admin/users")
}

export async function getUser(id: string): Promise<UserDetail> {
  return apiFetch<UserDetail>(`/admin/users/${id}`)
}

export async function updateUser(
  id: string,
  body: Partial<Pick<User, "status" | "plan">>
): Promise<User> {
  return apiFetch<User>(`/admin/users/${id}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  })
}

export async function getOrganizations(): Promise<Organization[]> {
  return apiFetch<Organization[]>("/admin/organizations")
}

export async function getJobs(): Promise<Job[]> {
  return apiFetch<Job[]>("/admin/jobs")
}

export async function getJob(id: string): Promise<Job> {
  return apiFetch<Job>(`/admin/jobs/${id}`)
}

export async function retryJob(id: string): Promise<Job> {
  return apiFetch<Job>(`/admin/jobs/${id}/retry`, { method: "POST" })
}

export async function cancelJob(id: string): Promise<Job> {
  return apiFetch<Job>(`/admin/jobs/${id}/cancel`, { method: "POST" })
}

export async function getSystemHealth(): Promise<SystemHealth> {
  return apiFetch<SystemHealth>("/admin/system/health")
}

export async function getSystemMetrics(): Promise<SystemMetrics> {
  return apiFetch<SystemMetrics>("/admin/system/metrics")
}
