import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { API_BASE_URL } from '../api';

const AuthContext = createContext(null);

function getStoredUser() {
  const storedUser = localStorage.getItem('user');
  if (!storedUser) return null;

  try {
    return JSON.parse(storedUser);
  } catch {
    localStorage.removeItem('user');
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [user, setUser] = useState(getStoredUser);

  const logout = useCallback(() => {
    // Only remove auth keys, do NOT clear theme or language preferences!
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  }, []);

  const login = useCallback((data, isGoogleParam = false) => {
    const tokenValue = data.token || data?.user?.token;
    const isGoogle = Boolean(
      isGoogleParam ||
      data.isGoogle ||
      data?.user?.isGoogle ||
      (data.avatar && data.avatar.includes('googleusercontent')) ||
      (data?.user?.avatar && data.user.avatar.includes('googleusercontent'))
    );
    const userValue = data.user || {
      _id: data._id,
      name: data.name,
      email: data.email,
      role: data.role,
      phone: data.phone,
      avatar: data.avatar,
      location: data.location,
      bookmarks: data.bookmarks || [],
      isGoogle,
    };
    if (isGoogle) {
      userValue.isGoogle = true;
    }

    if (tokenValue) {
      localStorage.setItem('token', tokenValue);
      setToken(tokenValue);
    }
    if (userValue) {
      localStorage.setItem('user', JSON.stringify(userValue));
      setUser(userValue);
    }
    sessionStorage.setItem('justSignedIn', 'true');
  }, []);

  const updateUser = useCallback((nextUser) => {
    setUser((prev) => {
      const merged = {
        ...(prev || {}),
        ...nextUser,
        isGoogle: prev?.isGoogle || nextUser?.isGoogle,
      };
      localStorage.setItem('user', JSON.stringify(merged));
      return merged;
    });
  }, []);

  // Listen for 401 session expiration from API calls
  useEffect(() => {
    const handleAuthExpired = () => {
      logout();
    };
    window.addEventListener('auth:expired', handleAuthExpired);
    return () => window.removeEventListener('auth:expired', handleAuthExpired);
  }, [logout]);

  // Sync user profile from backend on app load to ensure fresh roles & status
  useEffect(() => {
    if (!token) return undefined;
    let isMounted = true;
    fetch(`${API_BASE_URL}/users/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((fresh) => {
        if (!fresh || !isMounted) return;
        setUser((prev) => {
          const merged = { ...prev, ...fresh };
          localStorage.setItem('user', JSON.stringify(merged));
          return merged;
        });
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, [token]);

  const isAdmin = Boolean(
    user &&
      ((Array.isArray(user.role) && user.role.includes('admin')) ||
        user.role === 'admin')
  );

  const value = {
    user,
    token,
    isAdmin,
    isAuthenticated: Boolean(token),
    login,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;

