import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { complaintsService } from '@/services/complaintsService'
import { Button } from '@/components/ui/Button'
import { PriorityBadge, StatusBadge } from '@/components/ui/StatusBadge'
import { EmptyState, ErrorAlert, LoadingSkeleton } from '@/components/common/StateFeedback'
import { formatDate } from '@/lib/utils'

export function AuthorityResolutionsPage() {
  const inProgressQuery = useQuery({
    queryKey: ['complaints', 'resolutions-queue'],
    queryFn: () => complaintsService.list({ page: 1, page_size: 25 }),
  })

  const activeItems = (inProgressQuery.data?.items ?? []).filter(
    (c) => c.status === 'assigned' || c.status === 'in_progress',
  )

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#142B45]">Field Resolution Queue</h1>
        <p className="text-sm text-[#667085]">
          Complaints currently assigned or in progress. Open any item to record field work notes and upload resolution evidence.
        </p>
      </div>

      {inProgressQuery.isLoading && <LoadingSkeleton rows={4} />}
      {inProgressQuery.isError && (
        <ErrorAlert message="Unable to load resolution queue." onRetry={() => void inProgressQuery.refetch()} />
      )}
      {!inProgressQuery.isLoading && !inProgressQuery.isError && activeItems.length === 0 && (
        <EmptyState
          title="No tasks awaiting field resolution"
          description="Assigned and in-progress complaints will appear here."
        />
      )}

      {activeItems.length > 0 && (
        <div className="space-y-3">
          {activeItems.map((c) => (
            <article key={c.id} className="rounded-[14px] border border-[#E7EDF2] bg-white p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-sm text-[#142B45]">{c.tracking_code}</span>
                  <span className="text-xs text-[#667085]">&middot; {c.category.name}</span>
                  <span className="text-xs text-[#667085]">&middot; {formatDate(c.created_at)}</span>
                </div>
                <p className="text-sm text-[#344054]">{c.description}</p>
                {c.address_text && <p className="text-xs text-[#667085]">Location: {c.address_text}</p>}
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <StatusBadge status={c.status} />
                <PriorityBadge priority={c.priority} />
                <Link to={`/authority/complaints/${c.id}`}>
                  <Button>Update / Add Evidence</Button>
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
