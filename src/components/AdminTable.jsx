import { useLanguage } from '../i18n/LanguageContext';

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

export default function AdminTable({
  submissions,
  gifts,
  items,
  data,
  onMarkThanked,
  onToggleThanked,
  updatingId = null,
}) {
  const { t } = useLanguage();
  const rows = submissions ?? gifts ?? items ?? data ?? [];
  const handleAction = onMarkThanked || onToggleThanked;

  if (!rows.length) {
    return <div className="empty-state">{t('admin.empty')}</div>;
  }

  return (
    <div className="table-wrapper">
      <table className="admin-table">
        <thead>
          <tr>
            <th>{t('admin.colName')}</th>
            <th>{t('admin.colDate')}</th>
            <th>{t('admin.colPhone')}</th>
            <th>{t('admin.colEmail')}</th>
            <th>{t('admin.colAddress')}</th>
            <th>{t('admin.colNote')}</th>
            <th>{t('admin.colStatus')}</th>
            <th>{t('admin.colAction')}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((item) => {
            const isUpdating = updatingId === item.id;

            return (
              <tr key={item.id} className={item.thanked ? 'row-thanked' : ''}>
                <td>
                  <strong>{item.fullName}</strong>
                </td>
                <td>{formatDateVN(item.createdAt)}</td>
                <td>
                  <a className="table-link" href={`tel:${item.phone}`}>
                    {item.phone}
                  </a>
                </td>
                <td>
                  <a className="table-link" href={`mailto:${item.email}`}>
                    {item.email}
                  </a>
                </td>
                <td>{item.address || '—'}</td>
                <td>{item.note || '—'}</td>
                <td>
                  <span
                    className={`status-badge ${
                      item.thanked ? 'status-thanked' : 'status-pending'
                    }`}
                  >
                    {item.thanked
                      ? t('admin.thankedDone')
                      : t('admin.statusGiftSent')}
                  </span>
                </td>
                <td>
                  {item.thanked ? (
                    <span className="thanked-label">✓ {t('admin.thankedDone')}</span>
                  ) : (
                    <button
                      type="button"
                      className="btn-status"
                      disabled={isUpdating}
                      onClick={() => handleAction && handleAction(item.id, true)}
                    >
                      {isUpdating ? t('admin.updating') : t('admin.btnMarkThanked')}
                    </button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}