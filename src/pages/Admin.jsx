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
    if (!passwordInput.trim()) {
      setLoginError(t('admin.wrongPassword'));
      return;
    }

    setLoggingIn(true);
    setLoginError('');
    try {
      const ok = await loginAdmin(passwordInput);
      if (!ok) {
        setLoginError(t('admin.wrongPassword'));
        return;
      }
      sessionStorage.setItem(STORAGE_KEY, passwordInput);
      setAdminPassword(passwordInput);
      setIsAuthenticated(true);
      setPasswordInput('');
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
              <input
                id="admin-password"
                type="password"
                value={passwordInput}
                onChange={(e) => {
                  setPasswordInput(e.target.value);
                  if (loginError) setLoginError('');
                }}
                placeholder={t('admin.passwordPlaceholder')}
                disabled={loggingIn}
                autoFocus
              />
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