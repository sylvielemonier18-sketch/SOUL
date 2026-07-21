import React from 'react';
import { ShoppingBag, Users, CreditCard, Truck } from 'lucide-react';
import { Language } from '../types';
import { TRANSLATIONS } from '../data';

interface HowItWorksProps {
  currentLang: Language;
}

export default function HowItWorks({ currentLang }: HowItWorksProps) {
  const t = TRANSLATIONS[currentLang];

  const steps = [
    {
      icon: <ShoppingBag className="w-7 h-7 text-brand-orange" />,
      title: t.how1Title,
      desc: t.how1Desc,
      bg: 'bg-orange-50'
    },
    {
      icon: <Users className="w-7 h-7 text-brand-green" />,
      title: t.how2Title,
      desc: t.how2Desc,
      bg: 'bg-green-50'
    },
    {
      icon: <CreditCard className="w-7 h-7 text-amber-600" />,
      title: t.how3Title,
      desc: t.how3Desc,
      bg: 'bg-amber-50'
    },
    {
      icon: <Truck className="w-7 h-7 text-blue-600" />,
      title: t.how4Title,
      desc: t.how4Desc,
      bg: 'bg-blue-50'
    },
  ];

  return (
    <section className="py-16 bg-slate-50 border-y border-gray-100 font-sans" id="section-how-it-works">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="font-display font-extrabold text-3xl text-gray-900 tracking-tight sm:text-4xl">
            {t.howItWorks}
          </h2>
          <p className="text-gray-500 text-sm mt-2">
            {t.howItWorksSub}
          </p>
        </div>

        {/* Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {steps.map((step, idx) => (
            <div 
              key={idx}
              id={`how-step-card-${idx + 1}`}
              className="bg-white rounded-2xl p-6 border border-gray-100 shadow-xs hover:shadow-md transition-shadow relative flex flex-col gap-4"
            >
              <div className={`p-4 rounded-xl ${step.bg} w-fit`}>
                {step.icon}
              </div>
              <h3 className="font-display font-bold text-sm text-gray-900 tracking-wide uppercase">
                {step.title}
              </h3>
              <p className="text-gray-600 text-xs sm:text-sm leading-relaxed">
                {step.desc}
              </p>
            </div>
          ))}
        </div>

        {/* Centered Slogan Banner */}
        <div className="mt-12 text-center">
          <div className="inline-block px-6 py-3 bg-brand-green/10 rounded-2xl border border-brand-green/20">
            <p className="text-brand-green font-display font-bold text-base sm:text-lg italic">
              {t.slogan}
            </p>
          </div>
        </div>

      </div>
    </section>
  );
}
