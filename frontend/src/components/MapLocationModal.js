import { useEffect, useState } from 'react';
import { useI18n } from '../i18n';
import MapPicker from './MapPicker';
import Modal from './Modal';

function MapLocationModal({
  open,
  onClose,
  title = 'Select Property Location',
  value,
  onSave,
  onError,
}) {
  const [mapDraft, setMapDraft] = useState(value || null);
  const [mapBaseline, setMapBaseline] = useState(value || null);
  const [isLocating, setIsLocating] = useState(false);
  const { t } = useI18n();

  useEffect(() => {
    if (!open) return;
    setMapBaseline(value || null);
    setMapDraft(value || null);
  }, [open, value]);

  const normalizeCoordinate = (val) =>
    val === null || val === undefined ? null : Number(val).toFixed(6);

  const areSameCoordinates = (left, right) => {
    if (!left && !right) return true;
    if (!left || !right) return false;
    return (
      normalizeCoordinate(left.lat) === normalizeCoordinate(right.lat) &&
      normalizeCoordinate(left.lng) === normalizeCoordinate(right.lng)
    );
  };

  const handleClose = () => {
    if (!areSameCoordinates(mapDraft, mapBaseline)) {
      const confirmed = window.confirm(t('Close without saving map changes?'));
      if (!confirmed) return;
    }
    onClose?.();
  };

  const handleSave = () => {
    if (onSave) onSave(mapDraft);
    onClose?.();
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      onError?.(t('Geolocation is not supported by your browser.'));
      return;
    }
    setIsLocating(true);
    onError?.('');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const next = {
          lat: Number(position.coords.latitude.toFixed(6)),
          lng: Number(position.coords.longitude.toFixed(6)),
        };
        setMapDraft(next);
        setIsLocating(false);
      },
      () => {
        onError?.(t('Unable to access your location. Please allow location access.'));
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <Modal open={open} onClose={handleClose} title={t(title)}>
      <div className="map-action-row">
        <button
          type="button"
          className="secondary-btn"
          onClick={handleUseCurrentLocation}
          disabled={isLocating}
        >
          {isLocating ? t('Locating...') : t('Use Current Location')}
        </button>
        <button
          type="button"
          className="primary-btn"
          onClick={handleSave}
        >
          {t('Save')}
        </button>
      </div>
      <MapPicker value={mapDraft} onChange={setMapDraft} height={420} />
      <div className="map-coordinates">
        <label>
          {t('Latitude')}
          <input
            type="number"
            step="0.000001"
            value={mapDraft?.lat ?? ''}
            onChange={(e) =>
              setMapDraft((current) => ({
                lat: Number(e.target.value),
                lng: current?.lng ?? 0,
              }))
            }
          />
        </label>
        <label>
          {t('Longitude')}
          <input
            type="number"
            step="0.000001"
            value={mapDraft?.lng ?? ''}
            onChange={(e) =>
              setMapDraft((current) => ({
                lat: current?.lat ?? 0,
                lng: Number(e.target.value),
              }))
            }
          />
        </label>
      </div>
    </Modal>
  );
}

export default MapLocationModal;
