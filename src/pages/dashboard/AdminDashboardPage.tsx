import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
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
import { getJobs, getSystemHealth, getSystemMetrics } from "@/lib/api"
import type { Job, SystemHealth, SystemMetrics } from "@/types"

function healthBadge(overall: SystemHealth["overall"]) {
  if (overall === "healthy") {
    return (
      <Badge className="border-0 bg-emerald-600/90 text-white hover:bg-emerald-600">
        Operational
      </Badge>
    )
  }
  if (overall === "degraded") {
    return (
      <Badge className="border-0 bg-amber-500/90 text-black hover:bg-amber-500">
        Degraded
      </Badge>
    )
  }
  return (
    <Badge variant="destructive" className="border-0">
      Critical
    </Badge>
  )
}

function formatWhen(iso: string) {
  try {
    return new Date(iso).toLocaleString()
  } catch {
    return iso
  }
}

export function AdminDashboardPage() {
  const [metrics, setMetrics] = useState<SystemMetrics | null>(null)
  const [health, setHealth] = useState<SystemHealth | null>(null)
  const [recent, setRecent] = useState<Job[]>([])
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoadError(null)
      try {
        const [m, h, jobs] = await Promise.all([
          getSystemMetrics(),
          getSystemHealth(),
          getJobs(),
        ])
        if (cancelled) return
        setMetrics(m)
        setHealth(h)
        const sorted = [...jobs].sort(
          (a, b) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        )
        setRecent(sorted.slice(0, 10))
      } catch (e) {
        if (cancelled) return
        setLoadError(e instanceof Error ? e.message : "Failed to load dashboard")
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [])

  const errorRatePct = metrics
    ? `${(metrics.error_rate_24h * 100).toFixed(2)}%`
    : "—"

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          Dashboard
        </h1>
        <p className="text-sm text-muted-foreground">
          Overview of Floxo platform activity
        </p>
      </div>

      {loadError ? (
        <p className="text-sm text-destructive">{loadError}</p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total users</CardDescription>
            <CardTitle className="text-3xl tabular-nums">
              {metrics?.total_users ?? "—"}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Accounts across all organizations
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Active organizations</CardDescription>
            <CardTitle className="text-3xl tabular-nums">
              {metrics?.active_organizations ?? "—"}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            With activity in the last 30 days
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Jobs today</CardDescription>
            <CardTitle className="text-3xl tabular-nums">
              {metrics?.jobs_today ?? "—"}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Pipeline runs started today
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Error rate (24h)</CardDescription>
            <CardTitle className="text-3xl tabular-nums">{errorRatePct}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Failed jobs ÷ total jobs
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent jobs</CardTitle>
            <CardDescription>Latest ten jobs by creation time</CardDescription>
          </CardHeader>
          <CardContent className="px-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Job</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recent.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-muted-foreground">
                      No jobs to show
                    </TableCell>
                  </TableRow>
                ) : (
                  recent.map((job) => (
                    <TableRow key={job.id}>
                      <TableCell className="font-mono text-xs">
                        <Link
                          to={`/jobs/${job.id}`}
                          className="text-primary underline-offset-4 hover:underline"
                        >
                          {job.id.slice(0, 8)}…
                        </Link>
                      </TableCell>
                      <TableCell>{job.user_email ?? "—"}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="capitalize">
                          {job.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatWhen(job.created_at)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>System status</CardTitle>
            <CardDescription>Aggregated service health</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm text-muted-foreground">Overall</span>
              {health ? healthBadge(health.overall) : (
                <span className="text-sm text-muted-foreground">—</span>
              )}
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between gap-2">
                <span className="text-muted-foreground">API</span>
                <span className="capitalize">{health?.api.status ?? "—"}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-muted-foreground">Workers</span>
                <span className="capitalize">{health?.workers.status ?? "—"}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-muted-foreground">Database</span>
                <span className="capitalize">{health?.database.status ?? "—"}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-muted-foreground">Queue depth</span>
                <span className="tabular-nums">{health?.queue_depth ?? "—"}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
