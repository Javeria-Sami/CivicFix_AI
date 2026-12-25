import { useEffect } from 'react'
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import L from 'leaflet'

// Default Leaflet marker icon fix for Vite bundling
const markerIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
})

function MapClickHandler({ onSelect }: { onSelect: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onSelect(Number(e.latlng.lat.toFixed(6)), Number(e.latlng.lng.toFixed(6)))
    },
  })
  return null
}

function RecenterMap({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap()
  useEffect(() => {
    map.setView([lat, lng], map.getZoom())
  }, [lat, lng, map])
  return null
}

export function LocationPickerMap({
  latitude,
  longitude,
  onChange,
  interactive = true,
  heightClass = 'h-72',
}: {
  latitude: number
  longitude: number
  onChange?: (lat: number, lng: number) => void
  interactive?: boolean
  heightClass?: string
}) {
  return (
    <div className={`w-full overflow-hidden rounded-[12px] border border-[#D0D5DD] ${heightClass}`}>
      <MapContainer
        center={[latitude, longitude]}
        zoom={13}
        className="h-full w-full"
        scrollWheelZoom={interactive}
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <RecenterMap lat={latitude} lng={longitude} />
        {interactive && onChange && <MapClickHandler onSelect={onChange} />}
        <Marker position={[latitude, longitude]} icon={markerIcon} />
      </MapContainer>
    </div>
  )
}
