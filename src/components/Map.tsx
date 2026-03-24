import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icon in react-leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const customerIcon = new L.DivIcon({
  className: 'custom-div-icon',
  html: `<div style="background-color: #07C160; width: 18px; height: 18px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 6px rgba(0,0,0,0.5);"></div>`,
  iconSize: [18, 18],
  iconAnchor: [9, 9]
});

interface MapProps {
  latitude: number;
  longitude: number;
  shopName?: string;
  zoom?: number;
  interactive?: boolean;
  onLocationSelect?: (lat: number, lng: number) => void;
  customerLocation?: { lat: number; lng: number } | null;
}

const BoundsUpdater = ({ shop, customer }: { shop: [number, number], customer?: [number, number] | null }) => {
  const map = useMap();
  useEffect(() => {
    if (customer) {
      const bounds = L.latLngBounds([shop, customer]);
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 18 });
    } else {
      map.setView(shop, map.getZoom());
    }
  }, [shop, customer, map]);
  return null;
};

const LocationSelector = ({ onSelect }: { onSelect: (lat: number, lng: number) => void }) => {
  const map = useMap();
  useEffect(() => {
    const handleClick = (e: L.LeafletMouseEvent) => {
      onSelect(e.latlng.lat, e.latlng.lng);
    };
    map.on('click', handleClick);
    return () => {
      map.off('click', handleClick);
    };
  }, [map, onSelect]);
  return null;
};

export default function Map({ latitude, longitude, shopName, zoom = 15, interactive = true, onLocationSelect, customerLocation }: MapProps) {
  const shopPos: [number, number] = [latitude, longitude];
  const customerPos: [number, number] | undefined = customerLocation ? [customerLocation.lat, customerLocation.lng] : undefined;

  return (
    <div className="h-full w-full rounded-xl overflow-hidden shadow-md border border-gray-200">
      <MapContainer
        center={shopPos}
        zoom={zoom}
        scrollWheelZoom={interactive}
        dragging={interactive}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {/* Shop Marker */}
        <Marker position={shopPos}>
          {shopName && (
            <Popup>
              <div className="font-semibold text-gray-800">{shopName}</div>
            </Popup>
          )}
        </Marker>

        {/* Customer Marker */}
        {customerPos && (
          <>
            <Marker position={customerPos} icon={customerIcon}>
              <Popup>
                <div className="font-semibold text-green-600">您的位置</div>
              </Popup>
            </Marker>
            <Polyline 
              positions={[shopPos, customerPos]} 
              color="#07C160" 
              dashArray="5, 10" 
              weight={4} 
              opacity={0.7} 
            />
          </>
        )}

        <BoundsUpdater shop={shopPos} customer={customerPos} />
        {onLocationSelect && <LocationSelector onSelect={onLocationSelect} />}
      </MapContainer>
    </div>
  );
}
