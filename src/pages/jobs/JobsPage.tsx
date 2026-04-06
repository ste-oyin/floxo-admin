import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { getJobs } from "@/lib/api"
import { cn } from "@/lib/utils"
import type { Job, JobStatus } from "@/types"

const filters: { id: JobStatus | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "queued", label: "Queued" },
  { id: "processing", label: "Processing" },
  { id: "complete", label: "Complete" },
  { id: "failed", label: "Failed" },
]

function formatDuration(ms: number | null) {
  if (ms == null) return "—"
  if (ms < 1000) return `${ms}ms`
  return `${(ms / 1000).toFixed(1)}s`
}

function formatWhen(iso: string) {
  try {
    return new Date(iso).toLocaleString()
  } catch {
    return iso
  }
}

export function JobsPage() {
  const navigate = useNavigate()
  const [jobs, setJobs] = useState<Job[]>([])
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState<JobStatus | "all">("all")
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    void getJobs()
      .then((data) => {
        if (!cancelled) setJobs(data)
      })
      .catch((e: unknown) => {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Failed to load jobs")
        }
      })
    return () => {
      cancelled = true
    }
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return jobs.filter((j) => {
      if (status !== "all" && j.status !== status) return false
      if (!q) return true
      return (
        j.id.toLowerCase().includes(q) ||
        (j.user_email ?? "").toLowerCase().includes(q) ||
        (j.floor_plan_name ?? "").toLowerCase().includes(q)
      )
    })
  }, [jobs, query, status])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          Jobs
        </h1>
        <p className="text-sm text-muted-foreground">
          Queue and pipeline runs
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Input
          placeholder="Search by ID, user, or floor plan…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="max-w-md"
        />
        <div className="flex flex-wrap gap-1">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setStatus(f.id)}
              className={cn(
                "rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
                status === f.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background hover:bg-muted"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {error ? (
        <p className="text-sm text-destructive">{error}</p>
      ) : null}

      <div className="rounded-xl border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>User</TableHead>
              <TableHead>Floor plan</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Progress</TableHead>
              <TableHead>Created</TableHead>
              <TableHead>Duration</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-muted-foreground">
                  No jobs match
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((j) => (
                <TableRow
                  key={j.id}
                  className="cursor-pointer"
                  onClick={() => navigate(`/jobs/${j.id}`)}
                  tabIndex={0}
                  role="link"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault()
                      navigate(`/jobs/${j.id}`)
                    }
                  }}
                >
                  <TableCell className="font-mono text-xs">{j.id}</TableCell>
                  <TableCell>{j.user_email ?? "—"}</TableCell>
                  <TableCell>{j.floor_plan_name ?? "—"}</TableCell>
                  <TableCell>
                    <Badge
                      variant={j.status === "failed" ? "destructive" : "secondary"}
                      className="capitalize"
                    >
                      {j.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span className="tabular-nums">{j.progress}%</span>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatWhen(j.created_at)}
                  </TableCell>
                  <TableCell className="tabular-nums text-muted-foreground">
                    {formatDuration(j.duration_ms)}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
