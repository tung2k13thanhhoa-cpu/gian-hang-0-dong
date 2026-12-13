import { useLanguage } from '../i18n/LanguageContext';
import { Reveal, RevealText } from '../components/Reveal';

const MAP_URL = 'https://maps.app.goo.gl/Cvfgu2WpJxCJW9727';

export default function About() {
  const { t } = useLanguage();

  return (
    <div className="page page-about">
      <header className="page-header">
        <RevealText text={t('about.title')} as="h1" step={45} />
      </header>

      <Reveal delay={100}>
        <section className="card about-story">
          <RevealText text={t('about.p1')} as="p" step={18} />
          <RevealText text={t('about.p2')} as="p" baseDelay={120} step={18} />
        </section>
      </Reveal>

      <section className="media-grid">
        <Reveal delay={100} className="card media-card">
          <h2>{t('about.videoTitle')}</h2>
          <div className="video-wrapper">
            <video controls poster="/media/videothumb.png" preload="metadata">
              <source src="/media/video.mp4" type="video/mp4" />
              {t('about.videoFallback')}
            </video>
          </div>
        </Reveal>

        <Reveal delay={220} className="card media-card">
          <h2>{t('about.photoTitle')}</h2>
          <div className="photo-wrapper">
            <img src="/media/thumbnail.jpg" alt={t('about.photoTitle')} />
          </div>
        </Reveal>
      </section>

      <Reveal delay={150}>
        <section className="card receive-card">
          <h2>{t('about.receiveTitle')}</h2>
          <div className="receive-details">
            <p>
              <strong>{t('about.addressLabel')}</strong> {t('about.addressValue')}
            </p>
            <p>
              <strong>{t('about.phoneLabel')}</strong>{' '}
              <a href="tel:0982712333" className="phone-link">
                {t('about.phoneValue')}
              </a>
            </p>
          </div>
          <a
            href={MAP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary"
          >
            📍 {t('about.mapBtn')}
          </a>
        </section>
      </Reveal>
    </div>
  );
}