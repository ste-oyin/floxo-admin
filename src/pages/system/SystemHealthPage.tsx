import { useCallback, useEffect, useState } from "react"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { getSystemHealth, getSystemMetrics } from "@/lib/api"
import type { SystemHealth, SystemMetrics } from "@/types"

function statusBadge(status: SystemHealth["api"]["status"]) {
  if (status === "healthy") {
    return (
      <Badge className="border-0 bg-emerald-600/90 text-white hover:bg-emerald-600">
        Healthy
      </Badge>
    )
  }
  if (status === "degraded") {
    return (
      <Badge className="border-0 bg-amber-500/90 text-black hover:bg-amber-500">
        Degraded
      </Badge>
    )
  }
  return (
    <Badge variant="destructive" className="border-0">
      Unhealthy
    </Badge>
  )
}

export function SystemHealthPage() {
  const [health, setHealth] = useState<SystemHealth | null>(null)
  const [metrics, setMetrics] = useState<SystemMetrics | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setError(null)
    try {
      const [h, m] = await Promise.all([getSystemHealth(), getSystemMetrics()])
      setHealth(h)
      setMetrics(m)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to load system data")
    }
  }, [])

  useEffect(() => {
    const id = window.setInterval(() => {
      void load()
    }, 30_000)
    void Promise.resolve().then(() => load())
    return () => window.clearInterval(id)
  }, [load])

  const errPct = metrics
    ? `${(metrics.error_rate_24h * 100).toFixed(2)}%`
    : "—"

  const avgMs = metrics?.avg_processing_time_ms
  const avgLabel =
    avgMs == null ? "—" : avgMs >= 1000 ? `${(avgMs / 1000).toFixed(1)}s` : `${avgMs}ms`

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          System health
        </h1>
        <p className="text-sm text-muted-foreground">
          Refreshes every 30 seconds
        </p>
      </div>

      {error ? (
        <p className="text-sm text-destructive">{error}</p>
      ) : null}

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>API</CardTitle>
            <CardDescription>Control plane</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-between gap-2">
            {health ? statusBadge(health.api.status) : (
              <span className="text-sm text-muted-foreground">—</span>
            )}
            {health?.api.latency_ms != null ? (
              <span className="text-xs text-muted-foreground tabular-nums">
                {health.api.latency_ms}ms
              </span>
            ) : null}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Workers</CardTitle>
            <CardDescription>Processing pool</CardDescription>
          </CardHeader>
          <CardContent>
            {health ? statusBadge(health.workers.status) : (
              <span className="text-sm text-muted-foreground">—</span>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Database</CardTitle>
            <CardDescription>Primary datastore</CardDescription>
          </CardHeader>
          <CardContent>
            {health ? statusBadge(health.database.status) : (
              <span className="text-sm text-muted-foreground">—</span>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Queue depth</CardTitle>
            <CardDescription>Pending jobs</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-medium tabular-nums">
              {health?.queue_depth ?? metrics?.queue_depth ?? "—"}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Average processing time</CardTitle>
            <CardDescription>Rolling window</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-medium tabular-nums">{avgLabel}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Error rate (24h)</CardTitle>
            <CardDescription>Failed ÷ total jobs</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-medium tabular-nums">{errPct}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
