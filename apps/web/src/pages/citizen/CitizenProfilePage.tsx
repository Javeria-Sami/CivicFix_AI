import React, { useState } from 'react'
import { Bell } from 'lucide-react'
import { useAuth } from '@/features/auth/AuthContext'
import { usersService } from '@/services/authService'
import { ApiClientError } from '@/lib/apiClient'
import { Button } from '@/components/ui/Button'
import { EmptyState, ErrorAlert } from '@/components/common/StateFeedback'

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

export function NotificationsPage() {
  return (
    <div className="mx-auto max-w-[820px] px-4 py-8 space-y-5">
      <div className="flex items-center gap-2.5">
        <Bell className="h-6 w-6 text-[#142B45]" aria-hidden="true" />
        <h1 className="text-2xl font-bold text-[#142B45]">Notifications</h1>
      </div>
      <EmptyState
        title="Notification feed pending backend API"
        description="The notifications database table is prepared in Phase 3, and live notification endpoints are not yet exposed. Check My Complaints for real-time status updates."
      />
    </div>
  )
}
