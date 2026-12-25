import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { PlusCircle, Search } from 'lucide-react'
import { categoriesService, complaintsService } from '@/services/complaintsService'
import { Button } from '@/components/ui/Button'
import { PriorityBadge, StatusBadge } from '@/components/ui/StatusBadge'
import { EmptyState, ErrorAlert, LoadingSkeleton } from '@/components/common/StateFeedback'
import { formatDate } from '@/lib/utils'

export function MyComplaintsPage() {
  const [page, setPage] = useState(1)
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const [categoryId, setCategoryId] = useState('')

  const { data: categories = [] } = useQuery({
    queryKey: ['categories', 'active'],
    queryFn: () => categoriesService.list(false),
  })

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['complaints', 'mine', { page, q, status, categoryId }],
    queryFn: () =>
      complaintsService.list({
        page,
        page_size: 10,
        q: q || undefined,
        status: status || undefined,
        category_id: categoryId || undefined,
      }),
  })

  return (
    <div className="mx-auto max-w-[1120px] px-4 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#142B45]">My Complaints</h1>
          <p className="text-sm text-[#667085]">Search and follow the status of your submitted reports.</p>
        </div>
        <Link to="/citizen/report">
          <Button>
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            Report a Problem
          </Button>
        </Link>
      </div>

      <div className="rounded-[14px] border border-[#E7EDF2] bg-white p-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative sm:col-span-2 min-w-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#667085]" aria-hidden="true" />
          <input
            type="search"
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              setPage(1)
            }}
            placeholder="Search by tracking code or keyword..."
            aria-label="Search complaints"
            className="w-full min-h-[44px] rounded-[10px] border border-[#D0D5DD] pl-9 pr-3 text-sm"
          />
        </div>
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value)
            setPage(1)
          }}
          aria-label="Filter by status"
          className="min-h-[44px] rounded-[10px] border border-[#D0D5DD] px-3 text-sm bg-white"
        >
          <option value="">All Statuses</option>
          <option value="submitted">Submitted</option>
          <option value="under_review">Under Review</option>
          <option value="assigned">Assigned</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
          <option value="rejected">Rejected</option>
        </select>
        <select
          value={categoryId}
          onChange={(e) => {
            setCategoryId(e.target.value)
            setPage(1)
          }}
          aria-label="Filter by category"
          className="min-h-[44px] rounded-[10px] border border-[#D0D5DD] px-3 text-sm bg-white"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      {isLoading && <LoadingSkeleton rows={4} />}
      {isError && <ErrorAlert message="Could not load complaints." onRetry={() => void refetch()} />}
      {!isLoading && !isError && data && data.items.length === 0 && (
        <EmptyState
          title="No complaints found"
          description="Try clearing your filters or submit a new problem report."
          action={
            <Button
              variant="outline"
              onClick={() => {
                setQ('')
                setStatus('')
                setCategoryId('')
                setPage(1)
              }}
            >
              Clear Filters
            </Button>
          }
        />
      )}

      {!isLoading && !isError && data && data.items.length > 0 && (
        <div className="space-y-3">
          {data.items.map((c) => (
            <article
              key={c.id}
              className="rounded-[14px] border border-[#E7EDF2] bg-white p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-[#142B45]">{c.tracking_code}</span>
                  <span className="text-xs text-[#667085]">&middot; {c.category.name}</span>
                  <span className="text-xs text-[#667085]">&middot; {formatDate(c.created_at)}</span>
                </div>
                <p className="text-sm text-[#344054] line-clamp-2">{c.title || c.description}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <StatusBadge status={c.status} />
                <PriorityBadge priority={c.priority} />
                <Link to={`/citizen/complaints/${c.id}`}>
                  <Button variant="outline">View Details</Button>
                </Link>
              </div>
            </article>
          ))}

          <div className="flex items-center justify-between pt-2">
            <p className="text-xs text-[#667085]">
              Page {data.page} of {data.total_pages} ({data.total} total)
            </p>
            <div className="flex gap-2">
              <Button variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                Previous
              </Button>
              <Button
                variant="outline"
                disabled={page >= data.total_pages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
