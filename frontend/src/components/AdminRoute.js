import React from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n';
import { LuShieldAlert } from 'react-icons/lu';

export default function AdminRoute({ children }) {
  const { token, isAdmin, user } = useAuth();
  const location = useLocation();
  const { t } = useI18n();

  if (!token) {
    return <Navigate to="/admin-portal/login" state={{ from: location.pathname }} replace />;
  }

  if (!isAdmin) {
    return (
      <div className="admin-access-denied" style={{
        maxWidth: '560px',
        margin: '80px auto',
        padding: '32px',
        textAlign: 'center',
        background: 'var(--surface-color, #ffffff)',
        border: '1px solid var(--border-color, #e5e7eb)',
        borderRadius: '16px',
        boxShadow: '0 8px 30px rgba(0,0,0,0.06)'
      }}>
        <div style={{ color: '#ef4444', marginBottom: '16px' }}>
          <LuShieldAlert size={56} />
        </div>
        <h2 style={{ fontSize: '1.5rem', marginBottom: '12px', color: 'var(--text-primary, #111827)' }}>
          {t('Access Restricted')}
        </h2>
        <p style={{ color: 'var(--text-secondary, #6b7280)', marginBottom: '24px', lineHeight: '1.5' }}>
          {t('You must have administrator privileges to access this dashboard. Logged in as: ')}
          <strong>{user?.email || user?.name}</strong>.
        </p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
          <Link
            to="/admin-portal/login"
            style={{
              display: 'inline-block',
              padding: '10px 20px',
              backgroundColor: 'var(--accent-primary, #4A5D4E)',
              color: '#ffffff',
              borderRadius: '8px',
              textDecoration: 'none',
              fontWeight: 500,
            }}
          >
            {t('Login as Admin')}
          </Link>
          <Link
            to="/"
            style={{
              display: 'inline-block',
              padding: '10px 20px',
              backgroundColor: 'transparent',
              border: '1px solid var(--border-color, #e5e7eb)',
              color: 'var(--text-primary, #111827)',
              borderRadius: '8px',
              textDecoration: 'none',
              fontWeight: 500,
            }}
          >
            {t('Return to Home')}
          </Link>
        </div>
      </div>
    );
  }

  return children;
}

