import React, { useState, useEffect } from 'react';
import { 
  Heart, ShoppingBag, Eye, Star, Sparkles, MapPin, 
  Phone, Mail, CheckCircle2, ChevronRight, HelpCircle, 
  Map, Activity, AlertCircle, Trash2, Calendar, LayoutGrid, Info, Lock
} from 'lucide-react';
import { 
  Language, Country, RecipientRelation, Product, 
  Basket, CartItem, Beneficiary, ClientInfo, Order 
} from './types';
import { 
  PRODUCTS, BASKETS, CATEGORIES, DELIVERY_ZONES, TRANSLATIONS, FAQS 
} from './data';
import { fetchShopifyProducts } from './lib/shopify';
import { Analytics } from '@vercel/analytics/react';

// Component Imports
import Header from './components/Header';
import Footer from './components/Footer';
import Hero from './components/Hero';
import HowItWorks from './components/HowItWorks';
import ProductCard from './components/ProductCard';
import PanierCard from './components/PanierCard';
import ProductDetailModal from './components/ProductDetailModal';
import CartDrawer from './components/CartDrawer';
import OrderTracker from './components/OrderTracker';
import ClientAccount from './components/ClientAccount';
import WhatsAppWidget from './components/WhatsAppWidget';
import AdminDashboard from './components/AdminDashboard';
import PWAInstallBanner from './components/PWAInstallBanner';

export default function App() {
  // Navigation & Language States
  const [currentLang, setLang] = useState<Language>('fr');
  const [activeTab, setActiveTab] = useState<string>('home');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortOption, setSortOption] = useState<string>('popular');
  const [expandedFaqId, setExpandedFaqId] = useState<string | null>('q1');

  // Shopify Connection States
  const [shopifyStatus, setShopifyStatus] = useState({ connected: false, shop: '', syncType: '' });

  // Admin & Security States
  const [isAdmin, setIsAdmin] = useState<boolean>(() => {
    try {
      return localStorage.getItem('soul_is_admin') === 'true';
    } catch (e) {
      return false;
    }
  });
  const [showAdminLoginModal, setShowAdminLoginModal] = useState<boolean>(false);
  const [adminPasscode, setAdminPasscode] = useState<string>('');
  const [adminError, setAdminError] = useState<boolean>(false);

  const handleOpenAdmin = () => {
    if (isAdmin) {
      setActiveTab('admin');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setShowAdminLoginModal(true);
      setAdminError(false);
      setAdminPasscode('');
    }
  };

  const handleAdminLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPasscode.toLowerCase() === 'admin') {
      setIsAdmin(true);
      try {
        localStorage.setItem('soul_is_admin', 'true');
      } catch (err) {}
      setAdminPasscode('');
      setAdminError(false);
      setShowAdminLoginModal(false);
      setActiveTab('admin');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setAdminError(true);
    }
  };

  const handleAdminLogout = () => {
    setIsAdmin(false);
    try {
      localStorage.removeItem('soul_is_admin');
    } catch (err) {}
    setActiveTab('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Core E-commerce States
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [savedBeneficiaries, setSavedBeneficiaries] = useState<Beneficiary[]>([
    {
      id: 'b-demo-1',
      fullName: 'Marie-Marthe Joseph',
      phone: '+509 3782-9102',
      phoneSecondary: '+509 3192-8392',
      department: 'Ouest',
      city: 'Delmas',
      commune: 'Delmas 19 à 33',
      neighborhood: 'Delmas 31',
      addressDetails: 'Rue Louverture, Impasse Rose, Maison No. 4',
      landmark: 'Près de l’église méthodiste',
      instructions: 'Appeler avant de livrer.'
    },
    {
      id: 'b-demo-2',
      fullName: 'Emmanuel Jean-Baptiste',
      phone: '+509 3100-8492',
      department: 'Nord',
      city: 'Cap-Haïtien',
      commune: 'Centre-ville',
      neighborhood: 'Carenage',
      addressDetails: 'Rue 12, Barrière Jaune',
      landmark: 'À côté de l\'école nationale',
      instructions: ''
    }
  ]);

  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);
  const [selectedRelation, setSelectedRelation] = useState<RecipientRelation | null>(null);

  // Modals & UI States
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [trackedOrderId, setTrackedOrderId] = useState<string>('');
  const [trackedEmail, setTrackedEmail] = useState<string>('');

  // Custom basket creator states
  const [customQuantities, setCustomQuantities] = useState<Record<string, number>>({});

  const t = TRANSLATIONS[currentLang];

  // Fetch Shopify integration health check on mount
  useEffect(() => {
    // Sync custom images from the backend server so they appear on all devices and domains
    fetch('/api/custom-images')
      .then(res => res.json())
      .then(data => {
        if (data && typeof data === 'object') {
          // Store in global memory immediately so all ProductImage components can access it without localStorage limitations
          if (typeof window !== 'undefined') {
            (window as any).__customImages = data;
          }

          // Try to sync with localStorage, but never let localStorage failures prevent image rendering!
          try {
            Object.entries(data).forEach(([key, val]) => {
              try {
                const currentVal = localStorage.getItem(`custom_image_${key}`);
                if (val && currentVal !== val) {
                  try {
                    localStorage.setItem(`custom_image_${key}`, val as string);
                  } catch (quotaError) {
                    console.warn("localStorage quota exceeded, storing in-memory only:", key);
                  }
                }
              } catch (getItemError) {
                // Ignore storage read/write errors
              }
            });
          } catch (storageError) {
            console.warn("Storage sync failed, proceeding with in-memory fallback:", storageError);
          }

          // Keep local storage keys as a persistent backup to prevent losing user-uploaded photos when Cloud Run containers reset/restart.

          // ALWAYS dispatch update to guarantee images refresh on initial fetch
          try {
            window.dispatchEvent(new Event('custom-image-updated'));
          } catch (dispatchEventError) {
            console.error("Failed to dispatch custom-image-updated event:", dispatchEventError);
          }
        }
      })
      .catch(err => console.warn("Failed to fetch custom images:", err));

    fetch('/api/shopify/status')
      .then(res => res.json())
      .then(data => {
        setShopifyStatus({
          connected: data.connected,
          shop: data.shop,
          syncType: data.syncType
        });
      })
      .catch(err => console.warn("Vite Dev Server API routes bypassed, offline mock active: ", err));

    fetchShopifyProducts()
      .then(shopifyProducts => {
        if (shopifyProducts && shopifyProducts.length > 0) {
          setProducts(shopifyProducts);
          setShopifyStatus(prev => ({ 
            ...prev, 
            connected: true, 
            syncType: 'real-storefront' 
          }));
        }
      })
      .catch(err => {
        console.warn("Using local product catalog as Shopify storefront is offline or credentials not loaded:", err);
      });
  }, []);

  // Syncing Shopify state helper
  const handleUpdateOrderStatus = (orderId: string, status: Order['status']) => {
    setOrders(prev => prev.map(o => {
      if (o.id === orderId) {
        // Build fresh timeline with done status adjusted
        const updatedTimeline = o.timeline.map(step => {
          const statuses: Order['status'][] = ['received', 'confirmed', 'preparing', 'shipping', 'delivered'];
          const targetIdx = statuses.indexOf(status);
          const stepIdx = statuses.indexOf(step.status);
          return {
            ...step,
            done: stepIdx <= targetIdx,
            timestamp: stepIdx <= targetIdx && step.timestamp === '--:--' ? new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : step.timestamp
          };
        });

        return {
          ...o,
          status,
          timeline: updatedTimeline
        };
      }
      return o;
    }));
  };

  const handleAddNewSavedBeneficiary = (beneficiary: Beneficiary) => {
    setSavedBeneficiaries(prev => [...prev, beneficiary]);
  };

  const handleRemoveSavedBeneficiary = (id: string) => {
    setSavedBeneficiaries(prev => prev.filter(b => b.id !== id));
  };

  // Cart operations
  const handleAddProductToCart = (product: Product, quantity: number) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id && item.type === 'product');
      if (existing) {
        return prev.map(item => 
          item.id === product.id && item.type === 'product'
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { id: product.id, type: 'product', product, quantity }];
    });
  };

  const handleAddBasketToCart = (basket: Basket) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === basket.id && item.type === 'basket');
      if (existing) {
        return prev.map(item => 
          item.id === basket.id && item.type === 'basket'
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { id: basket.id, type: 'basket', basket, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const handleSendBasketToLovedOne = (basket: Basket) => {
    // Adds basket and immediately triggers checkout recipient step
    setCart(prev => {
      const existing = prev.find(item => item.id === basket.id && item.type === 'basket');
      if (existing) {
        return prev.map(item => 
          item.id === basket.id && item.type === 'basket'
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { id: basket.id, type: 'basket', basket, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const handleBuyNowProduct = (product: Product) => {
    handleAddProductToCart(product, 1);
    setIsCartOpen(true);
  };

  const handleOpenProductDetails = (product: Product) => {
    setSelectedProduct(product);
    setIsProductModalOpen(true);
  };

  // Custom basket operations
  const handleUpdateCustomQty = (pId: string, val: number) => {
    setCustomQuantities(prev => ({
      ...prev,
      [pId]: Math.max(0, (prev[pId] || 0) + val)
    }));
  };

  const handleAddCustomBasketToCart = () => {
    const selectedItems = Object.entries(customQuantities)
      .filter(([_, qty]) => (qty as number) > 0)
      .map(([pId, qty]) => {
        const prod = products.find(p => p.id === pId);
        return {
          productName: prod ? prod.name : 'Produit',
          quantity: `${qty} ${prod ? prod.format : 'unités'}`
        };
      });

    if (selectedItems.length === 0) {
      alert("Veuillez sélectionner au moins un article pour composer votre panier.");
      return;
    }

    // Compute cost of items
    const price = Object.entries(customQuantities).reduce((acc, [pId, qty]) => {
      const prod = products.find(p => p.id === pId);
      if (prod) {
        const pPrice = prod.isPromo && prod.promoPrice ? prod.promoPrice : prod.price;
        return acc + (pPrice * (qty as number));
      }
      return acc;
    }, 0);

    const customBasket: Basket = {
      id: `custom-${Date.now()}`,
      name: currentLang === 'fr' ? 'Mon Panier Sur Mesure' : currentLang === 'ht' ? 'Panyen Pèsonalize Mwen' : 'My Custom Basket',
      price: Math.round(price * 0.95), // Give 5% loyalty discount on custom bundles!
      description: currentLang === 'fr' ? 'Panier composé individuellement par vos soins.' : 'Panyen ou prepare pèsonalizeman.',
      image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=600',
      items: selectedItems,
      popular: false,
      type: 'custom'
    };

    handleAddBasketToCart(customBasket);
    setCustomQuantities({}); // clear creator quantities
  };

  // Navigating and filling tracker
  const handleTrackOrderFromInvoice = (orderId: string, email: string) => {
    setTrackedOrderId(orderId);
    setTrackedEmail(email);
    setActiveTab('track');
  };

  // Filter & Sort Boutique catalog items
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  }).sort((a, b) => {
    const priceA = a.isPromo && a.promoPrice ? a.promoPrice : a.price;
    const priceB = b.isPromo && b.promoPrice ? b.promoPrice : b.price;

    if (sortOption === 'price_asc') return priceA - priceB;
    if (sortOption === 'price_desc') return priceB - priceA;
    // default popular / standard
    return (b.popular ? 1 : 0) - (a.popular ? 1 : 0);
  });

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between font-sans selection:bg-brand-orange selection:text-white">
      
      {/* Top micro ticker seal bar */}
      <div className="bg-brand-orange text-white text-center py-2 text-xs font-bold font-display px-4 tracking-wide relative flex items-center justify-center gap-2">
        <Sparkles className="w-4 h-4 animate-pulse shrink-0" />
        <span>Prenez soin de votre famille, même à distance — Service clientèle WhatsApp direct : +509 49267216 / +1 (873)3443360</span>
      </div>

      {/* Primary Header */}
      <Header
        currentLang={currentLang}
        setLang={setLang}
        cart={cart}
        setIsCartOpen={setIsCartOpen}
        activeTab={activeTab}
        setActiveTab={(tab) => { setActiveTab(tab); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
        setSearchQuery={setSearchQuery}
        onOpenAccount={() => { setActiveTab('account'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
        isAdmin={isAdmin}
        onOpenAdmin={handleOpenAdmin}
      />

      {/* Dynamic Tabs routing */}
      <main className="flex-grow">
        
        {/* VIEW: ACCUEIL */}
        {activeTab === 'home' && (
          <div className="space-y-16 pb-16">
            <Hero
              currentLang={currentLang}
              selectedCountry={selectedCountry}
              setSelectedCountry={setSelectedCountry}
              selectedRelation={selectedRelation}
              setSelectedRelation={setSelectedRelation}
              onNavigateToShop={() => { setActiveTab('shop'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              onNavigateToBaskets={() => { setActiveTab('baskets'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            />
            
            <HowItWorks currentLang={currentLang} />

            {/* Popular baskets showcase */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center max-w-2xl mx-auto mb-12">
                <h2 className="font-display font-extrabold text-3xl text-gray-900 tracking-tight">
                  {t.popularBaskets}
                </h2>
                <p className="text-gray-500 text-xs sm:text-sm mt-1.5">
                  {t.popularBasketsSub}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {BASKETS.map((b) => (
                  <PanierCard
                    key={b.id}
                    basket={b}
                    currentLang={currentLang}
                    onAddToCart={handleAddBasketToCart}
                    onSendToLovedOne={handleSendBasketToLovedOne}
                    onViewDetails={() => handleAddBasketToCart(b)}
                    isAdmin={isAdmin}
                  />
                ))}
              </div>
            </section>

            {/* DIASPORA SECTION BANNER */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="p-8 md:p-12 bg-gradient-to-tr from-brand-orange to-amber-500 rounded-3xl text-white flex flex-col lg:flex-row items-center justify-between gap-8 shadow-xl relative overflow-hidden">
                <div className="space-y-4 max-w-2xl text-center lg:text-left z-10">
                  <h3 className="font-display font-extrabold text-2xl md:text-3xl leading-snug">
                    {t.distanceSectionTitle}
                  </h3>
                  <p className="text-orange-50 text-sm leading-relaxed font-light">
                    {t.distanceSectionText}
                  </p>
                </div>
                <button
                  id="diaspora-action-btn"
                  onClick={() => { setActiveTab('baskets'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className="px-8 py-4 rounded-xl bg-white hover:bg-gray-50 text-brand-orange text-sm font-bold shadow-xl transition-all cursor-pointer shrink-0"
                >
                  {t.distanceSectionBtn}
                </button>
              </div>
            </section>

            {/* HAITI DEDICATED BANNER */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="p-8 md:p-12 bg-gradient-to-tr from-brand-green to-emerald-800 rounded-3xl text-white flex flex-col lg:flex-row items-center justify-between gap-8 shadow-xl relative overflow-hidden">
                <div className="space-y-4 max-w-2xl text-center lg:text-left z-10">
                  <h3 className="font-display font-extrabold text-2xl md:text-3xl leading-snug">
                    {t.haitiSectionTitle}
                  </h3>
                  <p className="text-emerald-50 text-sm leading-relaxed font-light">
                    {t.haitiSectionText}
                  </p>
                </div>
                <button
                  id="local-haiti-action-btn"
                  onClick={() => { setActiveTab('shop'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className="px-8 py-4 rounded-xl bg-white hover:bg-gray-50 text-brand-green text-sm font-bold shadow-xl transition-all cursor-pointer shrink-0"
                >
                  {t.haitiSectionBtn}
                </button>
              </div>
            </section>

          </div>
        )}

        {/* VIEW: BOUTIQUE EN LIGNE */}
        {activeTab === 'shop' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h1 className="font-display font-extrabold text-3xl text-gray-900 tracking-tight">
                  {t.shopTitle}
                </h1>
                <p className="text-gray-500 text-xs sm:text-sm mt-1">
                  {t.shopSub}
                </p>
              </div>

              {/* Sorting widget */}
              <div className="flex items-center gap-2 self-start md:self-end">
                <span className="text-xs text-gray-400 font-bold uppercase">{t.sortLabel} :</span>
                <select
                  value={sortOption}
                  onChange={(e) => setSortOption(e.target.value)}
                  className="px-3 py-2 border border-gray-200 rounded-xl text-xs bg-white focus:outline-hidden"
                >
                  <option value="popular">{t.sortPopular}</option>
                  <option value="price_asc">{t.sortPriceAsc}</option>
                  <option value="price_desc">{t.sortPriceDesc}</option>
                </select>
              </div>
            </div>

            {/* Categories scroll row */}
            <div className="flex gap-2.5 overflow-x-auto pb-2 scrollbar-none">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  id={`cat-btn-${cat.id}`}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-4 py-3 rounded-2xl text-xs font-bold flex items-center gap-2 whitespace-nowrap border cursor-pointer transition-all ${
                    selectedCategory === cat.id
                      ? 'bg-brand-orange border-brand-orange text-white shadow-md'
                      : 'bg-white border-gray-100 hover:border-gray-200 text-gray-700'
                  }`}
                >
                  <span className="text-base">{cat.icon}</span>
                  <span>{cat.name[currentLang]}</span>
                </button>
              ))}
            </div>

            {/* Search query tag */}
            {searchQuery && (
              <div className="px-4 py-2 bg-orange-50 border border-orange-100/50 rounded-xl text-xs font-semibold text-brand-orange flex items-center justify-between max-w-sm">
                <span>Recherche : &ldquo;{searchQuery}&rdquo;</span>
                <button onClick={() => setSearchQuery('')} className="font-bold underline text-[10px]">Effacer</button>
              </div>
            )}

            {/* Products grid display */}
            {filteredProducts.length === 0 ? (
              <div className="text-center py-20 text-gray-400 text-sm">
                Aucun produit trouvé dans cette catégorie.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {filteredProducts.map((p) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    currentLang={currentLang}
                    onAddToCart={handleAddProductToCart}
                    onBuyNow={handleBuyNowProduct}
                    onViewDetails={handleOpenProductDetails}
                    isAdmin={isAdmin}
                  />
                ))}
              </div>
            )}

          </div>
        )}

        {/* VIEW: NOS PANIERS (COMPREHENSIVE COVERS + CREATOR) */}
        {activeTab === 'baskets' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
            <div>
              <h1 className="font-display font-extrabold text-3xl text-gray-900 tracking-tight">
                {t.popularBaskets}
              </h1>
              <p className="text-gray-500 text-xs sm:text-sm mt-1">
                {t.popularBasketsSub}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {BASKETS.map((b) => (
                <PanierCard
                  key={b.id}
                  basket={b}
                  currentLang={currentLang}
                  onAddToCart={handleAddBasketToCart}
                  onSendToLovedOne={handleSendBasketToLovedOne}
                  onViewDetails={() => handleAddBasketToCart(b)}
                  isAdmin={isAdmin}
                />
              ))}
            </div>

            {/* INTERACTIVE CUSTOM BASKET CREATOR */}
            <section className="bg-slate-900 text-white rounded-3xl p-8 md:p-12 shadow-2xl relative overflow-hidden border border-white/10 mt-16 glow-orange">
              
              <div className="absolute top-0 right-0 w-96 h-96 bg-brand-orange/10 rounded-full blur-3xl -z-10"></div>
              
              <div className="max-w-2xl space-y-3 mb-8">
                <span className="text-xs text-brand-orange font-bold uppercase tracking-widest block">COMPOSER VOTRE PANIER</span>
                <h3 className="font-display font-extrabold text-2xl md:text-3xl tracking-tight text-white">{t.createOwnBasket}</h3>
                <p className="text-gray-400 text-xs sm:text-sm leading-relaxed font-light">{t.createOwnBasketDesc}</p>
              </div>

              {/* Items Table selection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pb-8 border-b border-gray-800">
                {products.slice(0, 12).map((p) => {
                  const qtySelected = customQuantities[p.id] || 0;
                  const itemPrice = p.isPromo && p.promoPrice ? p.promoPrice : p.price;

                  return (
                    <div 
                      key={p.id}
                      className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <span className="font-display font-bold text-xs text-white block truncate">{p.name}</span>
                        <span className="text-[10px] text-gray-400 font-mono block mt-0.5">{p.weight} | ${itemPrice.toFixed(2)}</span>
                      </div>
                      <div className="flex items-center border border-white/15 rounded-lg h-8 overflow-hidden bg-white/10 text-xs shrink-0">
                        <button
                          onClick={() => handleUpdateCustomQty(p.id, -1)}
                          className="px-2.5 h-full text-white font-bold hover:bg-white/10"
                        >
                          -
                        </button>
                        <span className="px-2 font-bold text-white min-w-6 text-center">{qtySelected}</span>
                        <button
                          onClick={() => handleUpdateCustomQty(p.id, 1)}
                          className="px-2.5 h-full text-white font-bold hover:bg-white/10"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Add custom to basket summary trigger */}
              <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-6">
                <div>
                  <span className="text-xs text-gray-400 uppercase font-bold">Total estimé (Remise fidélité 5% incluse !)</span>
                  <div className="font-display font-black text-2xl text-brand-orange mt-1">
                    ${Object.entries(customQuantities).reduce((acc, [pId, qty]) => {
                      const prod = products.find(p => p.id === pId);
                      if (prod) {
                        const pPrice = prod.isPromo && prod.promoPrice ? prod.promoPrice : prod.price;
                        return acc + (pPrice * (qty as number));
                      }
                      return acc;
                    }, 0).toFixed(2)} USD
                  </div>
                </div>
                <button
                  id="add-custom-basket-btn"
                  onClick={handleAddCustomBasketToCart}
                  className="w-full sm:w-auto px-8 py-4 bg-brand-orange hover:bg-brand-orange-hover text-white text-xs font-bold rounded-xl shadow-xl shadow-orange-500/10 cursor-pointer"
                >
                  Ajouter mon panier personnalisé
                </button>
              </div>

            </section>

          </div>
        )}

        {/* VIEW: LIVRAISON & INTERACTIVE VECTOR SVG MAP OF HAITI */}
        {activeTab === 'delivery' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
            <div className="text-center max-w-2xl mx-auto">
              <h1 className="font-display font-extrabold text-3xl text-gray-900 tracking-tight sm:text-4xl">
                {t.deliveryZonesPageTitle}
              </h1>
              <p className="text-gray-500 text-xs sm:text-sm mt-1.5">
                {t.deliveryZonesPageSub}
              </p>
            </div>

            {/* MAP LAYOUT AND RATES PANEL */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
              
              {/* Left Column: Interactive SVG Map of Haiti */}
              <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-md flex flex-col justify-between">
                <div className="space-y-1 mb-6">
                  <span className="text-[10px] text-brand-green font-bold uppercase block tracking-wider">CARTE INTERACTIVE DE SÉCURITÉ</span>
                  <h3 className="font-display font-extrabold text-lg text-gray-900">Départements & Dépôts SOUL</h3>
                  <p className="text-xs text-gray-400">Passez sur les zones colorées pour visualiser nos frais et délais garantis.</p>
                </div>

                {/* SVG Vector Map of Haiti */}
                <div className="aspect-video w-full border border-gray-50 bg-slate-50 rounded-2xl flex items-center justify-center p-4 relative">
                  
                  <svg 
                    viewBox="0 0 600 400" 
                    className="w-full h-full text-slate-300 drop-shadow-md"
                    fill="currentColor"
                  >
                    {/* Simplified schematic vector of Haiti Departments */}
                    {/* Nord (Cap-Haitien) */}
                    <path 
                      d="M 280 40 L 400 30 L 450 60 L 420 100 L 330 90 Z" 
                      className="fill-green-100 hover:fill-brand-green transition-colors cursor-pointer stroke-white stroke-2"
                      onClick={() => alert("Département du Nord (Cap-Haïtien) - Desservi en 48h-72h")}
                    />
                    {/* Artibonite (Gonaives / Saint-Marc) */}
                    <path 
                      d="M 250 90 L 330 90 L 420 100 L 380 170 L 300 180 Z" 
                      className="fill-green-200 hover:fill-brand-green transition-colors cursor-pointer stroke-white stroke-2"
                      onClick={() => alert("Département de l'Artibonite (Gonaïves, Saint-Marc) - Desservi en 48h-72h")}
                    />
                    {/* Ouest (Port-au-Prince / Delmas) */}
                    <path 
                      d="M 270 180 L 380 170 L 480 160 L 490 220 L 310 230 Z" 
                      className="fill-orange-100 hover:fill-brand-orange transition-colors cursor-pointer stroke-white stroke-2"
                      onClick={() => alert("Département de l'Ouest (Port-au-Prince, Delmas, Pétion-Ville) - Desservi sous 24h-48h")}
                    />
                    {/* Sud (Les Cayes) */}
                    <path 
                      d="M 30 220 L 150 220 L 220 230 L 180 280 L 50 280 Z" 
                      className="fill-green-100 hover:fill-brand-green transition-colors cursor-pointer stroke-white stroke-2"
                      onClick={() => alert("Département du Sud (Les Cayes) - Desservi en 48h-72h")}
                    />

                    {/* Surrounding labels */}
                    <text x="350" y="60" className="font-display font-black text-xs fill-green-800 pointer-events-none">NORD</text>
                    <text x="310" y="140" className="font-display font-black text-xs fill-green-800 pointer-events-none">ARTIBONITE</text>
                    <text x="380" y="200" className="font-display font-black text-xs fill-orange-800 pointer-events-none">OUEST</text>
                    <text x="100" y="250" className="font-display font-black text-xs fill-green-800 pointer-events-none">SUD</text>
                  </svg>

                  {/* Pin legends */}
                  <div className="absolute top-6 right-6 text-[10px] font-bold space-y-1.5 p-3 bg-white/90 backdrop-blur-xs border border-gray-100 rounded-xl">
                    <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-brand-orange rounded-full"></span><span>Ouest (24-48h)</span></div>
                    <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-brand-green rounded-full"></span><span>Nord / Sud / Artibonite (48-72h)</span></div>
                  </div>

                </div>
              </div>

              {/* Right Column: Detailed Rates List */}
              <div className="lg:col-span-5 space-y-6">
                {DELIVERY_ZONES.map((dept) => (
                  <div 
                    key={dept.department}
                    className="p-5 bg-white border border-gray-100 rounded-2xl shadow-sm space-y-3"
                  >
                    <h4 className="font-display font-extrabold text-sm text-gray-900 border-b border-gray-100 pb-2 flex justify-between items-center">
                      <span>Département de l'{dept.department}</span>
                      <span className="px-2 py-0.5 bg-green-50 text-brand-green text-[10px] font-bold rounded-md">DESSERVI</span>
                    </h4>
                    <div className="space-y-2 text-xs">
                      {dept.cities.map((city) => (
                        <div 
                          key={city.name}
                          className="flex justify-between items-start py-1.5 border-b border-gray-50 last:border-b-0"
                        >
                          <div>
                            <span className="font-bold text-gray-800 block">{city.name}</span>
                            <span className="text-[10px] text-gray-400 block leading-relaxed truncate max-w-xs">
                              Communes : {city.communes.join(', ')}
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="font-display font-black text-brand-orange block">${city.fee.toFixed(2)} USD</span>
                            <span className="text-[10px] text-gray-400 font-semibold block">{city.estimate}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

            </div>

          </div>
        )}

        {/* VIEW: SUIVRE MA COMMANDE */}
        {activeTab === 'track' && (
          <OrderTracker
            currentLang={currentLang}
            orders={orders}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            searchedOrderId={trackedOrderId}
            searchedEmail={trackedEmail}
          />
        )}

        {/* VIEW: ESPACE COMPTE CLIENT */}
        {activeTab === 'account' && (
          <ClientAccount
            currentLang={currentLang}
            orders={orders}
            savedBeneficiaries={savedBeneficiaries}
            onAddNewSavedBeneficiary={handleAddNewSavedBeneficiary}
            onRemoveSavedBeneficiary={handleRemoveSavedBeneficiary}
            onTrackOrder={handleTrackOrderFromInvoice}
          />
        )}

        {/* VIEW: FOIRE AUX QUESTIONS (12 questions) */}
        {activeTab === 'faq' && (
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-10 font-sans">
            <div className="text-center max-w-lg mx-auto">
              <h1 className="font-display font-extrabold text-3xl text-gray-900 tracking-tight">
                {t.faqTitle}
              </h1>
              <p className="text-gray-500 text-xs sm:text-sm mt-1">
                {t.faqSub}
              </p>
            </div>

            <div className="space-y-4">
              {t.faqTitle && (
                <div className="space-y-3.5">
                  {TRANSLATIONS[currentLang] === TRANSLATIONS.fr && (
                    <div className="bg-orange-50 border border-orange-100 text-xs text-brand-orange p-4 rounded-xl leading-relaxed font-semibold flex items-center gap-2">
                      <HelpCircle className="w-5 h-5 shrink-0" />
                      <span>Retrouvez ici les réponses officielles à vos 12 interrogations majeures concernant l’expédition et l'authentification de vos proches.</span>
                    </div>
                  )}

                  {/* Render Accordion questions */}
                  {FAQS.map((faq) => {
                    const isExpanded = expandedFaqId === faq.id;

                    return (
                      <div 
                        key={faq.id}
                        id={`faq-accordion-row-${faq.id}`}
                        className="bg-white border border-gray-100 rounded-2xl shadow-xs overflow-hidden"
                      >
                        <button
                          onClick={() => setExpandedFaqId(isExpanded ? null : faq.id)}
                          className="w-full text-left p-5 font-display font-bold text-sm text-gray-800 flex justify-between items-center hover:text-brand-orange transition-colors"
                        >
                          <span>{faq.q[currentLang]}</span>
                          <span className="font-extrabold text-lg">{isExpanded ? '−' : '+'}</span>
                        </button>
                        {isExpanded && (
                          <div className="p-5 pt-0 text-xs sm:text-sm text-gray-500 leading-relaxed border-t border-gray-50/50 whitespace-pre-line font-light bg-slate-50/20">
                            {faq.a[currentLang]}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Support details */}
            <div className="p-6 bg-slate-100 rounded-3xl border border-gray-200/50 text-center max-w-lg mx-auto space-y-4">
              <h3 className="font-display font-extrabold text-lg text-gray-900">{t.needHelpTitle}</h3>
              <p className="text-gray-500 text-xs leading-relaxed font-light">{t.needHelpText}</p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <a 
                  href="mailto:support@soulprovisions.com" 
                  className="px-6 py-2.5 border border-gray-200 bg-white hover:bg-gray-50 rounded-xl text-xs font-bold text-gray-700"
                >
                  support@soulprovisions.com
                </a>
                <a 
                  href="https://wa.me/5093100SOUL" 
                  target="_blank" 
                  rel="noreferrer" 
                  className="px-6 py-2.5 bg-brand-green hover:bg-brand-green-hover text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1"
                >
                  <span>WhatsApp direct (+509)</span>
                </a>
              </div>
            </div>

          </div>
        )}

        {/* VIEW: ADMINISTRATION DEMO BOARD */}
        {activeTab === 'admin' && (
          <AdminDashboard
            currentLang={currentLang}
            orders={orders}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onLogout={handleAdminLogout}
          />
        )}

      </main>

      {/* FOOTER */}
      <Footer 
        currentLang={currentLang} 
        setActiveTab={(tab) => {
          if (tab === 'admin') {
            handleOpenAdmin();
          } else {
            setActiveTab(tab);
          }
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }} 
      />

      {/* FLOAT WHATSAPP AI ASSISTANT CHATBOT */}
      <WhatsAppWidget currentLang={currentLang} />

      {/* PWA INSTALLATION PROMPT ASSISTANT */}
      <PWAInstallBanner currentLang={currentLang} />

      {/* VERCEL WEB ANALYTICS */}
      <Analytics />

      {/* SLIDE CART & SECURED CHECKOUT PROCESS DRAWER */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        setCart={setCart}
        currentLang={currentLang}
        savedBeneficiaries={savedBeneficiaries}
        onAddNewSavedBeneficiary={handleAddNewSavedBeneficiary}
        products={products}
        onOrderCompleted={(newOrder) => {
          setOrders(prev => [newOrder, ...prev]);
          setTrackedOrderId(newOrder.id);
          setTrackedEmail(newOrder.clientInfo.email);
        }}
      />

      {/* INDIVIDUAL PRODUCT QUICK GALLERY DETAIL MODAL */}
      <ProductDetailModal
        product={selectedProduct}
        isOpen={isProductModalOpen}
        onClose={() => { setIsProductModalOpen(false); setSelectedProduct(null); }}
        currentLang={currentLang}
        onAddToCart={handleAddProductToCart}
        allProducts={products}
        onSelectProduct={(p) => setSelectedProduct(p)}
      />

      {/* SECURED ADMIN PASSCODE MODAL */}
      {showAdminLoginModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl border border-gray-100 shadow-2xl max-w-md w-full p-6 space-y-6 relative overflow-hidden animate-scale-up">
            {/* Header decor */}
            <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-brand-orange to-amber-500" />
            
            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center mx-auto text-brand-orange border border-amber-100 shadow-sm">
                <Lock className="w-6 h-6 animate-pulse" />
              </div>
              <h3 className="font-display font-extrabold text-lg text-gray-900 uppercase">Accès Administrateur Sécurisé</h3>
              <p className="text-gray-400 text-xs">
                Cette console est réservée à l'équipe de SOUL Provisions pour la gestion des images et des commandes.
              </p>
            </div>

            <form onSubmit={handleAdminLoginSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">
                  Code d'accès de sécurité
                </label>
                <input
                  type="password"
                  value={adminPasscode}
                  onChange={(e) => {
                    setAdminPasscode(e.target.value);
                    setAdminError(false);
                  }}
                  placeholder="Saisissez le code d'accès"
                  className="w-full px-4 py-3 text-sm bg-slate-50 border border-gray-200 rounded-xl focus:outline-hidden focus:border-brand-orange focus:bg-white transition-all text-center tracking-widest font-mono"
                  autoFocus
                />
                {adminError && (
                  <p className="text-red-500 text-[10px] font-bold text-center animate-shake">
                    Code d'accès incorrect. Veuillez réessayer.
                  </p>
                )}
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAdminLoginModal(false)}
                  className="flex-1 py-3 border border-gray-200 hover:bg-gray-50 text-gray-600 text-xs font-bold rounded-xl transition-all cursor-pointer text-center"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-brand-orange hover:bg-brand-orange-hover text-white text-xs font-bold rounded-xl shadow-lg shadow-orange-500/10 transition-all cursor-pointer text-center"
                >
                  Se connecter
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
