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
  submissions = [],
  onMarkThanked,
  updatingId = null,
}) {
  const { t } = useLanguage();

  if (!submissions.length) {
    return <div className="admin-empty">{t('admin.empty')}</div>;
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
          {submissions.map((item) => {
            const isUpdating = updatingId === item.id;

            return (
              <tr key={item.id}>
                <td>
                  <strong>{item.fullName}</strong>
                </td>
                <td>{formatDateVN(item.createdAt)}</td>
                <td>{item.phone}</td>
                <td>{item.email}</td>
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
                      className="btn btn-primary btn-small"
                      disabled={isUpdating}
                      onClick={() => onMarkThanked && onMarkThanked(item.id, true)}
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