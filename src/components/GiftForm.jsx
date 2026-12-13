import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { validateGiftForm } from '../utils/validate';
import { createGiftSubmission } from '../services/api';

const INITIAL_VALUES = {
  fullName: '',
  phone: '',
  email: '',
  address: '',
  note: '',
};

export default function GiftForm() {
  const { t } = useLanguage();
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [senderName, setSenderName] = useState('');
  const [submitError, setSubmitError] = useState('');

  // Khóa cuộn trang nền khi thư cảm ơn đang hiện
  useEffect(() => {
    if (!submitted) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [submitted]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    const validationErrors = validateGiftForm(values, t);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      await createGiftSubmission(values);
      setSenderName(values.fullName.trim());
      setSubmitted(true);
      setValues(INITIAL_VALUES);
      setErrors({});
    } catch (err) {
      console.error('Error submitting gift:', err);
      setSubmitError(t('send.errorGeneral'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBackHome = () => {
    setSubmitted(false);
    setTimeout(() => {
      const homeEl = document.getElementById('home');
      if (homeEl) {
        homeEl.scrollIntoView({ behavior: 'smooth' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 50);
  };

  return (
    <>
      <form className="gift-form" onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="fullName">{t('send.fullName')}</label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            value={values.fullName}
            onChange={handleChange}
            placeholder={t('send.fullNamePlaceholder')}
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.fullName)}
          />
          {errors.fullName && <span className="field-error">{errors.fullName}</span>}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="phone">{t('send.phone')}</label>
            <input
              id="phone"
              name="phone"
              type="tel"
              value={values.phone}
              onChange={handleChange}
              placeholder={t('send.phonePlaceholder')}
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.phone)}
            />
            {errors.phone && <span className="field-error">{errors.phone}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="email">{t('send.email')}</label>
            <input
              id="email"
              name="email"
              type="email"
              value={values.email}
              onChange={handleChange}
              placeholder={t('send.emailPlaceholder')}
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.email)}
            />
            {errors.email && <span className="field-error">{errors.email}</span>}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="address">{t('send.address')}</label>
          <input
            id="address"
            name="address"
            type="text"
            value={values.address}
            onChange={handleChange}
            placeholder={t('send.addressPlaceholder')}
            disabled={isSubmitting}
          />
        </div>

        <div className="form-group">
          <label htmlFor="note">{t('send.note')}</label>
          <textarea
            id="note"
            name="note"
            rows={4}
            value={values.note}
            onChange={handleChange}
            placeholder={t('send.notePlaceholder')}
            disabled={isSubmitting}
          />
        </div>

        {submitError && <div className="form-alert-error">{submitError}</div>}

        <button type="submit" className="btn btn-accent btn-large" disabled={isSubmitting}>
          {isSubmitting ? t('send.submitting') : t('send.submit')}
        </button>
      </form>

      {submitted &&
        createPortal(
          <div className="thankyou-overlay" role="dialog" aria-modal="true" aria-labelledby="thankyou-title">
            <div className="thankyou-letter">
              <div className="letter-top-accent" aria-hidden="true" />
              <span className="letter-badge">{t('send.letterBadge')}</span>
              <div className="thankyou-icon" aria-hidden="true">✓</div>

              <h2 id="thankyou-title">{t('send.successTitle')}</h2>

              <div className="letter-body">
                <p className="letter-greeting">
                  {t('send.letterGreeting')} <strong>{senderName}</strong>,
                </p>
                <p>{t('send.letterP1')}</p>
                <p>{t('send.letterP2')}</p>
                <p>{t('send.successDesc')}</p>
              </div>

              <div className="email-hint-box">{t('send.emailHint')}</div>

              <p className="letter-signature">{t('send.letterSign')}</p>

              <button
                type="button"
                className="btn btn-primary btn-large"
                onClick={handleBackHome}
              >
                {t('send.backHome')}
              </button>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}