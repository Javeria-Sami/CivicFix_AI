import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'

export function HelpSupportPage() {
  const faqs = [
    {
      q: 'How do I report a problem?',
      a: 'Sign in or create a citizen account, click "Report a Problem", choose a category, describe what happened, optionally add a photo, and tap the map to mark the location.',
    },
    {
      q: 'Do I have to share GPS location?',
      a: 'No. If you prefer not to share GPS or if permission is denied, you can simply click or tap anywhere on the map to place the pin manually.',
    },
    {
      q: 'What happens after I submit a complaint?',
      a: 'You immediately receive a tracking code (such as CFX-2026-A1B2C3). Authorized officers review the report, assign field staff, and update the status as work progresses.',
    },
    {
      q: 'Is my personal information shown on the public map?',
      a: 'Never. Public community maps only show rounded approximate locations, category, and status—your name and email are kept private.',
    },
  ]

  return (
    <div className="mx-auto max-w-[820px] px-4 py-10 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#142B45]">Help &amp; Support</h1>
        <p className="mt-1 text-sm text-[#667085]">Plain-language answers for reporting and tracking community issues.</p>
      </div>

      <div className="space-y-3">
        {faqs.map((item) => (
          <details key={item.q} className="rounded-[14px] border border-[#E7EDF2] bg-white p-5">
            <summary className="cursor-pointer text-base font-semibold text-[#142B45]">{item.q}</summary>
            <p className="mt-2 text-sm text-[#344054] leading-relaxed">{item.a}</p>
          </details>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <Link to="/citizen/report">
          <Button>Report a Problem</Button>
        </Link>
        <Link to="/map">
          <Button variant="outline">View Community Map</Button>
        </Link>
      </div>
    </div>
  )
}
