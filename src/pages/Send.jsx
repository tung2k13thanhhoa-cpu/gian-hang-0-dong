import { useLanguage } from '../i18n/LanguageContext';
import { Reveal } from '../components/Reveal';
import GiftForm from '../components/GiftForm';
import GiftStatusChecker from '../components/GiftStatusChecker';

export default function Send() {
  const { t } = useLanguage();

  return (
    <section id="send" className="section send-section">
      <div className="container">
        <Reveal>
          <div className="section-header">
            <span className="cta-banner">{t('send.ctaBanner')}</span>
            <h2>{t('send.title')}</h2>
            <p>{t('send.subtitle')}</p>
          </div>
        </Reveal>

        <Reveal>
          <div className="send-form-wrapper">
            <GiftForm />
            <GiftStatusChecker />
          </div>
        </Reveal>
      </div>
    </section>
  );
}