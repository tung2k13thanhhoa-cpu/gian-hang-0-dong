import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import LanguageToggle from './LanguageToggle';

const NAV_ITEMS = [
  { id: 'home', key: 'nav.home' },
  { id: 'about', key: 'nav.about' },
  { id: 'send', key: 'nav.send', highlight: true },
];

export default function Sidebar({ activeSection, onSelectSection }) {
  const { t, lang } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const itemRefs = useRef([]);
  const [indicator, setIndicator] = useState({ left: 0, width: 0, visible: false });

  const isAdminPage = location.pathname.startsWith('/admin');

  useEffect(() => {
    const updateIndicator = () => {
      if (isAdminPage) {
        setIndicator((prev) => ({ ...prev, visible: false }));
        return;
      }

      const activeIndex = NAV_ITEMS.findIndex((item) => item.id === activeSection);
      if (activeIndex === -1 || !itemRefs.current[activeIndex]) {
        setIndicator((prev) => ({ ...prev, visible: false }));
        return;
      }

      const activeEl = itemRefs.current[activeIndex];
      setIndicator({
        left: activeEl.offsetLeft,
        width: activeEl.offsetWidth,
        visible: true,
      });
    };

    updateIndicator();
    window.addEventListener('resize', updateIndicator);
    return () => window.removeEventListener('resize', updateIndicator);
  }, [activeSection, isAdminPage, lang]);

  const handleNavClick = (sectionId) => {
    if (isAdminPage) {
      navigate('/');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
      return;
    }

    onSelectSection?.(sectionId);
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <button
          type="button"
          className="topbar-brand topbar-brand-btn"
          onClick={() => handleNavClick('home')}
        >
          <img src="/media/icon.ico" alt="Gian Hàng 0 Đồng" className="brand-mark" />
          <div className="brand-text">
            <span className="brand-name">{t('brand.name')}</span>
            <span className="brand-tagline">{t('brand.tagline')}</span>
          </div>
        </button>

        <nav className="topbar-nav" aria-label="Main navigation">
          <span
            className="nav-slider"
            aria-hidden="true"
            style={{
              transform: `translateX(${indicator.left}px)`,
              width: `${indicator.width}px`,
              opacity: indicator.visible ? 1 : 0,
            }}
          />

          {NAV_ITEMS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              ref={(el) => (itemRefs.current[idx] = el)}
              onClick={() => handleNavClick(item.id)}
              className={`nav-tab ${!isAdminPage && activeSection === item.id ? 'active' : ''}`}
            >
              {t(item.key)}
            </button>
          ))}
        </nav>

        <div className="topbar-right">
          <LanguageToggle />
        </div>
      </div>
    </header>
  );
}