import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useI18n } from '../i18n';
import './MapPicker.css';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

const defaultIcon = L.icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const DEFAULT_CENTER = { lat: 9.03, lng: 38.74 };

function MapPicker({
  value,
  onChange,
  readOnly = false,
  height = 260,
  showSearch = true,
}) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const { t } = useI18n();

  const setMarkerAndView = (next, { animate = true } = {}) => {
    const map = mapInstanceRef.current;
    if (!map) return;
    const position = [next.lat, next.lng];
    if (!markerRef.current) {
      markerRef.current = L.marker(position, { icon: defaultIcon }).addTo(map);
    } else {
      markerRef.current.setLatLng(position);
    }
    map.setView(position, map.getZoom(), { animate });
  };

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    const center = value || DEFAULT_CENTER;
    const map = L.map(mapRef.current, {
      center: [center.lat, center.lng],
      zoom: 13,
      scrollWheelZoom: !readOnly,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    mapInstanceRef.current = map;

    if (!readOnly) {
      map.on('click', (event) => {
        const next = {
          lat: Number(event.latlng.lat.toFixed(6)),
          lng: Number(event.latlng.lng.toFixed(6)),
        };
        setMarkerAndView(next, { animate: false });
        if (onChange) onChange(next);
      });
    }

    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize();
    });
    resizeObserver.observe(mapRef.current);
    setTimeout(() => map.invalidateSize(), 0);

    return () => {
      resizeObserver.disconnect();
      map.remove();
      mapInstanceRef.current = null;
      markerRef.current = null;
    };
  }, [onChange, readOnly, value]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (!value) {
      if (markerRef.current) {
        map.removeLayer(markerRef.current);
        markerRef.current = null;
      }
      return;
    }

    setMarkerAndView(value);
  }, [value]);

  const handleSearch = async () => {
    const query = searchQuery.trim();
    if (!query) return;

    setIsSearching(true);
    setHasSearched(true);
    setSearchError('');
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=5&q=${encodeURIComponent(
          query
        )}`
      );
      if (!response.ok) {
        throw new Error(t('Location search service is temporarily unavailable.'));
      }
      const data = await response.json();
      if (!Array.isArray(data)) {
        throw new Error(t('Search failed. Try again.'));
      }
      setSearchResults(data);
    } catch (error) {
      const fallback = t('Search failed.');
      setSearchError(error.message || fallback);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSearchKeyDown = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      handleSearch();
    }
  };

  const handleSelectResult = (result) => {
    const next = {
      lat: Number(Number(result.lat).toFixed(6)),
      lng: Number(Number(result.lon).toFixed(6)),
    };
    setSearchResults([]);
    setSearchQuery(result.display_name);
    setMarkerAndView(next);
    if (onChange) onChange(next);
  };

  return (
    <div className={`map-picker ${readOnly ? 'is-readonly' : ''}`}>
      {!readOnly && showSearch && (
        <div className="map-search" onKeyDown={handleSearchKeyDown}>
          <input
            type="text"
            placeholder={t('Search for a place or address')}
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
          <button type="button" disabled={isSearching} onClick={handleSearch}>
            {isSearching ? t('Searching...') : t('Search')}
          </button>
        </div>
      )}
      {searchError && <p className="map-search-error">{searchError}</p>}
      {searchResults.length > 0 && (
        <div className="map-search-results">
          {searchResults.map((result) => (
            <button
              type="button"
              key={`${result.place_id}-${result.lat}-${result.lon}`}
              onClick={() => handleSelectResult(result)}
            >
              {result.display_name}
            </button>
          ))}
        </div>
      )}
      {hasSearched && !isSearching && !searchError && searchResults.length === 0 && (
        <p className="map-search-empty">{t('No results found. Try a different name.')}</p>
      )}
      <div className="map-canvas" ref={mapRef} style={{ height }} />
      {!readOnly && (
        <p className="map-hint">{t('Click the map to drop the pin.')}</p>
      )}
    </div>
  );
}

export default MapPicker;
