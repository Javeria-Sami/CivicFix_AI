import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Bot, Edit3 } from 'lucide-react'
import { aiService, complaintsService } from '@/services/complaintsService'
import { Button } from '@/components/ui/Button'
import { PriorityBadge, StatusBadge } from '@/components/ui/StatusBadge'
import { ErrorAlert, LoadingSkeleton } from '@/components/common/StateFeedback'
import { ProtectedImage } from '@/components/common/ProtectedImage'
import { LocationPickerMap } from '@/components/maps/LocationPickerMap'
import { formatDateTime } from '@/lib/utils'

export function ComplaintDetailsPage({ publicMode = false }: { publicMode?: boolean }) {
  const { id, code } = useParams<{ id?: string; code?: string }>()
  const queryClient = useQueryClient()

  const [editing, setEditing] = useState(false)
  const [editDesc, setEditDesc] = useState('')

  const citizenQuery = useQuery({
    queryKey: ['complaint', id],
    queryFn: () => complaintsService.getById(id!),
    enabled: !publicMode && Boolean(id),
  })

  const historyQuery = useQuery({
    queryKey: ['complaint-history', id],
    queryFn: () => complaintsService.getHistory(id!),
    enabled: !publicMode && Boolean(id),
  })

  const evidenceQuery = useQuery({
    queryKey: ['complaint-evidence', id],
    queryFn: () => complaintsService.getEvidence(id!),
    enabled: !publicMode && Boolean(id),
  })

  const citizenAiQuery = useQuery({
    queryKey: ['complaint-citizen-ai', id],
    queryFn: () => aiService.getCitizenSummary(id!),
    enabled: !publicMode && Boolean(id),
    retry: false,
  })

  const publicQuery = useQuery({
    queryKey: ['complaint-track', code],
    queryFn: () => complaintsService.trackPublic(code!),
    enabled: publicMode && Boolean(code),
  })

  const updateMutation = useMutation({
    mutationFn: (description: string) => complaintsService.updateCitizen(id!, { description }),
    onSuccess: async () => {
      setEditing(false)
      await queryClient.invalidateQueries({ queryKey: ['complaint', id] })
    },
  })

  if (publicMode) {
    if (publicQuery.isLoading) return <div className="mx-auto max-w-[900px] p-6"><LoadingSkeleton rows={4} /></div>
    if (publicQuery.isError || !publicQuery.data) {
      return (
        <div className="mx-auto max-w-[900px] p-6 space-y-4">
          <ErrorAlert message="No complaint found with that tracking code." onRetry={() => void publicQuery.refetch()} />
          <Link to="/"><Button variant="outline">Back Home</Button></Link>
        </div>
      )
    }
    const pub = publicQuery.data
    return (
      <div className="mx-auto max-w-[960px] px-4 py-8 space-y-6">
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#142B45] hover:underline">
          <ArrowLeft className="h-4 w-4" /> Back to Home
        </Link>
        <div className="rounded-[16px] border border-[#E7EDF2] bg-white p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-[#142B45]">{pub.tracking_code}</h1>
              <p className="text-sm text-[#667085]">{pub.category.name} &middot; Submitted {formatDateTime(pub.created_at)}</p>
            </div>
            <div className="flex gap-2">
              <StatusBadge status={pub.status} />
              <PriorityBadge priority={pub.priority} />
            </div>
          </div>
          <p className="text-xs text-[#667085]">
            Privacy notice: Reporter identity and exact private coordinates are hidden on public tracking views.
          </p>
          <LocationPickerMap latitude={pub.approx_latitude} longitude={pub.approx_longitude} interactive={false} heightClass="h-56" />
          <div>
            <h2 className="text-base font-bold text-[#142B45] mb-3">Status Timeline</h2>
            <ol className="space-y-3 border-l-2 border-[#E7EDF2] pl-4">
              {pub.history.map((h) => (
                <li key={h.id} className="text-sm">
                  <span className="font-semibold text-[#142B45]">{h.new_status.replace('_', ' ')}</span>
                  <span className="ml-2 text-xs text-[#667085]">{formatDateTime(h.created_at)}</span>
                  {h.note && <p className="text-xs text-[#344054] mt-0.5">{h.note}</p>}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    )
  }

  if (citizenQuery.isLoading) return <div className="mx-auto max-w-[1040px] p-6"><LoadingSkeleton rows={5} /></div>
  if (citizenQuery.isError || !citizenQuery.data) {
    return (
      <div className="mx-auto max-w-[1040px] p-6 space-y-4">
        <ErrorAlert message="Unable to load complaint details." onRetry={() => void citizenQuery.refetch()} />
        <Link to="/citizen/complaints"><Button variant="outline">Back to My Complaints</Button></Link>
      </div>
    )
  }

  const c = citizenQuery.data
  const history = historyQuery.data ?? []
  const evidence = evidenceQuery.data ?? []

  return (
    <div className="mx-auto max-w-[1040px] px-4 py-8 space-y-6">
      <Link to="/citizen/complaints" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#142B45] hover:underline">
        <ArrowLeft className="h-4 w-4" /> Back to My Complaints
      </Link>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-5">
          <div className="rounded-[16px] border border-[#E7EDF2] bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold text-[#142B45]">{c.tracking_code}</h1>
                <p className="text-sm text-[#667085]">{c.category.name} &middot; {formatDateTime(c.created_at)}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <StatusBadge status={c.status} />
                <PriorityBadge priority={c.priority} />
              </div>
            </div>

            {c.title && <h2 className="text-lg font-semibold text-[#142B45]">{c.title}</h2>}

            {!editing ? (
              <div className="space-y-3">
                <p className="text-sm text-[#344054] whitespace-pre-wrap">{c.description}</p>
                {c.status === 'submitted' && (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setEditDesc(c.description)
                      setEditing(true)
                    }}
                  >
                    <Edit3 className="h-4 w-4" aria-hidden="true" />
                    Edit Description
                  </Button>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <textarea
                  rows={4}
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  className="w-full rounded-[10px] border border-[#D0D5DD] p-3 text-sm"
                />
                <div className="flex gap-2">
                  <Button
                    onClick={() => updateMutation.mutate(editDesc)}
                    isLoading={updateMutation.isPending}
                  >
                    Save Changes
                  </Button>
                  <Button variant="outline" onClick={() => setEditing(false)}>Cancel</Button>
                </div>
              </div>
            )}

            <div className="rounded-[12px] border border-[#C5E4D5] bg-[#E9F4EF] p-4 text-sm space-y-1">
              <div className="flex items-center gap-2 font-semibold text-[#126B49]">
                <Bot className="h-4 w-4" aria-hidden="true" />
                <span>
                  {citizenAiQuery.data?.plain_language_note || `AI Summary Status: ${c.ai_status}`}
                </span>
              </div>
              {citizenAiQuery.data?.summary ? (
                <p className="text-xs text-[#344054]">{citizenAiQuery.data.summary}</p>
              ) : (
                <p className="text-xs text-[#344054]">
                  Your report is safely stored and queued for review by authorized staff.
                </p>
              )}
            </div>

            {c.images.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-[#142B45] mb-2">Submitted Photograph(s)</h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  {c.images.map((img) => (
                    <ProtectedImage
                      key={img.id}
                      complaintId={c.id}
                      imageId={img.id}
                      alt={img.original_filename || 'Complaint photograph'}
                    />
                  ))}
                </div>
              </div>
            )}

            <div>
              <h3 className="text-sm font-semibold text-[#142B45] mb-2">
                Location {c.address_text ? `— ${c.address_text}` : ''}
              </h3>
              <LocationPickerMap latitude={c.latitude} longitude={c.longitude} interactive={false} heightClass="h-56" />
            </div>
          </div>
        </div>

        <aside className="space-y-5">
          <div className="rounded-[16px] border border-[#E7EDF2] bg-white p-6">
            <h2 className="text-base font-bold text-[#142B45] mb-4">Status Timeline</h2>
            <ol className="space-y-4 border-l-2 border-[#E7EDF2] pl-4">
              {history.map((h) => (
                <li key={h.id} className="text-sm">
                  <p className="font-semibold text-[#142B45] capitalize">{h.new_status.replace('_', ' ')}</p>
                  <p className="text-xs text-[#667085]">{formatDateTime(h.created_at)}</p>
                  {h.note && <p className="mt-1 text-xs text-[#344054]">{h.note}</p>}
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-[16px] border border-[#E7EDF2] bg-white p-6">
            <h2 className="text-base font-bold text-[#142B45] mb-3">Resolution Updates</h2>
            {evidence.length === 0 ? (
              <p className="text-xs text-[#667085]">No field resolution notes recorded yet.</p>
            ) : (
              <ul className="space-y-3">
                {evidence.map((ev) => (
                  <li key={ev.id} className="rounded-lg bg-[#F4F7FA] p-3 text-xs">
                    <p className="text-[#142B45] font-medium">{ev.note}</p>
                    <p className="mt-1 text-[#667085]">{formatDateTime(ev.created_at)}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}
