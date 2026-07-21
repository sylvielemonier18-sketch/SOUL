import React, { useState } from 'react';
import { User, Heart, Plus, Mail, Phone, MapPin, Search, Trash2, Shield, Calendar } from 'lucide-react';
import { Beneficiary, Order, Language } from '../types';
import { TRANSLATIONS } from '../data';

interface ClientAccountProps {
  currentLang: Language;
  orders: Order[];
  savedBeneficiaries: Beneficiary[];
  onAddNewSavedBeneficiary: (beneficiary: Beneficiary) => void;
  onRemoveSavedBeneficiary: (id: string) => void;
  onTrackOrder: (orderId: string, email: string) => void;
}

export default function ClientAccount({
  currentLang,
  orders,
  savedBeneficiaries,
  onAddNewSavedBeneficiary,
  onRemoveSavedBeneficiary,
  onTrackOrder,
}: ClientAccountProps) {
  const t = TRANSLATIONS[currentLang];
  const [activeSubTab, setActiveSubTab] = useState<'proches' | 'orders'>('proches');

  // New beneficiary form modal/inputs
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newPhoneSec, setNewPhoneSec] = useState('');
  const [newDept, setNewDept] = useState('Ouest');
  const [newCity, setNewCity] = useState('Port-au-Prince');
  const [newCommune, setNewCommune] = useState('Centre-ville');
  const [newNeighborhood, setNewNeighborhood] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newLandmark, setNewLandmark] = useState('');

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPhone.trim() || !newNeighborhood.trim() || !newAddress.trim() || !newLandmark.trim()) {
      alert("Veuillez remplir les champs obligatoires (*) pour enregistrer votre proche.");
      return;
    }

    const newBeneficiary: Beneficiary = {
      id: Math.random().toString(),
      fullName: newName,
      phone: newPhone,
      phoneSecondary: newPhoneSec,
      department: newDept,
      city: newCity,
      commune: newCommune,
      neighborhood: newNeighborhood,
      addressDetails: newAddress,
      landmark: newLandmark
    };

    onAddNewSavedBeneficiary(newBeneficiary);
    setShowAddForm(false);
    
    // Reset form
    setNewName('');
    setNewPhone('');
    setNewPhoneSec('');
    setNewNeighborhood('');
    setNewAddress('');
    setNewLandmark('');
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 font-sans">
      
      {/* Account welcome header banner */}
      <div className="p-6 md:p-8 bg-gradient-to-r from-brand-green to-emerald-800 rounded-3xl text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl mb-8">
        <div className="flex items-center gap-4 text-center md:text-left">
          <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center border border-white/20">
            <User className="w-8 h-8" />
          </div>
          <div>
            <h2 className="font-display font-extrabold text-2xl">Mon Espace Client</h2>
            <p className="text-emerald-100/80 text-xs mt-1 font-light leading-relaxed">
              Gérez vos contacts bénéficiaires en Haïti et suivez vos envois alimentaires sécurisés.
            </p>
          </div>
        </div>
        <div className="flex gap-2 text-xs font-bold bg-white/10 px-4 py-2.5 rounded-xl border border-white/10">
          <Shield className="w-4 h-4" />
          <span>Espace Chiffré SSL</span>
        </div>
      </div>

      {/* Account sub navigation tabs */}
      <div className="flex border-b border-gray-200 mb-8 gap-4 text-sm font-semibold">
        <button
          onClick={() => setActiveSubTab('proches')}
          className={`pb-4 border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
            activeSubTab === 'proches' ? 'border-brand-green text-brand-green font-extrabold' : 'border-transparent text-gray-500'
          }`}
        >
          <Heart className="w-4 h-4 fill-current" />
          <span>{t.savedBeneficiaries} ({savedBeneficiaries.length})</span>
        </button>
        <button
          onClick={() => setActiveSubTab('orders')}
          className={`pb-4 border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
            activeSubTab === 'orders' ? 'border-brand-green text-brand-green font-extrabold' : 'border-transparent text-gray-500'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Historique d'envois ({orders.length})</span>
        </button>
      </div>

      {/* TAB 1: SAVED BENEFICIARIES */}
      {activeSubTab === 'proches' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h3 className="font-display font-extrabold text-lg text-gray-900 uppercase">Mes Proches en Haïti</h3>
              <p className="text-gray-400 text-xs mt-0.5 font-light">Ces informations sont pré-remplies automatiquement lors du paiement pour simplifier vos futurs paniers.</p>
            </div>
            {!showAddForm && (
              <button
                id="add-proche-btn"
                onClick={() => setShowAddForm(true)}
                className="px-4 py-2 bg-brand-green hover:bg-brand-green-hover text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-md cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Ajouter un proche</span>
              </button>
            )}
          </div>

          {/* Add beneficiary inline form */}
          {showAddForm && (
            <div className="bg-slate-50 p-6 rounded-2xl border border-gray-200/60 animate-slide-up space-y-4">
              <h4 className="font-display font-bold text-sm text-gray-900 uppercase">Enregistrer un nouveau proche</h4>
              <form onSubmit={handleAddSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-gray-700 uppercase mb-1">Nom complet *</label>
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-hidden focus:border-brand-orange bg-white"
                    placeholder="Ex: Rose-Marie Louis"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-700 uppercase mb-1">Téléphone Principal *</label>
                  <input
                    type="tel"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-hidden focus:border-brand-orange bg-white"
                    placeholder="Ex: +509 3892-0192"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-700 uppercase mb-1">Quartier / Zone *</label>
                  <input
                    type="text"
                    value={newNeighborhood}
                    onChange={(e) => setNewNeighborhood(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-hidden focus:border-brand-orange bg-white"
                    placeholder="Ex: Delmas 41"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-700 uppercase mb-1">Point de repère *</label>
                  <input
                    type="text"
                    value={newLandmark}
                    onChange={(e) => setNewLandmark(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-hidden focus:border-brand-orange bg-white"
                    placeholder="Ex: Près de la station de radio..."
                    required
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-bold text-gray-700 uppercase mb-1">Adresse détaillée *</label>
                  <input
                    type="text"
                    value={newAddress}
                    onChange={(e) => setNewAddress(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-hidden focus:border-brand-orange bg-white"
                    placeholder="Ex: Rue Capois, Maison No. 10B"
                    required
                  />
                </div>
                <div className="sm:col-span-2 flex gap-2 justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="px-4 py-2 border border-gray-200 text-gray-600 rounded-lg text-xs font-semibold hover:bg-gray-100"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    id="save-proche-form-btn"
                    className="px-4 py-2 bg-brand-green text-white rounded-lg text-xs font-bold hover:bg-brand-green-hover"
                  >
                    Enregistrer
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* List of saved contacts */}
          {savedBeneficiaries.length === 0 ? (
            <div className="text-center py-12 bg-slate-50 border border-gray-100 rounded-3xl space-y-3">
              <p className="text-gray-400 text-sm">{t.savedBeneficiariesEmpty}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {savedBeneficiaries.map((b) => (
                <div
                  key={b.id}
                  id={`beneficiary-card-${b.id}`}
                  className="p-5 bg-white border border-gray-100 rounded-2xl shadow-xs flex flex-col justify-between hover:border-brand-green transition-colors relative"
                >
                  <button
                    onClick={() => b.id && onRemoveSavedBeneficiary(b.id)}
                    className="absolute top-4 right-4 text-gray-300 hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <div className="space-y-2 text-xs text-gray-600">
                    <span className="font-display font-extrabold text-sm text-gray-900 block">{b.fullName}</span>
                    <div className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-brand-orange" />
                      <span>{b.phone}</span>
                    </div>
                    <div className="flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-brand-green shrink-0 mt-0.5" />
                      <span>{b.addressDetails}, {b.neighborhood}, {b.city} ({b.department})</span>
                    </div>
                    <div className="text-gray-400 italic font-semibold">
                      &ldquo;Repère : {b.landmark}&rdquo;
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: HISTORICAL ORDERS */}
      {activeSubTab === 'orders' && (
        <div className="space-y-6">
          <div className="space-y-1">
            <h3 className="font-display font-extrabold text-lg text-gray-900 uppercase">Historique d'envois</h3>
            <p className="text-gray-400 text-xs">Suivez l'état ou revoyez le contenu de toutes les provisions envoyées à vos proches.</p>
          </div>

          {orders.length === 0 ? (
            <div className="text-center py-12 bg-slate-50 border border-gray-100 rounded-3xl text-gray-400 text-sm">
              Aucun envoi alimentaire enregistré pour le moment.
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((o) => (
                <div
                  key={o.id}
                  id={`order-history-row-${o.id}`}
                  className="p-5 bg-white border border-gray-100 rounded-2xl shadow-xs hover:shadow-md transition-shadow flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                >
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-sm font-extrabold text-brand-green">{o.id}</span>
                      <span className="text-[10px] text-gray-400 font-bold font-mono">| PASSEE LE {o.date}</span>
                    </div>
                    <div className="font-semibold text-gray-700">
                      Bénéficiaire : <span className="text-gray-900 font-extrabold">{o.beneficiary.fullName}</span> ({o.beneficiary.city})
                    </div>
                    <div className="text-gray-500 font-light truncate max-w-sm">
                      Articles : {o.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}
                    </div>
                  </div>

                  <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 pt-3 md:pt-0">
                    <div>
                      <span className="text-[9px] text-gray-400 font-bold block uppercase tracking-wider">Total payé</span>
                      <span className="font-display font-black text-sm text-brand-orange">${o.total.toFixed(2)} USD</span>
                    </div>
                    <button
                      id={`track-order-btn-${o.id}`}
                      onClick={() => onTrackOrder(o.id, o.clientInfo.email)}
                      className="px-4 py-2 border border-brand-green text-brand-green hover:bg-brand-green hover:text-white rounded-lg text-xs font-bold transition-all cursor-pointer"
                    >
                      Suivre le colis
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
