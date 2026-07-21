import React, { useState } from 'react';
import { Settings, RefreshCw, Layers, Check, ShoppingBag, Truck, CheckCircle2, User, Landmark, HelpCircle, FileText, CreditCard, Smartphone, Image, Upload, Trash2, LogOut } from 'lucide-react';
import { Order, Language } from '../types';
import { TRANSLATIONS, BASKETS } from '../data';
import ProductImage from './ProductImage';
import { compressImage, saveCustomImageToServer } from '../lib/compress';

interface AdminDashboardProps {
  currentLang: Language;
  orders: Order[];
  onUpdateOrderStatus: (orderId: string, status: Order['status']) => void;
  onLogout?: () => void;
}

export default function AdminDashboard({
  currentLang,
  orders,
  onUpdateOrderStatus,
  onLogout,
}: AdminDashboardProps) {
  const t = TRANSLATIONS[currentLang];
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncDone, setSyncDone] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState<'orders' | 'images'>('orders');
  const [imageUpdates, setImageUpdates] = useState<Record<string, number>>({});

  const handleSyncShopify = async () => {
    setIsSyncing(true);
    setSyncDone(false);
    // Mimic API delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsSyncing(false);
    setSyncDone(true);
    setTimeout(() => setSyncDone(false), 3000);
  };

  const handleImageUpload = async (basketId: string, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      // Compress image to fit within localStorage space (max width/height of 800px)
      const compressedDataUrl = await compressImage(file, 800, 800, 0.7);
      
      try {
        localStorage.setItem(`custom_image_${basketId}`, compressedDataUrl);
      } catch (quotaError) {
        console.warn("localStorage quota exceeded, storing in-memory only");
      }

      if (typeof window !== 'undefined') {
        if (!(window as any).__customImages) (window as any).__customImages = {};
        (window as any).__customImages[basketId] = compressedDataUrl;
      }

      await saveCustomImageToServer(basketId, compressedDataUrl);
      // Dispatch event to update previews immediately
      window.dispatchEvent(new Event('custom-image-updated'));
      // Force subtab refresh
      setImageUpdates(prev => ({ ...prev, [basketId]: (prev[basketId] || 0) + 1 }));
    } catch (err) {
      alert("Erreur lors de la sauvegarde de l'image. Le fichier est peut-être trop volumineux ou invalide.");
      console.error(err);
    }
  };

  const handleResetImage = async (basketId: string) => {
    try {
      try {
        localStorage.removeItem(`custom_image_${basketId}`);
      } catch (e) {}

      if (typeof window !== 'undefined' && (window as any).__customImages) {
        delete (window as any).__customImages[basketId];
      }

      await saveCustomImageToServer(basketId, null);
      window.dispatchEvent(new Event('custom-image-updated'));
      setImageUpdates(prev => ({ ...prev, [basketId]: (prev[basketId] || 0) + 1 }));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 font-sans">
      
      {/* Banner */}
      <div className="p-6 bg-slate-900 rounded-3xl text-white flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl mb-8">
        <div className="flex items-center gap-4 text-center sm:text-left">
          <div className="w-14 h-14 bg-brand-orange text-white rounded-2xl flex items-center justify-center shadow-md">
            <Settings className="w-7 h-7" />
          </div>
          <div>
            <h2 className="font-display font-extrabold text-xl uppercase">Administration SOUL (Démo)</h2>
            <p className="text-gray-400 text-xs mt-1 font-light leading-relaxed">
              Console de gestion des livraisons physiques en Haïti et synchronisation headless Shopify.
            </p>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto shrink-0 justify-end">
          <button
            onClick={handleSyncShopify}
            disabled={isSyncing}
            className="px-5 py-2.5 bg-brand-orange hover:bg-brand-orange-hover disabled:bg-gray-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer"
          >
            {isSyncing ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>{t.adminSyncing}</span>
              </>
            ) : syncDone ? (
              <>
                <Check className="w-4 h-4" />
                <span>{t.adminSynced}</span>
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4" />
                <span>{t.adminSyncShopify}</span>
              </>
            )}
          </button>

          {onLogout && (
            <button
              onClick={onLogout}
              className="px-4 py-2.5 bg-red-600/10 hover:bg-red-600 hover:text-white text-red-400 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              title="Quitter la session d'administration"
            >
              <LogOut className="w-4 h-4" />
              <span>Déconnexion</span>
            </button>
          )}
        </div>
      </div>

      {/* Synchronized status info */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 text-center md:text-left">
        <div className="p-5 bg-white border border-gray-100 rounded-2xl shadow-xs">
          <span className="text-[10px] text-gray-400 font-bold block uppercase tracking-wider">Passerelle de synchronisation</span>
          <span className="font-display font-black text-sm text-brand-green mt-1 block">Shopify GraphQL Headless</span>
        </div>
        <div className="p-5 bg-white border border-gray-100 rounded-2xl shadow-xs">
          <span className="text-[10px] text-gray-400 font-bold block uppercase tracking-wider">État du catalogue</span>
          <span className="font-display font-black text-sm text-brand-green mt-1 block">21 Produits synchronisés</span>
        </div>
        <div className="p-5 bg-white border border-gray-100 rounded-2xl shadow-xs">
          <span className="text-[10px] text-gray-400 font-bold block uppercase tracking-wider">Traitement des commandes</span>
          <span className="font-display font-black text-sm text-brand-orange mt-1 block">{orders.length} Commande(s) active(s)</span>
        </div>
      </div>

      {/* Sub tabs navigation */}
      <div className="flex border-b border-gray-200 mb-8 gap-4">
        <button
          onClick={() => setActiveSubTab('orders')}
          className={`pb-3 text-sm font-bold uppercase tracking-wider border-b-2 px-1 transition-all flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'orders'
              ? 'border-brand-orange text-brand-orange'
              : 'border-transparent text-gray-400 hover:text-gray-600'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>{t.adminActiveOrders}</span>
        </button>
        <button
          onClick={() => setActiveSubTab('images')}
          className={`pb-3 text-sm font-bold uppercase tracking-wider border-b-2 px-1 transition-all flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'images'
              ? 'border-brand-orange text-brand-orange'
              : 'border-transparent text-gray-400 hover:text-gray-600'
          }`}
        >
          <Image className="w-4 h-4" />
          <span>Gestion des Images</span>
        </button>
      </div>

      {activeSubTab === 'images' ? (
        <div className="space-y-6">
          <div>
            <h3 className="font-display font-extrabold text-lg text-gray-900 uppercase">Gestion des Images des Paniers</h3>
            <p className="text-gray-500 text-xs mt-1 leading-relaxed">
              Téléversez vos propres photos pour remplacer les maquettes par défaut des paniers. Ces images apparaîtront partout sur le site (fiches, détails, panier, checkout).
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {BASKETS.map((b) => {
              const hasCustom = typeof window !== 'undefined' && !!localStorage.getItem(`custom_image_${b.id}`);
              return (
                <div
                  key={`${b.id}-${imageUpdates[b.id] || 0}`}
                  className="bg-white border border-gray-100 rounded-3xl shadow-md p-6 flex flex-col gap-4 justify-between"
                >
                  <div className="flex gap-4">
                    {/* Image Preview Container */}
                    <div className="w-24 h-24 rounded-2xl overflow-hidden border border-gray-100 bg-slate-50 shrink-0 relative">
                      <ProductImage productId={b.id} imageUrl={b.image} alt={b.name} className="w-full h-full object-cover" />
                    </div>
                    
                    <div className="space-y-1 min-w-0 flex-1">
                      <span className="text-[10px] text-brand-orange font-bold uppercase tracking-widest block">
                        {b.type.replace('_', ' ')} Pack
                      </span>
                      <h4 className="font-display font-bold text-sm text-gray-900 truncate">{b.name}</h4>
                      <p className="text-gray-400 text-xs leading-relaxed line-clamp-2">{b.description}</p>
                      <span className="font-semibold text-xs text-brand-green font-mono block pt-1">
                        ${b.price.toFixed(2)} USD
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2 border-t border-gray-50 pt-4">
                    <label className="flex-1 px-4 py-2.5 bg-brand-orange hover:bg-brand-orange-hover text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-orange-500/5 transition-colors">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Téléverser une image</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleImageUpload(b.id, e)}
                      />
                    </label>

                    {hasCustom && (
                      <button
                        onClick={() => handleResetImage(b.id)}
                        className="px-3 py-2.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl transition-colors cursor-pointer flex items-center justify-center"
                        title="Réinitialiser l'image par défaut"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Orders processing listing */
        <div className="space-y-6">
          <h3 className="font-display font-extrabold text-lg text-gray-900 uppercase">{t.adminActiveOrders}</h3>

          {orders.length === 0 ? (
            <div className="text-center py-12 bg-slate-50 border border-gray-100 rounded-3xl text-gray-400 text-xs font-medium">
              Aucune commande active enregistrée sur l'application. Simulez un achat dans votre panier.
            </div>
          ) : (
            <div className="space-y-6">
              {orders.map((o) => (
                <div
                  key={o.id}
                  id={`admin-order-card-${o.id}`}
                  className="bg-white border border-gray-100 rounded-2xl shadow-md p-6 space-y-4"
                >
                  {/* ID & Price Row */}
                  <div className="flex justify-between items-center flex-wrap gap-2 pb-3 border-b border-gray-100">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-base font-black text-brand-green">{o.id}</span>
                      <span className="text-[11px] text-gray-400 font-bold font-mono">| {o.date}</span>
                    </div>
                    <div>
                      <span className="font-display font-black text-sm text-brand-orange">${o.total.toFixed(2)} USD</span>
                    </div>
                  </div>

                {/* Details layout */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-gray-600">
                  
                  {/* Payer info */}
                  <div className="space-y-2 bg-slate-50 p-4 rounded-xl border border-gray-100">
                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Émetteur / Acheteur (Diaspora) :</span>
                    <div className="flex items-center gap-1.5 font-bold text-gray-800">
                      <User className="w-4 h-4 text-brand-green" />
                      <span>{o.clientInfo.fullName}</span>
                    </div>
                    <div>Email : <span className="font-bold text-gray-800">{o.clientInfo.email}</span></div>
                    <div>Téléphone : <span className="font-bold text-gray-800">{o.clientInfo.phone}</span></div>
                    <div>Pays : <span className="font-bold text-gray-800">{o.clientInfo.country}</span></div>
                  </div>

                  {/* Recipient info */}
                  <div className="space-y-2 bg-slate-50 p-4 rounded-xl border border-gray-100">
                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Bénéficiaire en Haïti :</span>
                    <div className="flex items-center gap-1.5 font-bold text-gray-800">
                      <User className="w-4 h-4 text-brand-green" />
                      <span>{o.beneficiary.fullName}</span>
                    </div>
                    <div>Téléphone : <span className="font-bold text-gray-800">{o.beneficiary.phone}</span></div>
                    <div>Adresse : <span className="font-bold text-gray-800 text-xs">{o.beneficiary.addressDetails}, {o.beneficiary.neighborhood}, {o.beneficiary.city}</span></div>
                    <div className="flex items-center gap-1">
                      <Landmark className="w-4 h-4 text-brand-orange shrink-0" />
                      <span className="italic font-semibold text-gray-700">Repère : &ldquo;{o.beneficiary.landmark}&rdquo;</span>
                    </div>
                    {o.beneficiary.instructions && (
                      <div className="flex items-center gap-1 text-red-600">
                        <HelpCircle className="w-4 h-4 shrink-0" />
                        <span className="font-bold">Instructions : {o.beneficiary.instructions}</span>
                      </div>
                    )}
                  </div>

                  {/* Payment Details info */}
                  <div className="space-y-2 bg-slate-50 p-4 rounded-xl border border-gray-100">
                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Détails du Paiement :</span>
                    
                    <div className="flex items-center gap-1.5 font-bold text-gray-800">
                      {o.paymentDetails?.method === 'moncash' || o.paymentDetails?.method === 'natcash' ? (
                        <Smartphone className="w-4 h-4 text-brand-orange" />
                      ) : (
                        <CreditCard className="w-4 h-4 text-brand-green" />
                      )}
                      <span className="uppercase text-gray-900 font-extrabold text-xs">
                        {o.paymentDetails?.method ? (
                          o.paymentDetails.method === 'moncash' ? 'Sogebank MonCash' :
                          o.paymentDetails.method === 'natcash' ? 'Natcom NatCash' :
                          o.paymentDetails.method === 'card' ? 'Carte de crédit / Débit' :
                          o.paymentDetails.method === 'shoppay' ? 'Shop Pay' :
                          o.paymentDetails.method === 'applepay' ? 'Apple Pay' :
                          o.paymentDetails.method === 'googlepay' ? 'Google Pay' :
                          o.paymentDetails.method === 'paypal' ? 'PayPal Checkout' :
                          o.paymentDetails.method
                        ) : 'Shopify Credit Card'}
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span>Statut Paiement :</span>
                      <span className="px-2 py-0.5 bg-green-100 text-green-800 font-extrabold text-[10px] rounded-sm uppercase tracking-wide">
                        {o.paymentDetails?.status ? o.paymentDetails.status : 'PAID'}
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span>Réf. Transaction :</span>
                      <span className="font-mono font-bold text-gray-800">
                        {o.paymentDetails?.transactionReference ? o.paymentDetails.transactionReference : `TXN-${Math.floor(100000 + Math.random() * 900000)}`}
                      </span>
                    </div>

                    {o.paymentDetails?.phoneUsed && (
                      <div className="flex justify-between">
                        <span>Compte Débité :</span>
                        <span className="font-bold text-gray-800">{o.paymentDetails.phoneUsed}</span>
                      </div>
                    )}

                    <div className="flex justify-between pt-1 border-t border-gray-200/50">
                      <span>Montant Payé :</span>
                      <span className="font-extrabold text-brand-orange">
                        {o.paymentDetails ? (
                          `${o.paymentDetails.amountInCurrency.toLocaleString()} ${o.paymentDetails.currency}`
                        ) : (
                          `$${o.total.toFixed(2)} USD`
                        )}
                      </span>
                    </div>

                    <div className="text-[9px] text-gray-400 font-semibold italic text-center mt-1">
                      {o.paymentDetails?.method === 'moncash' || o.paymentDetails?.method === 'natcash' ? (
                        'Validé via Webhook de paiement Shopify compliant'
                      ) : (
                        'Validé via Shopify Payments standard'
                      )}
                    </div>
                  </div>

                </div>

                {/* Items layout list */}
                <div className="space-y-2 pt-2 text-xs">
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Détails des provisions achetées :</span>
                  <div className="bg-slate-50 p-3 rounded-xl border border-gray-100 flex flex-col gap-1">
                    {o.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between font-medium">
                        <span>{item.quantity}x {item.name}</span>
                        <span className="font-bold">${item.price.toFixed(2)} USD</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Status Toggle buttons */}
                <div className="pt-4 border-t border-gray-50 flex items-center justify-between flex-wrap gap-4">
                  <div>
                    <span className="text-[10px] text-gray-400 font-bold block uppercase tracking-wider mb-2">{t.adminStatusChange}</span>
                    <div className="flex flex-wrap gap-1.5">
                      {(['received', 'confirmed', 'preparing', 'shipping', 'delivered'] as Order['status'][]).map((st) => (
                        <button
                          key={st}
                          onClick={() => onUpdateOrderStatus(o.id, st)}
                          className={`px-3 py-1.5 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                            o.status === st
                              ? 'bg-brand-orange text-white border-brand-orange shadow-md'
                              : 'bg-white text-gray-700 border-gray-200 hover:border-brand-orange'
                          }`}
                        >
                          {st === 'received' && 'Reçu'}
                          {st === 'confirmed' && 'Paiement'}
                          {st === 'preparing' && 'Préparation'}
                          {st === 'shipping' && 'Livraison'}
                          {st === 'delivered' && 'Livré'}
                        </button>
                      ))}
                    </div>
                  </div>
                  <button
                    onClick={() => window.print()}
                    className="px-4 py-2 border border-gray-200 text-gray-600 bg-white hover:bg-gray-50 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer self-end"
                  >
                    <FileText className="w-4 h-4" />
                    <span>Facture PDF</span>
                  </button>
                </div>

              </div>
            ))}
          </div>
        )}
      </div>
      )}

    </div>
  );
}
