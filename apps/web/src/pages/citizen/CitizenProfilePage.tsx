import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Bell, CheckCheck } from 'lucide-react'
import { useAuth } from '@/features/auth/AuthContext'
import { usersService } from '@/services/authService'
import { notificationsService } from '@/services/complaintsService'
import { ApiClientError } from '@/lib/apiClient'
import { Button } from '@/components/ui/Button'
import { EmptyState, ErrorAlert, LoadingSkeleton } from '@/components/common/StateFeedback'
import { formatDateTime } from '@/lib/utils'

export function CitizenProfilePage() {
  const { user, refreshUser } = useAuth()
  const [fullName, setFullName] = useState(user?.full_name || '')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [saving, setSaving] = useState(false)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)
    setSuccessMsg(null)
    setSaving(true)
    try {
      await usersService.updateProfile({
        full_name: fullName.trim(),
        current_password: newPassword ? currentPassword : undefined,
        new_password: newPassword || undefined,
      })
      await refreshUser()
      setCurrentPassword('')
      setNewPassword('')
      setSuccessMsg('Profile updated successfully.')
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Failed to update profile.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-[640px] px-4 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#142B45]">Profile &amp; Settings</h1>
        <p className="text-sm text-[#667085]">Manage your display name and account password.</p>
      </div>

      {successMsg && (
        <div role="status" className="rounded-[12px] border border-[#C5E4D5] bg-[#E9F4EF] p-4 text-sm text-[#126B49]">
          {successMsg}
        </div>
      )}
      {errorMsg && <ErrorAlert message={errorMsg} />}

      <form onSubmit={handleSave} className="rounded-[16px] border border-[#E7EDF2] bg-white p-6 space-y-4">
        <div>
          <label className="block text-sm font-semibold text-[#142B45]">Email</label>
          <input
            type="email"
            disabled
            value={user?.email || ''}
            className="mt-1.5 w-full min-h-[44px] rounded-[10px] border border-[#E7EDF2] bg-[#F4F7FA] px-3.5 text-sm text-[#667085]"
          />
        </div>
        <div>
          <label htmlFor="prof-name" className="block text-sm font-semibold text-[#142B45]">
            Full name
          </label>
          <input
            id="prof-name"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="mt-1.5 w-full min-h-[44px] rounded-[10px] border border-[#D0D5DD] px-3.5 text-sm"
          />
        </div>
        <hr className="border-[#E7EDF2]" />
        <p className="text-xs font-semibold text-[#667085]">Change Password (optional)</p>
        <div>
          <label htmlFor="prof-curpw" className="block text-sm font-semibold text-[#142B45]">
            Current password
          </label>
          <input
            id="prof-curpw"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="mt-1.5 w-full min-h-[44px] rounded-[10px] border border-[#D0D5DD] px-3.5 text-sm"
          />
        </div>
        <div>
          <label htmlFor="prof-newpw" className="block text-sm font-semibold text-[#142B45]">
            New password (min 8 chars)
          </label>
          <input
            id="prof-newpw"
            type="password"
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="mt-1.5 w-full min-h-[44px] rounded-[10px] border border-[#D0D5DD] px-3.5 text-sm"
          />
        </div>
        <Button type="submit" isLoading={saving} loadingText="Saving...">
          Save Changes
        </Button>
      </form>
    </div>
  )
}

export function NotificationsPage({ authorityMode = false }: { authorityMode?: boolean }) {
  const queryClient = useQueryClient()
  const [page, setPage] = useState(1)
  const [unreadOnly, setUnreadOnly] = useState(false)

  const listQuery = useQuery({
    queryKey: ['notifications', 'list', { page, unreadOnly }],
    queryFn: () => notificationsService.list({ page, page_size: 20, unread_only: unreadOnly }),
  })

  const invalidate = async () => {
    await queryClient.invalidateQueries({ queryKey: ['notifications'] })
  }

  const markOneMutation = useMutation({
    mutationFn: (id: string) => notificationsService.markRead(id),
    onSuccess: invalidate,
  })

  const markAllMutation = useMutation({
    mutationFn: () => notificationsService.markAllRead(),
    onSuccess: invalidate,
  })

  const items = listQuery.data?.items ?? []
  const hasUnread = items.some((n) => !n.is_read)

  return (
    <div className={authorityMode ? 'space-y-5' : 'mx-auto max-w-[820px] px-4 py-8 space-y-5'}>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Bell className="h-6 w-6 text-[#142B45]" aria-hidden="true" />
          <h1 className="text-2xl font-bold text-[#142B45]">Notifications</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant={unreadOnly ? 'secondary' : 'outline'}
            onClick={() => {
              setUnreadOnly((v) => !v)
              setPage(1)
            }}
          >
            {unreadOnly ? 'Showing Unread' : 'Filter: Unread Only'}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={!hasUnread || markAllMutation.isPending}
            isLoading={markAllMutation.isPending}
            onClick={() => markAllMutation.mutate()}
          >
            <CheckCheck className="h-4 w-4" aria-hidden="true" />
            Mark All Read
          </Button>
        </div>
      </div>

      {listQuery.isLoading && <LoadingSkeleton rows={4} />}
      {listQuery.isError && (
        <ErrorAlert message="Unable to load notifications." onRetry={() => void listQuery.refetch()} />
      )}
      {!listQuery.isLoading && !listQuery.isError && items.length === 0 && (
        <EmptyState
          title={unreadOnly ? 'No unread notifications' : 'No notifications yet'}
          description="Updates about complaint submissions, assignments, and resolutions will appear here."
        />
      )}

      {!listQuery.isLoading && !listQuery.isError && items.length > 0 && (
        <div className="space-y-3">
          {items.map((n) => (
            <article
              key={n.id}
              className={`rounded-[14px] border p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 ${
                n.is_read ? 'border-[#E7EDF2] bg-white' : 'border-[#16845B]/40 bg-[#E9F4EF]/50'
              }`}
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-[#142B45]">{n.title}</span>
                  {!n.is_read && (
                    <span className="rounded-full bg-[#16845B] px-2 py-0.5 text-[11px] font-semibold text-white">
                      Unread
                    </span>
                  )}
                </div>
                <p className="text-sm text-[#344054]">{n.message}</p>
                <p className="text-xs text-[#667085]">{formatDateTime(n.created_at)}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {n.complaint_id && (
                  <Link to={authorityMode ? `/authority/complaints/${n.complaint_id}` : `/citizen/complaints/${n.complaint_id}`}>
                    <Button variant="outline">View Complaint</Button>
                  </Link>
                )}
                {!n.is_read && (
                  <Button
                    type="button"
                    isLoading={markOneMutation.isPending}
                    onClick={() => markOneMutation.mutate(n.id)}
                  >
                    Mark Read
                  </Button>
                )}
              </div>
            </article>
          ))}

          {listQuery.data && listQuery.data.total_pages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <p className="text-xs text-[#667085]">
                Page {listQuery.data.page} of {listQuery.data.total_pages}
              </p>
              <div className="flex gap-2">
                <Button variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                  Previous
                </Button>
                <Button
                  variant="outline"
                  disabled={page >= listQuery.data.total_pages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
