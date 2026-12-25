import React, { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Bot } from 'lucide-react'
import { useAuth } from '@/features/auth/AuthContext'
import { aiService, categoriesService, complaintsService } from '@/services/complaintsService'
import { usersService } from '@/services/authService'
import { ApiClientError } from '@/lib/apiClient'
import { Button } from '@/components/ui/Button'
import { PriorityBadge, StatusBadge } from '@/components/ui/StatusBadge'
import { ErrorAlert, LoadingSkeleton } from '@/components/common/StateFeedback'
import { ProtectedImage } from '@/components/common/ProtectedImage'
import { LocationPickerMap } from '@/components/maps/LocationPickerMap'
import { formatDateTime } from '@/lib/utils'
import type { ComplaintStatus, PriorityLevel } from '@/types/api'

export function AuthorityComplaintDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const isTriage = user?.role.slug === 'complaint_officer' || user?.role.slug === 'authority_admin'

  const [assigneeId, setAssigneeId] = useState('')
  const [teamName, setTeamName] = useState('')
  const [nextStatus, setNextStatus] = useState<ComplaintStatus>(isTriage ? 'under_review' : 'in_progress')
  const effectiveNextStatus: ComplaintStatus = isTriage ? nextStatus : 'in_progress'
  const [statusNote, setStatusNote] = useState('')
  const [overridePriority, setOverridePriority] = useState<PriorityLevel>('medium')
  const [overrideCatId, setOverrideCatId] = useState('')
  const [evidenceNote, setEvidenceNote] = useState('')
  const [evidenceFile, setEvidenceFile] = useState<File | null>(null)
  const [actionMsg, setActionMsg] = useState<string | null>(null)
  const [actionErr, setActionErr] = useState<string | null>(null)

  const complaintQuery = useQuery({
    queryKey: ['complaint', id],
    queryFn: () => complaintsService.getById(id!),
    enabled: Boolean(id),
  })

  const historyQuery = useQuery({
    queryKey: ['complaint-history', id],
    queryFn: () => complaintsService.getHistory(id!),
    enabled: Boolean(id),
  })

  const evidenceQuery = useQuery({
    queryKey: ['complaint-evidence', id],
    queryFn: () => complaintsService.getEvidence(id!),
    enabled: Boolean(id),
  })

  const aiQuery = useQuery({
    queryKey: ['complaint-ai', id],
    queryFn: () => aiService.getAnalysis(id!),
    enabled: isTriage && Boolean(id),
    retry: false,
  })

  const duplicatesQuery = useQuery({
    queryKey: ['complaint-duplicates', id],
    queryFn: () => aiService.getDuplicates(id!),
    enabled: isTriage && Boolean(id),
  })

  const reanalyzeMutation = useMutation({
    mutationFn: () => aiService.reanalyze(id!),
    onSuccess: async () => {
      setActionErr(null)
      setActionMsg('AI analysis re-run completed.')
      await queryClient.invalidateQueries({ queryKey: ['complaint-ai', id] })
      await queryClient.invalidateQueries({ queryKey: ['complaint-duplicates', id] })
      await queryClient.invalidateQueries({ queryKey: ['complaint', id] })
    },
    onError: (err) => setActionErr(err instanceof ApiClientError ? err.message : 'Re-analysis failed.'),
  })

  const dupReviewMutation = useMutation({
    mutationFn: ({ matchId, status }: { matchId: string; status: 'confirmed' | 'dismissed' }) =>
      aiService.reviewDuplicate(matchId, status),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['complaint-duplicates', id] })
    },
  })

  const staffQuery = useQuery({
    queryKey: ['users', 'field_staff'],
    queryFn: () => usersService.list('field_staff'),
    enabled: isTriage,
  })

  const categoriesQuery = useQuery({
    queryKey: ['categories', 'active'],
    queryFn: () => categoriesService.list(false),
    enabled: isTriage,
  })

  const invalidateAll = async () => {
    await queryClient.invalidateQueries({ queryKey: ['complaint', id] })
    await queryClient.invalidateQueries({ queryKey: ['complaint-history', id] })
    await queryClient.invalidateQueries({ queryKey: ['complaint-evidence', id] })
    await queryClient.invalidateQueries({ queryKey: ['complaints'] })
    await queryClient.invalidateQueries({ queryKey: ['analytics'] })
  }

  const assignMutation = useMutation({
    mutationFn: () =>
      complaintsService.assign(id!, {
        assigned_to: assigneeId,
        team_name: teamName.trim() || undefined,
      }),
    onSuccess: async () => {
      setActionErr(null)
      setActionMsg('Complaint assigned successfully.')
      await invalidateAll()
    },
    onError: (err) => setActionErr(err instanceof ApiClientError ? err.message : 'Assignment failed.'),
  })

  const statusMutation = useMutation({
    mutationFn: () =>
      complaintsService.transitionStatus(id!, {
        new_status: effectiveNextStatus,
        note: statusNote.trim() || undefined,
      }),
    onSuccess: async () => {
      setActionErr(null)
      setStatusNote('')
      setActionMsg('Complaint status updated.')
      await invalidateAll()
    },
    onError: (err) => setActionErr(err instanceof ApiClientError ? err.message : 'Status update failed.'),
  })

  const overrideMutation = useMutation({
    mutationFn: () =>
      complaintsService.override(id!, {
        priority: overridePriority,
        category_id: overrideCatId || undefined,
      }),
    onSuccess: async () => {
      setActionErr(null)
      setActionMsg('Official priority/category override saved.')
      await invalidateAll()
    },
    onError: (err) => setActionErr(err instanceof ApiClientError ? err.message : 'Override failed.'),
  })

  const evidenceMutation = useMutation({
    mutationFn: () => complaintsService.addEvidence(id!, evidenceNote, evidenceFile),
    onSuccess: async () => {
      setActionErr(null)
      setEvidenceNote('')
      setEvidenceFile(null)
      setActionMsg('Resolution note/evidence recorded.')
      await invalidateAll()
    },
    onError: (err) => setActionErr(err instanceof ApiClientError ? err.message : 'Failed to save evidence.'),
  })

  if (complaintQuery.isLoading) return <LoadingSkeleton rows={6} />
  if (complaintQuery.isError || !complaintQuery.data) {
    return (
      <div className="space-y-4">
        <ErrorAlert message="Unable to load complaint details." onRetry={() => void complaintQuery.refetch()} />
        <Link to="/authority/complaints"><Button variant="outline">Back to Complaints</Button></Link>
      </div>
    )
  }

  const c = complaintQuery.data
  const history = historyQuery.data ?? []
  const evidence = evidenceQuery.data ?? []

  return (
    <div className="space-y-5">
      <Link to="/authority/complaints" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#142B45] hover:underline">
        <ArrowLeft className="h-4 w-4" /> Back to Complaints
      </Link>

      {actionMsg && (
        <div role="status" className="rounded-[12px] border border-[#C5E4D5] bg-[#E9F4EF] p-3.5 text-sm text-[#126B49]">
          {actionMsg}
        </div>
      )}
      {actionErr && <ErrorAlert message={actionErr} />}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-5">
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

            {c.title && <h2 className="text-base font-semibold text-[#142B45]">{c.title}</h2>}
            <p className="text-sm text-[#344054] whitespace-pre-wrap">{c.description}</p>

            {c.images.length > 0 && (
              <div className="grid gap-3 sm:grid-cols-2">
                {c.images.map((img) => (
                  <ProtectedImage
                    key={img.id}
                    complaintId={c.id}
                    imageId={img.id}
                    alt={img.original_filename || 'Citizen evidence'}
                  />
                ))}
              </div>
            )}

            <div>
              <h3 className="text-sm font-semibold text-[#142B45] mb-2">
                Exact Location {c.address_text ? `— ${c.address_text}` : ''}
              </h3>
              <LocationPickerMap latitude={c.latitude} longitude={c.longitude} interactive={false} heightClass="h-56" />
            </div>
          </div>

          <div className="rounded-[16px] border border-[#E7EDF2] bg-white p-6">
            <h2 className="text-base font-bold text-[#142B45] mb-4">Audit &amp; Status History</h2>
            <ol className="space-y-3 border-l-2 border-[#E7EDF2] pl-4">
              {history.map((h) => (
                <li key={h.id} className="text-sm">
                  <span className="font-semibold text-[#142B45] capitalize">{h.new_status.replace('_', ' ')}</span>
                  <span className="ml-2 text-xs text-[#667085]">{formatDateTime(h.created_at)}</span>
                  {h.note && <p className="text-xs text-[#344054] mt-0.5">{h.note}</p>}
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-[16px] border border-[#C5E4D5] bg-[#E9F4EF]/70 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#126B49]">
                <Bot className="h-4 w-4" aria-hidden="true" />
                AI Recommendation (Human Review Required)
              </span>
              <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-[#142B45]">
                {c.ai_status}
              </span>
            </div>
            {aiQuery.data ? (
              <div className="space-y-2 text-xs text-[#344054]">
                {aiQuery.data.suggested_category_slug && (
                  <p>
                    <strong>Suggested Category:</strong> {aiQuery.data.suggested_category_slug}{' '}
                    {aiQuery.data.confidence !== null && `(confidence: ${Math.round(aiQuery.data.confidence * 100)}%)`}
                  </p>
                )}
                {aiQuery.data.summary && (
                  <p><strong>AI Summary:</strong> {aiQuery.data.summary}</p>
                )}
                {aiQuery.data.image_evidence && (
                  <p><strong>Image Observation:</strong> {aiQuery.data.image_evidence}</p>
                )}
                {aiQuery.data.priority_rationale?.explanation && (
                  <p><strong>Priority Rationale:</strong> {aiQuery.data.priority_rationale.explanation}</p>
                )}
                {aiQuery.data.error_message && (
                  <p className="text-[#986B08]"><strong>Note:</strong> {aiQuery.data.error_message}</p>
                )}
              </div>
            ) : (
              <p className="text-xs text-[#344054]">No AI analysis record loaded.</p>
            )}
            {isTriage && (
              <Button
                type="button"
                variant="outline"
                className="w-full"
                isLoading={reanalyzeMutation.isPending}
                onClick={() => reanalyzeMutation.mutate()}
              >
                Re-run AI Analysis
              </Button>
            )}
          </div>

          {isTriage && (duplicatesQuery.data?.length ?? 0) > 0 && (
            <div className="rounded-[16px] border border-[#F0B429]/50 bg-[#FFF8E6]/60 p-5 space-y-3">
              <h2 className="text-sm font-bold text-[#142B45]">Potential Duplicate Candidates</h2>
              <ul className="space-y-2.5">
                {duplicatesQuery.data!.map((m) => (
                  <li key={m.id} className="rounded-lg border border-[#E7EDF2] bg-white p-3 text-xs space-y-1.5">
                    <div className="flex justify-between font-semibold text-[#142B45]">
                      <span>{m.candidate_tracking_code || m.candidate_complaint_id}</span>
                      <span className="uppercase">{m.match_level}</span>
                    </div>
                    <p className="text-[#344054]">
                      Distance: {m.distance_meters}m &middot; Similarity: {Math.round(m.text_similarity * 100)}% &middot; Status: {m.review_status}
                    </p>
                    {m.review_status === 'pending_review' && (
                      <div className="flex gap-2 pt-1">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => dupReviewMutation.mutate({ matchId: m.id, status: 'confirmed' })}
                        >
                          Confirm Duplicate
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={() => dupReviewMutation.mutate({ matchId: m.id, status: 'dismissed' })}
                        >
                          Dismiss
                        </Button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {isTriage && (
            <div className="rounded-[16px] border border-[#E7EDF2] bg-white p-5 space-y-3">
              <h2 className="text-base font-bold text-[#142B45]">Assign to Field Staff</h2>
              <select
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
                aria-label="Select field staff member"
                className="w-full min-h-[44px] rounded-[10px] border border-[#D0D5DD] bg-white px-3 text-sm"
              >
                <option value="">Select active field staff...</option>
                {(staffQuery.data ?? []).filter((s) => s.is_active).map((s) => (
                  <option key={s.id} value={s.id}>{s.full_name} ({s.email})</option>
                ))}
              </select>
              <input
                type="text"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                placeholder="Team name (optional)"
                className="w-full min-h-[44px] rounded-[10px] border border-[#D0D5DD] px-3 text-sm"
              />
              <Button
                type="button"
                className="w-full"
                disabled={!assigneeId}
                isLoading={assignMutation.isPending}
                onClick={() => assignMutation.mutate()}
              >
                Assign Complaint
              </Button>
            </div>
          )}

          <div className="rounded-[16px] border border-[#E7EDF2] bg-white p-5 space-y-3">
            <h2 className="text-base font-bold text-[#142B45]">Update Status</h2>
            <select
              value={effectiveNextStatus}
              onChange={(e) => setNextStatus(e.target.value as ComplaintStatus)}
              aria-label="New status"
              className="w-full min-h-[44px] rounded-[10px] border border-[#D0D5DD] bg-white px-3 text-sm"
            >
              {isTriage ? (
                <>
                  <option value="under_review">Under Review</option>
                  <option value="assigned">Assigned</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="rejected">Rejected (note required)</option>
                </>
              ) : (
                <option value="in_progress">In Progress</option>
              )}
            </select>
            <textarea
              rows={2}
              value={statusNote}
              onChange={(e) => setStatusNote(e.target.value)}
              placeholder="Status note (mandatory if rejecting)"
              className="w-full rounded-[10px] border border-[#D0D5DD] p-3 text-sm"
            />
            <Button
              type="button"
              variant="secondary"
              className="w-full"
              isLoading={statusMutation.isPending}
              onClick={() => statusMutation.mutate()}
            >
              Update Status
            </Button>
          </div>

          {isTriage && (
            <div className="rounded-[16px] border border-[#E7EDF2] bg-white p-5 space-y-3">
              <h2 className="text-base font-bold text-[#142B45]">Official Override</h2>
              <select
                value={overridePriority}
                onChange={(e) => setOverridePriority(e.target.value as PriorityLevel)}
                aria-label="Override priority"
                className="w-full min-h-[44px] rounded-[10px] border border-[#D0D5DD] bg-white px-3 text-sm"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
              <select
                value={overrideCatId}
                onChange={(e) => setOverrideCatId(e.target.value)}
                aria-label="Override category"
                className="w-full min-h-[44px] rounded-[10px] border border-[#D0D5DD] bg-white px-3 text-sm"
              >
                <option value="">Keep current category</option>
                {(categoriesQuery.data ?? []).map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
              <Button
                type="button"
                variant="outline"
                className="w-full"
                isLoading={overrideMutation.isPending}
                onClick={() => overrideMutation.mutate()}
              >
                Apply Override
              </Button>
            </div>
          )}

          <div className="rounded-[16px] border border-[#E7EDF2] bg-white p-5 space-y-3">
            <h2 className="text-base font-bold text-[#142B45]">Add Resolution Work Note / Evidence</h2>
            <textarea
              rows={2}
              value={evidenceNote}
              onChange={(e) => setEvidenceNote(e.target.value)}
              placeholder="Describe field work or resolution..."
              className="w-full rounded-[10px] border border-[#D0D5DD] p-3 text-sm"
            />
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setEvidenceFile(e.target.files?.[0] ?? null)}
              className="block w-full text-xs text-[#344054]"
            />
            <Button
              type="button"
              className="w-full"
              disabled={evidenceNote.trim().length < 3}
              isLoading={evidenceMutation.isPending}
              onClick={() => evidenceMutation.mutate()}
            >
              Submit Evidence
            </Button>
            {evidence.length > 0 && (
              <ul className="pt-2 space-y-2 border-t border-[#E7EDF2]">
                {evidence.map((ev) => (
                  <li key={ev.id} className="text-xs text-[#344054]">
                    <span className="font-semibold">{ev.note}</span> &middot; {formatDateTime(ev.created_at)}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
