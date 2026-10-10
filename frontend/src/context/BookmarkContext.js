import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiFetch } from '../api';
import { useAuth } from './AuthContext';

const BookmarkContext = createContext(null);

export function BookmarkProvider({ children }) {
  const { user, token, updateUser } = useAuth();
  const [bookmarkedIds, setBookmarkedIds] = useState(() => {
    return Array.isArray(user?.bookmarks) ? user.bookmarks.map(String) : [];
  });
  const [bookmarks, setBookmarks] = useState([]);
  const [isLoadingBookmarks, setIsLoadingBookmarks] = useState(false);
  const [error, setError] = useState('');

  // Sync with user's stored bookmarks or fetch from server when token changes
  useEffect(() => {
    if (!token) {
      setBookmarkedIds([]);
      setBookmarks([]);
      return;
    }

    if (Array.isArray(user?.bookmarks) && user.bookmarks.length > 0) {
      setBookmarkedIds(user.bookmarks.map(String));
    }

    let isMounted = true;
    apiFetch('/users/bookmarks/ids', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((ids) => {
        if (isMounted && Array.isArray(ids)) {
          setBookmarkedIds(ids.map(String));
        }
      })
      .catch(() => {
        // Silently ignore network failures on initial id sync
      });

    return () => {
      isMounted = false;
    };
  }, [token, user?._id, user?.bookmarks]);

  const isBookmarked = useCallback(
    (propertyId) => {
      if (!propertyId) return false;
      return bookmarkedIds.includes(String(propertyId));
    },
    [bookmarkedIds]
  );

  const toggleBookmark = useCallback(
    async (propertyId) => {
      if (!propertyId) return { success: false };
      if (!token) {
        return { success: false, requireAuth: true };
      }

      const idStr = String(propertyId);
      const wasBookmarked = bookmarkedIds.includes(idStr);
      const nextIds = wasBookmarked
        ? bookmarkedIds.filter((id) => id !== idStr)
        : [...bookmarkedIds, idStr];

      // Optimistic update
      setBookmarkedIds(nextIds);
      if (wasBookmarked) {
        setBookmarks((prev) => prev.filter((p) => String(p._id) !== idStr));
      }

      try {
        const response = await apiFetch(`/users/bookmarks/${idStr}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        });

        const serverBookmarks = Array.isArray(response?.bookmarks)
          ? response.bookmarks.map(String)
          : nextIds;

        setBookmarkedIds(serverBookmarks);
        if (user && updateUser) {
          updateUser({ ...user, bookmarks: serverBookmarks });
        }
        return { success: true, isBookmarked: response?.isBookmarked ?? !wasBookmarked };
      } catch (err) {
        // Rollback on failure
        setBookmarkedIds(bookmarkedIds);
        return { success: false, error: err.message };
      }
    },
    [token, user, updateUser, bookmarkedIds]
  );

  const fetchBookmarks = useCallback(async () => {
    if (!token) {
      setBookmarks([]);
      return [];
    }

    setIsLoadingBookmarks(true);
    setError('');

    try {
      const data = await apiFetch('/users/bookmarks', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const list = Array.isArray(data) ? data : [];
      setBookmarks(list);
      setBookmarkedIds(list.map((item) => String(item._id)));
      return list;
    } catch (err) {
      setError(err.message === 'Route not found' ? '' : err.message);
      return [];
    } finally {
      setIsLoadingBookmarks(false);
    }
  }, [token]);

  const removeBookmark = useCallback(
    async (propertyId) => {
      return toggleBookmark(propertyId);
    },
    [toggleBookmark]
  );

  const value = {
    bookmarkedIds,
    bookmarks,
    isLoadingBookmarks,
    error,
    isBookmarked,
    toggleBookmark,
    removeBookmark,
    fetchBookmarks,
  };

  return (
    <BookmarkContext.Provider value={value}>
      {children}
    </BookmarkContext.Provider>
  );
}

export function useBookmarks() {
  const context = useContext(BookmarkContext);
  if (!context) {
    throw new Error('useBookmarks must be used within a BookmarkProvider');
  }
  return context;
}

export default BookmarkContext;
