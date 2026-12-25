import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Info,
  Search,
  UserCheck,
  Wrench,
  XCircle,
} from 'lucide-react'
import type { ComplaintStatus, PriorityLevel } from '@/types/api'

const STATUS_CONFIG: Record<
  ComplaintStatus,
  { label: string; classes: string; Icon: typeof Clock }
> = {
  submitted: {
    label: 'Submitted',
    classes: 'bg-[#EAF0F6] text-[#142B45] border-[#D0DCE8]',
    Icon: Clock,
  },
  under_review: {
    label: 'Under Review',
    classes: 'bg-[#EAF0F6] text-[#142B45] border-[#BBD0E4]',
    Icon: Search,
  },
  assigned: {
    label: 'Assigned',
    classes: 'bg-[#E9F4EF] text-[#126B49] border-[#C5E4D5]',
    Icon: UserCheck,
  },
  in_progress: {
    label: 'In Progress',
    classes: 'bg-[#FFF8E6] text-[#986B08] border-[#F0B429]/50',
    Icon: Wrench,
  },
  resolved: {
    label: 'Resolved',
    classes: 'bg-[#E9F4EF] text-[#16845B] border-[#16845B]/40',
    Icon: CheckCircle2,
  },
  rejected: {
    label: 'Rejected',
    classes: 'bg-[#FDF0F0] text-[#D94B4B] border-[#D94B4B]/40',
    Icon: XCircle,
  },
}

const PRIORITY_CONFIG: Record<
  PriorityLevel,
  { label: string; classes: string; Icon: typeof Info }
> = {
  low: {
    label: 'Low Priority',
    classes: 'bg-[#F4F7FA] text-[#344054] border-[#D0D5DD]',
    Icon: Info,
  },
  medium: {
    label: 'Medium Priority',
    classes: 'bg-[#FFF8E6] text-[#986B08] border-[#F0B429]/60',
    Icon: Clock,
  },
  high: {
    label: 'High Priority',
    classes: 'bg-[#FDF0F0] text-[#D94B4B] border-[#D94B4B]/50',
    Icon: AlertTriangle,
  },
  critical: {
    label: 'Critical Priority',
    classes: 'bg-[#D94B4B] text-white border-[#D94B4B]',
    Icon: AlertTriangle,
  },
}

export function StatusBadge({ status }: { status: ComplaintStatus }) {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.submitted
  const { Icon } = cfg
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${cfg.classes}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{cfg.label}</span>
    </span>
  )
}

export function PriorityBadge({ priority }: { priority: PriorityLevel }) {
  const cfg = PRIORITY_CONFIG[priority] ?? PRIORITY_CONFIG.medium
  const { Icon } = cfg
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${cfg.classes}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{cfg.label}</span>
    </span>
  )
}
