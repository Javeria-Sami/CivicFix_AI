import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  BarChart3,
  Bell,
  Bot,
  CheckSquare,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Map as MapIcon,
  MapPinned,
  Menu,
  Settings,
  UserCheck,
  Users,
  X,
} from 'lucide-react'
import { useAuth } from '@/features/auth/AuthContext'
import { Button } from '@/components/ui/Button'
import type { RoleSlug } from '@/types/api'

interface NavItem {
  to: string
  label: string
  Icon: typeof LayoutDashboard
  roles: RoleSlug[]
}

const NAV_ITEMS: NavItem[] = [
  { to: '/authority/dashboard', label: 'Dashboard', Icon: LayoutDashboard, roles: ['field_staff', 'complaint_officer', 'authority_admin'] },
  { to: '/authority/complaints', label: 'Complaints', Icon: ClipboardList, roles: ['field_staff', 'complaint_officer', 'authority_admin'] },
  { to: '/authority/ai-review', label: 'AI Review', Icon: Bot, roles: ['complaint_officer', 'authority_admin'] },
  { to: '/authority/map', label: 'Geographic Intel', Icon: MapIcon, roles: ['field_staff', 'complaint_officer', 'authority_admin'] },
  { to: '/authority/assignments', label: 'Assignments', Icon: UserCheck, roles: ['complaint_officer', 'authority_admin'] },
  { to: '/authority/resolutions', label: 'Resolutions', Icon: CheckSquare, roles: ['field_staff', 'complaint_officer', 'authority_admin'] },
  { to: '/authority/notifications', label: 'Notifications', Icon: Bell, roles: ['field_staff', 'complaint_officer', 'authority_admin'] },
  { to: '/authority/analytics', label: 'Analytics', Icon: BarChart3, roles: ['complaint_officer', 'authority_admin'] },
  { to: '/authority/staff', label: 'Staff Management', Icon: Users, roles: ['authority_admin'] },
  { to: '/authority/settings', label: 'Settings & Categories', Icon: Settings, roles: ['authority_admin'] },
]

export function AuthorityLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleLogout = async () => {
    navigate('/authority/login', { replace: true })
    await logout()
  }

  const role = user?.role.slug
  const visibleItems = NAV_ITEMS.filter((item) => (role ? item.roles.includes(role) : false))

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-sm font-medium transition-colors min-h-[44px] ${
      isActive
        ? 'bg-[#E9F4EF] text-[#16845B] font-semibold'
        : 'text-[#344054] hover:bg-[#F4F7FA] hover:text-[#142B45]'
    }`

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <Link to="/authority/dashboard" className="mb-6 flex items-center gap-2.5 px-2 text-lg font-extrabold text-[#142B45]">
          <span className="grid h-9 w-9 place-items-center rounded-[10px] bg-[#142B45] text-white">
            <MapPinned className="h-5 w-5" aria-hidden="true" />
          </span>
          <span>
            CivicFix <span className="text-[#16845B]">Ops</span>
          </span>
        </Link>

        <nav className="space-y-1" aria-label="Authority navigation">
          {visibleItems.map(({ to, label, Icon }) => (
            <NavLink key={to} to={to} onClick={() => setSidebarOpen(false)} className={linkClass}>
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="border-t border-[#E7EDF2] pt-4">
        <div className="mb-3 px-2">
          <p className="truncate text-sm font-semibold text-[#142B45]">{user?.full_name}</p>
          <p className="truncate text-xs text-[#667085]">{user?.role.name}</p>
        </div>
        <Button variant="outline" onClick={handleLogout} className="w-full justify-start">
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Sign out
        </Button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen flex bg-[#F4F7FA]">
      <aside className="hidden lg:block w-[260px] shrink-0 border-r border-[#E7EDF2] bg-white">
        {sidebarContent}
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div className="fixed inset-0 bg-[#142B45]/40" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-50 w-[260px] bg-white border-r border-[#E7EDF2]">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="absolute right-3 top-3 inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#142B45]"
              aria-label="Close sidebar"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-[#E7EDF2] bg-white px-4 sm:px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#D0D5DD] text-[#142B45]"
              aria-label="Open authority navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-semibold text-[#142B45]">Authority Operations Portal</span>
          </div>
          <span className="rounded-full bg-[#EAF0F6] px-3 py-1 text-xs font-semibold text-[#142B45]">
            {user?.role.name}
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
