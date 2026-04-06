import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { getUser, updateUser } from "@/lib/api"
import type { UserDetail } from "@/types"

function formatDateTime(iso: string | null) {
  if (!iso) return "—"
  try {
    return new Date(iso).toLocaleString()
  } catch {
    return iso
  }
}

export function UserDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [detail, setDetail] = useState<UserDetail | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!id) return
    let cancelled = false
    void getUser(id)
      .then((data) => {
        if (!cancelled) setDetail(data)
      })
      .catch((e: unknown) => {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Failed to load user")
        }
      })
    return () => {
      cancelled = true
    }
  }, [id])

  async function setStatus(next: "active" | "disabled") {
    if (!id) return
    setBusy(true)
    setError(null)
    try {
      const updated = await updateUser(id, { status: next })
      setDetail((d) => (d ? { ...d, ...updated } : d))
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Update failed")
    } finally {
      setBusy(false)
    }
  }

  if (!id) {
    return null
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Button variant="ghost" size="sm" className="-ml-2 mb-1" onClick={() => navigate("/users")}>
            ← Users
          </Button>
          <h1 className="font-heading text-2xl font-semibold tracking-tight">
            {detail?.full_name ?? "User"}
          </h1>
          <p className="text-sm text-muted-foreground">{detail?.email}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {detail?.status === "active" ? (
            <Button
              type="button"
              variant="destructive"
              size="sm"
              disabled={busy || !detail}
              onClick={() => void setStatus("disabled")}
            >
              Disable account
            </Button>
          ) : (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={busy || !detail}
              onClick={() => void setStatus("active")}
            >
              Enable account
            </Button>
          )}
        </div>
      </div>

      {error ? (
        <p className="text-sm text-destructive">{error}</p>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Profile</CardTitle>
            <CardDescription>Identity and plan</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">User ID</span>
              <span className="max-w-[60%] break-all font-mono text-xs">
                {detail?.id ?? "—"}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Plan</span>
              <span className="capitalize">{detail?.plan ?? "—"}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Status</span>
              <Badge variant="secondary" className="capitalize">
                {detail?.status ?? "—"}
              </Badge>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Created</span>
              <span>{formatDateTime(detail?.created_at ?? null)}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Last sign-in</span>
              <span>{formatDateTime(detail?.last_sign_in_at ?? null)}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Organization</CardTitle>
            <CardDescription>Membership</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {detail?.organization ? (
              <>
                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground">Name</span>
                  <span>{detail.organization.name}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground">Plan</span>
                  <span className="capitalize">{detail.organization.plan}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground">Members</span>
                  <span className="tabular-nums">
                    {detail.organization.members_count}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground">Locations</span>
                  <span className="tabular-nums">
                    {detail.organization.locations_count}
                  </span>
                </div>
              </>
            ) : (
              <p className="text-muted-foreground">No organization linked</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent activity</CardTitle>
          <CardDescription>Jobs submitted by this user</CardDescription>
        </CardHeader>
        <CardContent className="px-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Job</TableHead>
                <TableHead>Floor plan</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!detail?.recent_jobs?.length ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-muted-foreground">
                    No recent jobs
                  </TableCell>
                </TableRow>
              ) : (
                detail.recent_jobs.map((j) => (
                  <TableRow
                    key={j.job_id}
                    className="cursor-pointer"
                    onClick={() => navigate(`/jobs/${j.job_id}`)}
                    tabIndex={0}
                    role="link"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault()
                        navigate(`/jobs/${j.job_id}`)
                      }
                    }}
                  >
                    <TableCell className="font-mono text-xs">{j.job_id}</TableCell>
                    <TableCell>{j.floor_plan_name ?? "—"}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="capitalize">
                        {j.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDateTime(j.created_at)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
