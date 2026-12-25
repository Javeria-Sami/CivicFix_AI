import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Search } from 'lucide-react'
import { categoriesService, complaintsService } from '@/services/complaintsService'
import { Button } from '@/components/ui/Button'
import { PriorityBadge, StatusBadge } from '@/components/ui/StatusBadge'
import { EmptyState, ErrorAlert, LoadingSkeleton } from '@/components/common/StateFeedback'
import { formatDate } from '@/lib/utils'

export function AuthorityComplaintsPage() {
  const [page, setPage] = useState(1)
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [priority, setPriority] = useState('')
  const [sortBy, setSortBy] = useState<'created_at' | 'priority' | 'status'>('created_at')

  const { data: categories = [] } = useQuery({
    queryKey: ['categories', 'all'],
    queryFn: () => categoriesService.list(true),
  })

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['complaints', 'authority-list', { page, q, status, categoryId, priority, sortBy }],
    queryFn: () =>
      complaintsService.list({
        page,
        page_size: 20,
        q: q || undefined,
        status: status || undefined,
        category_id: categoryId || undefined,
        priority: priority || undefined,
        sort_by: sortBy,
        sort_order: 'desc',
      }),
  })

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#142B45]">Complaint Management</h1>
        <p className="text-sm text-[#667085]">Search, filter, sort, and review community reports.</p>
      </div>

      <div className="rounded-[14px] border border-[#E7EDF2] bg-white p-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#667085]" aria-hidden="true" />
          <input
            type="search"
            value={q}
            onChange={(e) => { setQ(e.target.value); setPage(1) }}
            placeholder="Tracking ID or text..."
            aria-label="Search complaints"
            className="w-full min-h-[44px] rounded-[10px] border border-[#D0D5DD] pl-9 pr-3 text-sm"
          />
        </div>
        <select
          value={status}
          onChange={(e) => { setStatus(e.target.value); setPage(1) }}
          aria-label="Filter by status"
          className="min-h-[44px] rounded-[10px] border border-[#D0D5DD] bg-white px-3 text-sm"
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
          onChange={(e) => { setCategoryId(e.target.value); setPage(1) }}
          aria-label="Filter by category"
          className="min-h-[44px] rounded-[10px] border border-[#D0D5DD] bg-white px-3 text-sm"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <select
          value={priority}
          onChange={(e) => { setPriority(e.target.value); setPage(1) }}
          aria-label="Filter by priority"
          className="min-h-[44px] rounded-[10px] border border-[#D0D5DD] bg-white px-3 text-sm"
        >
          <option value="">All Priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="critical">Critical</option>
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'created_at' | 'priority' | 'status')}
          aria-label="Sort complaints"
          className="min-h-[44px] rounded-[10px] border border-[#D0D5DD] bg-white px-3 text-sm"
        >
          <option value="created_at">Sort: Newest</option>
          <option value="priority">Sort: Priority</option>
          <option value="status">Sort: Status</option>
        </select>
      </div>

      {isLoading && <LoadingSkeleton rows={5} />}
      {isError && <ErrorAlert message="Unable to load complaints." onRetry={() => void refetch()} />}
      {!isLoading && !isError && data && data.items.length === 0 && (
        <EmptyState
          title="No complaints match selected filters"
          description="Adjust or clear filters to view complaints."
          action={
            <Button
              variant="outline"
              onClick={() => {
                setQ('')
                setStatus('')
                setCategoryId('')
                setPriority('')
                setPage(1)
              }}
            >
              Reset Filters
            </Button>
          }
        />
      )}

      {!isLoading && !isError && data && data.items.length > 0 && (
        <div className="rounded-[16px] border border-[#E7EDF2] bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F4F7FA] border-b border-[#E7EDF2] text-xs font-semibold text-[#667085]">
                <tr>
                  <th scope="col" className="px-4 py-3">Tracking ID</th>
                  <th scope="col" className="px-4 py-3">Category</th>
                  <th scope="col" className="px-4 py-3">Description</th>
                  <th scope="col" className="px-4 py-3">Status</th>
                  <th scope="col" className="px-4 py-3">Priority</th>
                  <th scope="col" className="px-4 py-3">Date</th>
                  <th scope="col" className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7EDF2]">
                {data.items.map((c) => (
                  <tr key={c.id} className="hover:bg-[#F9FAFB]">
                    <td className="px-4 py-3 font-semibold text-[#142B45] whitespace-nowrap">{c.tracking_code}</td>
                    <td className="px-4 py-3 text-[#344054] whitespace-nowrap">{c.category.name}</td>
                    <td className="px-4 py-3 text-[#344054] max-w-xs truncate">{c.title || c.description}</td>
                    <td className="px-4 py-3 whitespace-nowrap"><StatusBadge status={c.status} /></td>
                    <td className="px-4 py-3 whitespace-nowrap"><PriorityBadge priority={c.priority} /></td>
                    <td className="px-4 py-3 text-[#667085] whitespace-nowrap">{formatDate(c.created_at)}</td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <Link to={`/authority/complaints/${c.id}`}>
                        <Button variant="outline">Review</Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between border-t border-[#E7EDF2] px-4 py-3">
            <p className="text-xs text-[#667085]">
              Page {data.page} of {data.total_pages} ({data.total} total)
            </p>
            <div className="flex gap-2">
              <Button variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
              <Button variant="outline" disabled={page >= data.total_pages} onClick={() => setPage((p) => p + 1)}>Next</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
