import { useCallback, useEffect, useState } from 'react';
import PropertyCard from '../components/PropertyCard';
import { apiFetch } from '../api';
import { useI18n } from '../i18n';
import locationOptions, { getLocationLabel } from '../constants/locationOptions';
import './Home.css';

function Home() {
  const [properties, setProperties] = useState([]);
  const [featuredProperty, setFeaturedProperty] = useState(null);
  const [error, setError] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [filters, setFilters] = useState({
    location: '',
    minPrice: '',
    maxPrice: '',
    availability: 'any',
  });
  const { t, language } = useI18n();

  const loadProperties = useCallback(async () => {
    try {
      setError('');
      const data = await apiFetch('/properties');
      setProperties(data);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    loadProperties();
  }, [loadProperties]);

  useEffect(() => {
    if (properties.length === 0) {
      setFeaturedProperty(null);
      return;
    }
    const randomIndex = Math.floor(Math.random() * properties.length);
    setFeaturedProperty(properties[randomIndex]);
  }, [properties]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    setIsSearching(true);
    setError('');

    try {
      const params = new URLSearchParams();
      if (filters.location.trim()) {
        params.set('location', filters.location.trim());
      }
      if (filters.minPrice) {
        params.set('minPrice', filters.minPrice);
      }
      if (filters.maxPrice) {
        params.set('maxPrice', filters.maxPrice);
      }
      if (filters.availability !== 'any') {
        params.set(
          'isAvailable',
          filters.availability === 'available' ? 'true' : 'false'
        );
      }

      const path = params.toString()
        ? `/properties/search?${params.toString()}`
        : '/properties';
      const data = await apiFetch(path);
      setProperties(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSearching(false);
    }
  };

  const handleClear = () => {
    setFilters({
      location: '',
      minPrice: '',
      maxPrice: '',
      availability: 'any',
    });
    setError('');
    loadProperties();
  };

  return (
    <section>
      <section className="hero">
        <div className="hero-content">
          <p className="hero-kicker">{t('Find your next home')}</p>
          <h1>{t('Rent smarter with verified listings.')}</h1>
          <p className="hero-subtitle">
            {t(
              'Browse handpicked properties, compare prices, and secure your next place in minutes.'
            )}
          </p>
          <div className="hero-actions">
            <button
              type="button"
              className="primary-btn"
              onClick={() =>
                document
                  .querySelector('.search-panel')
                  ?.scrollIntoView({ behavior: 'smooth' })
              }
            >
              {t('Start Searching')}
            </button>
            <button
              type="button"
              className="secondary-btn"
              onClick={() =>
                document
                  .querySelector('.properties-grid')
                  ?.scrollIntoView({ behavior: 'smooth' })
              }
            >
              {t('View Listings')}
            </button>
          </div>
          <div className="hero-stats">
            <span>{t('Curated listings')}</span>
            <span>{t('Transparent pricing')}</span>
            <span>{t('Instant contact')}</span>
          </div>
        </div>
        <div className="hero-media">
          <div className="hero-card">
            <h3>{t('Featured Today')}</h3>
            {featuredProperty ? (
              <>
                <p>
                  {featuredProperty.title} • {featuredProperty.location}
                </p>
                <div className="hero-card-price">
                  {featuredProperty.price
                    ? featuredProperty.price.toLocaleString()
                    : '0'}{' '}
                  ETB/ month
                </div>
              </>
            ) : (
              <>
                <p>{t('Add your first property to highlight it here.')}</p>
                <div className="hero-card-price">{t('No listings yet')}</div>
              </>
            )}
          </div>
          <div className="hero-image" aria-hidden="true" />
        </div>
      </section>

      <header className="page-header">
        <h2>{t('Available Properties')}</h2>
      </header>

      <form className="search-panel" onSubmit={handleSearch}>
        <div className="search-row">
          <label>
            {t('Location')}
            <select
              name="location"
              value={filters.location}
              onChange={handleFilterChange}
            >
              <option value="">{t('Any')}</option>
              {locationOptions.map((locationOption) => (
                <option key={locationOption} value={locationOption}>
                  {getLocationLabel(locationOption, language)}
                </option>
              ))}
            </select>
          </label>

          <label>
            {t('Min Price')}
            <input
              type="number"
              name="minPrice"
              value={filters.minPrice}
              onChange={handleFilterChange}
              placeholder="0 ETB"
              min="0"
            />
          </label>

          <label>
            {t('Max Price')}
            <input
              type="number"
              name="maxPrice"
              value={filters.maxPrice}
              onChange={handleFilterChange}
              placeholder="e.g. 20000 ETB"
              min="0"
            />
          </label>

          <label>
            {t('Availability')}
            <select
              name="availability"
              value={filters.availability}
              onChange={handleFilterChange}
            >
              <option value="any">{t('Any')}</option>
              <option value="available">{t('Available')}</option>
              <option value="unavailable">{t('Unavailable')}</option>
            </select>
          </label>
        </div>

        <div className="search-actions">
          <button type="submit" className="primary-btn" disabled={isSearching}>
            {isSearching ? t('Searching...') : t('Search')}
          </button>
          <button type="button" className="secondary-btn" onClick={handleClear}>
            {t('Clear')}
          </button>
        </div>
      </form>

      <div className="properties-grid" id="listings">
        {error ? (
          <p>{error}</p>
        ) : properties.length > 0 ? (
          properties.map((property) => (
            <PropertyCard key={property._id} property={property} />
          ))
        ) : (
          <p>{t('No properties found.')}</p>
        )}
      </div>
    </section>
  );
}

export default Home;
