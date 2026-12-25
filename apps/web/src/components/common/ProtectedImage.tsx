import { useEffect, useState } from 'react'
import { ImageOff } from 'lucide-react'
import { complaintsService } from '@/services/complaintsService'

export function ProtectedImage({
  complaintId,
  imageId,
  alt,
  className = 'h-48 w-full rounded-[12px] object-cover border border-[#E7EDF2]',
}: {
  complaintId: string
  imageId: string
  alt: string
  className?: string
}) {
  const [blobUrl, setBlobUrl] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let active = true
    let createdUrl: string | null = null
    setFailed(false)

    complaintsService
      .getProtectedImageUrl(complaintId, imageId)
      .then((url) => {
        if (!active) {
          URL.revokeObjectURL(url)
          return
        }
        createdUrl = url
        setBlobUrl(url)
      })
      .catch(() => {
        if (active) setFailed(true)
      })

    return () => {
      active = false
      if (createdUrl) URL.revokeObjectURL(createdUrl)
    }
  }, [complaintId, imageId])

  if (failed) {
    return (
      <div className="flex h-48 w-full items-center justify-center rounded-[12px] border border-[#E7EDF2] bg-[#F4F7FA] text-xs text-[#667085]">
        <ImageOff className="mr-2 h-4 w-4" aria-hidden="true" />
        Unable to load image
      </div>
    )
  }

  if (!blobUrl) {
    return <div className="h-48 w-full animate-pulse rounded-[12px] bg-[#E7EDF2]" />
  }

  return <img src={blobUrl} alt={alt} className={className} />
}
