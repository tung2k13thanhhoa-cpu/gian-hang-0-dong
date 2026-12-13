import { useState, useEffect, useRef, useCallback } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import LanguageToggle from './LanguageToggle';

const NAV_ITEMS = [
  { id: 'home', labelKey: 'nav.home' },
  { id: 'about', labelKey: 'nav.about' },
  { id: 'send', labelKey: 'nav.send' },
];

export default function Sidebar() {
  const { t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  const isLanding = location.pathname === '/';
  const [activeSection, setActiveSection] = useState('home');
  const [sliderStyle, setSliderStyle] = useState({
    width: 0,
    transform: 'translateX(0px)',
    opacity: 0,
  });

  const navRef = useRef(null);
  const tabRefs = useRef({});

  const updateSlider = useCallback(() => {
    if (!isLanding) {
      setSliderStyle((prev) => ({ ...prev, opacity: 0 }));
      return;
    }

    const activeEl = tabRefs.current[activeSection];
    if (!activeEl) return;

    setSliderStyle({
      width: activeEl.offsetWidth,
      transform: `translateX(${activeEl.offsetLeft}px)`,
      opacity: 1,
    });
  }, [activeSection, isLanding]);

  // Cập nhật vị trí thanh trượt khi đổi tab, đổi ngôn ngữ hoặc đổi kích thước màn hình
  useEffect(() => {
    updateSlider();
    const timer = setTimeout(updateSlider, 60);
    window.addEventListener('resize', updateSlider);

    let observer;
    if (navRef.current && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(updateSlider);
      observer.observe(navRef.current);
    }

    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', updateSlider);
      if (observer) observer.disconnect();
    };
  }, [updateSlider, t]);

  // Tự động nhận diện mục đang xem khi cuộn trang
  useEffect(() => {
    if (!isLanding) return;

    const handleScroll = () => {
      const scrollPos = window.scrollY + 180;
      let current = 'home';

      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (el && el.offsetTop <= scrollPos) {
          current = item.id;
        }
      }
      setActiveSection(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isLanding]);

  const scrollToSection = (sectionId) => {
    const scrollAction = () => {
      setActiveSection(sectionId);
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (sectionId === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };

    if (!isLanding) {
      navigate('/');
      setTimeout(scrollAction, 100);
    } else {
      scrollAction();
    }
  };

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <button
          type="button"
          className="topbar-brand topbar-brand-btn"
          onClick={() => scrollToSection('home')}
        >
          <img
            src="/media/icon.ico"
            alt={t('brand.name')}
            className="brand-mark"
          />
          <span className="brand-text">
            <span className="brand-name">{t('brand.name')}</span>
            <span className="brand-tagline">{t('brand.tagline')}</span>
          </span>
        </button>

        <nav className="topbar-nav" ref={navRef} aria-label="Main navigation">
          <span className="nav-slider" style={sliderStyle} aria-hidden="true" />
          {NAV_ITEMS.map((item) => {
            const isActive = isLanding && activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                ref={(el) => {
                  tabRefs.current[item.id] = el;
                }}
                className={`nav-tab${isActive ? ' active' : ''}`}
                onClick={() => scrollToSection(item.id)}
              >
                {t(item.labelKey)}
              </button>
            );
          })}
        </nav>

        <div className="topbar-right">
          <NavLink
            to="/admin"
            className={({ isActive }) =>
              `member-login-btn${isActive ? ' active' : ''}`
            }
          >
            <span aria-hidden="true">🔒</span>
            <span>{t('nav.memberLogin')}</span>
          </NavLink>
          <LanguageToggle />
        </div>
      </div>
    </header>
  );
}