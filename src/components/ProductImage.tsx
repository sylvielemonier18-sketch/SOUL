import React from 'react';
// @ts-ignore
import regeneratedBasket1 from '../assets/images/regenerated_image_1784574214100.png';
import { PRODUCTS, BASKETS } from '../data';

interface ProductImageProps {
  productId: string;
  imageUrl?: string;
  className?: string;
  alt?: string;
}

export default function ProductImage({ productId, imageUrl, className = '', alt = '' }: ProductImageProps) {
  const [customImage, setCustomImage] = React.useState<string | null>(() => {
    try {
      if (typeof window !== 'undefined' && (window as any).__customImages) {
        const sImg = (window as any).__customImages[productId];
        if (sImg && sImg !== 'null' && sImg !== 'undefined') return sImg;
      }
      const localImg = localStorage.getItem(`custom_image_${productId}`);
      if (localImg === 'null' || localImg === 'undefined') return null;
      return localImg;
    } catch (e) {
      return null;
    }
  });

  React.useEffect(() => {
    const handleUpdate = () => {
      try {
        if (typeof window !== 'undefined' && (window as any).__customImages) {
          const sImg = (window as any).__customImages[productId];
          if (sImg && sImg !== 'null' && sImg !== 'undefined') {
            setCustomImage(sImg);
            return;
          }
        }
        const img = localStorage.getItem(`custom_image_${productId}`);
        if (img === 'null' || img === 'undefined') {
          setCustomImage(null);
        } else {
          setCustomImage(img);
        }
      } catch (err) {
        console.error(err);
      }
    };
    window.addEventListener('custom-image-updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);
    return () => {
      window.removeEventListener('custom-image-updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, [productId]);

  const baseClass = `relative w-full h-full flex flex-col items-center justify-center select-none overflow-hidden ${className}`;

  const defaultImage = React.useMemo(() => {
    if (imageUrl) return imageUrl;
    const prod = PRODUCTS.find(p => p.id === productId);
    if (prod && prod.image) return prod.image;
    const bsk = BASKETS.find(b => b.id === productId);
    if (bsk && bsk.image) return bsk.image;
    return null;
  }, [productId, imageUrl]);

  // Layered candidates list optimized to avoid hundreds of speculative local path 404s
  const candidates = React.useMemo(() => {
    const list: string[] = [];
    if (customImage && customImage !== 'null' && customImage !== 'undefined') {
      list.push(customImage);
    }
    if (defaultImage && defaultImage !== 'null' && defaultImage !== 'undefined') {
      list.push(defaultImage);
    }
    return list;
  }, [productId, customImage, defaultImage]);

  const [candidateIndex, setCandidateIndex] = React.useState(0);

  React.useEffect(() => {
    setCandidateIndex(0);
  }, [productId, customImage, defaultImage]);

  const hasImageToTry = candidateIndex < candidates.length;
  const currentSrc = hasImageToTry ? candidates[candidateIndex] : null;

  if (hasImageToTry && currentSrc) {
    return (
      <div id={`img-container-${productId}`} className={baseClass}>
        <img 
          src={currentSrc} 
          alt={alt || "Product Image"} 
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
          onError={() => setCandidateIndex(prev => prev + 1)}
        />
      </div>
    );
  }

  switch (productId) {
    case 'p1': // Riz Blanc Bongu American Rice (25kg)
      return (
        <div id={`svg-p1`} className={`${baseClass} bg-linear-to-b from-slate-100 to-slate-200 p-4`}>
          {/* Weave background texture */}
          <div className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:8px_8px]" />
          
          {/* Main woven sack shape */}
          <div className="relative w-[70%] h-[85%] bg-amber-50 rounded-b-[2rem] rounded-t-[1rem] border-2 border-dashed border-gray-300 shadow-md flex flex-col items-center justify-between py-5 px-3 overflow-hidden">
            {/* Top seam */}
            <div className="absolute top-0 left-0 right-0 h-2 bg-red-600 border-b border-white" />
            <div className="absolute top-2 left-0 right-0 h-1 bg-amber-200/50" />
            
            {/* Outer red boundary line */}
            <div className="absolute inset-2 border border-red-500/20 rounded-b-[1.8rem] rounded-t-[0.8rem] pointer-events-none" />

            {/* Header branding */}
            <div className="z-10 text-center mt-2">
              <span className="text-[9px] font-sans font-extrabold tracking-widest text-blue-900 block leading-none">IMPORTÉ DES USA</span>
            </div>

            {/* Red Oval Logo BONGU */}
            <div className="z-10 w-full flex flex-col items-center my-1">
              <div className="bg-red-600 text-white font-sans font-black text-lg px-4 py-1.5 rounded-full border-2 border-white shadow-sm flex items-center justify-center tracking-wider scale-110">
                BONGU
              </div>
              <div className="bg-blue-900 text-white font-sans font-black text-[10px] px-3 py-0.5 mt-1 rounded-sm tracking-widest">
                RIZ BLANC
              </div>
            </div>

            {/* USA Flag & Details */}
            <div className="z-10 flex flex-col items-center gap-1.5 my-1">
              {/* Simple SVG US Flag */}
              <svg className="w-10 h-6 rounded shadow-xs border border-white" viewBox="0 0 74 39">
                <rect width="74" height="39" fill="#3c3b6e"/>
                <g fill="#b22234">
                  <rect width="74" height="3" y="0"/>
                  <rect width="74" height="3" y="6"/>
                  <rect width="74" height="3" y="12"/>
                  <rect width="74" height="3" y="18"/>
                  <rect width="74" height="3" y="24"/>
                  <rect width="74" height="3" y="30"/>
                  <rect width="74" height="3" y="36"/>
                </g>
                <rect width="30" height="21" fill="#3c3b6e"/>
                {/* Simple stars representer */}
                <circle cx="5" cy="4" r="1" fill="#fff"/>
                <circle cx="15" cy="4" r="1" fill="#fff"/>
                <circle cx="25" cy="4" r="1" fill="#fff"/>
                <circle cx="10" cy="8" r="1" fill="#fff"/>
                <circle cx="20" cy="8" r="1" fill="#fff"/>
                <circle cx="5" cy="12" r="1" fill="#fff"/>
                <circle cx="15" cy="12" r="1" fill="#fff"/>
                <circle cx="25" cy="12" r="1" fill="#fff"/>
                <circle cx="10" cy="16" r="1" fill="#fff"/>
                <circle cx="20" cy="16" r="1" fill="#fff"/>
              </svg>
              <span className="text-[8px] font-mono font-bold text-gray-500 tracking-wider">PREMIUM LONG GRAIN</span>
            </div>

            {/* Bottom info */}
            <div className="z-10 text-center mb-1">
              <span className="text-[11px] font-sans font-extrabold text-blue-900 block leading-none">25 KG</span>
              <span className="text-[7px] font-sans font-bold text-gray-400 block tracking-widest">NET WT. 55 LBS</span>
            </div>
          </div>
        </div>
      );

    case 'p2': // Riz Blanc Anita Premium Long Grain
      return (
        <div id={`svg-p2`} className={`${baseClass} bg-linear-to-b from-yellow-50/50 to-orange-50 p-4`}>
          {/* Sack shape */}
          <div className="relative w-[70%] h-[85%] bg-yellow-100 rounded-b-[2.5rem] rounded-t-[1.2rem] border-2 border-amber-300 shadow-md flex flex-col items-center justify-between py-6 px-3">
            {/* Top stitch thread */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-amber-400 opacity-60" />
            
            {/* Anita elegant script branding */}
            <div className="z-10 text-center mt-3">
              <h5 className="font-serif italic font-extrabold text-2xl text-red-600 leading-none tracking-tight">Anita</h5>
              <div className="w-10 h-[2px] bg-red-600 mx-auto mt-1" />
            </div>

            {/* Central graphic */}
            <div className="z-10 flex flex-col items-center my-2 text-center">
              <span className="text-[11px] font-sans font-black tracking-wider text-amber-900 block leading-snug px-1 bg-white/40 rounded">
                PREMIUM RICE
              </span>
              {/* Wheat stalk icon */}
              <svg className="w-8 h-8 text-amber-600 my-1 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v18M12 3c-1.5 1.5-3 3-3 6.5s1.5 5 3 6.5M12 3c1.5 1.5 3 3 3 6.5s-1.5 5-3 6.5M9 9.5c-2 0-3-1.5-3-3s1-2.5 3-2.5M15 9.5c2 0 3-1.5 3-3s-1-2.5-3-2.5M9 16c-2 0-3-1.5-3-3s1-2.5 3-2.5M15 16c2 0 3-1.5 3-3s-1-2.5-3-2.5" />
              </svg>
              <span className="text-[8px] font-sans font-bold text-gray-500 uppercase tracking-widest">GRAIN LONG SUPÉRIEUR</span>
            </div>

            {/* Weight */}
            <div className="z-10 text-center mb-1 bg-amber-800 text-white px-3 py-1 rounded-md">
              <span className="text-xs font-sans font-black block leading-none">25 KG</span>
            </div>
          </div>
        </div>
      );

    case 'p3': // Pois Noirs Fins Ninas Finest
      return (
        <div id={`svg-p3`} className={`${baseClass} bg-linear-to-b from-stone-100 to-stone-200 p-4`}>
          {/* Packaging packet with black beans pattern showing */}
          <div className="relative w-[65%] h-[90%] bg-red-800 rounded-2xl border-2 border-red-950 shadow-md flex flex-col items-center justify-between p-3 overflow-hidden">
            {/* Top/Bottom red-gold seal */}
            <div className="absolute top-0 inset-x-0 h-4 bg-linear-to-b from-amber-400 to-yellow-600 border-b border-red-950" />
            <div className="absolute bottom-0 inset-x-0 h-4 bg-linear-to-t from-amber-400 to-yellow-600 border-t border-red-950" />
            
            {/* Nina Logo */}
            <div className="z-10 w-full text-center mt-3">
              <span className="bg-yellow-400 text-red-900 border border-yellow-200 font-sans font-black text-xs px-2.5 py-0.5 rounded-sm tracking-wider shadow-xs uppercase block">
                NINA'S FINEST
              </span>
              <span className="text-[8px] font-sans font-extrabold text-white tracking-widest block mt-1">BLACK BEANS</span>
            </div>

            {/* Transparent bag cutout showing black beans */}
            <div className="z-10 w-[85%] h-[40%] bg-stone-900/90 rounded-lg border border-red-500/30 flex flex-wrap gap-1 p-2 content-start justify-center opacity-90 overflow-hidden shadow-inner">
              {/* Grid of black bean representation dots */}
              {Array.from({ length: 48 }).map((_, i) => (
                <div key={i} className="w-2.5 h-1.5 bg-black rounded-full shadow-xs border border-stone-800 shrink-0 transform rotate-12" />
              ))}
            </div>

            {/* Bottom details */}
            <div className="z-10 text-center mb-3">
              <span className="text-[10px] font-sans font-extrabold text-yellow-300 block">POIS NOIRS FINS</span>
              <span className="text-[8px] font-sans font-bold text-white block opacity-85">NET WT. 5 KG / 11 LBS</span>
            </div>
          </div>
        </div>
      );

    case 'p4': // Pois Rouges Pinto Louise
      return (
        <div id={`svg-p4`} className={`${baseClass} bg-linear-to-b from-stone-100 to-stone-200 p-4`}>
          {/* Canvas bag for red beans */}
          <div className="relative w-[65%] h-[90%] bg-neutral-100 rounded-b-2xl rounded-t-lg border-2 border-neutral-300 shadow-md flex flex-col items-center justify-between py-4 px-3 overflow-hidden">
            {/* Louise Logo - Red Circular Seal */}
            <div className="z-10 flex flex-col items-center mt-2">
              <div className="w-9 h-9 rounded-full bg-red-600 border border-white flex items-center justify-center text-white text-[9px] font-serif font-black shadow-xs">
                Louise
              </div>
            </div>

            {/* Green and Red stripes on sack */}
            <div className="absolute inset-x-0 top-[40%] h-3 bg-green-700 opacity-80" />
            <div className="absolute inset-x-0 top-[45%] h-3 bg-red-600 opacity-80" />

            {/* Text details */}
            <div className="z-10 text-center my-1 bg-white/80 px-2 py-1 rounded border border-gray-100 shadow-xs">
              <span className="text-xs font-sans font-black text-red-700 block tracking-wider">PINTO BEANS</span>
              <span className="text-[9px] font-sans font-bold text-green-800 block">POIS ROUGES PINTO</span>
            </div>

            {/* Weight */}
            <div className="z-10 text-center mb-2">
              <span className="text-[11px] font-sans font-extrabold text-gray-800 block">5 KG</span>
              <span className="text-[7px] font-sans font-bold text-gray-400 block tracking-widest">PRODUCT OF CANADA</span>
            </div>
          </div>
        </div>
      );

    case 'p5': // Spaghetti Pates d'Or (Green/yellow package)
      return (
        <div id={`svg-p5`} className={`${baseClass} bg-linear-to-b from-green-50 to-green-100 p-4`}>
          {/* Horizontal/long spaghetti packet */}
          <div className="relative w-[90%] h-[55%] bg-green-700 rounded-md border-2 border-green-900 shadow-md flex items-center justify-between p-3.5 overflow-hidden">
            {/* Yellow-Red stripes on side */}
            <div className="absolute inset-y-0 left-0 w-3 bg-yellow-400" />
            <div className="absolute inset-y-0 left-3 w-2 bg-red-600" />
            <div className="absolute inset-y-0 right-0 w-3 bg-yellow-400" />
            <div className="absolute inset-y-0 right-3 w-2 bg-red-600" />
            
            {/* Gold Sun Wheat badge */}
            <div className="z-10 flex flex-col items-center justify-center bg-white/95 rounded-full w-14 h-14 border-2 border-yellow-500 shadow-xs ml-4">
              <div className="w-10 h-10 rounded-full bg-linear-to-b from-amber-400 to-yellow-600 flex flex-col items-center justify-center p-1 text-white">
                <span className="text-[5px] font-sans font-extrabold uppercase leading-none text-center">PÂTES D'OR</span>
                <span className="text-[7px] font-sans font-black block leading-none mt-0.5">GOLD</span>
              </div>
            </div>

            {/* Label information */}
            <div className="z-10 text-right pr-4 space-y-0.5">
              <span className="text-[14px] font-sans font-black text-yellow-300 block leading-none tracking-wider">Pâtes d'Or</span>
              <span className="text-[10px] font-serif italic font-bold text-white block leading-none">Spaghetti</span>
              <span className="text-[7px] font-sans font-medium text-green-200 block leading-none">500g e • Pur Blé Dur</span>
            </div>
          </div>
        </div>
      );

    case 'p6': // Spaghetti Elisa Premium (Blue-white packaging)
      return (
        <div id={`svg-p6`} className={`${baseClass} bg-linear-to-b from-blue-50 to-blue-100 p-4`}>
          {/* Distinctive horizontal/long package stack */}
          <div className="relative w-[90%] h-[60%] bg-blue-900 rounded-lg border-2 border-blue-950 shadow-md flex items-center justify-between p-3.5 overflow-hidden">
            {/* Transparent center showing yellow pasta inside */}
            <div className="absolute inset-y-0 left-10 right-10 bg-linear-to-r from-yellow-300 via-yellow-100 to-yellow-300 opacity-80 border-x border-blue-800 shadow-inner flex flex-col gap-0.5 justify-center py-2">
              <div className="h-[2px] bg-amber-400/60 w-full" />
              <div className="h-[2px] bg-amber-400/60 w-full" />
              <div className="h-[2px] bg-amber-400/60 w-full" />
              <div className="h-[2px] bg-amber-400/60 w-full" />
              <div className="h-[2px] bg-amber-400/60 w-full" />
            </div>

            {/* Elisa cursive branding */}
            <div className="z-10 bg-blue-900/90 text-white rounded-md p-1.5 border border-blue-700/50 shadow-sm flex flex-col items-center">
              <h5 className="font-serif italic font-black text-[15px] text-white leading-none">Elisa</h5>
              <span className="text-[6px] font-sans font-bold uppercase text-yellow-400 tracking-widest mt-0.5">PREMIUM</span>
            </div>

            {/* Details */}
            <div className="z-10 text-right text-white space-y-0.5 bg-blue-950/80 p-1.5 rounded-md border border-blue-800/40">
              <span className="text-[9px] font-sans font-extrabold block leading-none">SPAGHETTI</span>
              <span className="text-[6px] font-mono block leading-none opacity-80">10 PACKS x 500G</span>
            </div>
          </div>
        </div>
      );

    case 'p7': // Macaroni Rebot Anita (Anita Yellow/blue macaroni bag)
      return (
        <div id={`svg-p7`} className={`${baseClass} bg-linear-to-b from-amber-50 to-amber-100 p-4`}>
          {/* Macaroni bag shape */}
          <div className="relative w-[65%] h-[90%] bg-amber-400 rounded-2xl border-2 border-amber-500 shadow-md flex flex-col items-center justify-between py-4 px-3 overflow-hidden">
            {/* Blue background bands top and bottom */}
            <div className="absolute top-0 inset-x-0 h-6 bg-blue-800 border-b border-amber-500" />
            <div className="absolute bottom-0 inset-x-0 h-6 bg-blue-800 border-t border-amber-500" />

            {/* REBot Logo */}
            <div className="z-10 text-center mt-1">
              <span className="text-[9px] font-sans font-extrabold text-white tracking-widest block leading-none">REBot</span>
            </div>

            {/* Anita arched logo */}
            <div className="z-10 bg-white/95 rounded-xl border border-blue-900/20 px-3 py-1 text-center shadow-xs flex flex-col items-center my-1">
              <h5 className="font-serif italic font-black text-sm text-red-600 leading-none">Anita</h5>
              <span className="text-[5px] font-sans font-bold text-blue-900 uppercase tracking-widest block mt-0.5">C'EST LA QUALITÉ</span>
            </div>

            {/* Pasta graphic representation */}
            <div className="z-10 w-[75%] h-[25%] bg-amber-500/35 border border-white/40 rounded-lg flex flex-wrap gap-1 p-1.5 justify-center content-center overflow-hidden">
              <div className="w-3.5 h-1.5 border-2 border-yellow-100 rounded-full shrink-0 transform -rotate-12" />
              <div className="w-3.5 h-1.5 border-2 border-yellow-100 rounded-full shrink-0 transform rotate-45" />
              <div className="w-3.5 h-1.5 border-2 border-yellow-100 rounded-full shrink-0 transform rotate-12" />
              <div className="w-3.5 h-1.5 border-2 border-yellow-100 rounded-full shrink-0 transform -rotate-45" />
            </div>

            {/* Bottom details */}
            <div className="z-10 text-center mb-1">
              <span className="text-[10px] font-sans font-extrabold text-white block">MACARONI CODES</span>
              <span className="text-[7px] font-mono font-bold text-blue-200 block">400G • PUR BLÉ DUR</span>
            </div>
          </div>
        </div>
      );

    case 'p8': // Huile de Cuisson Végétale Crisol (Transparent plastic bottle, light oil)
      return (
        <div id={`svg-p8`} className={`${baseClass} bg-linear-to-b from-stone-50 to-stone-100 p-4`}>
          {/* Bottle neck & green cap */}
          <div className="relative w-[50%] h-[95%] flex flex-col items-center">
            {/* Green cap */}
            <div className="w-6 h-4 bg-green-600 rounded-t-sm shadow-xs border border-green-700 z-20 shrink-0" />
            <div className="w-4 h-6 bg-stone-100/90 border-x-2 border-stone-200/50 z-15 shrink-0" />
            
            {/* Main bottle body containing golden oil */}
            <div className="relative w-full flex-1 bg-linear-to-r from-yellow-300/80 via-yellow-200/70 to-yellow-300/80 rounded-t-2xl rounded-b-xl border-2 border-yellow-400/40 shadow-md flex flex-col items-center justify-center p-2.5 overflow-hidden">
              {/* Reflection Highlight lines */}
              <div className="absolute top-0 bottom-0 left-2 w-1.5 bg-white opacity-40 blur-xs" />
              
              {/* Label */}
              <div className="z-10 w-full bg-linear-to-b from-yellow-400 to-amber-500 rounded-lg p-2 text-center border border-white/60 shadow-xs space-y-1">
                <span className="text-[12px] font-sans font-black text-green-900 block leading-none uppercase tracking-wide">CRISOL</span>
                <div className="bg-white text-green-900 font-sans font-black text-[6px] py-0.5 px-1 rounded-sm block leading-none uppercase tracking-widest mx-auto max-w-[85%]">
                  HUILE VÉGÉTALE
                </div>
                <span className="text-[5px] font-sans font-bold text-green-950 block leading-none opacity-90">SANS CHOLESTÉROL</span>
              </div>

              {/* Bottom Volume Info */}
              <div className="absolute bottom-2 inset-x-0 text-center">
                <span className="text-[10px] font-sans font-black text-amber-900 block">3 LITRES</span>
              </div>
            </div>
          </div>
        </div>
      );

    case 'p9': // Huile de Palme Raffinée Crisol (Aceite de Palma, orange golden oil)
      return (
        <div id={`svg-p9`} className={`${baseClass} bg-linear-to-b from-stone-50 to-stone-100 p-4`}>
          <div className="relative w-[50%] h-[95%] flex flex-col items-center">
            {/* Yellow cap */}
            <div className="w-6 h-4 bg-yellow-500 rounded-t-sm shadow-xs border border-yellow-600 z-20 shrink-0" />
            <div className="w-4 h-6 bg-stone-100/90 border-x-2 border-stone-200/50 z-15 shrink-0" />
            
            {/* Main bottle containing amber orange oil */}
            <div className="relative w-full flex-1 bg-linear-to-r from-amber-500/80 via-yellow-400/70 to-amber-500/80 rounded-t-2xl rounded-b-xl border-2 border-amber-400/40 shadow-md flex flex-col items-center justify-center p-2.5 overflow-hidden">
              {/* Highlight lines */}
              <div className="absolute top-0 bottom-0 left-2 w-1.5 bg-white opacity-35 blur-xs" />
              
              {/* Label */}
              <div className="z-10 w-full bg-linear-to-b from-green-700 to-green-800 text-white rounded-lg p-2 text-center border border-white/60 shadow-xs space-y-1">
                <span className="text-[12px] font-sans font-black text-yellow-400 block leading-none uppercase tracking-wide">CRISOL</span>
                <div className="bg-yellow-400 text-green-900 font-sans font-black text-[6px] py-0.5 px-1 rounded-sm block leading-none uppercase tracking-widest mx-auto max-w-[85%]">
                  ACEITE DE PALMA
                </div>
                {/* Palm tree vector */}
                <svg className="w-4 h-4 mx-auto text-yellow-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v18M12 3c-2 4-5 4-5 8s3 4 5 8M12 3c2 4 5 4 5 8s-3 4-5 8" />
                </svg>
              </div>

              {/* Bottom Volume Info */}
              <div className="absolute bottom-2 inset-x-0 text-center">
                <span className="text-[10px] font-sans font-black text-amber-950 block">3 LITRES</span>
              </div>
            </div>
          </div>
        </div>
      );

    case 'p10': // Lait Concentré Alaska (Metal can white and red)
      return (
        <div id={`svg-p10`} className={`${baseClass} bg-linear-to-b from-slate-200 to-slate-300 p-4`}>
          {/* Can Silhouette */}
          <div className="relative w-[60%] h-[80%] bg-linear-to-r from-gray-300 via-gray-100 to-gray-400 rounded-t-[0.4rem] rounded-b-[0.4rem] border border-gray-400 shadow-md flex flex-col items-center overflow-hidden">
            {/* Metallic ridges top and bottom */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-linear-to-r from-gray-400 via-white to-gray-500 border-b border-gray-400" />
            <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-linear-to-r from-gray-400 via-white to-gray-500 border-t border-gray-400" />
            
            {/* White Label in the middle */}
            <div className="absolute top-3 bottom-3 left-0 right-0 bg-white border-y border-gray-300 flex flex-col items-center justify-between py-2">
              {/* Red Stripes top & bottom of label */}
              <div className="absolute top-1 left-0 right-0 h-1 bg-red-600" />
              <div className="absolute bottom-1 left-0 right-0 h-1 bg-red-600" />
              
              {/* Alaska Boy Logo Circle */}
              <div className="z-10 w-9 h-9 rounded-full bg-blue-700 border border-blue-800 shadow-xs flex items-center justify-center overflow-hidden">
                {/* SVG cartoon face representer */}
                <div className="relative w-7 h-7 bg-amber-100 rounded-full flex flex-col items-center justify-center mt-1">
                  {/* Sailor striped hat */}
                  <div className="absolute -top-1 w-5 h-2 bg-white rounded-xs border border-gray-300 flex justify-between px-0.5">
                    <div className="w-[1px] h-full bg-red-500" />
                    <div className="w-[1px] h-full bg-red-500" />
                    <div className="w-[1px] h-full bg-red-500" />
                  </div>
                  <div className="w-1.5 h-1.5 bg-blue-700 rounded-full mt-2" />
                </div>
              </div>

              {/* ALASKA branding */}
              <div className="z-10 text-center -space-y-0.5">
                <span className="bg-red-600 text-white font-sans font-black text-[12px] px-3.5 py-0.5 rounded-xs tracking-wider block shadow-xs uppercase">
                  ALASKA
                </span>
                <span className="text-[6.5px] font-sans font-extrabold text-blue-900 block tracking-widest mt-0.5">EVAPORATED MILK</span>
              </div>
            </div>
          </div>
        </div>
      );

    case 'p11': // Lait Entier Liquide Gloria (Gloria Milk bottle white/red)
      return (
        <div id={`svg-p11`} className={`${baseClass} bg-linear-to-b from-stone-50 to-stone-100 p-4`}>
          {/* Gloria tall white plastic bottle */}
          <div className="relative w-[50%] h-[95%] flex flex-col items-center">
            {/* Blue cap */}
            <div className="w-7 h-3 bg-red-600 rounded-t-md shadow-xs border border-red-700 z-20 shrink-0" />
            <div className="w-5 h-6 bg-white border-x-2 border-stone-200 z-15 shrink-0" />
            
            {/* Bottle body */}
            <div className="relative w-full flex-1 bg-white rounded-t-2xl rounded-b-lg border border-stone-200 shadow-md flex flex-col items-center justify-between py-5 overflow-hidden">
              {/* Curved Red Bottom Graphic */}
              <div className="absolute bottom-0 inset-x-0 h-[45%] bg-red-600 flex flex-col items-center justify-center p-2 border-t-2 border-white" />
              
              {/* Upper brand details */}
              <div className="z-10 text-center">
                <span className="text-[9px] font-sans font-extrabold text-red-600 block leading-none">LAIT ENTIER</span>
              </div>

              {/* Lower GLORIA logo */}
              <div className="z-10 text-center space-y-0.5 mb-1.5">
                <h5 className="font-sans font-black text-lg text-white leading-none tracking-widest">GLORIA</h5>
                <span className="text-[6.5px] font-sans font-bold text-yellow-300 block tracking-widest">FRESH WHOLE MILK</span>
                <span className="text-[5.5px] font-mono text-white/80 block leading-none">1 LITRE</span>
              </div>
            </div>
          </div>
        </div>
      );

    case 'p12': // Farine de Blé Enrichie Bongu (Paper sack 10kg)
      return (
        <div id={`svg-p12`} className={`${baseClass} bg-linear-to-b from-amber-50/30 to-amber-100/50 p-4`}>
          {/* Paper flour sack */}
          <div className="relative w-[70%] h-[85%] bg-amber-50 rounded-b-[1.5rem] rounded-t-[0.8rem] border border-amber-200 shadow-md flex flex-col items-center justify-between py-5 px-3 overflow-hidden">
            {/* Top crimped seal */}
            <div className="absolute top-0 left-0 right-0 h-2 bg-linear-to-r from-amber-200 to-amber-300 border-b border-amber-400" />
            
            {/* Golden Crown logo */}
            <div className="z-10 flex flex-col items-center mt-2">
              <svg className="w-6 h-6 text-yellow-500 animate-bounce" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
              </svg>
            </div>

            {/* Red BONGU oval */}
            <div className="z-10 w-full flex flex-col items-center my-1">
              <div className="bg-red-600 text-white font-sans font-black text-sm px-4 py-1 rounded-full border border-white shadow-xs tracking-wider">
                BONGU
              </div>
              <div className="bg-amber-900/10 text-red-700 font-sans font-black text-[9px] px-2.5 py-0.5 mt-1 rounded-sm tracking-widest uppercase">
                FARINE DE BLÉ
              </div>
            </div>

            {/* Bottom weight details */}
            <div className="z-10 text-center mb-1 bg-amber-900 text-white px-2 py-0.5 rounded-sm">
              <span className="text-[10px] font-sans font-extrabold block">10 KG</span>
            </div>
          </div>
        </div>
      );

    case 'p13': // Sucre Blanc Central Romana
      return (
        <div id={`svg-p13`} className={`${baseClass} bg-linear-to-b from-stone-100 to-stone-200 p-4`}>
          {/* White woven sack with green stripes */}
          <div className="relative w-[70%] h-[85%] bg-white rounded-b-[2rem] rounded-t-[1rem] border-2 border-stone-300 shadow-md flex flex-col items-center justify-between py-5 px-3 overflow-hidden">
            {/* Left and Right vertical green stripes */}
            <div className="absolute inset-y-0 left-3 w-1.5 bg-green-700 opacity-80" />
            <div className="absolute inset-y-0 right-3 w-1.5 bg-green-700 opacity-80" />

            {/* Sugar Cane Icon */}
            <div className="z-10 flex flex-col items-center mt-3">
              <svg className="w-5 h-5 text-green-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>

            {/* Branding Central Romana */}
            <div className="z-10 text-center space-y-1">
              <span className="text-[10px] font-sans font-extrabold text-gray-400 block tracking-wider leading-none">AZÚCAR</span>
              <span className="text-[12px] font-sans font-black text-green-800 block leading-none tracking-tight">CENTRAL ROMANA</span>
              <span className="text-[7.5px] font-sans font-bold text-gray-500 block tracking-widest">SUCRE BLANC RAFFINÉ</span>
            </div>

            {/* Weight */}
            <div className="z-10 text-center mb-1">
              <span className="text-[11px] font-sans font-extrabold text-green-800 block">10 KG</span>
            </div>
          </div>
        </div>
      );

    case 'p14': // Sucre Roux Premium Rebe
      return (
        <div id={`svg-p14`} className={`${baseClass} bg-linear-to-b from-stone-100 to-stone-200 p-4`}>
          {/* Transparent sachet showing brown sugar */}
          <div className="relative w-[65%] h-[90%] bg-stone-50 rounded-2xl border-2 border-stone-300 shadow-md flex flex-col items-center justify-between p-3.5 overflow-hidden">
            {/* Rebe blue bubble text */}
            <div className="z-10 text-center mt-2">
              <span className="bg-sky-500 text-white font-sans font-black text-xs px-3 py-1 rounded-full shadow-xs tracking-wider block uppercase">
                REBE
              </span>
            </div>

            {/* Brown sugar background texture cutout */}
            <div className="z-10 w-[90%] h-[40%] bg-amber-900/10 rounded-lg border border-amber-800/10 flex flex-wrap gap-0.5 p-2.5 content-start justify-center overflow-hidden bg-[radial-gradient(#92400e_1.5px,transparent_1.5px)] [background-size:6px_6px] opacity-90 shadow-inner">
              {/* Draw some brown lumps or dots */}
            </div>

            {/* Bottom details */}
            <div className="z-10 text-center mb-2">
              <span className="text-[10px] font-sans font-extrabold text-amber-900 block leading-none">SUCRE ROUX PREMIUM</span>
              <span className="text-[7.5px] font-sans font-bold text-gray-400 block tracking-widest mt-1">NET WT. 5 KG / 11 LBS</span>
            </div>
          </div>
        </div>
      );

    case 'p15': // Pâte de Tomate Bongu Double Concentré (Short green can)
      return (
        <div id={`svg-p15`} className={`${baseClass} bg-linear-to-b from-slate-200 to-slate-300 p-4`}>
          {/* Can */}
          <div className="relative w-[65%] h-[75%] bg-linear-to-r from-gray-300 via-gray-100 to-gray-400 rounded-t-[0.4rem] rounded-b-[0.4rem] border border-gray-400 shadow-md flex flex-col items-center overflow-hidden">
            {/* Ridge details */}
            <div className="absolute top-0 inset-x-0 h-1 bg-white opacity-60" />
            
            {/* Red plastic lid overlay */}
            <div className="absolute top-0 inset-x-0 h-2 bg-red-600 border-b border-red-700 shadow-xs" />
            
            {/* Green label */}
            <div className="absolute top-3 bottom-3 inset-x-0 bg-green-800 border-y border-green-900 flex flex-col items-center justify-between py-1 px-1.5">
              {/* Tomato image drawing */}
              <div className="z-10 flex gap-0.5 my-1.5">
                <div className="w-4 h-4 bg-red-600 rounded-full border border-red-700 relative shadow-xs shrink-0">
                  <div className="absolute -top-0.5 left-1.5 w-1 h-1.5 bg-green-600 rounded-full" />
                </div>
                <div className="w-4 h-4 bg-red-600 rounded-full border border-red-700 relative shadow-xs shrink-0 transform translate-y-0.5">
                  <div className="absolute -top-0.5 left-1.5 w-1 h-1.5 bg-green-600 rounded-full" />
                </div>
              </div>

              {/* BONGU brand */}
              <div className="z-10 text-center space-y-0.5">
                <span className="bg-red-600 text-white font-sans font-black text-[10px] px-2.5 py-0.5 rounded-sm block leading-none">
                  BONGU
                </span>
                <span className="text-[6px] font-sans font-extrabold text-white block tracking-widest">Pâte de Tomate</span>
                <span className="text-[5px] font-mono text-yellow-300 block leading-none">DOUBLE CONCENTRÉ • 200G</span>
              </div>
            </div>
          </div>
        </div>
      );

    case 'p16': // Saumon en Morceaux Bongu (Flat canned salmon)
      return (
        <div id={`svg-p16`} className={`${baseClass} bg-linear-to-b from-slate-200 to-slate-300 p-4`}>
          {/* Flat tin can silhouette */}
          <div className="relative w-[75%] h-[60%] bg-linear-to-r from-gray-300 via-gray-100 to-gray-400 rounded-t-[0.8rem] rounded-b-[0.8rem] border border-gray-400 shadow-md flex flex-col items-center overflow-hidden">
            {/* Metallic grooves */}
            <div className="absolute top-0 inset-x-0 h-1 bg-white opacity-60" />
            
            {/* Label wrapper */}
            <div className="absolute top-2 bottom-2 inset-x-0 bg-white border-y border-gray-300 flex items-center justify-between px-3">
              {/* Salmon pink details on label */}
              <div className="flex flex-col">
                <span className="text-[10px] font-sans font-black text-red-600 leading-none">BONGU</span>
                <span className="text-[8px] font-sans font-bold text-blue-900 leading-none tracking-tight">SAUMON</span>
                <span className="text-[5px] font-mono text-gray-400 leading-none mt-1">MORCEAUX DANS SON JUS</span>
              </div>

              {/* Salmon slice vector */}
              <div className="w-8 h-8 rounded-full bg-linear-to-tr from-rose-400 to-orange-400 border border-rose-500/30 flex items-center justify-center shadow-xs">
                {/* Spiral lines representing salmon flesh pattern */}
                <div className="w-5 h-5 rounded-full border border-white/40 border-dashed" />
              </div>
            </div>
          </div>
        </div>
      );

    case 'p17': // Plateau d'Œufs Frais (Eggs tray 5x6 gray card with yellow circles)
      return (
        <div id={`svg-p17`} className={`${baseClass} bg-linear-to-b from-stone-100 to-stone-200 p-4`}>
          {/* Egg tray cardboard container */}
          <div className="relative w-[85%] h-[85%] bg-stone-300 rounded-xl border border-stone-400 shadow-md p-2.5 flex flex-col justify-between">
            {/* Textured indentations grid 5 columns x 6 rows */}
            <div className="grid grid-cols-5 gap-2.5 h-full">
              {Array.from({ length: 30 }).map((_, i) => (
                <div key={i} className="relative aspect-square rounded-full bg-stone-400/50 shadow-inner flex items-center justify-center">
                  {/* Egg representation */}
                  <div className="w-[85%] h-[95%] bg-linear-to-b from-amber-100 via-amber-200 to-amber-300 rounded-[50%_50%_50%_50%/_60%_60%_40%_40%] shadow-md transform rotate-12" />
                </div>
              ))}
            </div>
          </div>
        </div>
      );

    case 'p18': // Céréales Corn Flakes Hyde Park (Red cereal box)
      return (
        <div id={`svg-p18`} className={`${baseClass} bg-linear-to-b from-orange-50 to-orange-100 p-4`}>
          {/* Cereal box shape */}
          <div className="relative w-[65%] h-[90%] bg-red-600 rounded-lg border-2 border-red-700 shadow-md flex flex-col items-center justify-between p-3.5 overflow-hidden">
            {/* Hyde Park header banner */}
            <div className="z-10 w-full text-center bg-amber-950 text-white py-0.5 rounded-xs border border-amber-900 shadow-xs">
              <span className="text-[8px] font-serif font-bold tracking-widest block leading-none">HYDE PARK</span>
            </div>

            {/* Giant CORN FLAKES text */}
            <div className="z-10 text-center -space-y-0.5">
              <h4 className="font-sans font-black text-xl text-yellow-300 drop-shadow-[0_2px_0_rgba(0,0,0,0.8)] uppercase leading-none tracking-tight">CORN</h4>
              <h4 className="font-sans font-black text-xl text-yellow-300 drop-shadow-[0_2px_0_rgba(0,0,0,0.8)] uppercase leading-none tracking-tight">FLAKES</h4>
            </div>

            {/* Bowl drawing representation */}
            <div className="z-10 w-[85%] h-[30%] bg-white rounded-b-full border border-gray-300 shadow-xs relative flex items-center justify-center overflow-hidden">
              <div className="absolute top-0 inset-x-0 h-4 bg-yellow-400/90 flex flex-wrap gap-0.5 p-0.5 overflow-hidden">
                {/* Yellow cereal flakes representation */}
                <div className="w-1.5 h-1 bg-amber-500 rounded-sm shrink-0" />
                <div className="w-1.5 h-1 bg-amber-500 rounded-sm shrink-0" />
                <div className="w-1.5 h-1 bg-amber-500 rounded-sm shrink-0" />
                <div className="w-1.5 h-1 bg-amber-500 rounded-sm shrink-0" />
                <div className="w-1.5 h-1 bg-amber-500 rounded-sm shrink-0" />
              </div>
              <div className="w-3 h-3 bg-red-600 rounded-full absolute top-1.5" /> {/* Strawberry representer */}
            </div>

            {/* Weight */}
            <div className="z-10 text-center">
              <span className="text-[8px] font-sans font-bold text-white block opacity-90">NET WT. 500G</span>
            </div>
          </div>
        </div>
      );

    case 'p19': // Boisson à l'Orange Brizz (Transparent bottle with orange drink)
      return (
        <div id={`svg-p19`} className={`${baseClass} bg-linear-to-b from-stone-50 to-stone-100 p-4`}>
          <div className="relative w-[45%] h-[95%] flex flex-col items-center">
            {/* Blue cap */}
            <div className="w-5 h-3 bg-blue-700 rounded-t-sm shadow-xs border border-blue-800 z-20 shrink-0" />
            <div className="w-3 h-5 bg-stone-100/90 border-x z-15 shrink-0" />
            
            {/* Bottle body with bright orange liquid */}
            <div className="relative w-full flex-1 bg-linear-to-r from-orange-500 via-orange-400 to-orange-500 rounded-t-xl rounded-b-md border border-orange-400 shadow-md flex flex-col items-center justify-center p-2 overflow-hidden">
              {/* Highlight lines */}
              <div className="absolute top-0 bottom-0 left-1.5 w-1 bg-white opacity-40 blur-xs" />
              
              {/* Label */}
              <div className="z-10 w-full bg-orange-600 rounded-xs p-1 text-center border-y border-white shadow-xs">
                <span className="font-serif italic font-black text-xs text-white block leading-none">Brizz</span>
                <span className="text-[5.5px] font-sans font-bold text-yellow-300 block leading-none tracking-widest mt-0.5">ORANGE DRINK</span>
              </div>

              {/* Bottom Volume Info */}
              <div className="absolute bottom-1.5 inset-x-0 text-center">
                <span className="text-[7.5px] font-mono text-orange-950 font-bold block leading-none">50 CL</span>
              </div>
            </div>
          </div>
        </div>
      );

    case 'p20': // Farine de Blé Bongu 50kg (Massive sack)
      return (
        <div id={`svg-p20`} className={`${baseClass} bg-linear-to-b from-slate-100 to-slate-200 p-4`}>
          {/* Huge woven sack */}
          <div className="relative w-[75%] h-[90%] bg-amber-50 rounded-b-[2.5rem] rounded-t-[1.2rem] border-2 border-dashed border-gray-300 shadow-lg flex flex-col items-center justify-between py-6 px-3.5 overflow-hidden">
            <div className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:8px_8px]" />
            <div className="absolute top-0 inset-x-0 h-2 bg-red-600 border-b border-white" />
            
            {/* Crown logo */}
            <div className="z-10 flex flex-col items-center mt-1">
              <svg className="w-7 h-7 text-yellow-500 animate-pulse" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
              </svg>
            </div>

            {/* Red BONGU oval */}
            <div className="z-10 w-full flex flex-col items-center my-1">
              <div className="bg-red-600 text-white font-sans font-black text-base px-5 py-2 rounded-full border-2 border-white shadow-sm tracking-wider scale-110">
                BONGU
              </div>
              <div className="bg-amber-900/10 text-red-700 font-sans font-black text-[11px] px-3.5 py-1 mt-1 rounded-sm tracking-widest uppercase">
                FARINE DE BLÉ
              </div>
            </div>

            {/* Bottom details */}
            <div className="z-10 text-center mb-1">
              <span className="text-sm font-sans font-black text-blue-900 block leading-none">50 KG</span>
              <span className="text-[7.5px] font-sans font-bold text-gray-400 block tracking-widest uppercase">NET WT. 110 LBS</span>
            </div>
          </div>
        </div>
      );

    case 'p21': // Rhum Barbancourt Réserve Spéciale (Elegant bottle in amber dark brown)
      return (
        <div id={`svg-p21`} className={`${baseClass} bg-linear-to-b from-stone-100 to-stone-200 p-4`}>
          {/* Barbancourt bottle silhouette */}
          <div className="relative w-[45%] h-[95%] flex flex-col items-center">
            {/* Neck gold seal */}
            <div className="w-4 h-6 bg-yellow-600 rounded-t-sm shadow-xs border border-yellow-700 z-20 shrink-0" />
            <div className="w-3 h-10 bg-linear-to-b from-amber-950 to-amber-900 border-x z-15 shrink-0" />
            
            {/* Amber glass bottle body */}
            <div className="relative w-full flex-1 bg-linear-to-b from-amber-950 via-amber-900 to-stone-950 rounded-t-2xl rounded-b-md border border-amber-900 shadow-md flex flex-col items-center justify-center p-2.5 overflow-hidden">
              {/* Gold glass reflections */}
              <div className="absolute top-0 bottom-0 left-2 w-1 bg-white opacity-20 blur-xs" />
              
              {/* White Label */}
              <div className="z-10 w-full bg-amber-50 rounded-xs p-2 text-center border border-yellow-700/30 shadow-xs space-y-1">
                <span className="text-[5px] font-sans font-extrabold text-blue-900 tracking-wider block leading-none">RÉSERVE SPÉCIALE</span>
                
                <h5 className="font-serif italic font-extrabold text-[11px] text-red-700 leading-none">Rhum Barbancourt</h5>
                
                {/* Blue star logo */}
                <div className="w-3 h-3 bg-blue-900 rounded-full flex items-center justify-center mx-auto text-[5px] text-white leading-none font-bold">
                  ★
                </div>
                
                <span className="text-[5.5px] font-mono text-gray-500 font-bold block leading-none">HAÏTI • 1862</span>
              </div>

              {/* Bottom detail overlay */}
              <div className="absolute bottom-2 inset-x-0 text-center">
                <span className="text-[7px] font-sans font-extrabold text-yellow-600 block">8 ANS D'ÂGE</span>
              </div>
            </div>
          </div>
        </div>
      );

    case 'p22': // Alberto Bulgur Wheat
      return (
        <div id={`svg-p22`} className={`${baseClass} bg-linear-to-b from-stone-50 to-stone-100 p-4`}>
          <div className="relative w-[65%] h-[85%] bg-stone-50 rounded-b-[2rem] rounded-t-[1rem] border-2 border-stone-200 shadow-md flex flex-col items-center justify-between py-5 px-3">
            <div className="absolute top-0 inset-x-0 h-2 bg-red-600 border-b border-white" />
            
            <div className="z-10 text-center mt-2 bg-red-600 text-white font-sans font-black text-xs px-3.5 py-0.5 rounded-sm tracking-wider shadow-xs uppercase">
              ALBERTO
            </div>

            <div className="z-10 text-center space-y-1">
              <span className="text-[12px] font-sans font-black text-blue-900 block leading-none">BULGUR WHEAT</span>
              <span className="text-[7.5px] font-sans font-bold text-gray-400 block tracking-widest">A-1 PREMIUM QUALITY</span>
            </div>

            <div className="z-10 text-center mb-1 bg-blue-900 text-white px-2 py-0.5 rounded-sm">
              <span className="text-[10px] font-sans font-extrabold block">22.6 KG</span>
            </div>
          </div>
        </div>
      );

    case 'p23': // Ketchup La Famosa
      return (
        <div id={`svg-p23`} className={`${baseClass} bg-linear-to-b from-red-50 to-red-100 p-4`}>
          <div className="relative w-[65%] h-[85%] bg-green-700 rounded-lg border-2 border-green-800 shadow-md flex flex-col items-center justify-between p-3.5 overflow-hidden">
            {/* Red header */}
            <div className="z-10 w-full text-center bg-red-600 text-white py-1 rounded-sm border border-red-500 shadow-xs">
              <span className="text-[9px] font-sans font-black tracking-widest block leading-none">LA FAMOSA</span>
            </div>

            {/* Giant Tomato illustration */}
            <div className="z-10 w-12 h-12 bg-red-600 rounded-full border border-red-700 relative shadow-xs shrink-0 flex items-center justify-center">
              <div className="absolute -top-1 w-2.5 h-3 bg-green-600 rounded-full" />
              <span className="text-[6px] font-sans font-black text-white leading-none">KÉCHUP</span>
            </div>

            <div className="z-10 text-center mb-1">
              <span className="text-[9px] font-sans font-extrabold text-white block">SAUCE TOMATE</span>
            </div>
          </div>
        </div>
      );

    case 'p24': // Mega Brand American Rice
      return (
        <div id={`svg-p24`} className={`${baseClass} bg-linear-to-b from-blue-50 to-blue-100 p-4`}>
          <div className="relative w-[70%] h-[85%] bg-white rounded-b-[2rem] rounded-t-[1rem] border-2 border-blue-400 shadow-md flex flex-col items-center justify-between py-5 px-3 overflow-hidden">
            {/* Top red header */}
            <div className="absolute top-0 inset-x-0 h-3 bg-red-600 border-b border-white" />

            <div className="z-10 flex flex-col items-center mt-3">
              {/* Mega logo circular badge */}
              <div className="w-9 h-9 rounded-full bg-blue-900 border border-white flex items-center justify-center text-white text-[9px] font-sans font-black shadow-xs">
                MEGA
              </div>
            </div>

            <div className="z-10 text-center space-y-1 my-1.5">
              <span className="text-xs font-sans font-black text-red-600 block tracking-wider leading-none">MEGA BRAND</span>
              <span className="text-[7.5px] font-sans font-bold text-gray-500 block tracking-widest leading-none">EXTRA FANCY LONG GRAIN RICE</span>
            </div>

            <div className="z-10 text-center mb-1">
              <span className="text-[11px] font-sans font-extrabold text-blue-900 block">25 KG</span>
            </div>
          </div>
        </div>
      );

    case 'p25': // Spaghetti Victori (Blue/red packaging)
      return (
        <div id={`svg-p25`} className={`${baseClass} bg-linear-to-b from-red-50 to-blue-50 p-4`}>
          <div className="relative w-[90%] h-[55%] bg-blue-800 rounded-md border-2 border-blue-950 shadow-md flex items-center justify-between p-3.5 overflow-hidden">
            {/* Diagonal red slash */}
            <div className="absolute inset-y-0 left-0 w-8 bg-red-600 transform -skew-x-12" />
            
            <div className="z-10 flex flex-col pl-4">
              <span className="font-serif italic font-black text-[15px] text-white leading-none">Victori</span>
              <span className="text-[7px] font-sans font-bold uppercase text-yellow-400 tracking-widest mt-1">SPAGHETTI</span>
            </div>

            <div className="z-10 w-[40%] h-[60%] bg-linear-to-r from-yellow-300 to-yellow-100 opacity-80 rounded-md border border-white/20 shadow-inner flex flex-col gap-0.5 justify-center px-2 py-1">
              <div className="h-[2px] bg-amber-400/60 w-full" />
              <div className="h-[2px] bg-amber-400/60 w-full" />
              <div className="h-[2px] bg-amber-400/60 w-full" />
            </div>

            <div className="z-10 text-right pr-4">
              <span className="text-[8px] font-mono font-bold text-white block leading-none">400G</span>
            </div>
          </div>
        </div>
      );

    case 'b1': // Panier Essentiel
      return (
        <div id={`svg-b1`} className={`${baseClass} bg-linear-to-b from-stone-50 to-stone-100 p-0`}>
          <img 
            src={regeneratedBasket1} 
            alt={alt || "Panier Essentiel"} 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
      );

    case 'b2': // Panier Famille
      return (
        <div id={`svg-b2`} className={`${baseClass} bg-linear-to-b from-stone-50 to-stone-100 p-4`}>
          <div className="relative w-[90%] h-[85%] bg-amber-200/40 rounded-2xl border-4 border-amber-800/40 shadow-md flex flex-col justify-between p-4 overflow-hidden">
            <div className="absolute inset-x-0 top-1/4 h-[2px] bg-amber-800/20" />
            <div className="absolute inset-x-0 top-2/4 h-[2px] bg-amber-800/20" />
            <div className="absolute inset-x-0 top-3/4 h-[2px] bg-amber-800/20" />

            {/* Food pile representation */}
            <div className="z-10 flex-1 flex gap-2 items-end justify-center pb-2 flex-wrap">
              {/* Mini Riz Anita p2 */}
              <div className="w-9 h-14 bg-yellow-100 rounded-md border border-amber-300 shadow-xs flex flex-col items-center justify-center p-0.5 text-[5px] text-center rotate-6">
                <span className="font-serif italic font-extrabold text-red-600 scale-90">Anita</span>
                <span className="text-[4px] font-sans font-bold text-gray-500 uppercase">RIZ</span>
              </div>
              {/* Mini Eggs Tray p17 */}
              <div className="w-10 h-8 bg-stone-300 rounded-sm border border-stone-400 p-0.5 flex gap-0.5 justify-center">
                <div className="w-2.5 h-2.5 bg-amber-200 rounded-full shadow-xs" />
                <div className="w-2.5 h-2.5 bg-amber-200 rounded-full shadow-xs" />
                <div className="w-2.5 h-2.5 bg-amber-200 rounded-full shadow-xs" />
              </div>
              {/* Mini Lait Alaska p10 */}
              <div className="w-7 h-10 bg-gray-200 rounded-xs border border-gray-400 shadow-xs flex flex-col items-center justify-center text-[4px]">
                <div className="w-full bg-red-600 text-white scale-75 text-center leading-none">ALASKA</div>
              </div>
              {/* Mini Spaghetti d'Or p5 */}
              <div className="w-12 h-6 bg-green-700 rounded-sm border border-green-950 shadow-xs flex items-center justify-center text-[4px] text-white rotate-12">
                <span className="scale-75 uppercase">PÂTES D'OR</span>
              </div>
            </div>

            <div className="z-10 bg-amber-900 text-white font-sans font-black text-[10px] py-1 px-4 rounded-xl text-center shadow-xs uppercase tracking-widest border border-amber-950">
              PANIER FAMILLE
            </div>
          </div>
        </div>
      );

    case 'b3': // Panier Famille Plus
      return (
        <div id={`svg-b3`} className={`${baseClass} bg-linear-to-b from-stone-50 to-stone-100 p-4`}>
          <div className="relative w-[90%] h-[85%] bg-amber-200/50 rounded-2xl border-4 border-amber-800/40 shadow-lg flex flex-col justify-between p-4 overflow-hidden">
            <div className="absolute inset-x-0 top-1/4 h-[2px] bg-amber-800/20" />
            <div className="absolute inset-x-0 top-2/4 h-[2px] bg-amber-800/20" />
            <div className="absolute inset-x-0 top-3/4 h-[2px] bg-amber-800/20" />

            {/* Rich items list representation */}
            <div className="z-10 flex-1 flex gap-1.5 items-end justify-center pb-2 flex-wrap">
              {/* Mini Riz Bongu p1 */}
              <div className="w-8 h-12 bg-white rounded-md border border-gray-300 flex flex-col items-center justify-center p-0.5 text-[4px] rotate-6">
                <span className="bg-red-600 text-white px-0.5 rounded-sm">BONGU</span>
              </div>
              {/* Mini Pois Pinto Louise p4 */}
              <div className="w-8 h-12 bg-neutral-100 rounded-md border border-neutral-300 flex flex-col items-center justify-center p-0.5 text-[4px] -rotate-12">
                <span className="text-red-700 font-bold">PINTO</span>
              </div>
              {/* Mini Saumon p16 */}
              <div className="w-8 h-7 bg-gray-200 rounded-xs border border-gray-400 flex flex-col items-center justify-center text-[4px] translate-y-0.5">
                <span className="text-[3px] bg-blue-900 text-white px-0.5 rounded-xs scale-90">SAUMON</span>
              </div>
              {/* Mini Corn Flakes p18 */}
              <div className="w-7 h-11 bg-red-600 rounded-xs border border-red-700 flex flex-col items-center justify-center text-[3px] text-white rotate-12">
                <span className="font-black scale-75 text-yellow-300">CORN</span>
              </div>
            </div>

            <div className="z-10 bg-brand-orange text-white font-sans font-black text-[10px] py-1 px-4 rounded-xl text-center shadow-xs uppercase tracking-widest border border-orange-600">
              PANIER FAMILLE PLUS
            </div>
          </div>
        </div>
      );

    case 'b4': // Panier Complet Soul
      return (
        <div id={`svg-b4`} className={`${baseClass} bg-linear-to-b from-stone-50 to-stone-100 p-4`}>
          <div className="relative w-[90%] h-[85%] bg-amber-300/30 rounded-2xl border-4 border-amber-800/50 shadow-xl flex flex-col justify-between p-4 overflow-hidden">
            {/* Woven pattern representing a high-end wicker basket */}
            <div className="absolute inset-0 opacity-[0.05] bg-[linear-gradient(45deg,#000_25%,transparent_25%,transparent_75%,#000_75%,#000),linear-gradient(45deg,#000_25%,transparent_25%,transparent_75%,#000_75%,#000)] [background-size:20px_20px] [background-position:0_0,10px_10px]" />
            <div className="absolute inset-x-0 bottom-0 h-1/3 bg-amber-900/10 border-t-2 border-amber-800/30" />

            {/* Overflowing food pile */}
            <div className="z-10 flex-1 flex gap-1 items-end justify-center pb-2 flex-wrap max-h-[65%] overflow-hidden">
              <div className="w-8 h-12 bg-white rounded-md border border-gray-300 flex flex-col items-center justify-center p-0.5 text-[4px] rotate-6">
                <span className="bg-red-600 text-white px-0.5 rounded-sm">BONGU</span>
              </div>
              <div className="w-8 h-12 bg-yellow-100 rounded-md border border-amber-300 flex flex-col items-center justify-center p-0.5 text-[4px] -rotate-12">
                <span className="font-serif italic text-red-600">Anita</span>
              </div>
              <div className="w-7 h-10 bg-yellow-200 rounded-md border border-yellow-300 flex flex-col items-center justify-center text-[4px]">
                <span className="text-green-800 font-bold scale-75">CRISOL</span>
              </div>
              <div className="w-8 h-6 bg-blue-900 rounded-sm border border-blue-950 flex items-center justify-center text-[3px] text-white rotate-12">
                <span className="scale-75">ELISA</span>
              </div>
              <div className="w-6 h-9 bg-orange-500 rounded-md border border-orange-600 flex flex-col items-center justify-center text-[3px] text-white">
                <span className="font-bold scale-75">BRIZZ</span>
              </div>
              <div className="w-7 h-6 bg-red-600 rounded-xs border border-red-700 flex flex-col items-center justify-center text-[3px] text-white -rotate-6">
                <span className="scale-75 text-yellow-300">TOMATE</span>
              </div>
            </div>

            <div className="z-10 bg-brand-green text-white font-sans font-black text-[10px] py-1.5 px-4 rounded-xl text-center shadow-md uppercase tracking-widest border border-green-700">
              PANIER COMPLET SOUL
            </div>
          </div>
        </div>
      );

    default: // Custom composite for unmapped items
      return (
        <div id={`svg-custom-${productId}`} className={`${baseClass} bg-linear-to-b from-gray-50 to-gray-100 p-4`}>
          <div className="relative w-[65%] h-[85%] bg-white rounded-2xl border border-gray-200 shadow-md flex flex-col items-center justify-center p-4">
            <svg className="w-10 h-10 text-brand-green/35 animate-pulse mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
            <span className="text-[10px] font-sans font-extrabold text-gray-400 uppercase tracking-wider text-center">{alt || 'PRODUIT'}</span>
          </div>
        </div>
      );
  }
}

