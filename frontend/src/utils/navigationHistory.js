// Navigation History Tracker
// Tracks route history by window.history index and provides contextual labels
const STORAGE_KEY = 'aderalink_nav_history_v2';
const LAST_ROUTE_KEY = 'aderalink_last_route';
const PREV_ROUTE_KEY = 'aderalink_prev_route';

export function recordNavigation(location) {
  if (!location || typeof window === 'undefined') return;

  const currentPath = location.pathname + location.search;
  const idx = window.history?.state?.idx;

  try {
    let historyMap = {};
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        historyMap = JSON.parse(raw) || {};
      } catch {
        historyMap = {};
      }
    }

    if (idx != null) {
      // Store current route at current index
      historyMap[idx] = {
        pathname: location.pathname,
        search: location.search,
        fullPath: currentPath,
      };

      // Clean up any stale entries forward of current idx
      Object.keys(historyMap).forEach((k) => {
        if (Number(k) > Number(idx)) {
          delete historyMap[k];
        }
      });

      // Update previous route if idx > 0
      if (idx > 0 && historyMap[idx - 1]) {
        const prev = historyMap[idx - 1];
        sessionStorage.setItem(PREV_ROUTE_KEY, prev.fullPath || prev.pathname);
      } else {
        sessionStorage.removeItem(PREV_ROUTE_KEY);
      }

      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(historyMap));
    }

    // Keep last non-property route for deep fallback
    if (!location.pathname.startsWith('/property/')) {
      sessionStorage.setItem(LAST_ROUTE_KEY, currentPath);
    }
  } catch {
    // sessionStorage quota or security restriction fallback
  }
}

export function getPreviousRoute(locationStateFrom) {
  // 1. Explicit router state takes priority if provided
  if (locationStateFrom) return locationStateFrom;

  if (typeof window === 'undefined') return '';

  const idx = window.history?.state?.idx;
  if (idx != null && idx > 0) {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        const historyMap = JSON.parse(raw);
        if (historyMap && historyMap[idx - 1]) {
          return historyMap[idx - 1].fullPath || historyMap[idx - 1].pathname;
        }
      }
    } catch {
      // ignore
    }
  }

  // Fallback to PREV_ROUTE_KEY or LAST_ROUTE_KEY
  try {
    const prev = sessionStorage.getItem(PREV_ROUTE_KEY);
    if (prev) return prev;
    const last = sessionStorage.getItem(LAST_ROUTE_KEY);
    if (last) return last;
  } catch {
    // ignore
  }

  return '';
}

export function getRouteLabel(routePath, t) {
  if (!routePath) return t('Back to Explore');

  const path = routePath.split('?')[0].replace(/\/+$/, '') || '/';

  if (path === '' || path === '/') {
    return t('Back to Explore');
  }
  if (path.startsWith('/dashboard')) {
    return t('Back to My Properties');
  }
  if (path.startsWith('/bookmarks')) {
    return t('Back to Bookmarks');
  }
  if (path.startsWith('/messages')) {
    return t('Back to Messages');
  }
  if (path.startsWith('/settings')) {
    return t('Back to Settings');
  }
  if (path.startsWith('/profile') || path.startsWith('/user')) {
    return t('Back to Profile');
  }
  if (path.startsWith('/admin')) {
    return t('Back to Admin Dashboard');
  }
  if (
    path.startsWith('/listings') ||
    path.startsWith('/properties') ||
    path.includes('search')
  ) {
    return t('Back to Search Results');
  }
  if (path.startsWith('/create-listing')) {
    return t('Back to Create Listing');
  }
  if (path.startsWith('/contact')) {
    return t('Back to Contact');
  }
  if (path.startsWith('/property/')) {
    return t('Back to Property Details');
  }

  return t('Back');
}
