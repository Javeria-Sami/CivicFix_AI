import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { usersService } from '@/services/authService'
import { ApiClientError } from '@/lib/apiClient'
import { staffCreateSchema, type StaffCreateValues } from '@/schemas/forms'
import { Button } from '@/components/ui/Button'
import { ErrorAlert, LoadingSkeleton } from '@/components/common/StateFeedback'

export function AuthorityStaffPage() {
  const queryClient = useQueryClient()
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  const { data: users = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['users', 'all'],
    queryFn: () => usersService.list(),
  })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<StaffCreateValues>({
    resolver: zodResolver(staffCreateSchema),
    defaultValues: { role_slug: 'field_staff' },
  })

  const toggleActiveMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      usersService.updateStaff(id, { is_active: isActive }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['users'] })
    },
  })

  const onCreateStaff = async (values: StaffCreateValues) => {
    setErrorMsg(null)
    setSuccessMsg(null)
    try {
      await usersService.createStaff(values)
      reset({ full_name: '', email: '', password: '', role_slug: 'field_staff' })
      setSuccessMsg('Staff account created successfully.')
      await queryClient.invalidateQueries({ queryKey: ['users'] })
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Unable to create staff account.')
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#142B45]">Staff Management</h1>
        <p className="text-sm text-[#667085]">Create and manage authorized municipal staff accounts.</p>
      </div>

      {successMsg && (
        <div role="status" className="rounded-[12px] border border-[#C5E4D5] bg-[#E9F4EF] p-3.5 text-sm text-[#126B49]">
          {successMsg}
        </div>
      )}
      {errorMsg && <ErrorAlert message={errorMsg} />}

      <form onSubmit={handleSubmit(onCreateStaff)} className="rounded-[16px] border border-[#E7EDF2] bg-white p-6 space-y-4">
        <h2 className="text-base font-bold text-[#142B45]">Add Staff Member</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="st-name" className="block text-xs font-semibold text-[#142B45]">Full name</label>
            <input id="st-name" type="text" {...register('full_name')} className="mt-1 w-full min-h-[44px] rounded-[10px] border border-[#D0D5DD] px-3 text-sm" />
            {errors.full_name && <p className="mt-1 text-xs text-[#D94B4B]">{errors.full_name.message}</p>}
          </div>
          <div>
            <label htmlFor="st-email" className="block text-xs font-semibold text-[#142B45]">Email</label>
            <input id="st-email" type="email" {...register('email')} className="mt-1 w-full min-h-[44px] rounded-[10px] border border-[#D0D5DD] px-3 text-sm" />
            {errors.email && <p className="mt-1 text-xs text-[#D94B4B]">{errors.email.message}</p>}
          </div>
          <div>
            <label htmlFor="st-pw" className="block text-xs font-semibold text-[#142B45]">Initial password</label>
            <input id="st-pw" type="password" {...register('password')} className="mt-1 w-full min-h-[44px] rounded-[10px] border border-[#D0D5DD] px-3 text-sm" />
            {errors.password && <p className="mt-1 text-xs text-[#D94B4B]">{errors.password.message}</p>}
          </div>
          <div>
            <label htmlFor="st-role" className="block text-xs font-semibold text-[#142B45]">Role</label>
            <select id="st-role" {...register('role_slug')} className="mt-1 w-full min-h-[44px] rounded-[10px] border border-[#D0D5DD] bg-white px-3 text-sm">
              <option value="field_staff">Field Staff</option>
              <option value="complaint_officer">Complaint Officer</option>
              <option value="authority_admin">Authority Admin</option>
            </select>
          </div>
        </div>
        <Button type="submit" isLoading={isSubmitting}>Create Staff Account</Button>
      </form>

      <section className="rounded-[16px] border border-[#E7EDF2] bg-white p-5">
        <h2 className="text-base font-bold text-[#142B45] mb-3">All Accounts</h2>
        {isLoading && <LoadingSkeleton rows={4} />}
        {isError && <ErrorAlert message="Unable to load accounts." onRetry={() => void refetch()} />}
        {!isLoading && !isError && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E7EDF2] text-xs font-semibold text-[#667085]">
                <tr>
                  <th scope="col" className="py-2.5 pr-4">Name</th>
                  <th scope="col" className="py-2.5 pr-4">Email</th>
                  <th scope="col" className="py-2.5 pr-4">Role</th>
                  <th scope="col" className="py-2.5 pr-4">Status</th>
                  <th scope="col" className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7EDF2]">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3 pr-4 font-semibold text-[#142B45]">{u.full_name}</td>
                    <td className="py-3 pr-4 text-[#344054]">{u.email}</td>
                    <td className="py-3 pr-4 text-[#344054]">{u.role.name}</td>
                    <td className="py-3 pr-4">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${u.is_active ? 'bg-[#E9F4EF] text-[#16845B]' : 'bg-[#FDF0F0] text-[#D94B4B]'}`}>
                        {u.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <Button
                        variant="outline"
                        onClick={() => toggleActiveMutation.mutate({ id: u.id, isActive: !u.is_active })}
                      >
                        {u.is_active ? 'Deactivate' : 'Activate'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
