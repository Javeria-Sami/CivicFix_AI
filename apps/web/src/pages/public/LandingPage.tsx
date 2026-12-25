import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  ClipboardList,
  Droplets,
  Lightbulb,
  MapPinned,
  PlusCircle,
  Construction,
  ShieldCheck,
  Trash2,
  Waves,
} from 'lucide-react'
import { categoriesService } from '@/services/complaintsService'
import { Button } from '@/components/ui/Button'
import { useAuth } from '@/features/auth/AuthContext'

const FALLBACK_CATEGORIES = [
  { slug: 'road_damage', name: 'Road Damage and Potholes', Icon: Construction },
  { slug: 'garbage_accumulation', name: 'Garbage Accumulation', Icon: Trash2 },
  { slug: 'water_leakage', name: 'Water Leakage', Icon: Droplets },
  { slug: 'drainage_sewerage', name: 'Drainage and Sewerage Problems', Icon: Waves },
  { slug: 'damaged_streetlights', name: 'Damaged Streetlights', Icon: Lightbulb },
]

export function LandingPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [trackCode, setTrackCode] = useState('')

  const { data: categories } = useQuery({
    queryKey: ['categories', 'public'],
    queryFn: () => categoriesService.list(false),
    retry: 1,
  })

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const cleaned = trackCode.trim().toUpperCase()
    if (cleaned) {
      navigate(`/track/${encodeURIComponent(cleaned)}`)
    }
  }

  return (
    <div>
      <section className="bg-white border-b border-[#E7EDF2]">
        <div className="mx-auto max-w-[920px] px-4 py-16 sm:py-20 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#E9F4EF] px-4 py-2 text-xs font-semibold text-[#126B49]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>Peshawar Community Reporting &amp; Resolution Support</span>
          </div>

          <h1 className="mt-6 text-4xl sm:text-5xl font-extrabold tracking-tight text-[#142B45] leading-tight">
            Make your community <span className="text-[#16845B]">better, together.</span>
          </h1>

          <p className="mx-auto mt-4 max-w-[620px] text-base sm:text-lg text-[#667085] leading-relaxed">
            See a road hazard, water leak, or broken streetlight? Report it in minutes with a photo and map pin, and follow every step until it is reviewed and resolved.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link to={user ? '/citizen/report' : '/register'} className="w-full sm:w-auto">
              <Button className="w-full sm:w-auto px-6">
                <PlusCircle className="h-5 w-5" aria-hidden="true" />
                Report a Community Issue
              </Button>
            </Link>
            <Link to="/map" className="w-full sm:w-auto">
              <Button variant="outline" className="w-full sm:w-auto px-6">
                <MapPinned className="h-5 w-5" aria-hidden="true" />
                Explore Community Map
              </Button>
            </Link>
          </div>

          <form
            onSubmit={handleTrackSubmit}
            className="mx-auto mt-8 flex max-w-md flex-col sm:flex-row gap-2"
            aria-label="Track a complaint by reference code"
          >
            <label htmlFor="landing-track-input" className="sr-only">
              Complaint tracking code
            </label>
            <input
              id="landing-track-input"
              type="text"
              value={trackCode}
              onChange={(e) => setTrackCode(e.target.value)}
              placeholder="Enter tracking code (e.g. CFX-2026-A1B2C3)"
              className="flex-1 min-h-[44px] rounded-[10px] border border-[#D0D5DD] bg-white px-3.5 text-sm text-[#142B45] placeholder:text-[#667085]"
            />
            <Button type="submit" variant="secondary">
              <ClipboardList className="h-4 w-4" aria-hidden="true" />
              Track Complaint
            </Button>
          </form>
        </div>
      </section>

      <section className="mx-auto max-w-[1120px] px-4 py-14" id="how-it-works">
        <h2 className="text-center text-2xl font-bold text-[#142B45]">How CivicFix AI Works</h2>
        <p className="mt-2 text-center text-sm text-[#667085]">
          Five clear steps from community report to verified resolution.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[
            { step: '1', title: 'Report Issue', desc: 'Describe the problem, add an optional photo, and pin the location.' },
            { step: '2', title: 'AI Organizes', desc: 'AI suggests a category and plain-language summary for staff review.' },
            { step: '3', title: 'Officer Reviews', desc: 'Authorized officers verify details, duplicates, and priority.' },
            { step: '4', title: 'Team Assigned', desc: 'Complaints are assigned to field staff with clear work notes.' },
            { step: '5', title: 'Track Progress', desc: 'Citizens see transparent status updates and resolution notes.' },
          ].map((item) => (
            <article key={item.step} className="rounded-[14px] border border-[#E7EDF2] bg-white p-5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#E9F4EF] text-sm font-bold text-[#16845B]">
                {item.step}
              </span>
              <h3 className="mt-3 text-base font-semibold text-[#142B45]">{item.title}</h3>
              <p className="mt-1 text-sm text-[#667085] leading-relaxed">{item.desc}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1120px] px-4 pb-14">
        <h2 className="text-center text-2xl font-bold text-[#142B45]">Supported Problem Categories</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {(categories && categories.length > 0 ? categories : FALLBACK_CATEGORIES).map((cat) => {
            const match = FALLBACK_CATEGORIES.find((f) => f.slug === cat.slug)
            const Icon = match ? match.Icon : MapPinned
            return (
              <div
                key={cat.slug}
                className="flex items-center gap-3 rounded-[14px] border border-[#E7EDF2] bg-white p-4"
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] bg-[#EAF0F6] text-[#142B45]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="text-sm font-semibold text-[#142B45]">{cat.name}</span>
              </div>
            )
          })}
        </div>
      </section>

      <section className="mx-auto max-w-[1120px] px-4 pb-16">
        <div className="rounded-[16px] border border-[#C5E4D5] bg-[#E9F4EF] p-6 sm:p-8">
          <h2 className="text-lg font-bold text-[#126B49]">Responsible AI &amp; Privacy Commitment</h2>
          <p className="mt-2 text-sm text-[#344054] leading-relaxed">
            AI assists by organizing reports and highlighting potential nearby duplicates, while authorized staff always review and make final decisions. Public maps never display your name, email, or exact home coordinates. CivicFix AI is an academic demonstration platform for Peshawar and does not replace official emergency services.
          </p>
        </div>
      </section>
    </div>
  )
}
