import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { LuChevronLeft, LuChevronRight, LuArrowRight } from 'react-icons/lu';
import MinimalPropertyCard from './MinimalPropertyCard';
import SeeAllCard from './SeeAllCard';
import { useI18n } from '../i18n';
import './RegionalListingsRow.css';

function RegionalListingsRow({
  region,
  category = 'all',
  onRequireLogin,
  onViewDetails,
}) {
  const { t, language } = useI18n();
  const scrollContainerRef = useRef(null);

  if (!region || !Array.isArray(region.properties) || region.properties.length === 0) {
    return null;
  }

  const regionName =
    language === 'am' ? region.nameAm || region.nameEn : region.nameEn || region.nameAm;

  const searchParams = new URLSearchParams();
  if (region.nameEn) {
    searchParams.set('location', region.nameEn);
  }
  if (category && category !== 'all') {
    searchParams.set('category', category);
  }
  const destinationUrl = `/listings?${searchParams.toString()}`;

  // Take up to 6 listings for the row
  const rowListings = region.properties.slice(0, 6);

  // Gather preview thumbnails for the See All card
  const previewImages = region.properties
    .slice(1, 4)
    .map((p) => p.images?.[0] || p.image || p.imageUrl)
    .filter(Boolean);

  const scroll = (direction) => {
    if (!scrollContainerRef.current) return;
    const scrollAmount = scrollContainerRef.current.clientWidth * 0.75;
    scrollContainerRef.current.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  return (
    <section className="regional-listings-row">
      <div className="regional-row-header">
        <Link to={destinationUrl} className="regional-row-title-link">
          <h3 className="regional-row-title">
            {category && category !== 'all' ? (
              <>
                {t(category.charAt(0).toUpperCase() + category.slice(1))} {t('in')} {regionName}
              </>
            ) : (
              <>
                {regionName}
              </>
            )}
          </h3>
          <LuArrowRight size={18} className="regional-row-title-arrow" />
        </Link>

        <div className="regional-row-actions">
          <Link to={destinationUrl} className="regional-see-all-link">
            <span>{t('See all')} ({region.properties.length})</span>
          </Link>
          <div className="regional-scroll-controls">
            <button
              type="button"
              className="regional-scroll-btn"
              onClick={() => scroll('left')}
              aria-label={t('Scroll left')}
              title={t('Scroll left')}
            >
              <LuChevronLeft size={18} />
            </button>
            <button
              type="button"
              className="regional-scroll-btn"
              onClick={() => scroll('right')}
              aria-label={t('Scroll right')}
              title={t('Scroll right')}
            >
              <LuChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      <div className="regional-row-carousel" ref={scrollContainerRef}>
        {rowListings.map((property) => (
          <div key={property._id} className="regional-carousel-item">
            <MinimalPropertyCard
              property={property}
              onRequireLogin={onRequireLogin}
              onViewDetails={onViewDetails}
            />
          </div>
        ))}

        <div className="regional-carousel-item see-all-item">
          <SeeAllCard
            region={region}
            category={category}
            previewImages={previewImages}
            totalCount={region.properties.length}
          />
        </div>
      </div>
    </section>
  );
}

export default RegionalListingsRow;
