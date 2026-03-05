"use client";

import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icon in Next.js + Leaflet
// (Keeping old icon variable name for safety in case of other uses, though we use distinct ones below)
const icon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

interface MapPickerProps {
  lat: number;
  lng: number;
  onChange: (lat: number, lng: number) => void;
  height?: string;
  restaurantLat?: number;
  restaurantLng?: number;
}

// Store Icon (Orange)
const storeIcon = L.icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-orange.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

// Dropoff Icon (Blue)
const dropoffIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

function MapController({ lat, lng, restaurantLat, restaurantLng }: { lat: number, lng: number, restaurantLat?: number, restaurantLng?: number }) {
  const map = useMap();
  
  useEffect(() => {
    if (lat && lng) {
      if (restaurantLat && restaurantLng) {
        const bounds = L.latLngBounds([
          [lat, lng],
          [restaurantLat, restaurantLng]
        ]);
        map.fitBounds(bounds, { padding: [80, 80], maxZoom: 15 });
      } else {
        map.flyTo([lat, lng], map.getZoom());
      }
    }
  }, [lat, lng, restaurantLat, restaurantLng, map]);

  return null;
}

function LocationMarker({ lat, lng, onChange }: Omit<MapPickerProps, 'height' | 'restaurantLat' | 'restaurantLng'>) {
  const [position, setPosition] = useState<L.LatLng>(new L.LatLng(lat, lng));

  const map = useMapEvents({
    click(e) {
      setPosition(e.latlng);
      onChange(e.latlng.lat, e.latlng.lng);
      map.flyTo(e.latlng, map.getZoom());
    },
  });

  // Sync external changes
  useEffect(() => {
    const newPos = new L.LatLng(lat, lng);
    setPosition(newPos);
  }, [lat, lng]);

  return position === null ? null : (
    <Marker position={position} icon={dropoffIcon}></Marker>
  );
}

export default function MapPicker({ lat, lng, onChange, height = '300px', restaurantLat, restaurantLng }: MapPickerProps) {
  return (
    <div className="w-full rounded-2xl overflow-hidden border border-slate-200 z-10 relative" style={{ height }}>
      <MapContainer 
        center={[lat || 13.7563, lng || 100.5018]} 
        zoom={13} 
        scrollWheelZoom={true} 
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapController lat={lat} lng={lng} restaurantLat={restaurantLat} restaurantLng={restaurantLng} />
        {restaurantLat && restaurantLng && (
          <Marker position={[restaurantLat, restaurantLng]} icon={storeIcon}></Marker>
        )}
        <LocationMarker lat={lat || 13.7563} lng={lng || 100.5018} onChange={onChange} />
      </MapContainer>
    </div>
  );
}
