import React, { useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { LuArrowLeft } from 'react-icons/lu';
import { useI18n } from '../i18n';

function BackToListings({
  to,
  fallbackTo = '/',
  label,
  className = '',
  style,
  onClick,
}) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();

  // Detect origin path from router state or session history tracker
  const originPath = useMemo(() => {
    if (location.state?.from) return location.state.from;
    try {
      return sessionStorage.getItem('aderalink_last_route') || '';
    } catch {
      return '';
    }
  }, [location.state]);

  // Compute dynamic label: always indicates where you are going back to
  const displayLabel = useMemo(() => {
    if (label) return label;

    if (originPath.startsWith('/dashboard')) return t('Back to my properties');
    if (originPath.startsWith('/bookmarks')) return t('Back to bookmarks');
    if (originPath.startsWith('/messages')) return t('Back to messages');
    if (originPath.startsWith('/settings')) return t('Back to Settings');
    if (
      originPath.startsWith('/profile') ||
      originPath.startsWith('/user-profile') ||
      originPath.startsWith('/user/')
    ) {
      return t('Back to profile');
    }
    if (originPath.startsWith('/admin')) return t('Back to admin dashboard');
    if (
      originPath.startsWith('/properties') ||
      originPath.includes('search') ||
      originPath.startsWith('/listings')
    ) {
      return t('Back to search results');
    }
    if (originPath === '/') return t('Back to Explore');

    // If browser history has a previous page from within our app, show "Back"
    if (typeof window !== 'undefined' && window.history?.state?.idx > 0) {
      return t('Back');
    }

    return t('Back to Explore');
  }, [label, originPath, t]);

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

