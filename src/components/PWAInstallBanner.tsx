import React, { useState, useEffect } from 'react';
import { Download, Share2, PlusSquare, X, Smartphone, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface PWAInstallBannerProps {
  currentLang: 'fr' | 'ht' | 'en';
}

export default function PWAInstallBanner({ currentLang }: PWAInstallBannerProps) {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // 1. Detect if already running in standalone mode (as installed app)
    const checkStandalone = () => {
      const isMapStandalone = window.matchMedia('(display-mode: standalone)').matches;
      const isNavStandalone = (navigator as any).standalone === true;
      return isMapStandalone || isNavStandalone;
    };

    setIsStandalone(checkStandalone());

    // 2. Detect iOS platform
    const checkIOS = () => {
      const userAgent = window.navigator.userAgent.toLowerCase();
      return /iphone|ipad|ipod/.test(userAgent);
    };

    setIsIOS(checkIOS());

    // 3. Capture beforeinstallprompt event for Android / Chrome
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      // Only show if not dismissed before and not already standalone
      const dismissed = localStorage.getItem('pwa-install-dismissed');
      if (!dismissed && !checkStandalone()) {
        setIsVisible(true);
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // 4. For iOS or custom browsers, if not dismissed and not standalone, show after a delay
    const dismissed = localStorage.getItem('pwa-install-dismissed');
    if (!dismissed && !checkStandalone()) {
      // Show iOS help helper too if they are on iPhone
      if (checkIOS()) {
        const timer = setTimeout(() => {
          setIsVisible(true);
        }, 4000); // Wait 4 seconds to not interrupt user onboarding
        return () => clearTimeout(timer);
      }
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    
    // Show the native browser install prompt
    deferredPrompt.prompt();
    
    // Wait for the user's decision
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`User response to install prompt: ${outcome}`);
    
    // Reset deferred prompt
    setDeferredPrompt(null);
    setIsVisible(false);
  };

  const handleDismiss = () => {
    localStorage.setItem('pwa-install-dismissed', 'true');
    setIsVisible(false);
  };

  // Do not render anything if not visible or already installed
  if (!isVisible || isStandalone) return null;

  const content = {
    fr: {
      title: "Installez l'application mobile",
      subtitle: "Accédez à Soul Provisions d'un seul clic",
      androidDesc: "Ajoutez l'application sur votre écran d'accueil pour commander vos paniers de provisions encore plus rapidement !",
      iosDesc: "Appuyez sur le bouton de partage Safari de votre iPhone, puis faites défiler et sélectionnez 'Sur l'écran d'accueil'.",
      btnInstall: "Installer maintenant",
      btnDismiss: "Plus tard",
      iosInstruction: "Étape par étape sur iPhone :"
    },
    ht: {
      title: "Enstale aplikasyon mobil la",
      subtitle: "Konekte sou Soul Provisions nan yon sèl klik",
      androidDesc: "Mete aplikasyon an sou ekran telefòn ou pou w ka kòmande panyen manje yo pi vit ak pi fasil !",
      iosDesc: "Peze sou bouton pataje nan Safari sou iPhone ou, epi chwazi 'Sou ekran akèy'.",
      btnInstall: "Enstale kounye a",
      btnDismiss: "Pita",
      iosInstruction: "Kouman pou w fè sa sou iPhone :"
    },
    en: {
      title: "Install our Mobile App",
      subtitle: "Access Soul Provisions with a single tap",
      androidDesc: "Add the app to your home screen to browse and order grocery baskets even faster!",
      iosDesc: "Tap the Safari Share button on your iPhone, scroll down, and select 'Add to Home Screen'.",
      btnInstall: "Install Now",
      btnDismiss: "Later",
      iosInstruction: "Step-by-step for iPhone:"
    }
  }[currentLang];

  return (
    <AnimatePresence>
      <div className="fixed bottom-6 left-4 right-4 z-50 md:left-auto md:right-6 md:max-w-md" id="pwa-install-banner">
        <motion.div 
          initial={{ opacity: 0, y: 50, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          className="bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden"
        >
          {/* Header Accent Bar */}
          <div className="h-1.5 bg-gradient-to-r from-brand-orange to-amber-500 w-full" />
          
          <div className="p-5">
            {/* Top Close Button */}
            <button 
              onClick={handleDismiss}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100 transition-colors"
              aria-label="Fermer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* App Header Info */}
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-brand-orange to-amber-500 flex items-center justify-center font-display font-black text-white text-2xl tracking-tight shadow-md shadow-orange-500/20">
                S
              </div>
              <div>
                <h3 className="font-display font-bold text-gray-900 leading-tight">
                  {content.title}
                </h3>
                <p className="text-xs text-brand-green font-medium">
                  {content.subtitle}
                </p>
              </div>
            </div>

            {/* Body Description depending on platform */}
            {isIOS ? (
              <div className="space-y-3">
                <p className="text-xs text-gray-600 leading-relaxed">
                  {content.iosDesc}
                </p>
                
                <div className="bg-orange-50 rounded-xl p-3 border border-orange-100/60 text-[11px] text-orange-800">
                  <span className="font-semibold block mb-1.5">{content.iosInstruction}</span>
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-4 h-4 bg-orange-200 text-orange-800 rounded-full flex items-center justify-center font-bold text-[9px]">1</span>
                      <span>Partager <Share2 className="w-3 h-3 inline mx-0.5" /></span>
                      <ArrowRight className="w-3 h-3 text-orange-400" />
                      <span>Ajouter sur l'écran d'accueil <PlusSquare className="w-3 h-3 inline mx-0.5" /></span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-gray-600 leading-relaxed">
                  {content.androidDesc}
                </p>
              </div>
            )}

            {/* Actions Panel */}
            <div className="flex items-center justify-end gap-3 mt-5 pt-3 border-t border-gray-50">
              <button
                onClick={handleDismiss}
                className="px-3 py-1.5 text-xs text-gray-500 hover:text-gray-800 hover:bg-gray-50 rounded-lg transition-colors font-medium"
              >
                {content.btnDismiss}
              </button>
              
              {!isIOS && deferredPrompt && (
                <button
                  onClick={handleInstallClick}
                  className="bg-brand-orange text-white text-xs font-bold px-4 py-2 rounded-xl shadow-lg shadow-orange-500/10 hover:bg-orange-600 transition-all flex items-center gap-1.5 active:scale-95"
                >
                  <Download className="w-4 h-4" />
                  {content.btnInstall}
                </button>
              )}

              {isIOS && (
                <button
                  onClick={handleDismiss}
                  className="bg-brand-green text-white text-xs font-bold px-4 py-2 rounded-xl shadow-lg shadow-green-600/10 hover:bg-green-700 transition-all active:scale-95"
                >
                  D'accord
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
