export type UserStatus = "active" | "disabled" | "pending"

export type PlanTier = "free" | "starter" | "pro" | "enterprise"

export interface User {
  id: string
  email: string
  full_name: string | null
  avatar_url: string | null
  organization_id: string | null
  organization_name: string | null
  plan: PlanTier
  status: UserStatus
  created_at: string
  updated_at: string
  last_sign_in_at: string | null
}

export interface Organization {
  id: string
  name: string
  owner_id: string
  owner_email: string | null
  owner_name: string | null
  plan: PlanTier
  locations_count: number
  members_count: number
  created_at: string
  updated_at: string
}

export type JobStatus =
  | "queued"
  | "processing"
  | "complete"
  | "failed"
  | "cancelled"

export type JobPipelineStage =
  | "upload"
  | "preprocess"
  | "inference"
  | "postprocess"
  | "delivery"

export interface JobPipelineState {
  stage: JobPipelineStage
  label: string
  status: "pending" | "active" | "complete" | "error"
  started_at: string | null
  completed_at: string | null
}

export interface Job {
  id: string
  user_id: string
  user_email: string | null
  user_name: string | null
  organization_id: string | null
  organization_name: string | null
  floor_plan_id: string | null
  floor_plan_name: string | null
  video_url: string | null
  video_storage_path: string | null
  status: JobStatus
  progress: number
  current_stage: JobPipelineStage | null
  pipeline: JobPipelineState[]
  error_message: string | null
  created_at: string
  started_at: string | null
  completed_at: string | null
  duration_ms: number | null
}

export type SystemHealthStatus = "healthy" | "degraded" | "unhealthy"

export interface ServiceHealth {
  status: SystemHealthStatus
  latency_ms: number | null
  last_checked_at: string
  message: string | null
}

export interface SystemHealth {
  overall: SystemHealthStatus
  api: ServiceHealth
  workers: ServiceHealth
  database: ServiceHealth
  queue_depth: number
  updated_at: string
}

export interface SystemMetrics {
  jobs_today: number
  total_users: number
  active_organizations: number
  error_rate_24h: number
  avg_processing_time_ms: number
  queue_depth: number
  collected_at: string
}

export interface UserActivityItem {
  job_id: string
  status: JobStatus
  floor_plan_name: string | null
  created_at: string
}

export interface UserDetail extends User {
  organization: Organization | null
  recent_jobs: UserActivityItem[]
}
