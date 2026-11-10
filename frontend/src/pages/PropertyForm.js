import { useEffect, useState } from 'react';
import { apiFetch } from '../api';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n';
import locationOptions, { regionalLocations } from '../constants/locationOptions';
import MapLocationModal from '../components/MapLocationModal';
import MultiImageUploader from '../components/MultiImageUploader';
import './PropertyForm.css';

const extractLocalPhone = (phoneValue) => {
  if (!phoneValue) return '';
  const digits = String(phoneValue).replace(/\D/g, '');
  if (digits.startsWith('251')) {
    return digits.slice(3, 12);
  }
  if (digits.length > 9) {
    return digits.slice(-9);
  }
  return digits;
};

const STANDARD_CATEGORIES = ['Homes', 'Warehouse', 'Cars', 'Land', 'Commercial'];

function PropertyForm({ token, user, onPropertyCreated, heading = 'Add Property' }) {
  const { updateUser } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [isCustomLocation, setIsCustomLocation] = useState(false);
  const [customLocationText, setCustomLocationText] = useState('');
  const [category, setCategory] = useState('Homes');
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [customCategoryText, setCustomCategoryText] = useState('');
  const [coordinates, setCoordinates] = useState(null);
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [price, setPrice] = useState('');
  const [phone, setPhone] = useState(() => extractLocalPhone(user?.phone || ''));
  const [images, setImages] = useState([]);
  const [error, setError] = useState('');
  const draftKey = user?._id ? `propertyFormDraft:${user._id}` : 'propertyFormDraft';
  const { t, language } = useI18n();

  useEffect(() => {
    if (user?.phone) {
      setPhone(extractLocalPhone(user.phone));
    }
  }, [user?.phone]);

  useEffect(() => {
    const raw = localStorage.getItem(draftKey);
    if (!raw) return;
    try {
      const draft = JSON.parse(raw);
      if (draft.title !== undefined) setTitle(draft.title);
      if (draft.description !== undefined) setDescription(draft.description);
      if (draft.location !== undefined) {
        const savedLoc = draft.location;
        if (locationOptions.includes(savedLoc)) {
          setLocation(savedLoc);
          setIsCustomLocation(false);
          setCustomLocationText('');
        } else if (savedLoc) {
          setLocation(savedLoc);
          setIsCustomLocation(true);
          setCustomLocationText(savedLoc);
        }
      }
      if (draft.category !== undefined) {
        const savedCat = draft.category;
        if (STANDARD_CATEGORIES.includes(savedCat)) {
          setCategory(savedCat);
          setIsCustomCategory(false);
          setCustomCategoryText('');
        } else if (savedCat) {
          setCategory(savedCat);
          setIsCustomCategory(true);
          setCustomCategoryText(savedCat);
        }
      }
      if (draft.coordinates !== undefined) setCoordinates(draft.coordinates);
      if (draft.price !== undefined) setPrice(draft.price);
      if (draft.phone !== undefined && !user?.phone) setPhone(draft.phone);
      if (Array.isArray(draft.images)) {
        setImages(draft.images);
      } else if (draft.uploadedImageUrl) {
        setImages([draft.uploadedImageUrl]);
      }
    } catch {
      localStorage.removeItem(draftKey);
    }
  }, [draftKey, user?.phone]);

  useEffect(() => {
    const draft = {
      title,
      description,
      location,
      category: isCustomCategory ? customCategoryText : category,
      coordinates,
      price,
      phone,
      images,
    };
    localStorage.setItem(draftKey, JSON.stringify(draft));
  }, [title, description, location, category, isCustomCategory, customCategoryText, coordinates, price, phone, images, draftKey]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (price === '') {
      setError(t('Please add a price.'));
      return;
    }

    const cleanedPhone = phone.trim().replace(/\D/g, '');
    if (cleanedPhone.length !== 9) {
      setError(t('Phone number must be 9 digits.'));
      return;
    }
    const fullPhone = `+251${cleanedPhone}`;

    try {
      setError('');
      const effectiveCategory = isCustomCategory
        ? customCategoryText.trim() || 'Other'
        : category || 'Homes';

      const payload = {
        title,
        description,
        location,
        category: effectiveCategory,
        coordinates,
        price: Number(price),
        phone: fullPhone,
        images: images.slice(0, 5),
      };

      await apiFetch('/properties', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (updateUser && user) {
        updateUser({ ...user, phone: fullPhone });
      }

      setTitle('');
      setDescription('');
      setLocation('');
      setCategory('Homes');
      setIsCustomCategory(false);
      setCustomCategoryText('');
      setCoordinates(null);
      setPrice('');
      if (!user?.phone) setPhone('');
      setImages([]);
      localStorage.removeItem(draftKey);
      if (onPropertyCreated) onPropertyCreated();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="property-form-wrapper">
      <h3>{t(heading)}</h3>

      <form className="property-form" onSubmit={handleSubmit}>
        <label>
          {t('Title')} <span className="required-star">*</span>
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <label>
          {t('Phone')} <span className="required-star">*</span>
        </label>
        <div className="phone-input">
          <span className="phone-prefix">+251</span>
          <input
            type="tel"
            inputMode="numeric"
            value={phone}
            onChange={(e) =>
              setPhone(e.target.value.replace(/\D/g, '').slice(0, 9))
            }
            placeholder={t('9-digit number')}
            required
          />
        </div>

        <label>
          {t('Location')} <span className="required-star">*</span>
        </label>
        <select
          value={isCustomLocation ? 'Other' : location}
          onChange={(e) => {
            const val = e.target.value;
            if (val === 'Other') {
              setIsCustomLocation(true);
              setLocation(customLocationText.trim());
            } else {
              setIsCustomLocation(false);
              setLocation(val);
            }
          }}
          required={!isCustomLocation}
        >
          <option value="" disabled>
            {t('Select Location')}
          </option>
          {regionalLocations.map((group) => (
            <optgroup
              key={group.regionAm}
              label={language === 'en' ? group.regionEn : group.regionAm}
            >
              {group.cities.map((city) => (
                <option key={city.am} value={city.am}>
                  {language === 'en' ? city.en : city.am}
                </option>
              ))}
            </optgroup>
          ))}
          <option value="Other">✨ {t('Other')}</option>
        </select>

        {isCustomLocation && (
          <div style={{ marginTop: '8px' }}>
            <input
              type="text"
              value={customLocationText}
              onChange={(e) => {
                const val = e.target.value;
                setCustomLocationText(val);
                setLocation(val);
              }}
              placeholder={t('Enter city or town name')}
              required
              autoFocus
            />
          </div>
        )}

        <label>
          {t('Category')} <span className="required-star">*</span>
        </label>
        <select
          value={isCustomCategory ? 'Other' : category}
          onChange={(e) => {
            const val = e.target.value;
            if (val === 'Other') {
              setIsCustomCategory(true);
              setCategory(customCategoryText.trim() || 'Other');
            } else {
              setIsCustomCategory(false);
              setCategory(val);
            }
          }}
          required={!isCustomCategory}
        >
          <option value="Homes">{t('Homes')}</option>
          <option value="Warehouse">{t('Warehouse')}</option>
          <option value="Cars">{t('Cars')}</option>
          <option value="Land">{t('Land & Plots')}</option>
          <option value="Commercial">{t('Commercial & Shops')}</option>
          <option value="Other">✨ {t('Other (Write your own)')}</option>
        </select>

        {isCustomCategory && (
          <div style={{ marginTop: '8px' }}>
            <input
              type="text"
              value={customCategoryText}
              onChange={(e) => {
                const val = e.target.value;
                setCustomCategoryText(val);
                setCategory(val);
              }}
              placeholder={t('Write custom category name...')}
              required
              autoFocus
            />
          </div>
        )}

        <label>
          {t('Description')} <span className="required-star">*</span>
        </label>
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />

        <label>{t('Map Location')}</label>
        <div className="map-action-row">
          <button
            type="button"
            className="secondary-btn map-modal-trigger"
            onClick={() => setIsMapOpen(true)}
          >
            {coordinates ? t('Edit Map Location') : t('Pick Location on Map')}
          </button>
        </div>

        <MapLocationModal
          open={isMapOpen}
          onClose={() => setIsMapOpen(false)}
          title="Select Property Location"
          value={coordinates}
          onSave={setCoordinates}
          onError={setError}
        />

        <label>
          {t('Monthly Price')} <span className="required-star">*</span>
        </label>
        <input
          type="number"
          inputMode="numeric"
          pattern="[0-9]*"
          min="0"
          step="1"
          value={price}
          onChange={(e) =>
            setPrice(e.target.value.replace(/[^\d]/g, ''))
          }
          required
        />

        <MultiImageUploader
          images={images}
          onChange={setImages}
          token={token}
        />

        {error && <p>{error}</p>}

        <button type="submit">
          {t('Save Property')}
        </button>
      </form>
    </section>
  );
}

export default PropertyForm;
