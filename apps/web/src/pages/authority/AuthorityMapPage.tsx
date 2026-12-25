import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { categoriesService, mapsService } from '@/services/complaintsService'
import { ComplaintsMap } from '@/components/maps/ComplaintsMap'
import { EmptyState, ErrorAlert, LoadingSkeleton } from '@/components/common/StateFeedback'

export function AuthorityMapPage() {
  const navigate = useNavigate()
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState('')
  const [priority, setPriority] = useState('')

  const { data: categories = [] } = useQuery({
    queryKey: ['categories', 'all'],
    queryFn: () => categoriesService.list(true),
  })

  const { data: markers = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['maps', 'authority', { category, status, priority }],
    queryFn: () =>
      mapsService.authorityMarkers({
        category: category || undefined,
        status: status || undefined,
        priority: priority || undefined,
      }),
  })

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#142B45]">Geographic Intelligence</h1>
          <p className="text-sm text-[#667085]">Operational map of exact complaint locations in Peshawar.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter map by category"
            className="min-h-[44px] rounded-[10px] border border-[#D0D5DD] bg-white px-3 text-sm"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>{c.name}</option>
            ))}
          </select>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            aria-label="Filter map by status"
            className="min-h-[44px] rounded-[10px] border border-[#D0D5DD] bg-white px-3 text-sm"
          >
            <option value="">All Statuses</option>
            <option value="submitted">Submitted</option>
            <option value="under_review">Under Review</option>
            <option value="assigned">Assigned</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
          </select>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            aria-label="Filter map by priority"
            className="min-h-[44px] rounded-[10px] border border-[#D0D5DD] bg-white px-3 text-sm"
          >
            <option value="">All Priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
        </div>
      </div>

      {isLoading && <LoadingSkeleton rows={4} />}
      {isError && <ErrorAlert message="Unable to load authority map markers." onRetry={() => void refetch()} />}
      {!isLoading && !isError && markers.length === 0 && (
        <EmptyState title="No complaints match map filters" description="Adjust filters to view spatial markers." />
      )}
      {!isLoading && !isError && markers.length > 0 && (
        <ComplaintsMap
          markers={markers}
          heightClass="h-[540px]"
          onSelectMarker={(m) => {
            if (m.id) navigate(`/authority/complaints/${m.id}`)
          }}
        />
      )}
    </div>
  )
}
