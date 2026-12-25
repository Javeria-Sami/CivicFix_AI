import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Bot } from 'lucide-react'
import { complaintsService } from '@/services/complaintsService'
import { Button } from '@/components/ui/Button'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { EmptyState, ErrorAlert, LoadingSkeleton } from '@/components/common/StateFeedback'

export function AuthorityAIReviewPage() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['complaints', 'ai-review-queue'],
    queryFn: () => complaintsService.list({ page: 1, page_size: 20 }),
  })

  const items = data?.items ?? []

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#142B45]">AI Analysis Review</h1>
        <p className="text-sm text-[#667085]">
          Review AI classification, summaries, and duplicate candidates. Phase 5 will activate live Gemini analysis and duplicate endpoints.
        </p>
      </div>

      <div className="rounded-[14px] border border-[#C5E4D5] bg-[#E9F4EF] p-4 flex items-start gap-3 text-sm text-[#126B49]">
        <Bot className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <p className="font-semibold">Phase 5 AI Integration Pending</p>
          <p className="text-xs text-[#344054] mt-0.5">
            This queue displays real complaints and their current <code>ai_status</code> from the Phase 3 backend. Automated AI predictions and duplicate match scores will populate once Phase 5 is implemented.
          </p>
        </div>
      </div>

      {isLoading && <LoadingSkeleton rows={4} />}
      {isError && <ErrorAlert message="Unable to load review queue." onRetry={() => void refetch()} />}
      {!isLoading && !isError && items.length === 0 && (
        <EmptyState title="No complaints in queue" description="Submitted complaints will appear here for review." />
      )}

      {!isLoading && !isError && items.length > 0 && (
        <div className="space-y-3">
          {items.map((c) => (
            <div key={c.id} className="rounded-[14px] border border-[#E7EDF2] bg-white p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-[#142B45]">{c.tracking_code}</span>
                  <span className="text-xs text-[#667085]">&middot; {c.category.name}</span>
                  <span className="rounded-full bg-[#F4F7FA] px-2.5 py-0.5 text-xs font-semibold text-[#344054]">
                    AI: {c.ai_status}
                  </span>
                </div>
                <p className="mt-1 text-sm text-[#344054] line-clamp-1">{c.description}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <StatusBadge status={c.status} />
                <Link to={`/authority/complaints/${c.id}`}>
                  <Button variant="outline">Inspect</Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
