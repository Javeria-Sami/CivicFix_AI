import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight } from 'lucide-react'
import { useAuth } from '@/features/auth/AuthContext'
import { analyticsService, complaintsService } from '@/services/complaintsService'
import { Button } from '@/components/ui/Button'
import { PriorityBadge, StatusBadge } from '@/components/ui/StatusBadge'
import { EmptyState, ErrorAlert, LoadingSkeleton } from '@/components/common/StateFeedback'
import { formatDate } from '@/lib/utils'

export function AuthorityDashboardPage() {
  const { user } = useAuth()
  const isFieldStaff = user?.role.slug === 'field_staff'

  const summaryQuery = useQuery({
    queryKey: ['analytics', 'summary'],
    queryFn: () => analyticsService.summary(),
    enabled: !isFieldStaff,
  })

  const recentQuery = useQuery({
    queryKey: ['complaints', 'authority-recent'],
    queryFn: () => complaintsService.list({ page: 1, page_size: 8 }),
  })

  const summary = summaryQuery.data

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#142B45]">
            {isFieldStaff ? 'My Assigned Field Tasks' : 'Authority Operations Dashboard'}
          </h1>
          <p className="text-sm text-[#667085]">
            {isFieldStaff
              ? 'View your assigned complaints, update progress, and submit resolution evidence.'
              : 'Live operational metrics and incoming community complaints.'}
          </p>
        </div>
        <Link to={isFieldStaff ? '/authority/resolutions' : '/authority/complaints'}>
          <Button>
            {isFieldStaff ? 'Open Resolution Queue' : 'Manage All Complaints'}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </Link>
      </div>

      {!isFieldStaff && (
        <>
          {summaryQuery.isLoading && <LoadingSkeleton rows={2} />}
          {summaryQuery.isError && (
            <ErrorAlert
              message="Unable to load live analytics summary from the backend."
              onRetry={() => void summaryQuery.refetch()}
            />
          )}
          {summary && (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {[
                { label: 'Total', value: summary.total_complaints, cls: 'text-[#142B45]' },
                { label: 'Submitted', value: summary.by_status.submitted ?? 0, cls: 'text-[#142B45]' },
                { label: 'Under Review', value: summary.by_status.under_review ?? 0, cls: 'text-[#142B45]' },
                { label: 'Assigned', value: summary.by_status.assigned ?? 0, cls: 'text-[#16845B]' },
                { label: 'In Progress', value: summary.by_status.in_progress ?? 0, cls: 'text-[#986B08]' },
                { label: 'Resolved', value: summary.by_status.resolved ?? 0, cls: 'text-[#16845B]' },
              ].map((card) => (
                <div key={card.label} className="rounded-[14px] border border-[#E7EDF2] bg-white p-4">
                  <p className="text-xs font-semibold text-[#667085]">{card.label}</p>
                  <p className={`mt-1.5 text-2xl font-extrabold ${card.cls}`}>{card.value}</p>
                </div>
              ))}
            </div>
          )}

          {summary && (
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-[14px] border border-[#E7EDF2] bg-white p-5">
                <h2 className="text-base font-bold text-[#142B45] mb-3">By Category</h2>
                {Object.keys(summary.by_category).length === 0 ? (
                  <p className="text-xs text-[#667085]">No category data available yet.</p>
                ) : (
                  <ul className="space-y-2 text-sm">
                    {Object.entries(summary.by_category).map(([name, count]) => (
                      <li key={name} className="flex items-center justify-between">
                        <span className="text-[#344054]">{name}</span>
                        <span className="font-bold text-[#142B45]">{count}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="rounded-[14px] border border-[#E7EDF2] bg-white p-5">
                <h2 className="text-base font-bold text-[#142B45] mb-3">By Priority</h2>
                {Object.keys(summary.by_priority).length === 0 ? (
                  <p className="text-xs text-[#667085]">No priority data available yet.</p>
                ) : (
                  <ul className="space-y-2 text-sm">
                    {Object.entries(summary.by_priority).map(([prio, count]) => (
                      <li key={prio} className="flex items-center justify-between capitalize">
                        <span className="text-[#344054]">{prio}</span>
                        <span className="font-bold text-[#142B45]">{count}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </>
      )}

      <section className="rounded-[16px] border border-[#E7EDF2] bg-white p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-[#142B45]">
            {isFieldStaff ? 'Assigned Complaints' : 'Recent Submissions'}
          </h2>
          <Link to="/authority/complaints" className="text-sm font-semibold text-[#16845B] hover:underline">
            View all
          </Link>
        </div>

        {recentQuery.isLoading && <LoadingSkeleton rows={4} />}
        {recentQuery.isError && (
          <ErrorAlert message="Unable to load complaints." onRetry={() => void recentQuery.refetch()} />
        )}
        {!recentQuery.isLoading && !recentQuery.isError && (recentQuery.data?.items.length ?? 0) === 0 && (
          <EmptyState
            title="No complaints found"
            description={isFieldStaff ? 'No complaints are currently assigned to you.' : 'No complaints have been submitted yet.'}
          />
        )}

        {recentQuery.data && recentQuery.data.items.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E7EDF2] text-xs font-semibold text-[#667085]">
                  <th scope="col" className="py-2.5 pr-4">Tracking ID</th>
                  <th scope="col" className="py-2.5 pr-4">Category</th>
                  <th scope="col" className="py-2.5 pr-4">Status</th>
                  <th scope="col" className="py-2.5 pr-4">Priority</th>
                  <th scope="col" className="py-2.5 pr-4">Date</th>
                  <th scope="col" className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7EDF2]">
                {recentQuery.data.items.map((c) => (
                  <tr key={c.id} className="hover:bg-[#F9FAFB]">
                    <td className="py-3 pr-4 font-semibold text-[#142B45]">{c.tracking_code}</td>
                    <td className="py-3 pr-4 text-[#344054]">{c.category.name}</td>
                    <td className="py-3 pr-4"><StatusBadge status={c.status} /></td>
                    <td className="py-3 pr-4"><PriorityBadge priority={c.priority} /></td>
                    <td className="py-3 pr-4 text-[#667085]">{formatDate(c.created_at)}</td>
                    <td className="py-3 text-right">
                      <Link to={`/authority/complaints/${c.id}`}>
                        <Button variant="outline">Review</Button>
                      </Link>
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
