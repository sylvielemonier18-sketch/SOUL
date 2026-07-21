import React, { useState } from 'react';
import { ArrowRight, CheckCircle, MapPin, Sparkles, Heart } from 'lucide-react';
import { Language, Country, RecipientRelation } from '../types';
import { TRANSLATIONS } from '../data';
// @ts-ignore
import regeneratedHeroBg from '../assets/images/regenerated_image_1784574214100.png';

interface HeroProps {
  currentLang: Language;
  selectedCountry: Country | null;
  setSelectedCountry: (country: Country) => void;
  selectedRelation: RecipientRelation | null;
  setSelectedRelation: (relation: RecipientRelation) => void;
  onNavigateToShop: () => void;
  onNavigateToBaskets: () => void;
}

export default function Hero({
  currentLang,
  selectedCountry,
  setSelectedCountry,
  selectedRelation,
  setSelectedRelation,
  onNavigateToShop,
  onNavigateToBaskets,
}: HeroProps) {
  const t = TRANSLATIONS[currentLang];
  const [showRelationSelector, setShowRelationSelector] = useState(false);
  const [imgIndex, setImgIndex] = useState(0);

  const heroImages = [
    regeneratedHeroBg,
    '/products/hero-bg.png',
    '/products/hero-bg.jpg',
    '/products/hero-bg.jpeg',
    '/products/hero-bg.webp',
    'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=800'
  ];

  const handleHeroImgError = () => {
    if (imgIndex < heroImages.length - 1) {
      setImgIndex(imgIndex + 1);
    }
  };

  const countries = [
    { code: 'CA' as Country, flag: '🇨🇦', name: { fr: 'Canada', ht: 'Kanada', en: 'Canada' }, text: t.caCardText },
    { code: 'US' as Country, flag: '🇺🇸', name: { fr: 'États-Unis', ht: 'Etazini', en: 'United States' }, text: t.usCardText },
    { code: 'HT' as Country, flag: '🇭🇹', name: { fr: 'Haïti', ht: 'Ayiti', en: 'Haiti' }, text: t.htCardText },
  ];

  const relations = [
    { code: 'family' as RecipientRelation, label: t.relationFamily, icon: '🏠' },
    { code: 'myself' as RecipientRelation, label: t.relationMyself, icon: '👤' },
    { code: 'friend' as RecipientRelation, label: t.relationFriend, icon: '🤝' },
    { code: 'other' as RecipientRelation, label: t.relationOther, icon: '🎁' },
  ];

  const handleCountrySelect = (country: Country) => {
    setSelectedCountry(country);
    setShowRelationSelector(true);
    // Smooth scroll to recipient selection
    setTimeout(() => {
      document.getElementById('recipient-selection-box')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
  };

  const handleRelationSelect = (relation: RecipientRelation) => {
    setSelectedRelation(relation);
    // Smooth scroll down to shop/baskets
    setTimeout(() => {
      onNavigateToBaskets();
    }, 300);
  };

  return (
    <div className="relative overflow-hidden bg-gradient-to-b from-orange-50/70 via-white to-white pb-16 pt-12 md:pt-16">
      
      {/* Absolute Decorative Circles */}
      <div className="absolute top-0 right-0 -z-10 w-96 h-96 bg-orange-100/50 rounded-full blur-3xl"></div>
      <div className="absolute top-1/3 left-0 -z-10 w-72 h-72 bg-green-50/50 rounded-full blur-3xl"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Banner Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-16">
          
          {/* Text Content */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            
            {/* Super Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-100/70 border border-orange-200/50 text-brand-orange text-xs font-bold tracking-wide uppercase shadow-xs">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t.heroBadge}</span>
            </div>

            {/* Title */}
            <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl text-gray-900 tracking-tight leading-tight">
              {t.heroTitle.split(',').map((part, index) => (
                <span key={index} className="block">
                  {index === 1 ? <span className="text-brand-orange">{part}</span> : part}
                  {index === 0 && ','}
                </span>
              ))}
            </h1>

            {/* Subtitle */}
            <p className="text-gray-600 text-base sm:text-lg max-w-2xl mx-auto lg:mx-0 leading-relaxed font-light">
              {t.heroSub}
            </p>

            {/* Highlights Bar */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 sm:gap-6 text-xs sm:text-sm text-gray-700 font-semibold pt-2">
              <span className="flex items-center gap-1.5 px-3 py-1 bg-white shadow-xs rounded-lg border border-gray-100">
                <CheckCircle className="w-4 h-4 text-brand-green" />
                {t.heroHighlight1}
              </span>
              <span className="flex items-center gap-1.5 px-3 py-1 bg-white shadow-xs rounded-lg border border-gray-100">
                <CheckCircle className="w-4 h-4 text-brand-green" />
                {t.heroHighlight2}
              </span>
              <span className="flex items-center gap-1.5 px-3 py-1 bg-white shadow-xs rounded-lg border border-gray-100">
                <CheckCircle className="w-4 h-4 text-brand-green" />
                {t.heroHighlight3}
              </span>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-4">
              <button
                id="hero-btn-send-provisions"
                onClick={onNavigateToBaskets}
                className="w-full sm:w-auto px-8 py-4 rounded-xl bg-brand-orange hover:bg-brand-orange-hover text-white text-base font-bold shadow-lg shadow-orange-500/20 hover:shadow-orange-500/30 transition-all flex items-center justify-center gap-2 group cursor-pointer"
              >
                <span>{t.heroBtnPrimary}</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                id="hero-btn-view-baskets"
                onClick={onNavigateToShop}
                className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white hover:bg-gray-50 border border-gray-200 text-gray-800 text-base font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{t.heroBtnSecondary}</span>
              </button>
            </div>

          </div>

          {/* Visual Badge/Art */}
          <div className="lg:col-span-5 relative flex justify-center">
            <div className="relative w-full max-w-md aspect-square rounded-3xl bg-slate-200/50 shadow-2xl overflow-hidden border border-white/60">
              
              {/* Premium Background image of food delivery connection */}
              <img
                src={heroImages[imgIndex]}
                alt="Soul Provisions Delivery Connection"
                referrerPolicy="no-referrer"
                onError={handleHeroImgError}
                className="w-full h-full object-cover"
              />

              {/* Gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-gray-950/80 via-gray-950/20 to-transparent"></div>

              {/* Floating review card */}
              <div className="absolute bottom-6 left-6 right-6 glass p-4 rounded-2xl border border-white/20 shadow-xl flex items-center gap-3">
                <div className="w-12 h-12 rounded-full overflow-hidden bg-slate-200 shrink-0">
                  <img
                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=120"
                    alt="Customer review Marie-Claire"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-gray-900">Marie-Claire L. (Montréal, CA)</span>
                  <p className="text-[10px] text-gray-600 mt-0.5 leading-relaxed italic">
                    &ldquo;Tranquillité d'esprit totale. Ma maman à Delmas a reçu son panier le lendemain même de ma commande !&rdquo;
                  </p>
                </div>
              </div>

            </div>
          </div>

        </div>

        {/* SECTION D'OÙ COMMANDEZ-VOUS ? */}
        <section className="bg-white rounded-3xl border border-gray-100 shadow-xl p-8 lg:p-12 mt-12 glow-orange">
          
          <div className="text-center max-w-2xl mx-auto mb-8">
            <h3 className="font-display font-extrabold text-2xl text-gray-900 tracking-tight">
              {t.whereOrder}
            </h3>
            <p className="text-gray-500 text-xs sm:text-sm mt-1.5">
              {t.whereOrderSub}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {countries.map((country) => (
              <div
                key={country.code}
                id={`country-card-${country.code}`}
                onClick={() => handleCountrySelect(country.code)}
                className={`relative p-6 rounded-2xl border-2 cursor-pointer transition-all hover:scale-[1.02] flex flex-col justify-between h-48 select-none group ${
                  selectedCountry === country.code
                    ? 'border-brand-orange bg-orange-50/20'
                    : 'border-gray-100 bg-white hover:border-gray-200'
                }`}
              >
                {/* Active check indicator */}
                {selectedCountry === country.code && (
                  <span className="absolute top-4 right-4 text-brand-orange">
                    <CheckCircle className="w-5 h-5 fill-brand-orange text-white" />
                  </span>
                )}

                <div className="space-y-3">
                  <span className="text-4xl filter drop-shadow-md block leading-none">{country.flag}</span>
                  <h4 className="font-display font-extrabold text-lg text-gray-900 group-hover:text-brand-orange transition-colors">
                    {country.name[currentLang]}
                  </h4>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    {country.text}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 text-xs font-bold text-brand-orange pt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <span>Sélectionner</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            ))}
          </div>

          {/* QUESTION: À qui souhaitez-vous livrer ? */}
          {showRelationSelector && (
            <div 
              id="recipient-selection-box"
              className="mt-12 pt-8 border-t border-gray-100 text-center max-w-4xl mx-auto animate-slide-up"
            >
              <div className="flex justify-center mb-3">
                <span className="p-2 rounded-full bg-orange-100 text-brand-orange">
                  <Heart className="w-5 h-5 fill-brand-orange" />
                </span>
              </div>
              <h4 className="font-display font-extrabold text-xl text-gray-900">
                {t.whoDeliver}
              </h4>
              
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
                {relations.map((rel) => (
                  <button
                    key={rel.code}
                    id={`relation-btn-${rel.code}`}
                    onClick={() => handleRelationSelect(rel.code)}
                    className={`p-4 rounded-xl border font-bold text-sm transition-all cursor-pointer flex flex-col items-center gap-2 hover:bg-gray-50 ${
                      selectedRelation === rel.code
                        ? 'border-brand-green bg-green-50/20 text-brand-green ring-2 ring-brand-green/20'
                        : 'border-gray-200 text-gray-700 bg-white'
                    }`}
                  >
                    <span className="text-2xl">{rel.icon}</span>
                    <span>{rel.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

        </section>

      </div>
    </div>
  );
}
