import { useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { checkGiftStatus } from '../services/api';

function formatDateVN(dateStr) {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return '—';

  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(date);
}

export default function GiftStatusChecker() {
  const { t } = useLanguage();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      setError(t('statusCheck.emptyInput'));
      return;
    }

    setError('');
    setLoading(true);
    try {
      const data = await checkGiftStatus(trimmed);
      setResults(data);
      setHasSearched(true);
    } catch (err) {
      console.error('Status check error:', err);
      setError(t('statusCheck.errorGeneral'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="status-checker-card">
      <div className="status-checker-header">
        <h3>{t('statusCheck.title')}</h3>
        <p>{t('statusCheck.subtitle')}</p>
      </div>

      <form className="status-search-form" onSubmit={handleSearch} noValidate>
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (error) setError('');
          }}
          placeholder={t('statusCheck.placeholder')}
          disabled={loading}
        />
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? t('statusCheck.searching') : t('statusCheck.searchBtn')}
        </button>
      </form>

      {error && <div className="form-alert-error">{error}</div>}

      {hasSearched && !loading && !error && (
        <div className="status-result-area">
          {results.length === 0 ? (
            <p className="status-empty">{t('statusCheck.notFound')}</p>
          ) : (
            <div className="status-result-list">
              {results.map((item) => (
                <div key={item.id} className="status-item">
                  <div className="status-item-top">
                    <strong className="status-sender">{item.fullName}</strong>
                    <span
                      className={`status-pill ${
                        item.thanked ? 'status-pill-arrived' : 'status-pill-pending'
                      }`}
                    >
                      {item.thanked
                        ? t('statusCheck.statusArrived')
                        : t('statusCheck.statusPending')}
                    </span>
                  </div>

                  <div className="status-dates">
                    <span>
                      📅 <strong>{t('statusCheck.sentDateLabel')}</strong>{' '}
                      {formatDateVN(item.createdAt)}
                    </span>
                    {item.thanked && item.arrivedAt && (
                      <span>
                        ✅ <strong>{t('statusCheck.arrivedDateLabel')}</strong>{' '}
                        {formatDateVN(item.arrivedAt)}
                      </span>
                    )}
                  </div>

                  {item.note && (
                    <p className="status-note">
                      <strong>{t('statusCheck.noteLabel')}</strong> {item.note}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}