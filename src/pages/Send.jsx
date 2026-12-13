import { useLanguage } from '../i18n/LanguageContext';
import { Reveal, RevealText } from '../components/Reveal';
import GiftForm from '../components/GiftForm';

export default function Send() {
  const { t } = useLanguage();

  return (
    <div className="page page-send">
      <header className="page-header send-header">
        <Reveal delay={0}>
          <span className="send-cta-pill">{t('send.ctaBanner')}</span>
        </Reveal>
        <RevealText text={t('send.title')} as="h1" step={45} />
        <RevealText text={t('send.subtitle')} as="p" className="page-subtitle" baseDelay={150} step={22} />
      </header>

      <Reveal delay={200}>
        <section className="card form-card">
          <GiftForm />
        </section>
      </Reveal>
    </div>
  );
}