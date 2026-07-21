import React, { useState } from 'react';
import { Search, User, ShoppingBag, Globe, Menu, X, MapPin, Lock } from 'lucide-react';
import { Language, CartItem } from '../types';
import { TRANSLATIONS } from '../data';

interface HeaderProps {
  currentLang: Language;
  setLang: (lang: Language) => void;
  cart: CartItem[];
  setIsCartOpen: (open: boolean) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  setSearchQuery: (query: string) => void;
  onOpenAccount: () => void;
  isAdmin?: boolean;
  onOpenAdmin?: () => void;
}

export default function Header({
  currentLang,
  setLang,
  cart,
  setIsCartOpen,
  activeTab,
  setActiveTab,
  setSearchQuery,
  onOpenAccount,
  isAdmin = false,
  onOpenAdmin
}: HeaderProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [tempSearch, setTempSearch] = useState('');
  const [logoIndex, setLogoIndex] = useState(0);

  const logoSources = [
    '/products/logo.png',
    '/products/logo.svg',
    '/products/logo.jpg',
    '/products/logo.jpeg',
    '/products/logo.webp',
    'FALLBACK'
  ];

  const handleLogoError = () => {
    if (logoIndex < logoSources.length - 1) {
      setLogoIndex(logoIndex + 1);
    }
  };

  const t = TRANSLATIONS[currentLang];

  const totalCartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const menuItems = [
    { id: 'home', label: { fr: 'Accueil', ht: 'Akèy', en: 'Home' } },
    { id: 'shop', label: { fr: 'Boutique', ht: 'Boutik', en: 'Shop' } },
    { id: 'baskets', label: { fr: 'Nos Paniers', ht: 'Panyen yo', en: 'Baskets' } },
    { id: 'how', label: { fr: 'Comment ça marche', ht: 'Kouman sa mache', en: 'How it works' } },
    { id: 'delivery', label: { fr: 'Livraison', ht: 'Livrezon', en: 'Delivery' } },
    { id: 'track', label: { fr: 'Suivre ma commande', ht: 'Swiv kòmand', en: 'Track Order' } },
    { id: 'faq', label: { fr: 'FAQ', ht: 'Kesyon', en: 'FAQ' } },
    ...(isAdmin ? [{ id: 'admin', label: { fr: 'Administration ⚙️', ht: 'Administrasyon ⚙️', en: 'Admin ⚙️' } }] : [])
  ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchQuery(tempSearch);
    setActiveTab('shop');
  };

  const navTo = (id: string) => {
    setActiveTab(id);
    setIsMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-gray-100 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          
          {/* Logo / Brand */}
          <div 
            className="flex items-center gap-2 cursor-pointer select-none"
            onClick={() => setActiveTab('home')}
            onDoubleClick={() => onOpenAdmin && onOpenAdmin()}
            id="header-logo"
            title="Double-cliquez pour la console d'administration"
          >
            {logoSources[logoIndex] !== 'FALLBACK' ? (
              <img
                src={logoSources[logoIndex]}
                alt="SOUL Provisions Logo"
                referrerPolicy="no-referrer"
                onError={handleLogoError}
                className="w-10 h-10 rounded-xl object-contain shadow-md"
              />
            ) : (
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-orange to-amber-500 flex items-center justify-center font-display font-black text-white text-xl tracking-tight shadow-md shadow-orange-500/20">
                S
              </div>
            )}
            <div className="flex flex-col">
              <span className="font-display font-extrabold text-lg text-gray-900 tracking-tight leading-none uppercase">
                SOUL <span className="text-brand-orange">Provisions</span>
              </span>
              <span className="text-[10px] text-brand-green font-medium tracking-widest uppercase leading-none mt-1">
                Alimentaires
              </span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex space-x-1">
            {menuItems.map((item) => (
              <button
                key={item.id}
                id={`nav-${item.id}`}
                onClick={() => navTo(item.id)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeTab === item.id
                    ? 'text-brand-green bg-green-50/60 font-semibold'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                {item.label[currentLang]}
              </button>
            ))}
          </nav>

          {/* Right Side Icons / Langs */}
          <div className="flex items-center gap-3">
            
            {/* Search Toggle */}
            <div className="relative hidden md:block">
              {showSearch ? (
                <form onSubmit={handleSearchSubmit} className="flex items-center">
                  <input
                    type="text"
                    value={tempSearch}
                    onChange={(e) => setTempSearch(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    className="w-48 px-3 py-1.5 text-xs text-gray-800 bg-gray-50 border border-gray-200 rounded-lg focus:outline-hidden focus:border-brand-orange transition-all"
                    autoFocus
                  />
                  <button type="button" onClick={() => { setShowSearch(false); setSearchQuery(''); setTempSearch(''); }} className="p-1.5 ml-1 text-gray-400 hover:text-gray-600">
                    <X className="w-4 h-4" />
                  </button>
                </form>
              ) : (
                <button
                  id="search-btn-desktop"
                  onClick={() => setShowSearch(true)}
                  className="p-2 text-gray-600 hover:text-brand-orange hover:bg-gray-50 rounded-xl transition-all"
                >
                  <Search className="w-5 h-5" />
                </button>
              )}
            </div>

            {/* Language Selector */}
            <div className="relative group">
              <button className="flex items-center gap-1 p-2 text-gray-600 hover:text-brand-green hover:bg-gray-50 rounded-xl transition-all text-sm font-medium">
                <Globe className="w-5 h-5 text-gray-500" />
                <span className="uppercase text-xs font-semibold">{currentLang}</span>
              </button>
              <div className="absolute right-0 mt-1 w-28 bg-white border border-gray-100 rounded-xl shadow-lg opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-all z-50 overflow-hidden py-1">
                <button
                  onClick={() => setLang('fr')}
                  className={`w-full flex items-center gap-2 px-3 py-2 text-xs hover:bg-gray-50 font-medium ${currentLang === 'fr' ? 'text-brand-green bg-green-50/40 font-bold' : 'text-gray-700'}`}
                >
                  🇫🇷 Français
                </button>
                <button
                  onClick={() => setLang('ht')}
                  className={`w-full flex items-center gap-2 px-3 py-2 text-xs hover:bg-gray-50 font-medium ${currentLang === 'ht' ? 'text-brand-green bg-green-50/40 font-bold' : 'text-gray-700'}`}
                >
                  🇭🇹 Kreyòl
                </button>
                <button
                  onClick={() => setLang('en')}
                  className={`w-full flex items-center gap-2 px-3 py-2 text-xs hover:bg-gray-50 font-medium ${currentLang === 'en' ? 'text-brand-green bg-green-50/40 font-bold' : 'text-gray-700'}`}
                >
                  🇺🇸 English
                </button>
              </div>
            </div>

            {/* User Account */}
            <button
              id="account-btn"
              onClick={onOpenAccount}
              className="p-2 text-gray-600 hover:text-brand-green hover:bg-gray-50 rounded-xl transition-all flex items-center"
            >
              <User className="w-5 h-5" />
            </button>

            {/* Discreet Admin Lock Button */}
            <button
              id="admin-discreet-lock-btn"
              onClick={() => onOpenAdmin && onOpenAdmin()}
              className="p-2 text-gray-300 hover:text-brand-orange hover:bg-gray-50 rounded-xl transition-all flex items-center shrink-0"
              title="Accès Administrateur"
            >
              <Lock className="w-4 h-4 opacity-40 hover:opacity-100 transition-opacity" />
            </button>

            {/* Cart Trigger */}
            <button
              id="cart-trigger-btn"
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 text-gray-600 hover:text-brand-orange hover:bg-gray-50 rounded-xl transition-all flex items-center"
            >
              <ShoppingBag className="w-5 h-5" />
              {totalCartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-brand-orange text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center animate-pulse border-2 border-white">
                  {totalCartCount}
                </span>
              )}
            </button>

            {/* Mobile Menu Toggle */}
            <button
              id="mobile-menu-toggle"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 text-gray-600 hover:text-gray-900 rounded-xl transition-all"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>

          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {isMobileMenuOpen && (
        <div className="lg:hidden border-t border-gray-100 bg-white shadow-lg animate-fade-in py-4 px-4 space-y-1">
          <form onSubmit={handleSearchSubmit} className="flex items-center mb-4 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2">
            <Search className="w-4 h-4 text-gray-400 mr-2" />
            <input
              type="text"
              value={tempSearch}
              onChange={(e) => setTempSearch(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full text-sm bg-transparent focus:outline-hidden"
            />
          </form>
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => navTo(item.id)}
              className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center justify-between ${
                activeTab === item.id
                  ? 'text-brand-green bg-green-50'
                  : 'text-gray-700 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <span>{item.label[currentLang]}</span>
              {activeTab === item.id && <span className="w-1.5 h-1.5 bg-brand-green rounded-full"></span>}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}
