import React, { useState } from 'react';
import { Search, Calendar, MapPin, Truck, CheckCircle2, Clock, AlertCircle, Edit3 } from 'lucide-react';
import { Order, Language } from '../types';
import { TRANSLATIONS } from '../data';

interface OrderTrackerProps {
  currentLang: Language;
  orders: Order[];
  onUpdateOrderStatus: (orderId: string, status: Order['status']) => void;
  searchedOrderId?: string;
  searchedEmail?: string;
}

export default function OrderTracker({
  currentLang,
  orders,
  onUpdateOrderStatus,
  searchedOrderId = '',
  searchedEmail = ''
}: OrderTrackerProps) {
  const t = TRANSLATIONS[currentLang];

  // Search input state
  const [orderIdInput, setOrderIdInput] = useState(searchedOrderId);
  const [emailInput, setEmailInput] = useState(searchedEmail);
  const [searchedOrder, setSearchedOrder] = useState<Order | null>(
    orders.find(o => o.id === searchedOrderId && o.clientInfo.email.toLowerCase() === searchedEmail.toLowerCase()) || null
  );
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setHasSearched(true);
    const found = orders.find(
      o => o.id.toUpperCase().trim() === orderIdInput.toUpperCase().trim() &&
           o.clientInfo.email.toLowerCase().trim() === emailInput.toLowerCase().trim()
    );
    setSearchedOrder(found || null);
  };

  const getStatusIcon = (status: Order['status'], done: boolean) => {
    switch (status) {
      case 'received':
        return <Clock className={`w-5 h-5 ${done ? 'text-brand-green' : 'text-gray-300'}`} />;
      case 'confirmed':
        return <CheckCircle2 className={`w-5 h-5 ${done ? 'text-brand-green' : 'text-gray-300'}`} />;
      case 'preparing':
        return <Clock className={`w-5 h-5 ${done ? 'text-brand-green' : 'text-gray-300'}`} />;
      case 'shipping':
        return <Truck className={`w-5 h-5 ${done ? 'text-brand-green' : 'text-gray-300'}`} />;
      case 'delivered':
        return <CheckCircle2 className={`w-5 h-5 ${done ? 'text-brand-green' : 'text-gray-300'}`} />;
    }
  };

  // Helper to trigger status update locally and sync search
  const triggerStatusUpdate = (status: Order['status']) => {
    if (searchedOrder) {
      onUpdateOrderStatus(searchedOrder.id, status);
      // Sync local searched state with updated parent state
      const updated = orders.find(o => o.id === searchedOrder.id);
      if (updated) {
        setSearchedOrder(updated);
      }
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-8 font-sans px-4 sm:px-6">
      
      {/* Title */}
      <div className="text-center max-w-lg mx-auto mb-10">
        <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-gray-900 tracking-tight">
          {t.trackPageTitle}
        </h2>
        <p className="text-gray-500 text-xs sm:text-sm mt-1.5">
          {t.trackPageSub}
        </p>
      </div>

      {/* Search form card */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-lg mb-8">
        <form onSubmit={handleSearch} className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1.5">{t.trackInputId}</label>
            <input
              type="text"
              value={orderIdInput}
              onChange={(e) => setOrderIdInput(e.target.value)}
              placeholder="Ex: SOUL-9281"
              className="w-full h-11 px-4 border border-gray-200 rounded-xl text-sm focus:outline-hidden focus:border-brand-orange bg-slate-50/50"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1.5">{t.trackInputEmail}</label>
            <input
              type="email"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              placeholder="jean.joseph@example.com"
              className="w-full h-11 px-4 border border-gray-200 rounded-xl text-sm focus:outline-hidden focus:border-brand-orange bg-slate-50/50"
              required
            />
          </div>
          <button
            type="submit"
            id="order-tracker-search-btn"
            className="col-span-1 sm:col-span-2 h-11 bg-brand-orange hover:bg-brand-orange-hover text-white text-xs font-bold rounded-xl shadow-md flex items-center justify-center gap-2 cursor-pointer mt-2"
          >
            <Search className="w-4 h-4" />
            <span>{t.trackSearchBtn}</span>
          </button>
        </form>
      </div>

      {/* Search Results */}
      {hasSearched && !searchedOrder ? (
        <div className="p-6 rounded-2xl bg-orange-50 border border-orange-100/50 flex gap-3 text-brand-orange text-xs leading-relaxed">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{t.trackNotFound} (Astuce : vous devez finaliser un achat de panier ou de produit pour pouvoir le suivre avec son code généré. Essayez par exemple un code de commande de démonstration s'il y en a un).</span>
        </div>
      ) : searchedOrder ? (
        <div className="space-y-6 animate-scale-up">
          
          {/* Main Info Card */}
          <div className="p-6 bg-white rounded-2xl border border-gray-100 shadow-sm space-y-4">
            <div className="flex justify-between items-center flex-wrap gap-2">
              <div>
                <span className="text-[10px] text-gray-400 font-bold block">COMMANDE SUIVIE</span>
                <span className="font-mono text-base font-extrabold text-brand-green">{searchedOrder.id}</span>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1 bg-green-50 text-brand-green text-xs font-bold rounded-lg uppercase">
                <CheckCircle2 className="w-4 h-4" />
                <span>{searchedOrder.status === 'delivered' ? t.statusDelivered : 'En cours'}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs pt-3 border-t border-gray-100 text-gray-600 font-semibold">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-brand-orange" />
                <span>Passée le {searchedOrder.date}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-brand-orange" />
                <span className="truncate">Destinataire : {searchedOrder.beneficiary.fullName} ({searchedOrder.beneficiary.city})</span>
              </div>
            </div>
          </div>

          {/* SÉLECTION ADMIN DE SIMULATION */}
          <div className="p-4 bg-orange-50/60 rounded-2xl border border-orange-100 flex flex-col gap-3">
            <span className="text-[10px] font-black text-brand-orange uppercase tracking-widest flex items-center gap-1.5">
              <Edit3 className="w-3.5 h-3.5" />
              <span>Gérer l'avancement de la livraison (Espace Administration SOUL)</span>
            </span>
            <p className="text-[11px] text-gray-600 leading-normal font-light">
              L'équipe de livraison de SOUL met à jour cet état en temps réel en Haïti. Simulez l'avancement de la livraison pour voir le comportement du client et l'évolution de la timeline :
            </p>
            <div className="flex flex-wrap gap-2 pt-1.5">
              {(['received', 'confirmed', 'preparing', 'shipping', 'delivered'] as Order['status'][]).map((st) => (
                <button
                  key={st}
                  onClick={() => triggerStatusUpdate(st)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                    searchedOrder.status === st
                      ? 'bg-brand-orange text-white border-brand-orange shadow-md'
                      : 'bg-white text-gray-700 border-gray-200 hover:border-brand-orange'
                  }`}
                >
                  {st === 'received' && t.statusReceived}
                  {st === 'confirmed' && t.statusConfirmed}
                  {st === 'preparing' && t.statusPreparing}
                  {st === 'shipping' && t.statusShipping}
                  {st === 'delivered' && t.statusDelivered}
                </button>
              ))}
            </div>
          </div>

          {/* Timeline Process */}
          <div className="p-6 bg-white rounded-2xl border border-gray-100 shadow-sm space-y-6">
            <h3 className="font-display font-extrabold text-base text-gray-900 uppercase">Acheminement du colis</h3>
            
            <div className="relative pl-8 space-y-8 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-[2px] before:bg-gray-100">
              {searchedOrder.timeline.map((item, idx) => {
                // Determine if this timeline item is done based on current status
                const orderStatuses: Order['status'][] = ['received', 'confirmed', 'preparing', 'shipping', 'delivered'];
                const currentIdx = orderStatuses.indexOf(searchedOrder.status);
                const itemIdx = orderStatuses.indexOf(item.status);
                const isItemDone = itemIdx <= currentIdx;

                return (
                  <div 
                    key={idx}
                    id={`timeline-step-${item.status}`}
                    className="relative"
                  >
                    {/* Circle icon */}
                    <div className={`absolute -left-8 p-1.5 rounded-full border-2 bg-white -translate-x-1/2 z-10 transition-colors ${
                      isItemDone ? 'border-brand-green text-brand-green' : 'border-gray-200 text-gray-300'
                    }`}>
                      {getStatusIcon(item.status, isItemDone)}
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <h4 className={`font-display font-bold text-sm ${isItemDone ? 'text-gray-900' : 'text-gray-400 font-medium'}`}>
                          {item.title}
                        </h4>
                        {isItemDone && (
                          <span className="text-[10px] text-gray-400 font-mono">
                            {item.status === searchedOrder.status ? 'Mise à jour à l\'instant' : 'Étape validée'}
                          </span>
                        )}
                      </div>
                      <p className={`text-xs ${isItemDone ? 'text-gray-500' : 'text-gray-400 font-light'}`}>
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      ) : null}

    </div>
  );
}
