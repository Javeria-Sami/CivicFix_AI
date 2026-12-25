import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Bell, HelpCircle, LogOut, MapPinned, Menu, PlusCircle, User, X } from 'lucide-react'
import { useAuth } from '@/features/auth/AuthContext'
import { notificationsService } from '@/services/complaintsService'
import { Button } from '@/components/ui/Button'

export function CitizenLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  const unreadQuery = useQuery({
    queryKey: ['notifications', 'unread-count'],
    queryFn: () => notificationsService.unreadCount(),
    enabled: Boolean(user && user.role.slug === 'citizen'),
  })
  const unreadCount = unreadQuery.data?.unread_count ?? 0

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive ? 'bg-[#E9F4EF] text-[#16845B] font-semibold' : 'text-[#344054] hover:bg-[#F4F7FA]'
    }`

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7FA]">
      <header className="sticky top-0 z-30 border-b border-[#E7EDF2] bg-white">
        <div className="mx-auto flex h-[72px] max-w-[1200px] items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5 text-xl font-extrabold text-[#142B45]">
            <span className="grid h-9 w-9 place-items-center rounded-[10px] bg-[#16845B] text-white">
              <MapPinned className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>
              CivicFix <span className="text-[#16845B]">AI</span>
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-2" aria-label="Primary navigation">
            <NavLink to="/map" className={navLinkClass}>
              Community Map
            </NavLink>
            <NavLink to="/help" className={navLinkClass}>
              Help
            </NavLink>
            {user && user.role.slug === 'citizen' ? (
              <>
                <NavLink to="/citizen/dashboard" className={navLinkClass}>
                  Dashboard
                </NavLink>
                <NavLink to="/citizen/complaints" className={navLinkClass}>
                  My Complaints
                </NavLink>
                <NavLink to="/citizen/notifications" className={navLinkClass} aria-label="Notifications">
                  <span className="relative inline-flex items-center">
                    <Bell className="h-4 w-4 inline" />
                    {unreadCount > 0 && (
                      <span className="ml-1 rounded-full bg-[#16845B] px-1.5 py-0.2 text-[10px] font-bold text-white">
                        {unreadCount}
                      </span>
                    )}
                  </span>
                </NavLink>
                <NavLink to="/citizen/profile" className={navLinkClass} aria-label="Profile">
                  <User className="h-4 w-4 inline" />
                </NavLink>
                <Button variant="outline" onClick={handleLogout} className="ml-1">
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Sign out
                </Button>
                <Link to="/citizen/report">
                  <Button>
                    <PlusCircle className="h-4 w-4" aria-hidden="true" />
                    Report Problem
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <Link to="/authority/login" className="px-3 py-2 text-sm font-medium text-[#344054] hover:text-[#142B45]">
                  Authority Portal
                </Link>
                <Link to="/login">
                  <Button variant="outline">Sign in</Button>
                </Link>
                <Link to="/register">
                  <Button>Report a Problem</Button>
                </Link>
              </>
            )}
          </nav>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[#D0D5DD] text-[#142B45]"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t border-[#E7EDF2] bg-white px-4 py-4 space-y-2">
            <NavLink to="/map" onClick={() => setMobileOpen(false)} className="block rounded-lg px-3 py-2.5 text-sm font-medium text-[#344054]">
              Community Map
            </NavLink>
            <NavLink to="/help" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-[#344054]">
              <HelpCircle className="h-4 w-4" /> Help &amp; Support
            </NavLink>
            {user && user.role.slug === 'citizen' ? (
              <>
                <NavLink to="/citizen/dashboard" onClick={() => setMobileOpen(false)} className="block rounded-lg px-3 py-2.5 text-sm font-medium text-[#344054]">
                  Dashboard
                </NavLink>
                <NavLink to="/citizen/complaints" onClick={() => setMobileOpen(false)} className="block rounded-lg px-3 py-2.5 text-sm font-medium text-[#344054]">
                  My Complaints
                </NavLink>
                <NavLink to="/citizen/notifications" onClick={() => setMobileOpen(false)} className="block rounded-lg px-3 py-2.5 text-sm font-medium text-[#344054]">
                  Notifications
                </NavLink>
                <NavLink to="/citizen/profile" onClick={() => setMobileOpen(false)} className="block rounded-lg px-3 py-2.5 text-sm font-medium text-[#344054]">
                  Profile &amp; Settings
                </NavLink>
                <Link to="/citizen/report" onClick={() => setMobileOpen(false)} className="block">
                  <Button className="w-full">Report a Problem</Button>
                </Link>
                <Button variant="outline" onClick={handleLogout} className="w-full">
                  Sign out
                </Button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)} className="block">
                  <Button variant="outline" className="w-full">Sign in</Button>
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="block">
                  <Button className="w-full">Create Citizen Account</Button>
                </Link>
              </>
            )}
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-[#E7EDF2] bg-white py-6 text-center text-xs text-[#667085]">
        <div className="mx-auto max-w-[1200px] px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>&copy; 2026 CivicFix AI &middot; Demonstration Area: Peshawar, KP</span>
          <div className="flex gap-4">
            <Link to="/map" className="hover:text-[#142B45]">Community Map</Link>
            <Link to="/help" className="hover:text-[#142B45]">Help</Link>
            <Link to="/authority/login" className="hover:text-[#142B45]">Authority Portal</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
