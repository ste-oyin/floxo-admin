import { useState } from "react"
import { Link, NavLink, Outlet } from "react-router-dom"
import {
  Activity,
  Building2,
  Cpu,
  LayoutDashboard,
  LogOut,
  Menu,
  Users,
} from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Separator } from "@/components/ui/separator"
import { useAdminAuth } from "@/hooks/useAdminAuth"
import { cn } from "@/lib/utils"

const nav = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/users", label: "Users", icon: Users },
  { to: "/organizations", label: "Organizations", icon: Building2 },
  { to: "/jobs", label: "Jobs", icon: Cpu },
  { to: "/system", label: "System Health", icon: Activity },
]

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <>
      <div className="flex items-center gap-2 px-3 py-4">
        <Link
          to="/"
          className="font-heading text-lg font-semibold tracking-tight text-white"
          onClick={onNavigate}
        >
          Floxo
        </Link>
        <Badge
          variant="secondary"
          className="border-0 bg-emerald-500/20 text-emerald-300"
        >
          Admin
        </Badge>
      </div>
      <Separator className="bg-white/10" />
      <nav className="flex flex-1 flex-col gap-0.5 p-2">
        {nav.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-white/10 text-white"
                  : "text-zinc-400 hover:bg-white/5 hover:text-zinc-100"
              )
            }
          >
            <item.icon className="size-4 shrink-0 opacity-80" />
            {item.label}
          </NavLink>
        ))}
      </nav>
    </>
  )
}

export function AdminShell() {
  const { user, signOut } = useAdminAuth()
  const [mobileOpen, setMobileOpen] = useState(false)

  const email = user?.email ?? ""
  const initial = email ? email[0]!.toUpperCase() : "?"

  return (
    <div className="flex min-h-screen bg-zinc-950/30">
      <aside className="hidden w-60 shrink-0 flex-col border-r border-white/10 bg-[#0c0e12] lg:flex">
        <SidebarContent />
      </aside>

      {mobileOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
        />
      ) : null}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 max-w-[85vw] flex-col border-r border-white/10 bg-[#0c0e12] transition-transform duration-200 lg:hidden",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <SidebarContent onNavigate={() => setMobileOpen(false)} />
      </aside>

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-border bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/80">
          <div className="flex items-center gap-2 lg:hidden">
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              className="border-border"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="size-4" />
            </Button>
            <span className="text-sm font-medium text-muted-foreground">
              Floxo Admin
            </span>
          </div>
          <div className="hidden lg:block" />
          <DropdownMenu>
            <DropdownMenuTrigger
              type="button"
              className="inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm outline-none hover:bg-muted focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              aria-label="Account menu"
            >
              <Avatar size="sm">
                <AvatarImage src={user?.user_metadata?.avatar_url as string | undefined} alt="" />
                <AvatarFallback>{initial}</AvatarFallback>
              </Avatar>
              <span className="hidden max-w-[200px] truncate md:inline">
                {email || "Admin"}
              </span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-40">
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onClick={() => void signOut()}>
                <LogOut className="size-4" />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>

        <main className="flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
