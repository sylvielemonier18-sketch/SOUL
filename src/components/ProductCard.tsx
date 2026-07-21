import React, { useState } from 'react';
import { ShoppingBag, Eye, Star, Sparkles, Upload, Trash2, Camera } from 'lucide-react';
import { Product, Language } from '../types';
import { TRANSLATIONS } from '../data';
import ProductImage from './ProductImage';
import { compressImage, saveCustomImageToServer } from '../lib/compress';

interface ProductCardProps {
  key?: any;
  product: Product;
  currentLang: Language;
  onAddToCart: (product: Product, quantity: number) => void;
  onBuyNow: (product: Product) => void;
  onViewDetails: (product: Product) => void;
  isAdmin?: boolean;
}

export default function ProductCard({
  product,
  currentLang,
  onAddToCart,
  onBuyNow,
  onViewDetails,
  isAdmin = false,
}: ProductCardProps) {
  const t = TRANSLATIONS[currentLang];
  const [qty, setQty] = useState(1);

  const [hasCustomImage, setHasCustomImage] = React.useState<boolean>(() => {
    try {
      return !!localStorage.getItem(`custom_image_${product.id}`);
    } catch (e) {
      return false;
    }
  });

  React.useEffect(() => {
    const handleUpdate = () => {
      try {
        setHasCustomImage(!!localStorage.getItem(`custom_image_${product.id}`));
      } catch (err) {}
    };
    window.addEventListener('custom-image-updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);
    return () => {
      window.removeEventListener('custom-image-updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, [product.id]);

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    event.stopPropagation();
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      // Compress image to fit within localStorage space (max width/height of 800px)
      const compressedDataUrl = await compressImage(file, 800, 800, 0.7);
      
      try {
        localStorage.setItem(`custom_image_${product.id}`, compressedDataUrl);
      } catch (quotaError) {
        console.warn("localStorage quota exceeded, storing in-memory only");
      }

      if (typeof window !== 'undefined') {
        if (!(window as any).__customImages) (window as any).__customImages = {};
        (window as any).__customImages[product.id] = compressedDataUrl;
      }

      await saveCustomImageToServer(product.id, compressedDataUrl);
      window.dispatchEvent(new Event('custom-image-updated'));
    } catch (err) {
      alert("Erreur lors de la sauvegarde de l'image. Le fichier est peut-être trop volumineux ou invalide.");
      console.error(err);
    }
  };

  const handleResetImage = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      try {
        localStorage.removeItem(`custom_image_${product.id}`);
      } catch (e) {}

      if (typeof window !== 'undefined' && (window as any).__customImages) {
        delete (window as any).__customImages[product.id];
      }

      await saveCustomImageToServer(product.id, null);
      window.dispatchEvent(new Event('custom-image-updated'));
    } catch (err) {
      console.error(err);
    }
  };

  const displayPrice = product.isPromo && product.promoPrice ? product.promoPrice : product.price;
  const originalPrice = product.price;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToCart(product, qty);
    setQty(1); // reset after add
  };

  const handleBuyNow = (e: React.MouseEvent) => {
    e.stopPropagation();
    onBuyNow(product);
  };

  return (
    <div 
      id={`product-card-${product.id}`}
      onClick={() => onViewDetails(product)}
      className="bg-white rounded-2xl border border-gray-100 shadow-xs hover:shadow-lg hover:border-gray-200 transition-all duration-300 flex flex-col h-full overflow-hidden group cursor-pointer"
    >
      {/* Image Gallery Container */}
      <div className="relative aspect-square w-full bg-slate-50 overflow-hidden shrink-0">
        <ProductImage 
          productId={product.id}
          imageUrl={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />

        {/* Badges Overlay */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
          {product.isPromo && (
            <span className="px-2.5 py-1 bg-red-500 text-white text-[10px] font-bold uppercase rounded-md shadow-xs">
              PROMO
            </span>
          )}
          {product.popular && (
            <span className="px-2.5 py-1 bg-brand-orange text-white text-[10px] font-bold uppercase rounded-md shadow-xs flex items-center gap-1">
              <Sparkles className="w-2.5 h-2.5" />
              <span>POPULAIRE</span>
            </span>
          )}
        </div>

        {/* Admin image editing overlay */}
        {isAdmin && (
          <div className="absolute top-3 right-3 z-20 flex gap-1.5" onClick={(e) => e.stopPropagation()}>
            <label className="p-2 bg-brand-orange hover:bg-brand-orange-hover text-white rounded-xl shadow-lg transition-colors cursor-pointer flex items-center justify-center border border-white/20" title="Changer la photo de cet article">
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
                title="Rétablir l'image d'origine"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        {/* Format / Weight overlay */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] font-bold px-2 py-1 bg-black/50 text-white rounded-md backdrop-blur-xs">
          <span>{product.format}</span>
          <span>{product.weight}</span>
        </div>

        {/* Quick view hover button */}
        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-10">
          <button 
            onClick={(e) => { e.stopPropagation(); onViewDetails(product); }}
            className="p-3 bg-white hover:bg-brand-orange hover:text-white text-gray-800 rounded-full shadow-lg transition-colors cursor-pointer"
          >
            <Eye className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Content Details */}
      <div className="p-4 flex flex-col justify-between flex-grow gap-3">
        
        <div className="space-y-1">
          {/* Category */}
          <span className="text-[10px] text-brand-green font-semibold uppercase tracking-widest block">
            {product.category}
          </span>
          {/* Name */}
          <h4 className="font-display font-bold text-sm text-gray-900 group-hover:text-brand-orange transition-colors line-clamp-2 leading-snug">
            {product.name}
          </h4>
          {/* Stars */}
          <div className="flex items-center gap-0.5 text-amber-500">
            <Star className="w-3.5 h-3.5 fill-amber-500" />
            <Star className="w-3.5 h-3.5 fill-amber-500" />
            <Star className="w-3.5 h-3.5 fill-amber-500" />
            <Star className="w-3.5 h-3.5 fill-amber-500" />
            <Star className="w-3.5 h-3.5 fill-amber-500" />
            <span className="text-[10px] text-gray-400 font-medium ml-1">5.0</span>
          </div>
        </div>

        {/* Price & Cart Actions */}
        <div className="space-y-3 mt-auto pt-2 border-t border-gray-50">
          {isAdmin && (
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-3 flex flex-col gap-2 mb-2" onClick={(e) => e.stopPropagation()}>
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
                <label className="flex-1 py-1.5 bg-brand-orange hover:bg-brand-orange-hover text-white text-[10px] font-bold rounded-lg cursor-pointer transition-colors flex items-center justify-center gap-1 shadow-xs text-center">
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
          <div className="flex items-baseline gap-2">
            <span className="font-display font-extrabold text-base sm:text-lg text-gray-900">
              ${displayPrice.toFixed(2)} USD
            </span>
            {product.isPromo && (
              <span className="text-xs text-gray-400 line-through">
                ${originalPrice.toFixed(2)} USD
              </span>
            )}
          </div>

          {/* Controls */}
          {product.inStock ? (
            <div className="space-y-2">
              {/* Qty incrementer */}
              <div className="flex items-center border border-gray-200 rounded-lg h-9 overflow-hidden">
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); setQty(Math.max(1, qty - 1)); }}
                  className="w-10 h-full bg-gray-50 hover:bg-gray-100 text-gray-600 font-bold transition-colors text-sm"
                >
                  -
                </button>
                <span className="flex-1 text-center text-xs font-semibold text-gray-800">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); setQty(qty + 1); }}
                  className="w-10 h-full bg-gray-50 hover:bg-gray-100 text-gray-600 font-bold transition-colors text-sm"
                >
                  +
                </button>
              </div>

              {/* Action button */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  id={`add-cart-p-${product.id}`}
                  onClick={handleAddToCart}
                  className="px-2 py-2 rounded-lg bg-gray-100 hover:bg-brand-orange hover:text-white text-gray-700 text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>{t.addToCart}</span>
                </button>
                <button
                  id={`buy-now-p-${product.id}`}
                  onClick={handleBuyNow}
                  className="px-2 py-2 rounded-lg bg-brand-green hover:bg-brand-green-hover text-white text-xs font-bold transition-all cursor-pointer"
                >
                  <span>{t.buyNow}</span>
                </button>
              </div>
            </div>
          ) : (
            <span className="block w-full text-center py-2 bg-gray-50 text-gray-400 text-xs font-bold rounded-lg border border-gray-100">
              {t.outOfStock}
            </span>
          )}
        </div>

      </div>
    </div>
  );
}
