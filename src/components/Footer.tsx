import React from 'react';
import { Mail, Phone, MapPin, Shield, Lock, CreditCard, Heart } from 'lucide-react';
import { Language } from '../types';
import { TRANSLATIONS } from '../data';

interface FooterProps {
  currentLang: Language;
  setActiveTab: (tab: string) => void;
}

export default function Footer({ currentLang, setActiveTab }: FooterProps) {
  const t = TRANSLATIONS[currentLang];

  const quickLinks = [
    { id: 'home', label: { fr: 'Accueil', ht: 'Akèy', en: 'Home' } },
    { id: 'shop', label: { fr: 'Boutique', ht: 'Boutik', en: 'Shop' } },
    { id: 'baskets', label: { fr: 'Nos Paniers', ht: 'Panyen yo', en: 'Baskets' } },
    { id: 'delivery', label: { fr: 'Zones de Livraison', ht: 'Zòn Livrezon', en: 'Delivery Zones' } },
    { id: 'track', label: { fr: 'Suivre ma commande', ht: 'Swiv kòmand', en: 'Track Order' } },
    { id: 'faq', label: { fr: 'FAQ / Aide', ht: 'Kesyon / Èd', en: 'FAQ / Help' } },
  ];

  return (
    <footer className="bg-gray-900 text-gray-300 border-t border-gray-800 pt-16 pb-8 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Core Slogans / Trust indicators */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-12 border-b border-gray-800 text-center md:text-left">
          <div className="flex flex-col items-center md:items-start gap-3">
            <div className="p-3 bg-gray-800 text-brand-orange rounded-xl w-fit">
              <Lock className="w-6 h-6" />
            </div>
            <h4 className="text-white font-display font-bold text-base">Paiement 100% Sécurisé</h4>
            <p className="text-gray-400 text-xs leading-relaxed max-w-xs">
              Toutes les transactions sont cryptées et traitées via la passerelle officielle de Shopify. Vos informations financières sont protégées.
            </p>
          </div>
          <div className="flex flex-col items-center md:items-start gap-3">
            <div className="p-3 bg-gray-800 text-brand-green rounded-xl w-fit">
              <Shield className="w-6 h-6" />
            </div>
            <h4 className="text-white font-display font-bold text-base">Garantie Livraison Fiable</h4>
            <p className="text-gray-400 text-xs leading-relaxed max-w-xs">
              Chaque panier est préparé par nos agents et remis en mains propres au bénéficiaire avec confirmation par SMS instantanée.
            </p>
          </div>
          <div className="flex flex-col items-center md:items-start gap-3">
            <div className="p-3 bg-gray-800 text-red-500 rounded-xl w-fit">
              <Heart className="w-6 h-6 animate-pulse" />
            </div>
            <h4 className="text-white font-display font-bold text-base">Mission Familiale Humaine</h4>
            <p className="text-gray-400 text-xs leading-relaxed max-w-xs">
              Nous faisons le pont entre la diaspora et les familles en Haïti. Prendre soin de vos proches à distance n'a jamais été aussi facile.
            </p>
          </div>
        </div>

        {/* Links Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 py-12">
          
          {/* Brand block */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-orange to-amber-500 flex items-center justify-center font-display font-black text-white text-lg shadow-md">
                S
              </div>
              <span className="font-display font-extrabold text-lg text-white tracking-tight uppercase">
                SOUL <span className="text-brand-orange">Provisions</span>
              </span>
            </div>
            <p className="text-gray-400 text-xs leading-relaxed">
              {t.footerConcept}
            </p>
            <div className="flex gap-2 text-xs pt-2">
              <span className="px-2 py-1 bg-gray-800 text-gray-300 rounded-md font-semibold">🇭🇹 Haïti</span>
              <span className="px-2 py-1 bg-gray-800 text-gray-300 rounded-md font-semibold">🇨🇦 Canada</span>
              <span className="px-2 py-1 bg-gray-800 text-gray-300 rounded-md font-semibold">🇺🇸 USA</span>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="space-y-4">
            <h4 className="text-white font-display font-semibold text-sm tracking-wider uppercase">Navigation</h4>
            <ul className="space-y-2 text-xs">
              {quickLinks.map((item) => (
                <li key={item.id}>
                  <button
                    onClick={() => setActiveTab(item.id)}
                    className="text-gray-400 hover:text-brand-orange transition-colors"
                  >
                    {item.label[currentLang]}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Delivery Departments */}
          <div className="space-y-4">
            <h4 className="text-white font-display font-semibold text-sm tracking-wider uppercase">Départements Desservis</h4>
            <ul className="space-y-2 text-xs text-gray-400">
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-brand-green rounded-full"></span>
                <span>Ouest (Port-au-Prince, Delmas, Pétion-Ville...)</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-brand-green rounded-full"></span>
                <span>Nord (Cap-Haïtien, Limonade)</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-brand-green rounded-full"></span>
                <span>Sud (Les Cayes)</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-brand-green rounded-full"></span>
                <span>Artibonite (Gonaïves, Saint-Marc)</span>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div className="space-y-4">
            <h4 className="text-white font-display font-semibold text-sm tracking-wider uppercase">Contact & Support</h4>
            <ul className="space-y-3 text-xs text-gray-400">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-brand-orange shrink-0 mt-0.5" />
                <span>
                  Delmas, Port-au-Prince, Haïti / Montréal, Canada
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-brand-orange shrink-0" />
                <span>+509 49267216 / +1 (873)3443360</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-brand-orange shrink-0" />
                <span>support@soulprovisions.com</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar / Credit lines */}
        <div className="border-t border-gray-800 pt-8 mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <div className="flex flex-col gap-1">
            <div>
              &copy; {new Date().getFullYear()} SOUL PROVISIONS ALIMENTAIRES. {t.rights}
            </div>
            <button
              onClick={() => setActiveTab('admin')}
              className="text-left text-[10px] text-gray-600 hover:text-brand-orange transition-colors cursor-pointer w-fit font-medium"
            >
              Console d'Administration & Gestion des Images
            </button>
          </div>
          <div className="flex items-center gap-3">
            <CreditCard className="w-4 h-4 text-gray-500" />
            <span>Sécurisé par Shopify SSL Encryption</span>
          </div>
        </div>

      </div>
    </footer>
  );
}
