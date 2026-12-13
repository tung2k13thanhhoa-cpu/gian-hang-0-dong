import { useState, useEffect, useCallback } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import {
  loginAdmin,
  fetchGiftSubmissions,
  updateThankedStatus,
} from '../services/api';
import AdminTable from '../components/AdminTable';

const SESSION_PWD_KEY = 'gh0d_admin_pwd';

export default function Admin() {
  const { t } = useLanguage();
  const [adminPassword, setAdminPassword] = useState(
    () => sessionStorage.getItem(SESSION_PWD_KEY) || ''
  );
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const isAuthenticated = Boolean(adminPassword);

  const loadData = useCallback(async () => {
    if (!adminPassword) return;
    setLoading(true);
    try {
      const data = await fetchGiftSubmissions(adminPassword);
      setItems(data);
    } catch (err) {
      console.error('Failed to fetch submissions:', err);
      sessionStorage.removeItem(SESSION_PWD_KEY);
      setAdminPassword('');
      setAuthError(t('admin.wrongPassword'));
    } finally {
      setLoading(false);
    }
  }, [adminPassword, t]);

  useEffect(() => {
    if (isAuthenticated) {
      loadData();
    }
  }, [isAuthenticated, loadData]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setLoggingIn(true);

    try {
      const ok = await loginAdmin(passwordInput);
      if (ok) {
        sessionStorage.setItem(SESSION_PWD_KEY, passwordInput);
        setAdminPassword(passwordInput);
        setPasswordInput('');
      } else {
        setAuthError(t('admin.wrongPassword'));
      }
    } catch (err) {
      console.error('Login error:', err);
      setAuthError(t('send.errorGeneral'));
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(SESSION_PWD_KEY);
    setAdminPassword('');
    setItems([]);
  };

  const handleToggleThanked = async (id, nextStatus) => {
    setUpdatingId(id);
    try {
      await updateThankedStatus(id, nextStatus, adminPassword);
      setItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, thanked: nextStatus } : item))
      );
    } catch (err) {
      console.error('Failed to update status:', err);
    } finally {
      setUpdatingId(null);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="page page-admin-login">
        <div className="card login-card">
          <h1>{t('admin.loginTitle')}</h1>
          <p className="page-subtitle">{t('admin.loginSubtitle')}</p>

          <form onSubmit={handleLogin} className="gift-form">
            <div className="form-group">
              <label htmlFor="admin-password">{t('admin.passwordLabel')}</label>
              <input
                id="admin-password"
                type="password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder={t('admin.passwordPlaceholder')}
                disabled={loggingIn}
                autoFocus
              />
            </div>

            {authError && <div className="form-alert-error">{authError}</div>}

            <button
              type="submit"
              className="btn btn-primary btn-large"
              disabled={loggingIn}
            >
              {loggingIn ? t('send.submitting') : t('admin.loginBtn')}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="page page-admin">
      <div className="admin-header">
        <h1>{t('admin.dashboardTitle')}</h1>
        <div className="admin-actions">
          <button
            type="button"
            className="btn btn-outline"
            onClick={loadData}
            disabled={loading}
          >
            {t('admin.refresh')}
          </button>
          <button type="button" className="btn btn-primary" onClick={handleLogout}>
            {t('admin.logout')}
          </button>
        </div>
      </div>

      <div className="card admin-card">
        {loading ? (
          <div className="loading-state">{t('admin.loading')}</div>
        ) : (
          <AdminTable
            items={items}
            updatingId={updatingId}
            onToggleThanked={handleToggleThanked}
          />
        )}
      </div>
    </div>
  );
}