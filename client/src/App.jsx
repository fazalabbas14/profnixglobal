import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { Navbar } from './components/layout/Navbar.jsx';
import { Footer } from './components/layout/Footer.jsx';
import { useMarkets } from './hooks/useMarkets.js';
import { HomePage } from './pages/HomePage.jsx';
import { MarketsPage } from './pages/MarketsPage.jsx';
import { MarketDetailPage } from './pages/MarketDetailPage.jsx';
import { ServicesPage } from './pages/ServicesPage.jsx';
import { AboutPage } from './pages/AboutPage.jsx';
import { InsightsPage } from './pages/InsightsPage.jsx';
import { FaqPage } from './pages/FaqPage.jsx';
import { ContactPage } from './pages/ContactPage.jsx';
import { NotFoundPage } from './pages/NotFoundPage.jsx';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

export default function App() {
  const markets = useMarkets();

  return (
    <>
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <ScrollToTop />
      <Navbar />

      <main id="main-content">
        <Routes>
          <Route path="/" element={<HomePage markets={markets} />} />
          <Route path="/markets" element={<MarketsPage markets={markets} />} />
          <Route path="/markets/:symbol" element={<MarketDetailPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/insights" element={<InsightsPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>

      <Footer />
    </>
  );
}
