import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

// Add these lines to fix default marker icons when using Vite
import L from 'leaflet';
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
import shadowUrl from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl,
  iconUrl,
  shadowUrl,
});

import { useEffect, useState, useRef } from 'react';

function App() {
  const [cafes, setCafes] = useState([]);
  const mapRef = useRef(null);

  useEffect(() => {
    // Google Apps Script data
    fetch('https://script.google.com/macros/s/AKfycbxEfdhiFHAPz_GxfAkP8wR7wKBHWcLPq_KbCK7-ZCDhUzepGuJVv0LRm4n4DSodkYpPxw/exec')
      .then(res => res.json())
      .then(data => {
        setCafes(data);
      })
      .catch(err => console.error('fetch error', err));
  }, []);

  // ensure map recalculates size after mount (fixes invisible/blank map)
  useEffect(() => {
    if (mapRef.current && mapRef.current.invalidateSize) {
      setTimeout(() => mapRef.current.invalidateSize(), 100);
    }
  }, []);

  // recalc map when cafes change (and on resize)
  useEffect(() => {
    if (mapRef.current && mapRef.current.invalidateSize) {
      setTimeout(() => mapRef.current.invalidateSize(), 200);
    }
  }, [cafes]);

  useEffect(() => {
    const onResize = () => mapRef.current?.invalidateSize?.();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // factory for Airbnb-like price icon (single element with pointer)
  const createPriceIcon = (price) => {
    const html = `<div class="price-marker">£${Number(price)}</div>`;
    return L.divIcon({
      className: 'custom-price-icon', // outer container (reset default styles)
      html,
      iconSize: [60, 40],
      iconAnchor: [30, 42], // center bottom -> pointer sits on location
      popupAnchor: [0, -40],
    });
  };

  return (
    <div style={{ height: '100vh', width: '100vw' }}>
      <MapContainer
        center={[51.505, -0.09]}
        zoom={13}
        style={{ height: "100%", width: "100%" }}
        whenCreated={mapInstance => { mapRef.current = mapInstance; }}
      >
        {/* cleaner / Google-like basemap */}
        <TileLayer url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png" />

        {cafes.map((cafe, i) => (
          <Marker
            key={i}
            position={[Number(cafe.Latitude), Number(cafe.Longitude)]}
            icon={createPriceIcon(cafe.Price)}
          >
            <Popup>
              <strong>{cafe.Name}</strong> <br />
              Cappuccino: £{cafe.Price}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}

export default App