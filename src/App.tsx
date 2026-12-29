/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, lazy, Suspense } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { WhoWeAre } from './components/WhoWeAre';
import { HowMarkytWorks } from './components/HowMarkytWorks';
import { RedTrailCursor } from './components/RedTrailCursor';
import { scrollToSection } from './utils/scrollHelper';

const ServicesSection = lazy(() =>
  import('./components/ServicesSection').then((m) => ({ default: m.ServicesSection }))
);
const CreativeProductionPage = lazy(() =>
  import('./components/CreativeProductionPage').then((m) => ({ default: m.CreativeProductionPage }))
);
const CreativeArtStylesSection = lazy(() =>
  import('./components/CreativeArtStylesSection').then((m) => ({ default: m.CreativeArtStylesSection }))
);
const PersonalBrandingSection = lazy(() =>
  import('./components/PersonalBrandingSection').then((m) => ({ default: m.PersonalBrandingSection }))
);
const WebsiteServicesSection = lazy(() =>
  import('./components/WebsiteServicesSection').then((m) => ({ default: m.WebsiteServicesSection }))
);
const Footer = lazy(() =>
  import('./components/Footer').then((m) => ({ default: m.Footer }))
);

export default function App() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);


  useEffect(() => {
    // If there is a lingering hash (like #creatives from earlier), clean it up so the page starts clean at the top
    if (window.location.hash) {
      try {
        window.history.replaceState(null, '', window.location.pathname);
      } catch {
        // ignore
      }
    }
  }, []);

  const scrollToCreatives = () => {
    scrollToSection('#creatives');
  };

  const scrollToContact = () => {
    const prompt = "Hi Markyt team! I'm interested in starting a ₹5,000 validation sprint for my business.";
    window.open(`https://wa.me/917045602440?text=${encodeURIComponent(prompt)}`, '_blank');
  };


  return (
    <div className="min-h-screen bg-[#F6F3EC] text-slate-900 flex flex-col font-sans selection:bg-[#FF3B14]/20 selection:text-slate-950 overflow-x-hidden w-full max-w-full">
      {/* Global Interactive Orange/Red Trail Cursor across the whole website */}
      <RedTrailCursor />
      
      {/* 1. Header Navigation with Dedicated Menu Trigger */}
      <Header 
        onOpenQuestionnaire={scrollToContact}
        isMenuOpen={isMenuOpen}
        onToggleMenu={(open) => setIsMenuOpen(open !== undefined ? open : !isMenuOpen)}
      />

      {/* Top placeholder spacer so initial Hero isn't hidden under fixed header */}
      <div className="h-[54px] sm:h-[58px] w-full shrink-0 bg-[#ACB7F6] -mb-px" aria-hidden="true" />

      <main className="flex-1 bg-[#B8C1FA]">
        {/* 2. Hero Section with First-Page Menu Trigger */}
        <Hero 
          onOpenQuestionnaire={scrollToContact} 
          onNavigateToCreatives={scrollToCreatives}
          onOpenMenu={() => setIsMenuOpen(true)}
        />

        {/* 3. Who We Are */}
        <WhoWeAre 
          onOpenQuestionnaire={scrollToContact}
          onNavigateToCreatives={scrollToCreatives}
        />

        {/* 5. How Markyt Works */}
        <HowMarkytWorks onOpenQuestionnaire={scrollToContact} />

        {/* 8. Growth Stack & Capabilities */}
        <Suspense fallback={<div className="min-h-[400px]" aria-hidden="true" />}>
          <ServicesSection 
            onNavigateToCreatives={scrollToCreatives} 
            onOpenQuestionnaire={scrollToContact} 
          />

          {/* 9. Our Creatives & High-Converting Video Production */}
          <CreativeProductionPage
            onOpenQuestionnaire={scrollToContact}
          />

          {/* 10. If You're Just Here for the Creative - Art Styles Lookbook */}
          <CreativeArtStylesSection
            onOpenQuestionnaire={scrollToContact}
          />

          {/* 10.5 Personal Branding for Founders, Doctors, Coaches & Experts */}
          <PersonalBrandingSection
            onOpenQuestionnaire={scrollToContact}
          />

          {/* 11. Bespoke Website Development & High-Converting Storefronts */}
          <WebsiteServicesSection
            onOpenQuestionnaire={scrollToContact}
          />
        </Suspense>
      </main>

      {/* 15. Footer */}
      <Suspense fallback={null}>
        <Footer 
          onOpenQuestionnaire={scrollToContact}
          onNavigateToCreatives={scrollToCreatives}
        />
      </Suspense>
    </div>
  );
}
