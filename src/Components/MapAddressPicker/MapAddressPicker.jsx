// MapAddressPicker.jsx
// A modal that lets the user pick their address by searching, clicking,
// or dragging a pin on a Leaflet/OpenStreetMap map, then reverse-geocodes
// the picked point into a human-readable address string.
import { useCallback, useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './MapAddressPicker.css';

// Leaflet's default marker icons reference image files that don't resolve
// correctly under Vite's bundling, so point them at the CDN copies instead.
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const DEFAULT_CENTER = [27.6710, 85.3245]; // Patan, Nepal

const MapAddressPicker = ({ open, onClose, onConfirm, initialQuery }) => {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);

  const [searchText, setSearchText] = useState(initialQuery || '');
  const [status, setStatus] = useState(
    'Tap on the map, drag the pin, or search above to set your address.'
  );
  const [pick, setPick] = useState(null); // { lat, lng, label }
  const [searching, setSearching] = useState(false);

  const reverseGeocode = useCallback(async (lat, lng) => {
    setStatus('Locating address…');
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`
      );
      const data = await res.json();
      const label = data.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
      setPick({ lat, lng, label });
      setStatus(label);
    } catch {
      const label = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
      setPick({ lat, lng, label });
      setStatus(`${label} (could not fetch full address)`);
    }
  }, []);

  // Initialize the map once, when the modal first opens.
  useEffect(() => {
    if (!open || mapRef.current || !mapContainerRef.current) return;

    const map = L.map(mapContainerRef.current).setView(DEFAULT_CENTER, 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const marker = L.marker(DEFAULT_CENTER, { draggable: true }).addTo(map);
    marker.on('dragend', () => {
      const p = marker.getLatLng();
      reverseGeocode(p.lat, p.lng);
    });
    map.on('click', (e) => {
      marker.setLatLng(e.latlng);
      reverseGeocode(e.latlng.lat, e.latlng.lng);
    });

    mapRef.current = map;
    markerRef.current = marker;

    // Leaflet needs a nudge to size correctly once the modal is visible.
    setTimeout(() => map.invalidateSize(), 100);
  }, [open, reverseGeocode]);

  // Tear the map down when the modal closes, so it can be freshly
  // re-created next time (Leaflet doesn't like being reused on a
  // container that's been hidden/removed). Resetting the pick/status
  // is deferred to the click handlers instead of done here, to avoid
  // a synchronous setState-in-effect cascade.
  useEffect(() => {
    if (open) return;
    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
      markerRef.current = null;
    }
  }, [open]);

  const handleClose = () => {
    setPick(null);
    setStatus('Tap on the map, drag the pin, or search above to set your address.');
    onClose();
  };

  const handleSearch = async () => {
    const q = searchText.trim();
    if (!q || !mapRef.current) return;
    setSearching(true);
    setStatus('Searching…');
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(q)}&limit=1`
      );
      const results = await res.json();
      if (results.length) {
        const r = results[0];
        const lat = parseFloat(r.lat);
        const lng = parseFloat(r.lon);
        mapRef.current.setView([lat, lng], 15);
        markerRef.current.setLatLng([lat, lng]);
        setPick({ lat, lng, label: r.display_name });
        setStatus(r.display_name);
      } else {
        setStatus('No results found. Try a different search.');
      }
    } catch {
      setStatus('Search failed. Please try again.');
    } finally {
      setSearching(false);
    }
  };

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSearch();
    }
  };

  if (!open) return null;

  return (
    <div className="map-picker-overlay" onClick={(e) => e.target === e.currentTarget && handleClose()}>
      <div className="map-picker-modal">
        <div className="map-picker-head">
          <h2>Choose your address</h2>
          <button type="button" className="map-picker-close" onClick={handleClose}>
            &times;
          </button>
        </div>

        <div className="map-picker-search-row">
          <input
            type="text"
            placeholder="Search for a place or area"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            onKeyDown={handleSearchKeyDown}
          />
          <button type="button" onClick={handleSearch} disabled={searching}>
            {searching ? 'Searching…' : 'Search'}
          </button>
        </div>

        <div className="map-picker-map" ref={mapContainerRef} />

        <div className="map-picker-status">{status}</div>

        <div className="map-picker-actions">
          <button type="button" className="map-picker-cancel" onClick={handleClose}>
            Cancel
          </button>
          <button
            type="button"
            className="map-picker-confirm"
            disabled={!pick}
            onClick={() => {
              onConfirm(pick.label, pick);
              handleClose();
            }}
          >
            Use this location
          </button>
        </div>
      </div>
    </div>
  );
};

export default MapAddressPicker;