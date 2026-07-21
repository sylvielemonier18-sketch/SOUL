import React, { useState } from 'react';
import { X, ShoppingBag, Heart, Star, Sparkles, Check } from 'lucide-react';
import { Product, Language } from '../types';
import { TRANSLATIONS } from '../data';
import ProductImage from './ProductImage';

interface ProductDetailModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  currentLang: Language;
  onAddToCart: (product: Product, quantity: number) => void;
  allProducts: Product[];
  onSelectProduct: (product: Product) => void;
}

export default function ProductDetailModal({
  product,
  isOpen,
  onClose,
  currentLang,
  onAddToCart,
  allProducts,
  onSelectProduct,
}: ProductDetailModalProps) {
  if (!isOpen || !product) return null;

  const t = TRANSLATIONS[currentLang];
  const [qty, setQty] = useState(1);

  const displayPrice = product.isPromo && product.promoPrice ? product.promoPrice : product.price;
  const hasPromo = product.isPromo && product.promoPrice;

  const similarProducts = allProducts
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 3);

  const handleAdd = () => {
    onAddToCart(product, qty);
    setQty(1);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in font-sans">
      <div className="relative bg-white rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-100 flex flex-col md:flex-row">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2.5 bg-white/95 text-gray-800 hover:bg-gray-100 rounded-full border border-gray-100 shadow-md transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left Side: Images */}
        <div className="w-full md:w-1/2 p-6 flex flex-col gap-4">
          <div className="aspect-square rounded-2xl overflow-hidden bg-slate-50 border border-gray-100 relative">
            <ProductImage
              productId={product.id}
              imageUrl={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            {product.isPromo && (
              <span className="absolute top-4 left-4 px-3 py-1 bg-red-500 text-white text-[10px] font-bold uppercase rounded-lg shadow-sm">
                PROMO
              </span>
            )}
          </div>
        </div>

        {/* Right Side: Details */}
        <div className="w-full md:w-1/2 p-6 md:p-8 flex flex-col gap-6 justify-between border-t md:border-t-0 md:border-l border-gray-100">
          
          <div className="space-y-4">
            
            <div className="space-y-1">
              <span className="text-xs text-brand-green font-bold uppercase tracking-widest block">
                {product.category}
              </span>
              <h2 className="font-display font-extrabold text-2xl text-gray-900 leading-snug">
                {product.name}
              </h2>
              {/* Rating stars */}
              <div className="flex items-center gap-1 text-amber-500">
                <Star className="w-4 h-4 fill-amber-500" />
                <Star className="w-4 h-4 fill-amber-500" />
                <Star className="w-4 h-4 fill-amber-500" />
                <Star className="w-4 h-4 fill-amber-500" />
                <Star className="w-4 h-4 fill-amber-500" />
                <span className="text-xs text-gray-500 font-semibold ml-1">5.0 (24 avis)</span>
              </div>
            </div>

            <p className="text-gray-600 text-sm leading-relaxed font-light">
              {product.description}
            </p>

            {/* Attributes List */}
            <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl border border-gray-100/50 text-xs">
              <div>
                <span className="text-gray-400 font-medium block">Conditionnement / Format</span>
                <span className="font-bold text-gray-800">{product.format}</span>
              </div>
              <div>
                <span className="text-gray-400 font-medium block">Poids unitaire / Volume</span>
                <span className="font-bold text-gray-800">{product.weight}</span>
              </div>
              <div className="col-span-2 pt-2 border-t border-gray-100 flex items-center gap-2">
                <Check className="w-4 h-4 text-brand-green" />
                <span className="text-gray-600 font-medium">Garanti en stock & livrable en 24h-48h</span>
              </div>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-2.5 pt-2">
              <span className="font-display font-black text-2xl text-gray-900">
                ${displayPrice.toFixed(2)} USD
              </span>
              {hasPromo && (
                <span className="text-base text-gray-400 line-through">
                  ${product.price.toFixed(2)} USD
                </span>
              )}
            </div>

          </div>

          {/* Quantity selector and Cart button */}
          <div className="space-y-4 pt-6 border-t border-gray-100 mt-4">
            
            {product.inStock ? (
              <div className="flex flex-col sm:flex-row items-center gap-3">
                <div className="flex items-center border border-gray-200 rounded-xl h-12 w-full sm:w-32 overflow-hidden bg-white">
                  <button
                    onClick={() => setQty(Math.max(1, qty - 1))}
                    className="w-12 h-full bg-gray-50 hover:bg-gray-100 text-gray-600 font-bold transition-colors text-base"
                  >
                    -
                  </button>
                  <span className="flex-1 text-center font-bold text-gray-800">
                    {qty}
                  </span>
                  <button
                    onClick={() => setQty(qty + 1)}
                    className="w-12 h-full bg-gray-50 hover:bg-gray-100 text-gray-600 font-bold transition-colors text-base"
                  >
                    +
                  </button>
                </div>
                <button
                  id="modal-add-to-cart-btn"
                  onClick={handleAdd}
                  className="flex-1 w-full h-12 bg-brand-orange hover:bg-brand-orange-hover text-white font-bold rounded-xl shadow-lg shadow-orange-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShoppingBag className="w-5 h-5" />
                  <span>{t.addToCart}</span>
                </button>
              </div>
            ) : (
              <span className="block w-full text-center py-3 bg-gray-50 text-gray-400 text-sm font-bold rounded-xl border border-gray-100">
                {t.outOfStock}
              </span>
            )}

            {/* Similar products */}
            {similarProducts.length > 0 && (
              <div className="pt-4">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-2">
                  {t.similarProducts}
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {similarProducts.map((p) => (
                    <div
                      key={p.id}
                      onClick={() => { onSelectProduct(p); setQty(1); }}
                      className="p-2 border border-gray-100 rounded-xl hover:border-brand-orange cursor-pointer text-center space-y-1.5 transition-colors"
                    >
                      <div className="aspect-square rounded-lg overflow-hidden bg-slate-50">
                        <ProductImage
                          productId={p.id}
                          imageUrl={p.image}
                          alt={p.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <span className="text-[10px] font-bold text-gray-800 line-clamp-1 block leading-tight">{p.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  );
}
