import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LanguageProvider } from './i18n/LanguageContext';
import Sidebar from './components/Sidebar';
import Home from './pages/Home';
import About from './pages/About';
import Send from './pages/Send';
import Admin from './pages/Admin';

function MainLanding({ onActiveChange }) {
  useEffect(() => {
    const sections = ['home', 'about', 'send']
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            onActiveChange(entry.target.id);
          }
        });
      },
      { rootMargin: '-35% 0px -50% 0px', threshold: 0.05 }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, [onActiveChange]);

  return (
    <div className="landing-stack">
      <section id="home" className="scroll-section">
        <Home />
      </section>

      <section id="about" className="scroll-section">
        <About />
      </section>

      <section id="send" className="scroll-section">
        <Send />
      </section>
    </div>
  );
}

export default function App() {
  const [activeSection, setActiveSection] = useState('home');

  return (
    <LanguageProvider>
      <BrowserRouter>
        <div className="app-shell">
          <Sidebar
            activeSection={activeSection}
            onSelectSection={setActiveSection}
          />
          <main className="content-container">
            <Routes>
              <Route path="/" element={<MainLanding onActiveChange={setActiveSection} />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </LanguageProvider>
  );
}