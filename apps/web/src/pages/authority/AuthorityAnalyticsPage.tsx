import { useQuery } from '@tanstack/react-query'
import { analyticsService } from '@/services/complaintsService'
import { ErrorAlert, LoadingSkeleton } from '@/components/common/StateFeedback'

export function AuthorityAnalyticsPage() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['analytics', 'summary'],
    queryFn: () => analyticsService.summary(),
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#142B45]">Analytics &amp; Operational Reports</h1>
        <p className="text-sm text-[#667085]">Aggregated real-time statistics from the CivicFix AI database.</p>
      </div>

      {isLoading && <LoadingSkeleton rows={4} />}
      {isError && <ErrorAlert message="Unable to load analytics." onRetry={() => void refetch()} />}

      {data && (
        <div className="space-y-6">
          <div className="rounded-[16px] border border-[#E7EDF2] bg-white p-6">
            <p className="text-xs font-semibold uppercase text-[#667085]">Total Recorded Complaints</p>
            <p className="mt-2 text-4xl font-extrabold text-[#142B45]">{data.total_complaints}</p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-[16px] border border-[#E7EDF2] bg-white p-5">
              <h2 className="text-base font-bold text-[#142B45] mb-3">Status Distribution</h2>
              <ul className="space-y-2 text-sm">
                {Object.entries(data.by_status).map(([k, v]) => (
                  <li key={k} className="flex justify-between capitalize">
                    <span>{k.replace('_', ' ')}</span>
                    <span className="font-bold text-[#142B45]">{v}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[16px] border border-[#E7EDF2] bg-white p-5">
              <h2 className="text-base font-bold text-[#142B45] mb-3">Category Distribution</h2>
              <ul className="space-y-2 text-sm">
                {Object.entries(data.by_category).map(([k, v]) => (
                  <li key={k} className="flex justify-between">
                    <span>{k}</span>
                    <span className="font-bold text-[#142B45]">{v}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[16px] border border-[#E7EDF2] bg-white p-5">
              <h2 className="text-base font-bold text-[#142B45] mb-3">Priority Distribution</h2>
              <ul className="space-y-2 text-sm">
                {Object.entries(data.by_priority).map(([k, v]) => (
                  <li key={k} className="flex justify-between capitalize">
                    <span>{k}</span>
                    <span className="font-bold text-[#142B45]">{v}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
