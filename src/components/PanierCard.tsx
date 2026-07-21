import React from 'react';
import { ShoppingBag, Heart, Check, Sparkles, Upload, Trash2, Camera } from 'lucide-react';
import { Basket, Language } from '../types';
import { TRANSLATIONS } from '../data';
import ProductImage from './ProductImage';
import { compressImage, saveCustomImageToServer } from '../lib/compress';

interface PanierCardProps {
  key?: any;
  basket: Basket;
  currentLang: Language;
  onAddToCart: (basket: Basket) => void;
  onSendToLovedOne: (basket: Basket) => void;
  onViewDetails: (basket: Basket) => void;
  isAdmin?: boolean;
}

export default function PanierCard({
  basket,
  currentLang,
  onAddToCart,
  onSendToLovedOne,
  onViewDetails,
  isAdmin = false,
}: PanierCardProps) {
  const t = TRANSLATIONS[currentLang];

  const [hasCustomImage, setHasCustomImage] = React.useState<boolean>(() => {
    try {
      return !!localStorage.getItem(`custom_image_${basket.id}`);
    } catch (e) {
      return false;
    }
  });

  React.useEffect(() => {
    const handleUpdate = () => {
      try {
        setHasCustomImage(!!localStorage.getItem(`custom_image_${basket.id}`));
      } catch (err) {}
    };
    window.addEventListener('custom-image-updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);
    return () => {
      window.removeEventListener('custom-image-updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, [basket.id]);

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      // Compress image to fit within localStorage space (max width/height of 800px)
      const compressedDataUrl = await compressImage(file, 800, 800, 0.7);
      
      try {
        localStorage.setItem(`custom_image_${basket.id}`, compressedDataUrl);
      } catch (quotaError) {
        console.warn("localStorage quota exceeded, storing in-memory only");
      }

      if (typeof window !== 'undefined') {
        if (!(window as any).__customImages) (window as any).__customImages = {};
        (window as any).__customImages[basket.id] = compressedDataUrl;
      }

      await saveCustomImageToServer(basket.id, compressedDataUrl);
      window.dispatchEvent(new Event('custom-image-updated'));
    } catch (err) {
      alert("Erreur lors de la sauvegarde de l'image. Le fichier est peut-être trop volumineux ou invalide.");
      console.error(err);
    }
  };

  const handleResetImage = async () => {
    try {
      try {
        localStorage.removeItem(`custom_image_${basket.id}`);
      } catch (e) {}

      if (typeof window !== 'undefined' && (window as any).__customImages) {
        delete (window as any).__customImages[basket.id];
      }

      await saveCustomImageToServer(basket.id, null);
      window.dispatchEvent(new Event('custom-image-updated'));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div 
      id={`basket-card-${basket.id}`}
      className="bg-white rounded-3xl border border-gray-100 shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col h-full group"
    >
      {/* Basket Image */}
      <div className="relative aspect-video w-full bg-slate-50 overflow-hidden shrink-0">
        <ProductImage
          productId={basket.id}
          imageUrl={basket.image}
          alt={basket.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />

        {/* Popular pill overlay */}
        {basket.popular && (
          <span className="absolute top-4 left-4 px-3 py-1 bg-brand-orange text-white text-[10px] font-bold uppercase rounded-lg shadow-md flex items-center gap-1.5 z-10">
            <Sparkles className="w-3 h-3" />
            <span>{t.sortPopular}</span>
          </span>
        )}

        {/* Floating price indicator */}
        <div className="absolute bottom-4 right-4 px-4 py-1.5 bg-brand-green text-white font-display font-extrabold text-base rounded-xl shadow-md">
          ${basket.price.toFixed(2)} USD
        </div>

        {/* Admin image editing overlay */}
        {isAdmin && (
          <div className="absolute top-4 right-4 z-20 flex gap-1.5">
            <label className="p-2 bg-brand-orange hover:bg-brand-orange-hover text-white rounded-xl shadow-lg transition-colors cursor-pointer flex items-center justify-center border border-white/20" title="Changer la photo de ce panier">
              <Camera className="w-4 h-4" />
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageUpload}
              />
            </label>
            {hasCustomImage && (
              <button
                onClick={handleResetImage}
                className="p-2 bg-red-600 hover:bg-red-700 text-white rounded-xl shadow-lg transition-colors cursor-pointer flex items-center justify-center border border-white/20"
                title="Rétablir le dessin vectoriel d'origine"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-6 flex flex-col justify-between flex-grow gap-4">
        
        <div className="space-y-2">
          {/* Basket Type */}
          <span className="text-[10px] text-brand-orange font-bold uppercase tracking-widest block">
            {basket.type.replace('_', ' ')} Pack
          </span>
          {/* Name */}
          <h3 className="font-display font-extrabold text-lg text-gray-900 group-hover:text-brand-orange transition-colors">
            {basket.name}
          </h3>
          {/* Description */}
          <p className="text-gray-500 text-xs sm:text-sm leading-relaxed font-light">
            {basket.description}
          </p>

          {/* Included Products List */}
          <div className="pt-4 space-y-2">
            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">
              Contenu du panier :
            </span>
            <ul className="grid grid-cols-1 gap-1.5 text-xs text-gray-700 bg-slate-50 p-3 rounded-2xl border border-gray-100/50">
              {basket.items.map((item, idx) => (
                <li key={idx} className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-brand-green shrink-0" />
                  <span className="font-medium text-gray-900 shrink-0">{item.quantity}</span>
                  <span className="text-gray-600 truncate">{item.productName}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Buttons */}
        <div className="space-y-2 mt-auto pt-4 border-t border-gray-50">
          {isAdmin && (
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-3 flex flex-col gap-2 mb-2">
              <div className="flex items-center justify-between gap-1.5">
                <span className="text-[10px] text-brand-orange font-bold uppercase tracking-wider flex items-center gap-1">
                  <Camera className="w-3.5 h-3.5" />
                  <span>Option Photo Admin</span>
                </span>
                {hasCustomImage && (
                  <span className="text-[9px] bg-green-500/10 text-green-500 font-semibold px-1.5 py-0.5 rounded-sm uppercase">Photo active</span>
                )}
              </div>
              <div className="flex gap-1.5">
                <label className="flex-1 py-1.5 bg-brand-orange hover:bg-brand-orange-hover text-white text-[10px] font-bold rounded-lg cursor-pointer transition-colors flex items-center justify-center gap-1 shadow-xs">
                  <Upload className="w-3 h-3" />
                  <span>Saisir une Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageUpload}
                  />
                </label>
                {hasCustomImage && (
                  <button
                    onClick={handleResetImage}
                    className="px-2.5 py-1.5 bg-red-600 hover:bg-red-700 text-white text-[10px] font-bold rounded-lg cursor-pointer transition-colors"
                    title="Rétablir l'image d'origine"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              id={`basket-add-cart-${basket.id}`}
              onClick={() => onAddToCart(basket)}
              className="w-full px-4 py-3 rounded-xl bg-gray-100 hover:bg-brand-orange hover:text-white text-gray-700 text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{t.addBasket}</span>
            </button>
            <button
              id={`basket-send-loved-${basket.id}`}
              onClick={() => onSendToLovedOne(basket)}
              className="w-full px-4 py-3 rounded-xl bg-brand-orange hover:bg-brand-orange-hover text-white text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-orange-500/10 cursor-pointer"
            >
              <Heart className="w-4 h-4 fill-white" />
              <span>{t.sendToLoved}</span>
            </button>
          </div>
          <button
            id={`basket-view-details-${basket.id}`}
            onClick={() => onViewDetails(basket)}
            className="w-full text-center py-2 text-xs text-brand-green font-bold hover:underline cursor-pointer"
          >
            {t.viewBasket}
          </button>
        </div>

      </div>
    </div>
  );
}
