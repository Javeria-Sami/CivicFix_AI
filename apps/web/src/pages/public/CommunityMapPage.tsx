import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { categoriesService, mapsService } from '@/services/complaintsService'
import { ComplaintsMap } from '@/components/maps/ComplaintsMap'
import { EmptyState, ErrorAlert, LoadingSkeleton } from '@/components/common/StateFeedback'

export function CommunityMapPage() {
  const navigate = useNavigate()
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState('')

  const { data: categories = [] } = useQuery({
    queryKey: ['categories', 'active'],
    queryFn: () => categoriesService.list(false),
  })

  const { data: markers = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['maps', 'public', { category, status }],
    queryFn: () => mapsService.publicMarkers({ category: category || undefined, status: status || undefined }),
  })

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#142B45]">Community Complaint Map</h1>
          <p className="text-sm text-[#667085]">
            Privacy-safe view of reported issues in Peshawar. Approximate locations only; no reporter details are shown.
          </p>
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
        </div>
      </div>

      {isLoading && <LoadingSkeleton rows={4} />}
      {isError && <ErrorAlert message="Unable to load public map markers." onRetry={() => void refetch()} />}
      {!isLoading && !isError && markers.length === 0 && (
        <EmptyState
          title="No public reports match these filters"
          description="Try selecting a different category or status filter."
        />
      )}
      {!isLoading && !isError && markers.length > 0 && (
        <ComplaintsMap
          markers={markers.map((m) => ({
            tracking_code: m.tracking_code,
            category_name: m.category_name,
            status: m.status,
            latitude: m.approx_latitude,
            longitude: m.approx_longitude,
            created_at: m.created_at,
          }))}
          onSelectMarker={(m) => navigate(`/track/${encodeURIComponent(m.tracking_code)}`)}
        />
      )}

      <div className="flex flex-wrap gap-4 rounded-[12px] border border-[#E7EDF2] bg-white px-4 py-3 text-xs text-[#344054]">
        <span className="font-semibold text-[#142B45]">Legend:</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-[#142B45]" /> Submitted / Under Review</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-[#F0B429]" /> In Progress</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-[#16845B]" /> Assigned / Resolved</span>
      </div>
    </div>
  )
}
