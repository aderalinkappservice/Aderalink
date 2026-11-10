import React, { useState, useEffect, useCallback } from 'react';
import {
  LuChevronLeft,
  LuChevronRight,
  LuMaximize2,
  LuX,
  LuImage,
} from 'react-icons/lu';
import normalizeImageUrl from '../utils/normalizeImageUrl';
import { useI18n } from '../i18n';
import './PropertyGallery.css';

const PLACEHOLDER_IMAGE =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="%23f1f5f9"/><path d="M300 120 L420 220 H375 V310 H225 V220 H180 Z" fill="%23cbd5e1"/><circle cx="300" cy="180" r="18" fill="%2394a3b8"/><rect x="270" y="240" width="60" height="70" fill="%2394a3b8"/></svg>';

export default function PropertyGallery({ images = [], title = 'Property' }) {
  const { t } = useI18n();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  // Normalize images list
  const validImages = (Array.isArray(images) ? images : [images])
    .filter(Boolean)
    .map((img) => normalizeImageUrl(img) || img);

  const total = validImages.length;
  const currentImage = validImages[currentIndex] || PLACEHOLDER_IMAGE;

  const handlePrev = useCallback(
    (e) => {
      if (e) e.stopPropagation();
      setCurrentIndex((prev) => (prev === 0 ? total - 1 : prev - 1));
    },
    [total]
  );

  const handleNext = useCallback(
    (e) => {
      if (e) e.stopPropagation();
      setCurrentIndex((prev) => (prev === total - 1 ? 0 : prev + 1));
    },
    [total]
  );

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (total <= 1) return;
      if (e.key === 'ArrowLeft') {
        handlePrev();
      } else if (e.key === 'ArrowRight') {
        handleNext();
      } else if (e.key === 'Escape' && isLightboxOpen) {
        setIsLightboxOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handlePrev, handleNext, isLightboxOpen, total]);

  if (total === 0) {
    return (
      <div className="property-gallery-empty">
        <LuImage size={42} />
        <span>{t('No photos uploaded for this listing')}</span>
      </div>
    );
  }

  return (
    <div className="property-gallery-wrapper">
      {/* Main Feature Image */}
      <div
        className="gallery-main-view"
        onClick={() => setIsLightboxOpen(true)}
        role="button"
        tabIndex={0}
        title={t('Click to enlarge')}
      >
        <div
          className="gallery-ambient-backdrop"
          style={{ backgroundImage: `url(${currentImage})` }}
          aria-hidden="true"
        />
        <img
          src={currentImage}
          alt={`${title} (${currentIndex + 1} / ${total})`}
          className="gallery-main-img"
          fetchPriority="high"
          decoding="async"
          onError={(e) => {
            if (e.currentTarget.src !== PLACEHOLDER_IMAGE) {
              e.currentTarget.src = PLACEHOLDER_IMAGE;
            }
          }}
        />

        {total > 1 && (
          <>
            <button
              type="button"
              className="gallery-nav-arrow arrow-left"
              onClick={handlePrev}
              aria-label={t('Previous photo')}
            >
              <LuChevronLeft size={22} />
            </button>
            <button
              type="button"
              className="gallery-nav-arrow arrow-right"
              onClick={handleNext}
              aria-label={t('Next photo')}
            >
              <LuChevronRight size={22} />
            </button>
          </>
        )}

        <div className="gallery-counter-pill">
          <span>
            {currentIndex + 1} / {total}
          </span>
        </div>

        <button
          type="button"
          className="gallery-zoom-trigger"
          onClick={(e) => {
            e.stopPropagation();
            setIsLightboxOpen(true);
          }}
          title={t('View Fullscreen')}
          aria-label={t('View Fullscreen')}
        >
          <LuMaximize2 size={16} />
        </button>
      </div>

      {/* Thumbnails Row (when 2+ images) */}
      {total > 1 && (
        <div className="gallery-thumbs-row">
          {validImages.map((img, idx) => (
            <button
              key={`${img}-${idx}`}
              type="button"
              className={`gallery-thumb-btn ${idx === currentIndex ? 'is-active' : ''}`}
              onClick={() => setCurrentIndex(idx)}
              aria-label={`View photo ${idx + 1}`}
            >
              <img
                src={img}
                alt={`${title} (${idx + 1} / ${total})`}
                loading="lazy"
                decoding="async"
                onError={(e) => {
                  if (e.currentTarget.src !== PLACEHOLDER_IMAGE) {
                    e.currentTarget.src = PLACEHOLDER_IMAGE;
                  }
                }}
              />
            </button>
          ))}
        </div>
      )}

      {/* Fullscreen Lightbox Modal */}
      {isLightboxOpen && (
        <div
          className="gallery-lightbox-overlay"
          onClick={() => setIsLightboxOpen(false)}
        >
          <div
            className="gallery-lightbox-dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="lightbox-close-btn"
              onClick={() => setIsLightboxOpen(false)}
              aria-label={t('Close Fullscreen')}
            >
              <LuX size={24} />
            </button>

            <img
              src={currentImage}
              alt={`${title} (${currentIndex + 1} / ${total}) full view`}
              className="lightbox-active-img"
              loading="lazy"
              decoding="async"
            />

            {total > 1 && (
              <>
                <button
                  type="button"
                  className="lightbox-arrow arrow-prev"
                  onClick={handlePrev}
                  aria-label={t('Previous photo')}
                >
                  <LuChevronLeft size={28} />
                </button>
                <button
                  type="button"
                  className="lightbox-arrow arrow-next"
                  onClick={handleNext}
                  aria-label={t('Next photo')}
                >
                  <LuChevronRight size={28} />
                </button>
              </>
            )}

            <div className="lightbox-footer">
              <span className="lightbox-title">{title}</span>
              <span className="lightbox-counter">
                {currentIndex + 1} / {total}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

