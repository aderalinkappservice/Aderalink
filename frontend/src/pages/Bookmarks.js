import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LuBookmark, LuCompass } from 'react-icons/lu';
import PropertyCard from '../components/PropertyCard';
import { useBookmarks } from '../context/BookmarkContext';
import { useI18n } from '../i18n';
import BackToListings from '../components/BackToListings';
import './Bookmarks.css';

function Bookmarks() {
  const { bookmarks, isLoadingBookmarks, error, fetchBookmarks } = useBookmarks();
  const { t } = useI18n();
  const navigate = useNavigate();

  useEffect(() => {
    fetchBookmarks();
  }, [fetchBookmarks]);

  return (
    <section className="bookmarks-page">
      <BackToListings label={t('Back to Explore')} to="/" />
      <div className="bookmarks-header">
        <div>
          <h2>{t('My Bookmarks')}</h2>
          <p className="bookmarks-subtitle">
            {t('Properties you have bookmarked for easy access.')}
          </p>
        </div>
        {bookmarks.length > 0 && (
          <span className="bookmarks-count-pill">
            <LuBookmark size={15} />
            {bookmarks.length} {t('saved properties')}
          </span>
        )}
      </div>

      {isLoadingBookmarks ? (
        <div className="bookmarks-loading">
          <p>{t('Loading bookmarks...')}</p>
        </div>
      ) : error ? (
        <div className="bookmarks-error">
          <p>{error}</p>
          <button type="button" className="secondary-btn" onClick={fetchBookmarks}>
            {t('Try Again')}
          </button>
        </div>
      ) : bookmarks.length === 0 ? (
        <div className="bookmarks-empty-card">
          <div className="bookmarks-empty-icon">
            <LuBookmark size={40} />
          </div>
          <h3>{t('No bookmarked listings yet.')}</h3>
          <p>
            {t('Explore available properties and click the bookmark icon to save your favorites.')}
          </p>
          <Link to="/" className="primary-btn bookmarks-browse-btn">
            <LuCompass size={18} />
            {t('Browse Properties')}
          </Link>
        </div>
      ) : (
        <div className="properties-grid bookmarks-grid">
          {bookmarks.map((property) => (
            <PropertyCard
              key={property._id}
              property={property}
              onViewDetails={(prop) =>
                navigate(`/property/${prop._id}`, { state: { from: '/bookmarks' } })
              }
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default Bookmarks;

