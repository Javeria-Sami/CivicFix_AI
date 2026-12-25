import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { CheckCircle2, Crosshair, ImagePlus, Trash2 } from 'lucide-react'
import { categoriesService, complaintsService } from '@/services/complaintsService'
import { ApiClientError } from '@/lib/apiClient'
import { Button } from '@/components/ui/Button'
import { ErrorAlert } from '@/components/common/StateFeedback'
import { LocationPickerMap } from '@/components/maps/LocationPickerMap'
import type { ComplaintOut } from '@/types/api'

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_BYTES = 5 * 1024 * 1024
// Default Peshawar center for initial map view
const PESHAWAR_DEFAULT = { lat: 34.0151, lng: 71.5249 }

export function ReportProblemPage() {
  const queryClient = useQueryClient()
  const [step, setStep] = useState(1)

  const [categoryId, setCategoryId] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [addressText, setAddressText] = useState('')
  const [latitude, setLatitude] = useState(PESHAWAR_DEFAULT.lat)
  const [longitude, setLongitude] = useState(PESHAWAR_DEFAULT.lng)
  const [locationTouched, setLocationTouched] = useState(false)
  const [gpsMessage, setGpsMessage] = useState<string | null>(null)

  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)

  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [submittedComplaint, setSubmittedComplaint] = useState<ComplaintOut | null>(null)
  const [imageWarning, setImageWarning] = useState<string | null>(null)

  const { data: categories = [], isLoading: catsLoading } = useQuery({
    queryKey: ['categories', 'active'],
    queryFn: () => categoriesService.list(false),
  })

  const selectedCategory = categories.find((c) => c.id === categoryId)

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null)
    const file = e.target.files?.[0]
    if (!file) return
    if (!ALLOWED_TYPES.includes(file.type)) {
      setErrorMsg('Please select a JPEG, PNG, or WebP image.')
      return
    }
    if (file.size > MAX_BYTES) {
      setErrorMsg('Image must be 5 MB or smaller.')
      return
    }
    if (photoPreview) URL.revokeObjectURL(photoPreview)
    setPhotoFile(file)
    setPhotoPreview(URL.createObjectURL(file))
  }

  const removePhoto = () => {
    if (photoPreview) URL.revokeObjectURL(photoPreview)
    setPhotoFile(null)
    setPhotoPreview(null)
  }

  const handleUseGps = () => {
    setGpsMessage(null)
    if (!navigator.geolocation) {
      setGpsMessage('Geolocation is not supported by your browser. Tap the map to select a location.')
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(Number(pos.coords.latitude.toFixed(6)))
        setLongitude(Number(pos.coords.longitude.toFixed(6)))
        setLocationTouched(true)
        setGpsMessage('Location updated from your device.')
      },
      () => {
        setGpsMessage('Location permission was denied. Please tap the map to place the pin manually.')
      },
      { timeout: 8000 },
    )
  }

  const validateStepAndNext = () => {
    setErrorMsg(null)
    if (step === 1 && !categoryId) {
      setErrorMsg('Please select a problem category.')
      return
    }
    if (step === 2 && description.trim().length < 10) {
      setErrorMsg('Please describe the problem in at least 10 characters.')
      return
    }
    setStep((s) => Math.min(5, s + 1))
  }

  const handleFinalSubmit = async () => {
    setErrorMsg(null)
    setImageWarning(null)
    setSubmitting(true)
    try {
      const created = await complaintsService.create({
        category_id: categoryId,
        title: title.trim() || undefined,
        description: description.trim(),
        address_text: addressText.trim() || undefined,
        latitude,
        longitude,
      })

      if (photoFile) {
        try {
          await complaintsService.uploadImage(created.id, photoFile)
        } catch {
          setImageWarning('Your complaint was saved, but the optional photo could not be uploaded. You can retry from complaint details.')
        }
      }

      await queryClient.invalidateQueries({ queryKey: ['complaints'] })
      setSubmittedComplaint(created)
    } catch (err) {
      setErrorMsg(err instanceof ApiClientError ? err.message : 'Unable to submit complaint. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (submittedComplaint) {
    return (
      <div className="mx-auto max-w-[720px] px-4 py-10">
        <div className="rounded-[16px] border border-[#C5E4D5] bg-white p-6 sm:p-8 text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#E9F4EF] text-[#16845B]">
            <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold text-[#142B45]">Complaint Submitted</h1>
          <p className="text-sm text-[#344054]">
            Thank you. Your report has been saved and queued for review. Keep your tracking code below:
          </p>
          <div className="mx-auto max-w-xs rounded-[12px] bg-[#E9F4EF] px-4 py-3 text-xl font-extrabold tracking-wider text-[#126B49]">
            {submittedComplaint.tracking_code}
          </div>
          <p className="text-xs text-[#667085]">
            AI analysis status: <span className="font-semibold">{submittedComplaint.ai_status}</span> (will be reviewed by authorized staff).
          </p>
          {imageWarning && <ErrorAlert message={imageWarning} />}
          <div className="pt-2 flex flex-col sm:flex-row justify-center gap-3">
            <Link to={`/citizen/complaints/${submittedComplaint.id}`}>
              <Button>View Complaint Details</Button>
            </Link>
            <Link to="/citizen/dashboard">
              <Button variant="outline">Back to Dashboard</Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-[720px] px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#142B45]">Report a Community Problem</h1>
        <p className="mt-1 text-sm text-[#667085]">Step {step} of 5</p>
        <div className="mt-3 h-2 w-full rounded-full bg-[#E7EDF2]">
          <div
            className="h-2 rounded-full bg-[#16845B] transition-all"
            style={{ width: `${(step / 5) * 100}%` }}
          />
        </div>
      </div>

      <div className="rounded-[16px] border border-[#E7EDF2] bg-white p-6 space-y-5">
        {errorMsg && <ErrorAlert message={errorMsg} />}

        {step === 1 && (
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-[#142B45]">1. What is the problem?</h2>
            <p className="text-sm text-[#667085]">Choose the category that best matches the issue.</p>
            {catsLoading ? (
              <p className="text-sm text-[#667085]">Loading categories...</p>
            ) : (
              <div className="grid gap-3">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoryId(cat.id)}
                    className={`min-h-[64px] w-full rounded-[12px] border p-4 text-left transition-colors ${
                      categoryId === cat.id
                        ? 'border-[#16845B] bg-[#E9F4EF] text-[#142B45]'
                        : 'border-[#D0D5DD] bg-white hover:bg-[#F4F7FA]'
                    }`}
                  >
                    <p className="font-semibold text-[#142B45]">{cat.name}</p>
                    {cat.description && <p className="mt-0.5 text-xs text-[#667085]">{cat.description}</p>}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-[#142B45]">2. Tell us what happened</h2>
            <div>
              <label htmlFor="rep-title" className="block text-sm font-semibold text-[#142B45]">
                Short title (optional)
              </label>
              <input
                id="rep-title"
                type="text"
                maxLength={160}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Large pothole near main bus stop"
                className="mt-1.5 w-full min-h-[44px] rounded-[10px] border border-[#D0D5DD] px-3.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="rep-desc" className="block text-sm font-semibold text-[#142B45]">
                Description <span className="text-[#D94B4B]">*</span>
              </label>
              <textarea
                id="rep-desc"
                rows={5}
                maxLength={2000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the location landmark, size of the problem, and any safety hazard."
                className="mt-1.5 w-full rounded-[10px] border border-[#D0D5DD] p-3.5 text-sm"
              />
              <p className="mt-1 text-xs text-[#667085]">
                {description.trim().length}/2000 characters (minimum 10).
              </p>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-[#142B45]">3. Add a photograph (optional)</h2>
            <p className="text-sm text-[#667085]">JPEG, PNG, or WebP up to 5 MB.</p>

            {!photoPreview ? (
              <label className="flex min-h-[160px] cursor-pointer flex-col items-center justify-center rounded-[12px] border-2 border-dashed border-[#D0D5DD] bg-[#F4F7FA] p-6 text-center hover:border-[#16845B] hover:bg-[#E9F4EF]/50">
                <ImagePlus className="h-8 w-8 text-[#16845B]" aria-hidden="true" />
                <span className="mt-2 text-sm font-semibold text-[#142B45]">
                  Tap to take a photo or choose from device
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  capture="environment"
                  onChange={handlePhotoChange}
                  className="sr-only"
                />
              </label>
            ) : (
              <div className="space-y-3">
                <img
                  src={photoPreview}
                  alt="Selected complaint preview"
                  className="max-h-64 w-full rounded-[12px] object-cover border border-[#E7EDF2]"
                />
                <Button type="button" variant="outline" onClick={removePhoto}>
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Remove photo
                </Button>
              </div>
            )}
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-[#142B45]">4. Select the location</h2>
                <p className="text-sm text-[#667085]">Tap the map to adjust the marker pin.</p>
              </div>
              <Button type="button" variant="outline" onClick={handleUseGps}>
                <Crosshair className="h-4 w-4" aria-hidden="true" />
                Use my location
              </Button>
            </div>

            {gpsMessage && (
              <p className="rounded-lg bg-[#E9F4EF] px-3 py-2 text-xs text-[#126B49]">{gpsMessage}</p>
            )}

            <LocationPickerMap
              latitude={latitude}
              longitude={longitude}
              onChange={(lat, lng) => {
                setLatitude(lat)
                setLongitude(lng)
                setLocationTouched(true)
              }}
            />

            <p className="text-xs text-[#667085]">
              Selected coordinates: <span className="font-mono">{latitude}, {longitude}</span>
              {!locationTouched && ' (Default Peshawar center — tap map to refine)'}
            </p>

            <div>
              <label htmlFor="rep-addr" className="block text-sm font-semibold text-[#142B45]">
                Nearby landmark or street name (optional)
              </label>
              <input
                id="rep-addr"
                type="text"
                maxLength={255}
                value={addressText}
                onChange={(e) => setAddressText(e.target.value)}
                placeholder="e.g., Opposite Khyber Teaching Hospital gate"
                className="mt-1.5 w-full min-h-[44px] rounded-[10px] border border-[#D0D5DD] px-3.5 text-sm"
              />
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-[#142B45]">5. Review and submit</h2>
            <dl className="divide-y divide-[#E7EDF2] rounded-[12px] border border-[#E7EDF2] bg-[#F4F7FA] p-4 text-sm">
              <div className="py-2">
                <dt className="text-xs font-semibold text-[#667085]">Category</dt>
                <dd className="font-semibold text-[#142B45]">{selectedCategory?.name}</dd>
              </div>
              {title && (
                <div className="py-2">
                  <dt className="text-xs font-semibold text-[#667085]">Title</dt>
                  <dd className="text-[#344054]">{title}</dd>
                </div>
              )}
              <div className="py-2">
                <dt className="text-xs font-semibold text-[#667085]">Description</dt>
                <dd className="text-[#344054] whitespace-pre-wrap">{description}</dd>
              </div>
              <div className="py-2">
                <dt className="text-xs font-semibold text-[#667085]">Photo</dt>
                <dd className="text-[#344054]">{photoFile ? photoFile.name : 'No photo attached'}</dd>
              </div>
              <div className="py-2">
                <dt className="text-xs font-semibold text-[#667085]">Location</dt>
                <dd className="text-[#344054]">
                  {latitude}, {longitude} {addressText ? `(${addressText})` : ''}
                </dd>
              </div>
            </dl>
          </div>
        )}

        <div className="flex items-center justify-between pt-2 border-t border-[#E7EDF2]">
          <Button
            type="button"
            variant="outline"
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            disabled={step === 1 || submitting}
          >
            Back
          </Button>

          {step < 5 ? (
            <Button type="button" onClick={validateStepAndNext}>
              {step === 3 && !photoFile ? 'Skip or Continue' : 'Continue'}
            </Button>
          ) : (
            <Button
              type="button"
              onClick={handleFinalSubmit}
              isLoading={submitting}
              loadingText="Submitting report..."
            >
              Submit Complaint
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
