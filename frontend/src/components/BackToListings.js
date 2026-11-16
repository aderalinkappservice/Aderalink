import React, { useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { LuArrowLeft } from 'react-icons/lu';
import { useI18n } from '../i18n';
import { getPreviousRoute, getRouteLabel } from '../utils/navigationHistory';

function BackToListings({
  to,
  fallbackTo = '/',
  label,
  fallbackLabel,
  className = '',
  style,
  onClick,
}) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();

  // Detect previous route from router state or historical session navigation tracker
  const originPath = useMemo(() => {
    return getPreviousRoute(location.state?.from);
  }, [location]);

  // Compute dynamic label: ALWAYS accurately reflects where clicking will navigate
  const displayLabel = useMemo(() => {
    // If a custom specific label is explicitly provided (not the generic fallback), honor it
    if (
      label &&
      label !== t('Back to Explore') &&
      label !== t('Back to listings') &&
      label !== 'Back to Explore' &&
      label !== 'Back to listings'
    ) {
      return label;
    }

    // Where will clicking actually take the user?
    const hasHistory =
      typeof window !== 'undefined' &&
      window.history &&
      window.history.state &&
      window.history.state.idx > 0;

    if (hasHistory && originPath) {
      return getRouteLabel(originPath, t);
    }

    if (fallbackLabel) {
      return fallbackLabel;
    }

    if (to) {
      return getRouteLabel(to, t);
    }

    if (fallbackTo) {
      return getRouteLabel(fallbackTo, t);
    }

    return t('Back to Explore');
  }, [label, originPath, fallbackLabel, to, fallbackTo, t]);

  const handleClick = (e) => {
    e.preventDefault();
    if (onClick) {
      onClick(e);
      return;
    }

    // Always bring user back to where they just came from
    if (
      typeof window !== 'undefined' &&
      window.history &&
      window.history.state &&
      window.history.state.idx > 0
    ) {
      navigate(-1);
    } else {
      // Fallback if user navigated directly / opened in new tab
      const target = to || originPath || fallbackTo || '/';
      navigate(target);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`back-link is-desktop-only-back ${className}`.trim()}
      style={style}
    >
      <LuArrowLeft size={15} />
      <span>{displayLabel}</span>
    </button>
  );
}

export default BackToListings;
export { BackToListings as BackButton };
