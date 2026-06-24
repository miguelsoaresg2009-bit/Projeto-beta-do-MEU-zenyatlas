import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix dos ícones padrão do Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// Componente interno para atualizar o centro do mapa
const MapController = ({ center, zoom }) => {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] !== 0) {
      map.setView(center, zoom);
    }
  }, [center, zoom, map]);
  return null;
};

const MapView = ({ destinations = [], center = [0, 0], zoom = 2, onMarkerClick }) => {
  const validDestinations = destinations.filter(
    d => d.latitude != null && d.longitude != null
  );

  const getCoords = (d) => {
    if (d.location) return [d.location.latitude, d.location.longitude];
    return [parseFloat(d.latitude), parseFloat(d.longitude)];
  };

  return (
    <MapContainer
      center={center[0] !== 0 ? center : [20, 0]}
      zoom={zoom}
      style={{ height: '100%', width: '100%', borderRadius: '0.5rem' }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <MapController center={center} zoom={zoom} />

      {validDestinations.map((destination) => {
        const coords = getCoords(destination);
        if (!coords[0] || isNaN(coords[0])) return null;

        return (
          <Marker
            key={destination.id}
            position={coords}
            eventHandlers={{
              click: () => onMarkerClick && onMarkerClick(destination),
            }}
          >
            <Popup>
              <div className="text-center min-w-[140px]">
                <p className="font-bold text-gray-800">{destination.name}</p>
                <p className="text-sm text-gray-500">
                  {destination.city || destination.location?.city},{' '}
                  {destination.country || destination.location?.country}
                </p>
                {destination.rating > 0 && (
                  <p className="text-sm text-yellow-500 font-semibold">⭐ {destination.rating}</p>
                )}
              </div>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
};

export default MapView;
