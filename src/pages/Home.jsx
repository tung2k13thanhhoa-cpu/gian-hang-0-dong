import { useLanguage } from '../i18n/LanguageContext';
import { Reveal, RevealText } from '../components/Reveal';

export default function Home() {
  const { t } = useLanguage();

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="page page-home">
      <section className="hero-card">
        <div className="hero-content">
          <Reveal delay={0}>
            <span className="hero-badge">{t('brand.noMoneyBadge')}</span>
          </Reveal>

          <RevealText text={t('home.heroTitle')} as="h1" className="hero-title" step={55} />
          <RevealText text={t('home.heroSlogan')} as="p" className="hero-slogan" baseDelay={180} step={28} />

          <Reveal delay={360}>
            <p className="hero-desc">{t('home.heroDesc')}</p>
            <div className="hero-actions">
              <button type="button" onClick={() => scrollTo('send')} className="btn btn-accent">
                {t('home.btnSend')}
              </button>
              <button type="button" onClick={() => scrollTo('about')} className="btn btn-outline">
                {t('home.btnAbout')}
              </button>
            </div>
          </Reveal>
        </div>

        <Reveal delay={200} className="hero-visual">
          <img
            src="/media/thumbnail.jpg"
            alt={t('home.heroTitle')}
            className="hero-image"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        </Reveal>
      </section>

      <section className="items-section">
        <RevealText text={t('home.itemsTitle')} as="h2" className="section-title" step={40} />
        <div className="items-grid">
          <Reveal delay={0} className="item-card">
            <span className="item-icon" aria-hidden="true">🧥</span>
            <p>{t('home.itemClothes')}</p>
          </Reveal>
          <Reveal delay={100} className="item-card">
            <span className="item-icon" aria-hidden="true">👟</span>
            <p>{t('home.itemShoes')}</p>
          </Reveal>
          <Reveal delay={200} className="item-card">
            <span className="item-icon" aria-hidden="true">📚</span>
            <p>{t('home.itemBooks')}</p>
          </Reveal>
          <Reveal delay={300} className="item-card">
            <span className="item-icon" aria-hidden="true">✏️</span>
            <p>{t('home.itemSupplies')}</p>
          </Reveal>
        </div>
      </section>
    </div>
  );
}