import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { CheckCircle2, Circle, Loader2, XCircle } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { cancelJob, getJob, retryJob } from "@/lib/api"
import type { Job, JobPipelineState } from "@/types"

function formatWhen(iso: string | null) {
  if (!iso) return "—"
  try {
    return new Date(iso).toLocaleString()
  } catch {
    return iso
  }
}

function StageIcon({ state }: { state: JobPipelineState }) {
  if (state.status === "complete") {
    return <CheckCircle2 className="size-4 text-emerald-500" />
  }
  if (state.status === "error") {
    return <XCircle className="size-4 text-destructive" />
  }
  if (state.status === "active") {
    return <Loader2 className="size-4 animate-spin text-primary" />
  }
  return <Circle className="size-4 text-muted-foreground" />
}

export function JobDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [job, setJob] = useState<Job | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!id) return
    let cancelled = false
    void getJob(id)
      .then((data) => {
        if (!cancelled) setJob(data)
      })
      .catch((e: unknown) => {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Failed to load job")
        }
      })
    return () => {
      cancelled = true
    }
  }, [id])

  async function onRetry() {
    if (!id) return
    setBusy(true)
    setError(null)
    try {
      const next = await retryJob(id)
      setJob(next)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Retry failed")
    } finally {
      setBusy(false)
    }
  }

  async function onCancel() {
    if (!id) return
    setBusy(true)
    setError(null)
    try {
      const next = await cancelJob(id)
      setJob(next)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Cancel failed")
    } finally {
      setBusy(false)
    }
  }

  if (!id) {
    return null
  }

  const stages =
    job?.pipeline && job.pipeline.length > 0 ? job.pipeline : defaultStages(job)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Button variant="ghost" size="sm" className="-ml-2 mb-1" onClick={() => navigate("/jobs")}>
            ← Jobs
          </Button>
          <h1 className="font-heading text-2xl font-semibold tracking-tight">
            Job
          </h1>
          <p className="font-mono text-sm text-muted-foreground">{id}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {job?.status === "failed" ? (
            <Button
              type="button"
              size="sm"
              disabled={busy}
              onClick={() => void onRetry()}
            >
              Retry
            </Button>
          ) : null}
          {job?.status === "processing" || job?.status === "queued" ? (
            <Button
              type="button"
              variant="destructive"
              size="sm"
              disabled={busy}
              onClick={() => void onCancel()}
            >
              Cancel
            </Button>
          ) : null}
        </div>
      </div>

      {error ? (
        <p className="text-sm text-destructive">{error}</p>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle>Status</CardTitle>
              {job ? (
                <Badge
                  variant={job.status === "failed" ? "destructive" : "secondary"}
                  className="capitalize"
                >
                  {job.status}
                </Badge>
              ) : null}
            </div>
            <CardDescription>Pipeline progress</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="mb-1 flex justify-between text-xs text-muted-foreground">
                <span>Progress</span>
                <span className="tabular-nums">{job?.progress ?? 0}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${job?.progress ?? 0}%` }}
                />
              </div>
            </div>
            {job?.error_message ? (
              <div
                className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
                role="alert"
              >
                {job.error_message}
              </div>
            ) : null}
            <div className="space-y-3">
              <p className="text-sm font-medium">Stages</p>
              <ul className="space-y-2">
                {stages.map((s) => (
                  <li
                    key={s.stage}
                    className="flex items-center gap-3 rounded-lg border border-border px-3 py-2 text-sm"
                  >
                    <StageIcon state={s} />
                    <div className="flex-1">
                      <div className="font-medium">{s.label}</div>
                      <div className="text-xs capitalize text-muted-foreground">
                        {s.status}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Metadata</CardTitle>
            <CardDescription>Sources and timing</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">User</span>
              <span className="max-w-[60%] truncate text-right">
                {job?.user_email ?? "—"}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">Organization</span>
              <span className="max-w-[60%] truncate text-right">
                {job?.organization_name ?? "—"}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">Floor plan</span>
              <span className="max-w-[60%] truncate text-right">
                {job?.floor_plan_name ?? "—"}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-muted-foreground">Video</span>
              <span className="break-all font-mono text-xs">
                {job?.video_url ?? job?.video_storage_path ?? "—"}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">Created</span>
              <span>{formatWhen(job?.created_at ?? null)}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">Started</span>
              <span>{formatWhen(job?.started_at ?? null)}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-muted-foreground">Completed</span>
              <span>{formatWhen(job?.completed_at ?? null)}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function defaultStages(job: Job | null): JobPipelineState[] {
  const base: JobPipelineState[] = [
    {
      stage: "upload",
      label: "Upload",
      status: "pending",
      started_at: null,
      completed_at: null,
    },
    {
      stage: "preprocess",
      label: "Preprocess",
      status: "pending",
      started_at: null,
      completed_at: null,
    },
    {
      stage: "inference",
      label: "Inference",
      status: "pending",
      started_at: null,
      completed_at: null,
    },
    {
      stage: "postprocess",
      label: "Post-process",
      status: "pending",
      started_at: null,
      completed_at: null,
    },
    {
      stage: "delivery",
      label: "Delivery",
      status: "pending",
      started_at: null,
      completed_at: null,
    },
  ]
  if (!job) return base
  const order = [
    "upload",
    "preprocess",
    "inference",
    "postprocess",
    "delivery",
  ] as const
  let idx: number
  if (job.current_stage != null) {
    const found = order.indexOf(
      job.current_stage as (typeof order)[number]
    )
    idx = found >= 0 ? found : 0
  } else {
    idx = -1
    if (job.status === "processing") idx = 0
    if (job.status === "failed") idx = 2
  }
  return base.map((b, i) => {
    if (job.status === "failed") {
      if (i < idx) {
        return { ...b, status: "complete" as const }
      }
      if (i === idx) {
        return { ...b, status: "error" as const }
      }
      return b
    }
    if (job.status === "complete") {
      return { ...b, status: "complete" as const }
    }
    if (i < idx) {
      return { ...b, status: "complete" as const }
    }
    if (i === idx) {
      return { ...b, status: "active" as const }
    }
    return b
  })
}
