import { useLanguage } from '../i18n/LanguageContext';

export default function AdminTable({ items, updatingId, onToggleThanked }) {
  const { t } = useLanguage();

  if (items.length === 0) {
    return <div className="empty-state">{t('admin.empty')}</div>;
  }

  return (
    <div className="table-wrapper">
      <table className="admin-table">
        <thead>
          <tr>
            <th>{t('admin.colName')}</th>
            <th>{t('admin.colPhone')}</th>
            <th>{t('admin.colEmail')}</th>
            <th>{t('admin.colAddress')}</th>
            <th>{t('admin.colNote')}</th>
            <th>{t('admin.colStatus')}</th>
            <th>{t('admin.colAction')}</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => {
            const isUpdating = updatingId === item.id;
            return (
              <tr key={item.id} className={item.thanked ? 'row-thanked' : ''}>
                <td data-label={t('admin.colName')}>
                  <strong>{item.fullName}</strong>
                </td>
                <td data-label={t('admin.colPhone')}>
                  <a href={`tel:${item.phone}`} className="table-link">
                    {item.phone}
                  </a>
                </td>
                <td data-label={t('admin.colEmail')}>{item.email}</td>
                <td data-label={t('admin.colAddress')}>{item.address || '—'}</td>
                <td data-label={t('admin.colNote')}>{item.note || '—'}</td>
                <td data-label={t('admin.colStatus')}>
                  <span className="status-badge">{t('admin.statusGiftSent')}</span>
                </td>
                <td data-label={t('admin.colAction')}>
                  <button
                    type="button"
                    disabled={isUpdating || item.thanked}
                    onClick={() => onToggleThanked(item.id, true)}
                    className={`btn-status ${item.thanked ? 'thanked' : ''}`}
                  >
                    {isUpdating
                      ? t('admin.updating')
                      : item.thanked
                      ? `✓ ${t('admin.thankedDone')}`
                      : t('admin.btnMarkThanked')}
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}