import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { PlusCircle, ArrowRight } from 'lucide-react'
import { useAuth } from '@/features/auth/AuthContext'
import { complaintsService } from '@/services/complaintsService'
import { Button } from '@/components/ui/Button'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { EmptyState, ErrorAlert, LoadingSkeleton } from '@/components/common/StateFeedback'
import { formatDate } from '@/lib/utils'

export function CitizenDashboardPage() {
  const { user } = useAuth()
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['complaints', 'citizen-dashboard'],
    queryFn: () => complaintsService.list({ page: 1, page_size: 20 }),
  })

  const items = data?.items ?? []
  const total = data?.total ?? 0
  const pendingCount = items.filter((c) => c.status === 'submitted' || c.status === 'under_review').length
  const inProgressCount = items.filter((c) => c.status === 'assigned' || c.status === 'in_progress').length
  const resolvedCount = items.filter((c) => c.status === 'resolved').length

  return (
    <div className="mx-auto max-w-[1120px] px-4 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#142B45]">Welcome back, {user?.full_name}</h1>
          <p className="text-sm text-[#667085]">Track your submitted community complaints and report new issues.</p>
        </div>
        <Link to="/citizen/report">
          <Button>
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            Report a Problem
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Submitted', value: total, tone: 'text-[#142B45]' },
          { label: 'Pending Review', value: pendingCount, tone: 'text-[#142B45]' },
          { label: 'In Progress', value: inProgressCount, tone: 'text-[#986B08]' },
          { label: 'Resolved', value: resolvedCount, tone: 'text-[#16845B]' },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-[14px] border border-[#E7EDF2] bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#667085]">{kpi.label}</p>
            <p className={`mt-2 text-3xl font-extrabold ${kpi.tone}`}>{isLoading ? '—' : kpi.value}</p>
          </div>
        ))}
      </div>

      <section className="rounded-[16px] border border-[#E7EDF2] bg-white p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-[#142B45]">Recent Complaints</h2>
          <Link to="/citizen/complaints" className="inline-flex items-center gap-1 text-sm font-semibold text-[#16845B] hover:underline">
            View all <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {isLoading && <LoadingSkeleton rows={3} />}
        {isError && <ErrorAlert message="Unable to load your complaints." onRetry={() => void refetch()} />}
        {!isLoading && !isError && items.length === 0 && (
          <EmptyState
            title="You haven't reported any problems yet"
            description="Submit your first community issue with a description, optional photo, and map pin."
            action={
              <Link to="/citizen/report">
                <Button>Report a Problem</Button>
              </Link>
            }
          />
        )}

        {!isLoading && !isError && items.length > 0 && (
          <div className="divide-y divide-[#E7EDF2]">
            {items.slice(0, 5).map((c) => (
              <div key={c.id} className="py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-[#142B45]">{c.tracking_code}</span>
                    <span className="text-xs text-[#667085]">&middot; {c.category.name}</span>
                    <span className="text-xs text-[#667085]">&middot; {formatDate(c.created_at)}</span>
                  </div>
                  <p className="mt-1 truncate text-sm text-[#344054]">{c.title || c.description}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <StatusBadge status={c.status} />
                  <Link to={`/citizen/complaints/${c.id}`}>
                    <Button variant="outline">View</Button>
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
