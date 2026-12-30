import { useCallback, useEffect, useMemo, useState } from 'react';
import { Navbar } from './components/Navbar';
import { PageLoader } from './components/PageLoader';
import { Hero } from './components/Hero';
import { MarqueeStrip } from './components/MarqueeStrip';
import { IntroVideo } from './components/IntroVideo';
import { CoachingPrograms } from './components/CoachingPrograms';
import { FitnessCalculators } from './components/FitnessCalculators';
import { HowToStartStrip } from './components/HowToStartStrip';
import { ComparisonTable } from './components/ComparisonTable';
import { TransformationGallery } from './components/TransformationGallery';
import { Testimonials } from './components/Testimonials';
import { PaymentSteps } from './components/PaymentSteps';
import { Footer } from './components/Footer';
import { PromoPopup } from './components/PromoPopup';
import { ConfirmPaymentModal, type ModalStep } from './components/ConfirmPaymentModal';
import { AdminGate } from './components/AdminGate';
import { AdminPanel } from './components/AdminPanel';
import {
  STORAGE_KEY,
  fetchSiteConfigRemote,
  loadSiteConfig,
  subscribeConfigUpdates,
  type SiteConfig,
} from './store/siteConfig';
import type { DurationKey, Lang } from './data/coachingData';

function isAdminRoute(): boolean {
  const hash = window.location.hash.toLowerCase();
  const path = window.location.pathname.toLowerCase();
  return hash === '#/admin' || hash.startsWith('#/admin/') || path === '/admin' || path === '/admin/';
}

export function App() {
  const [lang, setLang] = useState<Lang>('ar');
  const [duration, setDuration] = useState<DurationKey>('3m');
  const [selectedPlan, setSelectedPlan] = useState<{ name: string; price: string } | null>(null);
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(() => loadSiteConfig());
  const [adminView, setAdminView] = useState<boolean>(() => isAdminRoute());
  const [promoOpen, setPromoOpen] = useState<boolean>(false);
  const [confirmOpen, setConfirmOpen] = useState<boolean>(false);
  const [modalInitialStep, setModalInitialStep] = useState<ModalStep>('method');
  const [loadingDone, setLoadingDone] = useState<boolean>(() => isAdminRoute());

  const handleLoaderFinish = useCallback(() => {
    setLoadingDone(true);
  }, []);

  // Block loader ONLY on the first athlete frame (MAN.webp) for instant mobile startup.
  // Remaining frames (MAN1, MAN2, MAN3) load silently in the background inside Hero.tsx.
  const preloadUrls = useMemo(() => ['/images/MAN.webp'], []);

  useEffect(() => {
    // Load live server config so every visitor sees real updates from the VPS
    fetchSiteConfigRemote().then((remote) => {
      if (remote) setSiteConfig(remote);
    });

    const syncRoute = () => {
      setAdminView(isAdminRoute());
      setSiteConfig(loadSiteConfig());
      fetchSiteConfigRemote().then((remote) => {
        if (remote) setSiteConfig(remote);
      });
    };
    const syncStorage = (e: StorageEvent) => {
      if (!e.key || e.key === STORAGE_KEY) {
        setSiteConfig(loadSiteConfig());
      }
    };
    const syncFocus = () => setSiteConfig(loadSiteConfig());
    const unsubBroadcast = subscribeConfigUpdates((cfg) => setSiteConfig(cfg));
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('storage', syncStorage);
    window.addEventListener('focus', syncFocus);
    return () => {
      unsubBroadcast();
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('storage', syncStorage);
      window.removeEventListener('focus', syncFocus);
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = adminView ? 'ar' : lang;
    document.documentElement.dir = adminView ? 'rtl' : lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang, adminView]);

  // Show promo popup automatically on main site when enabled in admin
  useEffect(() => {
    if (!adminView && siteConfig.promo.enabled) {
      const t = setTimeout(() => setPromoOpen(true), 600);
      return () => clearTimeout(t);
    }
    setPromoOpen(false);
  }, [adminView, siteConfig.promo.enabled]);

  const handleSelectPlan = (name: string, price: string) => {
    setSelectedPlan({ name, price });
    setModalInitialStep('method');
    setConfirmOpen(true);
  };

  const handleBackToSite = () => {
    if (window.location.pathname.toLowerCase().startsWith('/admin')) {
      window.history.pushState({}, '', '/');
    }
    window.location.hash = '';
    setAdminView(false);
  };

  if (adminView) {
    return (
      <AdminGate onBackToSite={handleBackToSite}>
        {(logout) => (
          <AdminPanel
            config={siteConfig}
            onUpdateConfig={setSiteConfig}
            onBackToSite={handleBackToSite}
            onLogout={logout}
          />
        )}
      </AdminGate>
    );
  }

  return (
    <div className="min-h-screen bg-[#111315] text-[#F5F3EF] relative bg-noise">
      {!loadingDone && (
        <PageLoader imageUrls={preloadUrls} onFinish={handleLoaderFinish} />
      )}
      <Navbar
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'))}
        showTestimonials={siteConfig.showWhatsappReviews}
      />
      <main>
        <Hero lang={lang} />
        <MarqueeStrip lang={lang} />
        <IntroVideo lang={lang} />
        <TransformationGallery lang={lang} items={siteConfig.transformations} />
        <CoachingPrograms
          lang={lang}
          duration={duration}
          siteConfig={siteConfig}
          onChangeDuration={setDuration}
          onSelectPlan={handleSelectPlan}
        />
        <FitnessCalculators lang={lang} />
        <HowToStartStrip lang={lang} />
        <ComparisonTable
          lang={lang}
          duration={duration}
          siteConfig={siteConfig}
          onSelectPlan={handleSelectPlan}
        />
        {siteConfig.showWhatsappReviews && (
          <Testimonials lang={lang} screenshots={siteConfig.whatsappReviews} />
        )}
        <PaymentSteps
          lang={lang}
          siteConfig={siteConfig}
          selectedPlan={selectedPlan}
          onOpenConfirm={() => {
            setModalInitialStep('confirm');
            setConfirmOpen(true);
          }}
        />
      </main>
      <Footer lang={lang} />

      <ConfirmPaymentModal
        open={confirmOpen}
        initialStep={modalInitialStep}
        lang={lang}
        siteConfig={siteConfig}
        duration={duration}
        selectedPlan={selectedPlan}
        onClose={() => setConfirmOpen(false)}
      />

      <PromoPopup
        open={promoOpen}
        lang={lang}
        promo={siteConfig.promo}
        onClose={() => setPromoOpen(false)}
        onViewPackages={() => {
          setPromoOpen(false);
          document.getElementById('programs')?.scrollIntoView({ behavior: 'smooth' });
        }}
      />
    </div>
  );
}

export default App;
