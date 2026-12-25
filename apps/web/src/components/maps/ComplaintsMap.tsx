import { MapContainer, CircleMarker, Popup, TileLayer } from 'react-leaflet'
import { StatusBadge, PriorityBadge } from '@/components/ui/StatusBadge'
import type { ComplaintStatus, PriorityLevel } from '@/types/api'

export interface MapMarkerItem {
  id?: string
  tracking_code: string
  category_name: string
  status: ComplaintStatus
  priority?: PriorityLevel
  latitude: number
  longitude: number
  created_at: string
}

const STATUS_HEX: Record<ComplaintStatus, string> = {
  submitted: '#142B45',
  under_review: '#142B45',
  assigned: '#16845B',
  in_progress: '#F0B429',
  resolved: '#16845B',
  rejected: '#D94B4B',
}

export function ComplaintsMap({
  markers,
  onSelectMarker,
  heightClass = 'h-[480px]',
}: {
  markers: MapMarkerItem[]
  onSelectMarker?: (marker: MapMarkerItem) => void
  heightClass?: string
}) {
  // Peshawar center fallback when no markers are loaded yet
  const center: [number, number] =
    markers.length > 0 ? [markers[0].latitude, markers[0].longitude] : [34.0151, 71.5249]

  return (
    <div className={`w-full overflow-hidden rounded-[14px] border border-[#E7EDF2] bg-white ${heightClass}`}>
      <MapContainer center={center} zoom={12} className="h-full w-full">
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {markers.map((m) => (
          <CircleMarker
            key={m.tracking_code}
            center={[m.latitude, m.longitude]}
            radius={9}
            pathOptions={{
              color: '#FFFFFF',
              weight: 2,
              fillColor: STATUS_HEX[m.status] || '#142B45',
              fillOpacity: 0.9,
            }}
          >
            <Popup>
              <div className="min-w-[180px] space-y-1.5 text-xs">
                <p className="font-bold text-[#142B45]">{m.tracking_code}</p>
                <p className="text-[#344054] font-medium">{m.category_name}</p>
                <div className="flex flex-wrap gap-1 pt-1">
                  <StatusBadge status={m.status} />
                  {m.priority && <PriorityBadge priority={m.priority} />}
                </div>
                {onSelectMarker && (
                  <button
                    type="button"
                    onClick={() => onSelectMarker(m)}
                    className="mt-2 block w-full rounded bg-[#16845B] px-2.5 py-1.5 text-center font-semibold text-white hover:bg-[#126B49]"
                  >
                    View Details
                  </button>
                )}
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  )
}
