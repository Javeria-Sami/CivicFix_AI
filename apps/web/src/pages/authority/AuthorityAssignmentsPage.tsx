import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { complaintsService } from '@/services/complaintsService'
import { usersService } from '@/services/authService'
import { Button } from '@/components/ui/Button'
import { PriorityBadge, StatusBadge } from '@/components/ui/StatusBadge'
import { EmptyState, ErrorAlert, LoadingSkeleton } from '@/components/common/StateFeedback'
import { formatDate } from '@/lib/utils'

export function AuthorityAssignmentsPage() {
  const staffQuery = useQuery({
    queryKey: ['users', 'field_staff'],
    queryFn: () => usersService.list('field_staff'),
  })

  const assignedQuery = useQuery({
    queryKey: ['complaints', 'assigned-list'],
    queryFn: () => complaintsService.list({ page: 1, page_size: 25, status: 'assigned' }),
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#142B45]">Assignment Management</h1>
        <p className="text-sm text-[#667085]">Available field staff and currently assigned complaints.</p>
      </div>

      <section className="rounded-[16px] border border-[#E7EDF2] bg-white p-5">
        <h2 className="text-base font-bold text-[#142B45] mb-3">Field Staff Roster</h2>
        {staffQuery.isLoading && <LoadingSkeleton rows={2} />}
        {staffQuery.isError && <ErrorAlert message="Unable to load field staff." onRetry={() => void staffQuery.refetch()} />}
        {staffQuery.data && staffQuery.data.length === 0 && (
          <EmptyState title="No field staff accounts" description="An Authority Administrator can add field staff under Staff Management." />
        )}
        {staffQuery.data && staffQuery.data.length > 0 && (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {staffQuery.data.map((s) => (
              <div key={s.id} className="rounded-[12px] border border-[#E7EDF2] p-4">
                <p className="font-semibold text-[#142B45]">{s.full_name}</p>
                <p className="text-xs text-[#667085]">{s.email}</p>
                <span className={`mt-2 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${s.is_active ? 'bg-[#E9F4EF] text-[#16845B]' : 'bg-[#FDF0F0] text-[#D94B4B]'}`}>
                  {s.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-[16px] border border-[#E7EDF2] bg-white p-5">
        <h2 className="text-base font-bold text-[#142B45] mb-3">Assigned Complaints</h2>
        {assignedQuery.isLoading && <LoadingSkeleton rows={3} />}
        {assignedQuery.isError && <ErrorAlert message="Unable to load assigned complaints." />}
        {assignedQuery.data && assignedQuery.data.items.length === 0 && (
          <EmptyState title="No active assigned complaints" description="Open any submitted complaint to assign it to a field staff member." />
        )}
        {assignedQuery.data && assignedQuery.data.items.length > 0 && (
          <div className="divide-y divide-[#E7EDF2]">
            {assignedQuery.data.items.map((c) => (
              <div key={c.id} className="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <span className="font-bold text-sm text-[#142B45]">{c.tracking_code}</span>
                  <span className="ml-2 text-xs text-[#667085]">{c.category.name} &middot; {formatDate(c.created_at)}</span>
                  <p className="text-sm text-[#344054] line-clamp-1">{c.description}</p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={c.status} />
                  <PriorityBadge priority={c.priority} />
                  <Link to={`/authority/complaints/${c.id}`}>
                    <Button variant="outline">Manage</Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
