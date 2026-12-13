import { useState, useEffect, useCallback } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import AdminTable from '../components/AdminTable';
import {
  loginAdmin,
  fetchGiftSubmissions,
  updateThankedStatus,
} from '../services/api';

const STORAGE_KEY = 'gh0d_admin_password';

export default function Admin() {
  const { t } = useLanguage();
  const [adminPassword, setAdminPassword] = useState(
    () => sessionStorage.getItem(STORAGE_KEY) || ''
  );
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => Boolean(sessionStorage.getItem(STORAGE_KEY))
  );
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const loadSubmissions = useCallback(async (pwd) => {
    if (!pwd) return;
    setLoading(true);
    setLoadError('');
    try {
      const data = await fetchGiftSubmissions(pwd);
      setSubmissions(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to load submissions:', err);
      setLoadError(t('admin.wrongPassword'));
      sessionStorage.removeItem(STORAGE_KEY);
      setAdminPassword('');
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    if (isAuthenticated && adminPassword) {
      loadSubmissions(adminPassword);
    }
  }, [isAuthenticated, adminPassword, loadSubmissions]);

  const handleLogin = async (e) => {
    e.preventDefault();
    const cleanPassword = passwordInput.trim();
    if (!cleanPassword) {
      setLoginError(t('admin.wrongPassword'));
      return;
    }

    setLoggingIn(true);
    setLoginError('');
    try {
      const ok = await loginAdmin(cleanPassword);
      if (!ok) {
        setLoginError(t('admin.wrongPassword'));
        return;
      }
      sessionStorage.setItem(STORAGE_KEY, cleanPassword);
      setAdminPassword(cleanPassword);
      setIsAuthenticated(true);
      setPasswordInput('');
      setShowPassword(false);
    } catch (err) {
      console.error('Admin login error:', err);
      setLoginError(t('admin.envMissing'));
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(STORAGE_KEY);
    setAdminPassword('');
    setIsAuthenticated(false);
    setSubmissions([]);
  };

  const handleMarkThanked = async (id, nextStatus = true) => {
    setUpdatingId(id);
    try {
      const updated = await updateThankedStatus(id, nextStatus, adminPassword);
      setSubmissions((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                thanked: updated.thanked,
                arrivedAt: updated.arrivedAt ?? item.arrivedAt,
              }
            : item
        )
      );
    } catch (err) {
      console.error('Update thanked status error:', err);
    } finally {
      setUpdatingId(null);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="page-transition">
        <div className="card login-card">
          <div className="page-header">
            <h1>{t('admin.loginTitle')}</h1>
            <p className="page-subtitle">{t('admin.loginSubtitle')}</p>
          </div>

          <form className="gift-form" onSubmit={handleLogin}>
            <div className="form-group">
              <label htmlFor="admin-password">{t('admin.passwordLabel')}</label>
              <div className="password-input-wrap">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  value={passwordInput}
                  onChange={(e) => {
                    setPasswordInput(e.target.value);
                    if (loginError) setLoginError('');
                  }}
                  placeholder={t('admin.passwordPlaceholder')}
                  disabled={loggingIn}
                  autoFocus
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  title={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                >
                  {showPassword ? (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {(loginError || loadError) && (
              <div className="form-alert-error">{loginError || loadError}</div>
            )}

            <button
              type="submit"
              className="btn btn-primary btn-large"
              disabled={loggingIn}
            >
              {t('admin.loginBtn')}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="page-transition">
      <div className="admin-header">
        <h1>{t('admin.dashboardTitle')}</h1>
        <div className="admin-actions">
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => loadSubmissions(adminPassword)}
            disabled={loading}
          >
            {t('admin.refresh')}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleLogout}
          >
            {t('admin.logout')}
          </button>
        </div>
      </div>

      <div className="card admin-card">
        {loading ? (
          <div className="loading-state">{t('admin.loading')}</div>
        ) : (
          <AdminTable
            submissions={submissions}
            onMarkThanked={handleMarkThanked}
            updatingId={updatingId}
          />
        )}
      </div>
    </div>
  );
}