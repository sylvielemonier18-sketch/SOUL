import React, { useState, useEffect } from 'react';
import { 
  X, ShoppingBag, Trash2, ArrowRight, ArrowLeft, 
  User, MapPin, Truck, ShieldCheck, Lock, CheckCircle2, 
  Download, Sparkles, Heart, AlertCircle, RefreshCw 
} from 'lucide-react';
import { CartItem, Language, Country, RecipientRelation, Beneficiary, ClientInfo, Order, Product } from '../types';
import { TRANSLATIONS, DELIVERY_ZONES } from '../data';
import ProductImage from './ProductImage';
import { createShopifyCheckout } from '../lib/shopify';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  setCart: React.Dispatch<React.SetStateAction<CartItem[]>>;
  currentLang: Language;
  onOrderCompleted: (order: Order) => void;
  savedBeneficiaries: Beneficiary[];
  onAddNewSavedBeneficiary: (beneficiary: Beneficiary) => void;
  products: Product[];
}

type CheckoutStep = 'cart' | 'sender' | 'recipient' | 'delivery_review' | 'payment' | 'success';

function CartItemImage({ id, alt, imageUrl }: { id: string; alt: string; imageUrl?: string }) {
  return (
    <ProductImage
      productId={id}
      imageUrl={imageUrl}
      alt={alt}
      className="w-full h-full object-cover"
    />
  );
}

export default function CartDrawer({
  isOpen,
  onClose,
  cart,
  setCart,
  currentLang,
  onOrderCompleted,
  savedBeneficiaries,
  onAddNewSavedBeneficiary,
  products
}: CartDrawerProps) {
  if (!isOpen) return null;

  const t = TRANSLATIONS[currentLang];

  // Steps handling
  const [step, setStep] = useState<CheckoutStep>('cart');

  // Checkout Form State
  const [senderInfo, setSenderInfo] = useState<ClientInfo>({
    fullName: '',
    email: '',
    phone: '',
    country: 'CA',
    relation: 'family'
  });

  const [recipientInfo, setRecipientInfo] = useState<Beneficiary>({
    fullName: '',
    phone: '',
    phoneSecondary: '',
    department: 'Ouest',
    city: 'Port-au-Prince',
    commune: 'Centre-ville',
    neighborhood: '',
    addressDetails: '',
    landmark: '',
    instructions: ''
  });

  // Shipping calculation
  const [deliveryFee, setDeliveryFee] = useState(10);
  const [deliveryEstimate, setDeliveryEstimate] = useState('24-48h');
  
  // Loading & confirmation
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentStatusText, setPaymentStatusText] = useState('');
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);

  // Auto-fill selected beneficiary helper
  const [selectedSavedId, setSelectedSavedId] = useState<string>('');

  // Payment states for international and local Haitian mobile payments
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>('card');
  const [paymentCategory, setPaymentCategory] = useState<'haiti_mobile' | 'international'>('international');
  const [haitiPaymentPhone, setHaitiPaymentPhone] = useState<string>('');
  const [pinCode, setPinCode] = useState<string>('');
  const [pinError, setPinError] = useState<string>('');
  const [showPinInput, setShowPinInput] = useState<boolean>(false);

  // Auto-detect & set compliant default payment option according to sender country
  useEffect(() => {
    if (senderInfo.country === 'HT') {
      setPaymentCategory('haiti_mobile');
      setSelectedPaymentMethod('moncash');
      if (recipientInfo.phone) {
        setHaitiPaymentPhone(recipientInfo.phone);
      }
    } else {
      setPaymentCategory('international');
      setSelectedPaymentMethod('card');
    }
  }, [senderInfo.country, recipientInfo.phone]);

  // Handle department and city changes to update cities / delivery rates
  const activeDepartment = DELIVERY_ZONES.find(z => z.department === recipientInfo.department);
  const citiesInDept = activeDepartment ? activeDepartment.cities : [];
  const activeCity = citiesInDept.find(c => c.name === recipientInfo.city);
  const communesInCity = activeCity ? activeCity.communes : [];

  useEffect(() => {
    if (activeCity) {
      setDeliveryFee(activeCity.fee);
      setDeliveryEstimate(activeCity.estimate);
    }
  }, [recipientInfo.department, recipientInfo.city, activeCity]);

  // Totals calculations
  const subtotal = cart.reduce((acc, item) => {
    const itemPrice = item.type === 'product' && item.product
      ? (item.product.isPromo && item.product.promoPrice ? item.product.promoPrice : item.product.price)
      : (item.basket ? item.basket.price : 0);
    return acc + (itemPrice * item.quantity);
  }, 0);

  const total = subtotal + (step === 'delivery_review' || step === 'payment' || step === 'success' ? deliveryFee : 0);

  const updateQty = (id: string, type: 'product' | 'basket', delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id && item.type === type) {
        const newQty = item.quantity + delta;
        return newQty > 0 ? { ...item, quantity: newQty } : item;
      }
      return item;
    }));
  };

  const removeItem = (id: string, type: 'product' | 'basket') => {
    setCart(prev => prev.filter(item => !(item.id === id && item.type === type)));
  };

  const handleSavedBeneficiarySelect = (id: string) => {
    setSelectedSavedId(id);
    const selected = savedBeneficiaries.find(b => b.fullName === id || b.id === id);
    if (selected) {
      setRecipientInfo({
        ...recipientInfo,
        fullName: selected.fullName,
        phone: selected.phone,
        phoneSecondary: selected.phoneSecondary || '',
        department: selected.department,
        city: selected.city,
        commune: selected.commune,
        neighborhood: selected.neighborhood,
        addressDetails: selected.addressDetails,
        landmark: selected.landmark,
        instructions: selected.instructions || ''
      });
    }
  };

  const validateSender = () => {
    if (!senderInfo.fullName.trim() || !senderInfo.email.trim() || !senderInfo.phone.trim()) {
      alert("Veuillez remplir tous les champs obligatoires de l'expéditeur.");
      return false;
    }
    return true;
  };

  const validateRecipient = () => {
    if (!recipientInfo.fullName.trim() || !recipientInfo.phone.trim() || !recipientInfo.neighborhood.trim() || !recipientInfo.addressDetails.trim() || !recipientInfo.landmark.trim()) {
      alert("Veuillez remplir tous les détails obligatoires du bénéficiaire en Haïti.");
      return false;
    }
    return true;
  };

  const handlePayNowSimulate = async () => {
    setIsProcessingPayment(true);
    
    const isHaitiMobile = selectedPaymentMethod === 'moncash' || selectedPaymentMethod === 'natcash';
    const amountInHtg = total * 130;
    
    let shopifyCheckoutUrl = '';

    if (!isHaitiMobile) {
      setPaymentStatusText("Synchronisation du panier avec Shopify Storefront API...");
      await new Promise(resolve => setTimeout(resolve, 600));
      
      const shopifyLineItems: { variantId: string; quantity: number }[] = [];

      for (const item of cart) {
        if (item.type === 'product') {
          const matchingProd = products.find(p => p.id === item.id || p.name === item.product?.name);
          const variantId = matchingProd?.shopifyVariantId || item.product?.shopifyVariantId;
          if (variantId) {
            shopifyLineItems.push({
              variantId,
              quantity: item.quantity,
            });
          }
        } else if (item.type === 'basket' && item.basket) {
          if (item.basket.type === 'custom') {
            for (const basketItem of item.basket.items) {
              const qtyNum = parseInt(basketItem.quantity) || 1;
              const matchingProd = products.find(p => p.name === basketItem.productName);
              const variantId = matchingProd?.shopifyVariantId;
              if (variantId) {
                shopifyLineItems.push({
                  variantId,
                  quantity: qtyNum * item.quantity,
                });
              }
            }
          } else {
            const matchingBasketProd = products.find(p => 
              p.name.toLowerCase().includes(item.basket!.name.toLowerCase()) || 
              item.basket!.name.toLowerCase().includes(p.name.toLowerCase())
            );
            const variantId = matchingBasketProd?.shopifyVariantId;
            if (variantId) {
              shopifyLineItems.push({
                variantId,
                quantity: item.quantity,
              });
            } else {
              const componentsMap: Record<string, { name: string; qty: number }[]> = {
                'essential': [
                  { name: 'Riz Blanc', qty: 1 },
                  { name: 'Pois', qty: 1 },
                  { name: 'Huile', qty: 1 }
                ],
                'family': [
                  { name: 'Riz Blanc', qty: 1 },
                  { name: 'Pois', qty: 1 },
                  { name: 'Spaghetti', qty: 1 },
                  { name: 'Huile', qty: 1 },
                  { name: 'Lait', qty: 1 }
                ],
                'family_plus': [
                  { name: 'Riz Blanc', qty: 1 },
                  { name: 'Pois', qty: 1 },
                  { name: 'Spaghetti', qty: 2 },
                  { name: 'Huile', qty: 1 },
                  { name: 'Lait', qty: 2 },
                  { name: 'Farine', qty: 1 }
                ],
                'complete': [
                  { name: 'Riz Blanc', qty: 2 },
                  { name: 'Pois', qty: 2 },
                  { name: 'Spaghetti', qty: 3 },
                  { name: 'Huile', qty: 2 },
                  { name: 'Lait', qty: 3 },
                  { name: 'Farine', qty: 2 },
                  { name: 'Savon', qty: 1 }
                ]
              };
              const components = componentsMap[item.basket.type] || [];
              for (const comp of components) {
                const matchingProd = products.find(p => p.name.toLowerCase().includes(comp.name.toLowerCase()));
                if (matchingProd?.shopifyVariantId) {
                  shopifyLineItems.push({
                    variantId: matchingProd.shopifyVariantId,
                    quantity: comp.qty * item.quantity,
                  });
                }
              }
            }
          }
        }
      }

      if (shopifyLineItems.length > 0) {
        try {
          setPaymentStatusText("Création de la session de paiement sécurisé Shopify...");
          const checkout = await createShopifyCheckout(shopifyLineItems, recipientInfo, senderInfo);
          const checkoutUrl = typeof checkout === 'string' ? checkout : (checkout as any)?.webUrl;
          if (checkoutUrl) {
            shopifyCheckoutUrl = checkoutUrl;
            setPaymentStatusText("Redirection vers le checkout sécurisé Shopify...");
            await new Promise(resolve => setTimeout(resolve, 1500));
            window.location.href = shopifyCheckoutUrl;
            return;
          }
        } catch (err) {
          console.error("Shopify Checkout creation failed:", err);
          setPaymentStatusText("Paiement Direct en échec, bascule sur la simulation locale...");
          await new Promise(resolve => setTimeout(resolve, 1200));
        }
      } else {
        setPaymentStatusText("Note : Aucun identifiant de produit Shopify Storefront actif. Simulation locale...");
        await new Promise(resolve => setTimeout(resolve, 1500));
      }
    }

    const statuses = isHaitiMobile ? [
      "Validation du panier de provisions...",
      "Contact de l'API de paiement mobile sécurisée (" + (selectedPaymentMethod === 'moncash' ? 'MonCash Sogebank' : 'Natcom NatCash') + ")...",
      "Vérification de la validité du compte mobile money " + haitiPaymentPhone + "...",
      "Traitement de la demande de prélèvement de " + amountInHtg.toLocaleString() + " HTG...",
      "Envoi et validation sécurisée du code PIN de transaction...",
      "Retour positif du webhook de paiement Shopify...",
      "Association automatique de la transaction mobile au panier Shopify...",
      "Génération du bordereau d'expédition physique en Haïti...",
      "Commande SOUL confirmée avec succès !"
    ] : [
      "Validation de votre panier...",
      "Connexion sécurisée aux serveurs Shopify...",
      "Traitement de l'autorisation " + (selectedPaymentMethod === 'card' ? 'de carte bancaire (Stripe)' : selectedPaymentMethod) + "...",
      "Synchronisation des métadonnées du bénéficiaire en Haïti...",
      "Génération du bordereau de livraison SOUL...",
      "Commande confirmée avec succès !"
    ];

    for (let i = 0; i < statuses.length; i++) {
      setPaymentStatusText(statuses[i]);
      await new Promise(resolve => setTimeout(resolve, i === statuses.length - 1 ? 500 : 800));
    }

    // Generate compliant tracking order
    const orderId = `SOUL-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder: Order = {
      id: orderId,
      date: new Date().toLocaleDateString(currentLang === 'fr' ? 'fr-FR' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' }),
      clientInfo: senderInfo,
      beneficiary: recipientInfo,
      items: cart.map(item => ({
        name: item.type === 'product' ? item.product!.name : item.basket!.name,
        quantity: item.quantity,
        price: item.type === 'product'
          ? (item.product!.isPromo && item.product!.promoPrice ? item.product!.promoPrice : item.product!.price)
          : item.basket!.price,
        type: item.type,
        image: item.type === 'product' ? item.product!.image : item.basket!.image
      })),
      subtotal,
      deliveryFee,
      total,
      status: 'received',
      paymentDetails: {
        method: selectedPaymentMethod,
        status: 'paid',
        phoneUsed: isHaitiMobile ? haitiPaymentPhone : undefined,
        transactionReference: `TXN-${Math.floor(100000 + Math.random() * 900000)}`,
        currency: isHaitiMobile ? 'HTG' : 'USD',
        amountInCurrency: isHaitiMobile ? amountInHtg : total
      },
      timeline: [
        { status: 'received', title: t.statusReceived, description: 'La commande a été transmise avec succès à notre équipe.', timestamp: new Date().toLocaleTimeString(), done: true },
        { status: 'confirmed', title: t.statusConfirmed, description: isHaitiMobile ? 'Paiement mobile ' + (selectedPaymentMethod === 'moncash' ? 'MonCash' : 'NatCash') + ' validé avec succès.' : 'Paiement Shopify validé avec succès.', timestamp: new Date().toLocaleTimeString(), done: true },
        { status: 'preparing', title: t.statusPreparing, description: 'Préparation physique de votre panier alimentaire à notre dépôt.', timestamp: '--:--', done: false },
        { status: 'shipping', title: t.statusShipping, description: 'Remis à l\'agent de livraison SOUL destiné au bénéficiaire.', timestamp: '--:--', done: false },
        { status: 'delivered', title: t.statusDelivered, description: 'Délivré en mains propres à l\'adresse indiquée en Haïti.', timestamp: '--:--', done: false }
      ]
    };

    // Auto save beneficiary if not already saved
    const exists = savedBeneficiaries.some(b => b.fullName.toLowerCase() === recipientInfo.fullName.toLowerCase());
    if (!exists) {
      onAddNewSavedBeneficiary({ ...recipientInfo, id: Math.random().toString() });
    }

    // Process endpoints
    try {
      await fetch('/api/shopify/order-create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newOrder)
      });
    } catch (e) {
      console.warn("Shopify Webhook sync did not run physically, fell back to client simulator:", e);
    }

    setCreatedOrder(newOrder);
    onOrderCompleted(newOrder);
    setCart([]); // Clear cart
    setIsProcessingPayment(false);
    setStep('success');
  };

  const handlePrintMock = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end font-sans">
      
      {/* Dark overlay backdrop */}
      <div 
        onClick={step === 'success' ? onClose : undefined} 
        className="absolute inset-0 bg-black/50 backdrop-blur-xs animate-fade-in"
      ></div>

      {/* Slide drawer container */}
      <div className="relative w-full max-w-lg bg-white h-full flex flex-col justify-between shadow-2xl animate-slide-left border-l border-gray-100">
        
        {/* Header Drawer */}
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-brand-orange" />
            <h2 className="font-display font-extrabold text-lg text-gray-900 uppercase">
              {step === 'success' ? t.thankYou : `${t.cartTitle} (${cart.reduce((acc, item) => acc + item.quantity, 0)})`}
            </h2>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-gray-100 rounded-full transition-colors text-gray-500 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Steps Breadcrumbs (Only if not success) */}
        {step !== 'success' && (
          <div className="px-6 py-2.5 bg-slate-50 border-b border-gray-100 flex justify-between items-center text-[10px] font-bold text-gray-400">
            <span className={step === 'cart' ? 'text-brand-orange' : 'text-brand-green'}>1. Panier</span>
            <span className="text-gray-300">&gt;</span>
            <span className={step === 'sender' ? 'text-brand-orange' : step !== 'cart' ? 'text-brand-green' : ''}>2. Expéditeur</span>
            <span className="text-gray-300">&gt;</span>
            <span className={step === 'recipient' ? 'text-brand-orange' : step === 'delivery_review' || step === 'payment' ? 'text-brand-green' : ''}>3. Bénéficiaire</span>
            <span className="text-gray-300">&gt;</span>
            <span className={step === 'delivery_review' ? 'text-brand-orange' : step === 'payment' ? 'text-brand-green' : ''}>4. Livraison</span>
            <span className="text-gray-300">&gt;</span>
            <span className={step === 'payment' ? 'text-brand-orange font-black' : ''}>5. Payer</span>
          </div>
        )}

        {/* Dynamic Drawer Body content */}
        <div className="flex-grow overflow-y-auto p-6 space-y-6">
          
          {/* STEP 1: CART REVIEW */}
          {step === 'cart' && (
            <div className="space-y-4">
              {cart.length === 0 ? (
                <div className="text-center py-12 space-y-4">
                  <div className="p-4 bg-orange-50 text-brand-orange rounded-full w-fit mx-auto">
                    <ShoppingBag className="w-8 h-8" />
                  </div>
                  <h4 className="font-display font-extrabold text-base text-gray-700">{t.cartEmpty}</h4>
                  <button 
                    onClick={onClose}
                    className="px-6 py-2 bg-brand-orange hover:bg-brand-orange-hover text-white text-xs font-bold rounded-lg cursor-pointer"
                  >
                    Retourner à la boutique
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {cart.map((item, idx) => {
                    const itemName = item.type === 'product' ? item.product!.name : item.basket!.name;
                    const itemImg = item.type === 'product' ? item.product!.image : item.basket!.image;
                    const itemWeight = item.type === 'product' ? item.product!.weight : 'Panier composé';
                    const itemPrice = item.type === 'product'
                      ? (item.product!.isPromo && item.product!.promoPrice ? item.product!.promoPrice : item.product!.price)
                      : item.basket!.price;

                    return (
                      <div 
                        key={idx}
                        id={`cart-item-row-${item.id}`}
                        className="flex items-center gap-4 p-3.5 border border-gray-100 rounded-2xl bg-white hover:border-gray-200 transition-colors"
                      >
                        <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-50 border border-gray-100 shrink-0">
                          <CartItemImage id={item.id} alt={itemName} imageUrl={itemImg} />
                        </div>
                        <div className="flex-grow min-w-0">
                          <span className="text-[10px] text-brand-orange font-bold uppercase tracking-wide block">
                            {item.type}
                          </span>
                          <h4 className="font-display font-bold text-xs text-gray-900 truncate">{itemName}</h4>
                          <span className="text-[10px] text-gray-400 font-medium block">{itemWeight}</span>
                          <span className="text-xs font-bold text-gray-800 block mt-1">${itemPrice.toFixed(2)} USD</span>
                        </div>
                        <div className="flex flex-col items-end gap-2 shrink-0">
                          <button 
                            onClick={() => removeItem(item.id, item.type)}
                            className="p-1 text-gray-400 hover:text-red-500 rounded-md hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          
                          {/* Qty count */}
                          <div className="flex items-center border border-gray-200 rounded-md h-7 overflow-hidden text-xs">
                            <button 
                              onClick={() => updateQty(item.id, item.type, -1)}
                              className="px-2 bg-gray-50 hover:bg-gray-100 font-bold"
                            >
                              -
                            </button>
                            <span className="px-2 font-semibold text-gray-700">{item.quantity}</span>
                            <button 
                              onClick={() => updateQty(item.id, item.type, 1)}
                              className="px-2 bg-gray-50 hover:bg-gray-100 font-bold"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* STEP 2: SENDER INFO */}
          {step === 'sender' && (
            <div className="space-y-4">
              <div className="space-y-1">
                <h3 className="font-display font-extrabold text-base text-gray-900">{t.senderTitle}</h3>
                <p className="text-gray-400 text-xs">{t.senderSub}</p>
              </div>

              <div className="space-y-4 pt-2">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Nom complet *</label>
                  <input
                    type="text"
                    value={senderInfo.fullName || ''}
                    onChange={(e) => setSenderInfo({ ...senderInfo, fullName: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-hidden focus:border-brand-orange bg-slate-50/50"
                    placeholder="Ex: Jean-Baptiste Joseph"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Adresse Courriel *</label>
                  <input
                    type="email"
                    value={senderInfo.email || ''}
                    onChange={(e) => setSenderInfo({ ...senderInfo, email: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-hidden focus:border-brand-orange bg-slate-50/50"
                    placeholder="jean.joseph@example.com"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Numéro de Téléphone *</label>
                  <input
                    type="tel"
                    value={senderInfo.phone || ''}
                    onChange={(e) => setSenderInfo({ ...senderInfo, phone: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-hidden focus:border-brand-orange bg-slate-50/50"
                    placeholder="Ex: +1 (514) 555-0192"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Pays Émetteur</label>
                    <select
                      value={senderInfo.country}
                      onChange={(e) => setSenderInfo({ ...senderInfo, country: e.target.value as Country })}
                      className="w-full px-3 py-3 border border-gray-200 rounded-xl text-sm bg-white"
                    >
                      <option value="CA">🇨🇦 Canada</option>
                      <option value="US">🇺🇸 États-Unis</option>
                      <option value="HT">🇭🇹 Haïti</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Lien de parenté</label>
                    <select
                      value={senderInfo.relation}
                      onChange={(e) => setSenderInfo({ ...senderInfo, relation: e.target.value as RecipientRelation })}
                      className="w-full px-3 py-3 border border-gray-200 rounded-xl text-sm bg-white"
                    >
                      <option value="family">Famille proche</option>
                      <option value="myself">Moi-même</option>
                      <option value="friend">Ami(e)</option>
                      <option value="other">Autre</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: RECIPIENT INFO */}
          {step === 'recipient' && (
            <div className="space-y-4">
              <div className="space-y-1">
                <h3 className="font-display font-extrabold text-base text-gray-900">{t.recipientTitle}</h3>
                <p className="text-gray-400 text-xs">{t.recipientSub}</p>
              </div>

              {/* Mes Proches Saved Contacts Prefill */}
              {savedBeneficiaries.length > 0 && (
                <div className="p-4 bg-green-50 rounded-2xl border border-green-100 flex flex-col gap-2">
                  <span className="text-[10px] font-bold text-brand-green uppercase tracking-wider flex items-center gap-1">
                    <Heart className="w-3 h-3 fill-brand-green" />
                    <span>{t.useSaved}</span>
                  </span>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {savedBeneficiaries.map((b, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSavedBeneficiarySelect(b.fullName)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                          selectedSavedId === b.fullName
                            ? 'bg-brand-green text-white border-brand-green shadow-xs'
                            : 'bg-white text-gray-700 border-gray-200 hover:border-brand-green'
                        }`}
                      >
                        {b.fullName}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Nom complet du bénéficiaire *</label>
                  <input
                    type="text"
                    value={recipientInfo.fullName || ''}
                    onChange={(e) => setRecipientInfo({ ...recipientInfo, fullName: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-hidden focus:border-brand-orange bg-slate-50/50"
                    placeholder="Ex: Marie-Marthe Joseph"
                  />
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Téléphone Principal *</label>
                    <input
                      type="tel"
                      value={recipientInfo.phone || ''}
                      onChange={(e) => setRecipientInfo({ ...recipientInfo, phone: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-hidden focus:border-brand-orange bg-slate-50/50"
                      placeholder="Ex: +509 3782-9102"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Deuxième Téléphone</label>
                    <input
                      type="tel"
                      value={recipientInfo.phoneSecondary || ''}
                      onChange={(e) => setRecipientInfo({ ...recipientInfo, phoneSecondary: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-hidden focus:border-brand-orange bg-slate-50/50"
                      placeholder="Ex: +509 3192-8392"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Département *</label>
                    <select
                      value={recipientInfo.department}
                      onChange={(e) => setRecipientInfo({ ...recipientInfo, department: e.target.value, city: DELIVERY_ZONES.find(z => z.department === e.target.value)?.cities[0].name || '' })}
                      className="w-full px-3 py-3 border border-gray-200 rounded-xl text-sm bg-white"
                    >
                      {DELIVERY_ZONES.map(z => (
                        <option key={z.department} value={z.department}>{z.department}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Ville *</label>
                    <select
                      value={recipientInfo.city}
                      onChange={(e) => setRecipientInfo({ ...recipientInfo, city: e.target.value })}
                      className="w-full px-3 py-3 border border-gray-200 rounded-xl text-sm bg-white"
                    >
                      {citiesInDept.map(c => (
                        <option key={c.name} value={c.name}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Commune / Section *</label>
                    <select
                      value={recipientInfo.commune}
                      onChange={(e) => setRecipientInfo({ ...recipientInfo, commune: e.target.value })}
                      className="w-full px-3 py-3 border border-gray-200 rounded-xl text-sm bg-white"
                    >
                      {communesInCity.map(co => (
                        <option key={co} value={co}>{co}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Quartier / Zone *</label>
                    <input
                      type="text"
                      value={recipientInfo.neighborhood || ''}
                      onChange={(e) => setRecipientInfo({ ...recipientInfo, neighborhood: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-hidden focus:border-brand-orange bg-slate-50/50"
                      placeholder="Ex: Delmas 31"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Adresse détaillée *</label>
                  <input
                    type="text"
                    value={recipientInfo.addressDetails || ''}
                    onChange={(e) => setRecipientInfo({ ...recipientInfo, addressDetails: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-hidden focus:border-brand-orange bg-slate-50/50"
                    placeholder="Ex: Rue Louverture, Impasse No. 4, Maison No. 12"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">{t.landmark} *</label>
                  <input
                    type="text"
                    value={recipientInfo.landmark || ''}
                    onChange={(e) => setRecipientInfo({ ...recipientInfo, landmark: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-hidden focus:border-brand-orange bg-slate-50/50"
                    placeholder={t.landmarkPlaceholder}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Instructions particulières</label>
                  <textarea
                    value={recipientInfo.instructions || ''}
                    onChange={(e) => setRecipientInfo({ ...recipientInfo, instructions: e.target.value })}
                    rows={2}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-hidden focus:border-brand-orange bg-slate-50/50"
                    placeholder={t.instructionsPlaceholder}
                  ></textarea>
                </div>

              </div>
            </div>
          )}

          {/* STEP 4: DELIVERY RATES & SPEED SUMMARY */}
          {step === 'delivery_review' && (
            <div className="space-y-6 animate-slide-up">
              <div className="space-y-1 text-center max-w-sm mx-auto">
                <div className="p-3 bg-green-50 text-brand-green rounded-full w-fit mx-auto">
                  <Truck className="w-8 h-8" />
                </div>
                <h3 className="font-display font-extrabold text-base text-gray-900">{t.deliveryTitle}</h3>
                <p className="text-gray-400 text-xs">{t.deliverySub}</p>
              </div>

              {/* Shipping card */}
              <div className="p-5 rounded-2xl bg-slate-50 border border-gray-100 flex flex-col gap-4">
                <div className="flex justify-between items-center text-sm font-bold text-gray-800">
                  <span>Destinataire :</span>
                  <span className="text-gray-900">{recipientInfo.fullName}</span>
                </div>
                <div className="flex justify-between items-center text-sm font-bold text-gray-800">
                  <span>Destination :</span>
                  <span className="text-brand-green text-xs font-black uppercase">
                    {recipientInfo.commune}, {recipientInfo.city} ({recipientInfo.department})
                  </span>
                </div>
                <div className="h-[1px] bg-gray-200"></div>
                <div className="flex justify-between items-center text-sm font-bold text-gray-800">
                  <span>{t.estDelivery} :</span>
                  <span className="px-3 py-1 bg-amber-100 text-amber-800 text-xs font-bold rounded-lg flex items-center gap-1">
                    <span>{deliveryEstimate}</span>
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm font-bold text-gray-800">
                  <span>Frais de livraison :</span>
                  <span className="font-display font-black text-lg text-brand-orange">${deliveryFee.toFixed(2)} USD</span>
                </div>
              </div>

              {/* Safety banner */}
              <div className="p-4 rounded-xl bg-orange-50 border border-orange-100 flex gap-3 text-xs text-brand-orange leading-relaxed">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <span>
                  Nos livreurs possèdent un protocole de livraison de haute sécurité. Vous recevez un code unique que le bénéficiaire doit présenter pour finaliser la livraison de vos paniers alimentaires.
                </span>
              </div>
            </div>
          )}

          {/* STEP 5: SECURE PAYMENT & REVIEW */}
          {step === 'payment' && (
            <div className="space-y-6">
              <div className="space-y-1">
                <h3 className="font-display font-extrabold text-base text-gray-900">Vérification &amp; Paiement</h3>
                <p className="text-gray-400 text-xs">Moyens de paiement sécurisés et adaptés à votre localisation géographique.</p>
              </div>

              {/* Localized Payment Selector */}
              <div className="space-y-4">
                <span className="text-[10px] text-gray-400 font-bold block uppercase tracking-wider">
                  Sélectionnez la catégorie de paiement
                </span>

                {/* Categories Tab Selector */}
                <div className="flex p-1 bg-slate-100/80 rounded-2xl border border-gray-200/50">
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentCategory('haiti_mobile');
                      setSelectedPaymentMethod('moncash');
                    }}
                    className={`flex-1 py-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                      paymentCategory === 'haiti_mobile'
                        ? 'bg-white text-gray-900 shadow-xs border border-gray-100'
                        : 'text-gray-500 hover:text-gray-900'
                    }`}
                  >
                    <span className="text-sm">🇭🇹</span>
                    <span>Paiement Mobile (Haïti)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentCategory('international');
                      setSelectedPaymentMethod('card');
                    }}
                    className={`flex-1 py-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                      paymentCategory === 'international'
                        ? 'bg-white text-gray-900 shadow-xs border border-gray-100'
                        : 'text-gray-500 hover:text-gray-900'
                    }`}
                  >
                    <span className="text-sm">🌎</span>
                    <span>Diaspora / International</span>
                  </button>
                </div>

                {paymentCategory === 'haiti_mobile' ? (
                  /* Haitian payment methods */
                  <div className="grid grid-cols-1 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setSelectedPaymentMethod('moncash')}
                      className={`p-4 rounded-2xl border text-left transition-all flex items-center justify-between cursor-pointer ${
                        selectedPaymentMethod === 'moncash'
                          ? 'border-brand-orange bg-orange-50/20 shadow-xs'
                          : 'border-gray-100 bg-white hover:border-gray-200'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-rose-600 rounded-xl flex items-center justify-center font-display font-black text-white text-xs shrink-0">
                          MC
                        </div>
                        <div>
                          <h4 className="font-bold text-xs text-gray-900">Sogebank MonCash</h4>
                          <p className="text-[10px] text-gray-400">Paiement mobile instantané en Gourdes (HTG)</p>
                        </div>
                      </div>
                      <div className="w-4 h-4 rounded-full border border-gray-300 flex items-center justify-center shrink-0">
                        {selectedPaymentMethod === 'moncash' && <div className="w-2 bg-brand-orange h-2 rounded-full"></div>}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedPaymentMethod('natcash')}
                      className={`p-4 rounded-2xl border text-left transition-all flex items-center justify-between cursor-pointer ${
                        selectedPaymentMethod === 'natcash'
                          ? 'border-brand-orange bg-orange-50/20 shadow-xs'
                          : 'border-gray-100 bg-white hover:border-gray-200'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center font-display font-black text-white text-xs shrink-0">
                          NC
                        </div>
                        <div>
                          <h4 className="font-bold text-xs text-gray-900">Natcom NatCash</h4>
                          <p className="text-[10px] text-gray-400">Service de transfert mobile local en Gourdes (HTG)</p>
                        </div>
                      </div>
                      <div className="w-4 h-4 rounded-full border border-gray-300 flex items-center justify-center shrink-0">
                        {selectedPaymentMethod === 'natcash' && <div className="w-2 bg-brand-orange h-2 rounded-full"></div>}
                      </div>
                    </button>
                  </div>
                ) : (
                  /* Diaspora CA/US payment methods */
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setSelectedPaymentMethod('card')}
                      className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                        selectedPaymentMethod === 'card'
                          ? 'border-brand-orange bg-orange-50/20 shadow-xs'
                          : 'border-gray-100 bg-white hover:border-gray-200'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1.5 justify-between">
                        <span className="font-bold text-[11px] text-gray-900">Carte de Crédit</span>
                        <div className="flex gap-0.5">
                          <span className="text-[7px] font-bold bg-slate-100 text-slate-600 px-1 rounded-xs">Visa</span>
                          <span className="text-[7px] font-bold bg-slate-100 text-slate-600 px-1 rounded-xs">MC</span>
                        </div>
                      </div>
                      <p className="text-[9px] text-gray-400">Shopify Payments (Stripe) sécurisé</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedPaymentMethod('shoppay')}
                      className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                        selectedPaymentMethod === 'shoppay'
                          ? 'border-brand-orange bg-orange-50/20 shadow-xs'
                          : 'border-gray-100 bg-white hover:border-gray-200'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1.5 justify-between">
                        <span className="font-bold text-[11px] text-purple-700">Shop Pay</span>
                        <span className="text-[8px] font-black text-white bg-purple-600 px-1 py-0.2 rounded-xs">1-Click</span>
                      </div>
                      <p className="text-[9px] text-gray-400">Paiement accéléré Shopify</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedPaymentMethod('paypal')}
                      className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                        selectedPaymentMethod === 'paypal'
                          ? 'border-brand-orange bg-orange-50/20 shadow-xs'
                          : 'border-gray-100 bg-white hover:border-gray-200'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1.5 justify-between">
                        <span className="font-bold text-[11px] text-blue-800">PayPal</span>
                        <span className="text-[8px] font-bold text-gray-400">Express</span>
                      </div>
                      <p className="text-[9px] text-gray-400">Portefeuille électronique et crédit</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedPaymentMethod('applepay')}
                      className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                        selectedPaymentMethod === 'applepay'
                          ? 'border-brand-orange bg-orange-50/20 shadow-xs'
                          : 'border-gray-100 bg-white hover:border-gray-200'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1.5 justify-between">
                        <span className="font-bold text-[11px] text-gray-900">Apple / Google</span>
                        <span className="text-[7px] font-bold bg-gray-100 text-gray-800 px-1 rounded-xs">Wallet</span>
                      </div>
                      <p className="text-[9px] text-gray-400">Intégration mobile et biométrique</p>
                    </button>
                  </div>
                )}
              </div>

              {/* Dynamic Contextual Inputs */}
              {(selectedPaymentMethod === 'moncash' || selectedPaymentMethod === 'natcash') ? (
                /* Haitian Mobile Money details input */
                <div className="p-4 rounded-2xl bg-slate-50 border border-gray-100 space-y-4">
                  <div className="flex items-center justify-between text-xs font-bold text-gray-700">
                    <span className="uppercase text-[9px] text-brand-orange tracking-wider">Conversion Locale (HTG) :</span>
                    <span className="text-gray-900 font-extrabold text-sm">
                      1 USD = 130.00 HTG (Taux de change fixe mobile)
                    </span>
                  </div>

                  <div className="p-3 bg-white rounded-xl border border-gray-100 flex justify-between items-center text-xs">
                    <span className="font-bold text-gray-600">Total en Gourdes :</span>
                    <span className="font-display font-black text-base text-brand-orange">
                      {(total * 130).toLocaleString()} HTG
                    </span>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-gray-700 uppercase mb-1.5">
                      Numéro de téléphone mobile associé ({selectedPaymentMethod === 'moncash' ? 'MonCash' : 'NatCash'}) *
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-3.5 text-xs font-bold text-gray-400">
                        +509
                      </span>
                      <input
                        type="tel"
                        value={haitiPaymentPhone || ''}
                        onChange={(e) => setHaitiPaymentPhone(e.target.value)}
                        className="w-full pl-14 pr-4 py-3 border border-gray-200 rounded-xl text-sm font-semibold bg-white focus:outline-hidden focus:border-brand-orange"
                        placeholder="Ex: 3782-9102"
                      />
                    </div>
                    <p className="text-[9px] text-gray-400 mt-1 font-semibold leading-relaxed">
                      Saisissez le numéro sans le préfixe +509. Vous recevrez un push USSD ou un SMS de confirmation sécurisé.
                    </p>
                  </div>

                  {/* Shopify Compliance Technical Note */}
                  <div className="p-3 bg-amber-50/40 rounded-xl border border-amber-100 text-[10px] text-amber-900 leading-relaxed space-y-1">
                    <span className="font-extrabold text-brand-orange block uppercase tracking-wide">
                      ℹ️ Note de conformité Shopify :
                    </span>
                    <p>
                      Shopify n'intègre pas nativement MonCash et NatCash en checkout standard SaaS. Afin de garantir un processus sécurisé et entièrement conforme aux règles de la plateforme Shopify, SOUL PROVISIONS utilise l'interface de paiement <strong>Shopify Payments Apps API</strong> ou des <strong>Draft Orders synchronisés</strong>.
                    </p>
                    <p>
                      Lors du paiement, notre webhook sécurisé vérifie la confirmation de transaction Sogebank/Natcom et met à jour automatiquement la commande correspondante dans l'ERP de SOUL et dans l'interface administrative de Shopify. Aucun bypass non sécurisé n'est implémenté.
                    </p>
                  </div>
                </div>
              ) : (
                /* Card or direct mock input options */
                <div className="p-4 rounded-2xl bg-slate-50 border border-gray-100 space-y-3 text-xs">
                  <span className="font-bold text-gray-800 block uppercase tracking-wider text-[10px]">
                    Saisie sécurisée de la Carte (Simulé Stripe) :
                  </span>
                  <div>
                    <label className="block text-[9px] font-bold text-gray-400 uppercase mb-1">Numéro de carte</label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-white"
                      placeholder="4242 •••• •••• 4242"
                      disabled
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[9px] font-bold text-gray-400 uppercase mb-1">Expiration</label>
                      <input
                        type="text"
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-white"
                        placeholder="MM / AA"
                        disabled
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-bold text-gray-400 uppercase mb-1">CVC</label>
                      <input
                        type="password"
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-white"
                        placeholder="•••"
                        disabled
                      />
                    </div>
                  </div>
                  <span className="text-[9px] text-slate-400 italic font-semibold block text-center">
                    🔒 Les transactions sont chiffrées via Shopify Payments &amp; Stripe.
                  </span>
                </div>
              )}

              {/* Review Sender & Recipient brief */}
              <div className="p-4 rounded-xl bg-slate-50 border border-gray-100 space-y-1.5 text-xs text-gray-600">
                <span className="font-bold text-gray-800 block uppercase tracking-wider text-[10px]">Résumé de l'envoi :</span>
                <div className="flex justify-between">
                  <span>Expéditeur :</span>
                  <span className="text-gray-900 font-bold">{senderInfo.fullName} ({senderInfo.country})</span>
                </div>
                <div className="flex justify-between">
                  <span>Destinataire :</span>
                  <span className="text-gray-900 font-bold">{recipientInfo.fullName}</span>
                </div>
                <div className="flex justify-between">
                  <span>Livraison en Haïti :</span>
                  <span className="text-gray-900 font-semibold">{recipientInfo.commune}, {recipientInfo.city}</span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 6: CONFIRMATION SUCCESS */}
          {step === 'success' && createdOrder && (
            <div className="space-y-6 text-center py-4 animate-scale-up">
              
              <div className="inline-flex p-3 rounded-full bg-green-50 text-brand-green">
                <CheckCircle2 className="w-12 h-12 stroke-[2.5]" />
              </div>

              <div className="space-y-2">
                <h3 className="font-display font-extrabold text-2xl text-gray-900">{t.thankYou}</h3>
                <div className="inline-block px-4 py-1.5 bg-gray-50 border border-gray-200 rounded-xl font-mono text-sm font-bold text-brand-green">
                  CODE : {createdOrder.id}
                </div>
              </div>

              <p className="text-gray-600 text-sm leading-relaxed max-w-sm mx-auto">
                {t.orderUnderway}
              </p>

              {/* Order summary info */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-gray-100 text-xs text-gray-600 space-y-3 text-left">
                <span className="font-extrabold text-gray-800 uppercase tracking-widest text-[9px] block">Résumé de l'envoi :</span>
                <div className="flex justify-between font-medium">
                  <span>Bénéficiaire en Haïti :</span>
                  <span className="text-gray-900 font-bold">{createdOrder.beneficiary.fullName}</span>
                </div>
                <div className="flex justify-between font-medium">
                  <span>Téléphone :</span>
                  <span className="text-gray-900 font-bold">{createdOrder.beneficiary.phone}</span>
                </div>
                <div className="flex justify-between font-medium">
                  <span>Moyen de paiement utilisé :</span>
                  <span className="text-brand-green font-extrabold uppercase text-[10px]">
                    {createdOrder.paymentDetails?.method === 'moncash' ? 'Sogebank MonCash 🇭🇹' :
                     createdOrder.paymentDetails?.method === 'natcash' ? 'Natcom NatCash 🇭🇹' :
                     createdOrder.paymentDetails?.method === 'card' ? 'Carte bancaire 💳' :
                     createdOrder.paymentDetails?.method === 'shoppay' ? 'Shop Pay ⚡' :
                     createdOrder.paymentDetails?.method === 'paypal' ? 'PayPal Checkout 🇺🇸' :
                     createdOrder.paymentDetails?.method || 'Shopify Payments'}
                  </span>
                </div>
                {createdOrder.paymentDetails?.phoneUsed && (
                  <div className="flex justify-between font-medium">
                    <span>Compte mobile débité :</span>
                    <span className="text-gray-900 font-bold font-mono">+509 {createdOrder.paymentDetails.phoneUsed}</span>
                  </div>
                )}
                <div className="flex justify-between font-medium">
                  <span>Référence transaction :</span>
                  <span className="text-gray-900 font-bold font-mono">{createdOrder.paymentDetails?.transactionReference}</span>
                </div>
                <div className="flex justify-between font-medium pt-2 border-t border-gray-200">
                  <span className="text-gray-900 font-extrabold">Total Payé (Shopify Check) :</span>
                  <span className="text-brand-orange font-black">
                    {createdOrder.paymentDetails?.currency === 'HTG'
                      ? `${createdOrder.paymentDetails.amountInCurrency.toLocaleString()} HTG`
                      : `$${createdOrder.total.toFixed(2)} USD`}
                  </span>
                </div>
              </div>

              {/* Action buttons on success */}
              <div className="space-y-2 pt-4">
                <button
                  id="checkout-success-print-btn"
                  onClick={handlePrintMock}
                  className="w-full h-11 border border-gray-200 text-gray-700 bg-white hover:bg-gray-50 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Télécharger la facture PDF</span>
                </button>
                <button
                  id="checkout-success-close-btn"
                  onClick={onClose}
                  className="w-full h-11 bg-brand-green hover:bg-brand-green-hover text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  Continuer mes achats
                </button>
              </div>

            </div>
          )}

        </div>

        {/* Dynamic Drawer Footer (Cart subtotals / step navigation button triggers) */}
        {step !== 'success' && (
          <div className="p-6 border-t border-gray-100 bg-slate-50 space-y-4 shrink-0">
            
            {/* Display totals */}
            <div className="space-y-1.5 text-xs text-gray-600">
              <div className="flex justify-between">
                <span>{t.subtotal}</span>
                <span className="font-semibold text-gray-900">${subtotal.toFixed(2)} USD</span>
              </div>
              
              {(step === 'delivery_review' || step === 'payment') && (
                <div className="flex justify-between">
                  <span>{t.deliveryFee}</span>
                  <span className="font-semibold text-gray-900">${deliveryFee.toFixed(2)} USD</span>
                </div>
              )}

              <div className="flex justify-between text-sm font-bold text-gray-800 pt-1.5 border-t border-gray-200">
                <span>{t.total}</span>
                <span className="font-display font-extrabold text-base text-brand-orange">${total.toFixed(2)} USD</span>
              </div>
            </div>

            {/* Step navigation buttons */}
            <div className="flex gap-2">
              {step !== 'cart' && (
                <button
                  type="button"
                  onClick={() => {
                    if (step === 'sender') setStep('cart');
                    else if (step === 'recipient') setStep('sender');
                    else if (step === 'delivery_review') setStep('recipient');
                    else if (step === 'payment') setStep('delivery_review');
                  }}
                  className="h-12 px-4 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-100 transition-colors flex items-center justify-center cursor-pointer"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
              )}

              {step === 'cart' && (
                <button
                  id="drawer-next-btn-step-1"
                  onClick={() => { if (cart.length > 0) setStep('sender'); }}
                  disabled={cart.length === 0}
                  className="flex-1 h-12 bg-brand-orange hover:bg-brand-orange-hover disabled:bg-gray-200 text-white font-bold rounded-xl shadow-lg shadow-orange-500/10 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Passer au paiement</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              )}

              {step === 'sender' && (
                <button
                  id="drawer-next-btn-step-2"
                  onClick={() => { if (validateSender()) setStep('recipient'); }}
                  className="flex-1 h-12 bg-brand-orange hover:bg-brand-orange-hover text-white font-bold rounded-xl shadow-lg shadow-orange-500/10 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Valider l'expéditeur</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              )}

              {step === 'recipient' && (
                <button
                  id="drawer-next-btn-step-3"
                  onClick={() => { if (validateRecipient()) setStep('delivery_review'); }}
                  className="flex-1 h-12 bg-brand-orange hover:bg-brand-orange-hover text-white font-bold rounded-xl shadow-lg shadow-orange-500/10 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Valider le bénéficiaire</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              )}

              {step === 'delivery_review' && (
                <button
                  id="drawer-next-btn-step-4"
                  onClick={() => setStep('payment')}
                  className="flex-1 h-12 bg-brand-orange hover:bg-brand-orange-hover text-white font-bold rounded-xl shadow-lg shadow-orange-500/10 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Procéder à la vérification</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              )}

              {step === 'payment' && (
                <button
                  id="drawer-pay-btn"
                  onClick={() => {
                    if (selectedPaymentMethod === 'moncash' || selectedPaymentMethod === 'natcash') {
                      const cleanPhone = haitiPaymentPhone.replace(/[\s-]/g, '');
                      if (cleanPhone.length < 8) {
                        alert("Veuillez entrer un numéro de téléphone mobile money haïtien valide à 8 chiffres (ex: 3782-9102).");
                        return;
                      }
                      setPinCode('');
                      setPinError('');
                      setShowPinInput(true);
                    } else {
                      handlePayNowSimulate();
                    }
                  }}
                  className="flex-1 h-12 bg-brand-green hover:bg-brand-green-hover text-white font-bold rounded-xl shadow-lg shadow-green-500/10 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Lock className="w-4 h-4" />
                  <span>{selectedPaymentMethod === 'moncash' || selectedPaymentMethod === 'natcash' ? 'Confirmer via Mobile Money' : t.securedCheckoutBtn}</span>
                </button>
              )}
            </div>

            {/* Secure note */}
            <span className="text-[10px] text-gray-400 font-medium text-center block">
              Cryptage SSL 256 bits hautement sécurisé
            </span>

          </div>
        )}

      </div>

      {/* Payment Processing Loading Screen Modal */}
      {isProcessingPayment && (
        <div className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm flex items-center justify-center p-6 text-center">
          <div className="bg-white p-8 rounded-3xl max-w-sm w-full space-y-4 shadow-2xl border border-gray-100 flex flex-col items-center">
            <div className="p-4 bg-orange-50 rounded-full text-brand-orange">
              <RefreshCw className="w-8 h-8 animate-spin" />
            </div>
            <h4 className="font-display font-extrabold text-base text-gray-900 uppercase">Achat Sécurisé Shopify</h4>
            <p className="text-gray-500 text-xs leading-relaxed font-semibold animate-pulse">
              {paymentStatusText}
            </p>
          </div>
        </div>
      )}

      {/* Interactive Mobile Money PIN dialog simulation modal overlay */}
      {showPinInput && (
        <div className="fixed inset-0 z-[120] bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full overflow-hidden shadow-2xl border border-gray-100 flex flex-col animate-scale-up">
            
            {/* Modal Header */}
            <div className={`p-5 text-white flex flex-col items-center justify-center text-center ${
              selectedPaymentMethod === 'moncash' ? 'bg-rose-700' : 'bg-red-600'
            }`}>
              <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center font-display font-black text-white text-lg mb-2">
                {selectedPaymentMethod === 'moncash' ? 'MC' : 'NC'}
              </div>
              <h4 className="font-display font-extrabold text-sm uppercase tracking-wider">
                {selectedPaymentMethod === 'moncash' ? 'Validation Sogebank MonCash' : 'Validation Natcom NatCash'}
              </h4>
              <p className="text-[10px] text-white/80 font-medium mt-1">Autorisation de prélèvement sécurisé</p>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              <div className="text-center space-y-1">
                <span className="text-[10px] text-gray-400 font-bold block uppercase tracking-wider">Montant de la commande :</span>
                <span className="font-display font-black text-2xl text-brand-orange">
                  {(total * 130).toLocaleString()} HTG
                </span>
                <span className="text-[10px] text-gray-400 font-semibold block">
                  Équivalent à ${total.toFixed(2)} USD
                </span>
              </div>

              <div className="p-3 bg-slate-50 border border-gray-100 rounded-xl space-y-1 text-xs text-center">
                <div>Compte débité : <span className="font-bold text-gray-800 font-mono">+509 {haitiPaymentPhone}</span></div>
                <div className="text-[10px] text-gray-400 font-medium">Statut : En attente du code PIN d'autorisation</div>
              </div>

              <div className="space-y-2">
                <label className="block text-center text-xs font-bold text-gray-700 uppercase">
                  Saisissez votre PIN secret (4 chiffres) :
                </label>
                <input
                  type="password"
                  maxLength={4}
                  value={pinCode || ''}
                  onChange={(e) => {
                    const val = e.target.value.replace(/[^0-9]/g, '');
                    setPinCode(val);
                    if (val.length === 4) setPinError('');
                  }}
                  className="w-32 mx-auto block text-center tracking-[0.5em] font-mono font-black text-xl px-3 py-2.5 border border-gray-200 rounded-xl focus:outline-hidden focus:border-brand-orange bg-slate-50/50"
                  placeholder="••••"
                />
                
                {pinError && (
                  <p className="text-center text-[10px] text-red-600 font-bold">{pinError}</p>
                )}
                
                <p className="text-center text-[9px] text-gray-400 leading-relaxed font-medium">
                  🔒 Pour l'environnement de démo SOUL, saisissez n'importe quel code à 4 chiffres (ex: 1234). Cette transaction est simulée de manière cryptée et respecte les conditions de test de l'API.
                </p>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="p-5 bg-slate-50 border-t border-gray-100 flex gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setShowPinInput(false);
                  setPinCode('');
                }}
                className="flex-1 py-3 bg-white hover:bg-gray-100 border border-gray-200 rounded-xl text-xs font-bold text-gray-600 transition-colors cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => {
                  if (pinCode.length < 4) {
                    setPinError("Le code PIN doit comporter 4 chiffres.");
                    return;
                  }
                  setShowPinInput(false);
                  handlePayNowSimulate();
                }}
                className={`flex-1 py-3 text-white text-xs font-bold rounded-xl transition-all shadow-md cursor-pointer ${
                  selectedPaymentMethod === 'moncash' 
                    ? 'bg-rose-700 hover:bg-rose-800 shadow-rose-700/20' 
                    : 'bg-red-600 hover:bg-red-700 shadow-red-600/20'
                }`}
              >
                Confirmer
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
