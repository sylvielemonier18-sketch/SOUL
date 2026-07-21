import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, Send, X, ShieldAlert, Sparkles, AlertTriangle } from 'lucide-react';
import { Language } from '../types';
import { TRANSLATIONS } from '../data';

interface Message {
  id: string;
  sender: 'user' | 'advisor';
  text: string;
  timestamp: string;
}

interface WhatsAppWidgetProps {
  currentLang: Language;
}

export default function WhatsAppWidget({ currentLang }: WhatsAppWidgetProps) {
  const t = TRANSLATIONS[currentLang];
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'init',
      sender: 'advisor',
      text: currentLang === 'fr' 
        ? "Bonjour ! Je suis le Conseiller SOUL 🟠. Comment puis-je vous aider aujourd'hui à prendre soin de votre famille en Haïti ?"
        : currentLang === 'ht'
        ? "Bonjou ! Mwen se Konsèye SOUL 🟠. Kouman mwen kapab ede w jodi a pou w pran swen fanmi w an Ayiti ?"
        : "Hello! I am your SOUL Advisor 🟠. How can I assist you today in taking care of your loved ones in Haiti?",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [demoMode, setDemoMode] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll messages to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const userMsg: Message = {
      id: Math.random().toString(),
      sender: 'user',
      text: inputMessage,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputMessage('');
    setIsTyping(true);

    try {
      // Structure chat history to pass to Gemini
      const history = messages
        .filter(m => m.id !== 'init')
        .map(m => ({
          role: m.sender === 'user' ? 'user' : 'model',
          text: m.text
        }))
        .slice(-6); // last 6 turns

      const response = await fetch('/api/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMsg.text,
          history,
          language: currentLang
        })
      });

      if (!response.ok) {
        throw new Error('Endpoint error');
      }

      const data = await response.json();
      
      setIsTyping(false);
      setMessages(prev => [...prev, {
        id: Math.random().toString(),
        sender: 'advisor',
        text: data.response,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);

    } catch (err) {
      console.warn("Express API failed, falling back to offline advisor bot:", err);
      setDemoMode(true);
      
      // Fallback bot logic
      setTimeout(() => {
        setIsTyping(false);
        let fallbackText = '';
        const textLower = userMsg.text.toLowerCase();

        if (currentLang === 'fr') {
          if (textLower.includes('prix') || textLower.includes('combien') || textLower.includes('panier')) {
            fallbackText = "Nous proposons 4 paniers d'excellente qualité :\n- **Panier Essentiel ($49 USD)** : Riz (25kg), Pois (5kg), Huile, Pâte de Tomate.\n- **Panier Famille ($95 USD)** : Riz, Pois, Huile, Spaghetti, Farine, Lait, Œufs.\n- **Panier Complet Soul ($195 USD)** : Idéal pour 1 mois entier de provisions alimentaires et hygiène.";
          } else if (textLower.includes('livr') || textLower.includes('delai') || textLower.includes('zone')) {
            fallbackText = "Nous livrons l'**Ouest** (Port-au-Prince, Delmas, Pétion-Ville : 24-48h, $10-$15), le **Nord** (Cap-Haïtien : 48-72h, $15), le **Sud** (Les Cayes : 48-72h, $15) et l'**Artibonite** (Gonaïves : 48-72h, $15).";
          } else {
            fallbackText = "Merci pour votre message ! Notre équipe de support répond également en direct sur WhatsApp au **+509 49267216** ou **+1 (873)3443360**, ou par courriel à **support@soulprovisions.com**.";
          }
        } else if (currentLang === 'ht') {
          if (textLower.includes('pri') || textLower.includes('konbyen') || textLower.includes('panyen')) {
            fallbackText = "Nou gen 4 bèl panyen manje :\n- **Panyen Esansyèl ($49 USD)** : Diri, Pwa, Lwil, Sòs Tomat.\n- **Panyen Fanmi ($95 USD)** : Diri, Pwa, Lwil, Espageti, Lèt, Ze.\n- **Panyen Konplè Soul ($195 USD)** : Panyen ki pi gwo a pou yon mwa konplè.";
          } else if (textLower.includes('livre') || textLower.includes('kote') || textLower.includes('livrezon')) {
            fallbackText = "Nou livre nan **Lwès** (Pòtoprens, Dèlma, Petyonvil : 24-48è, $10-$15), **Nò** (Kap Ayisyen : 48-72è, $15), **Sid** (Okay : 48-72è, $15) ak **Latibonit** (Gonaiv : 48-72è, $15).";
          } else {
            fallbackText = "Mèsi pou mesaj ou a! Ekip nou an ap ede w tou sou WhatsApp an dirèk nan nimewo **+509 49267216** oswa **+1 (873)3443360**, oswa pa imel nan **support@soulprovisions.com**.";
          }
        } else {
          fallbackText = "We offer 4 custom food baskets starting at **$49 USD**. We deliver securely in Port-au-Prince, Cap-Haitien, Les Cayes, and Gonaives in 24 to 72 hours. You can also write to us at **support@soulprovisions.com**.";
        }

        setMessages(prev => [...prev, {
          id: Math.random().toString(),
          sender: 'advisor',
          text: fallbackText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
      }, 1200);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans select-none">
      
      {/* Floating Circular Toggle Button */}
      {!isOpen && (
        <button
          id="whatsapp-floating-toggle"
          onClick={() => setIsOpen(true)}
          className="w-14 h-14 bg-brand-green hover:bg-brand-green-hover text-white rounded-full flex items-center justify-center shadow-2xl transition-transform hover:scale-105 relative cursor-pointer"
        >
          <MessageSquare className="w-6 h-6" />
          <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-brand-orange border-2 border-white rounded-full animate-ping"></span>
          <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-brand-orange border-2 border-white rounded-full"></span>
        </button>
      )}

      {/* Interactive Chat Window Box */}
      {isOpen && (
        <div className="w-[340px] sm:w-[380px] bg-slate-100 rounded-3xl overflow-hidden shadow-2xl border border-gray-100 flex flex-col h-[480px] animate-slide-up">
          
          {/* Top Banner WhatsApp Style */}
          <div className="bg-brand-green text-white p-4 flex items-center justify-between relative">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center font-display font-black text-white shadow-inner relative">
                <span>S</span>
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-400 border border-brand-green rounded-full"></span>
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold tracking-tight">Conseiller SOUL 🟠</span>
                <span className="text-[10px] text-emerald-100/90 flex items-center gap-1">
                  <span>En ligne</span>
                  <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></span>
                </span>
              </div>
            </div>
            
            <div className="flex items-center gap-1">
              <div className="p-1 px-1.5 bg-white/10 text-[9px] font-black uppercase rounded-md tracking-wider flex items-center gap-1 text-emerald-100">
                <Sparkles className="w-2.5 h-2.5" />
                <span>AI</span>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-1 hover:bg-white/10 rounded-full transition-colors text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Chat Bubble Container scrollable */}
          <div className="flex-grow overflow-y-auto p-4 space-y-3.5 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:16px_16px]">
            {messages.map((m) => (
              <div 
                key={m.id}
                className={`flex flex-col max-w-[85%] ${
                  m.sender === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'
                }`}
              >
                <div className={`p-3 rounded-2xl text-xs leading-relaxed shadow-sm whitespace-pre-line ${
                  m.sender === 'user'
                    ? 'bg-brand-orange text-white rounded-tr-xs'
                    : 'bg-white text-gray-800 rounded-tl-xs border border-gray-100'
                }`}>
                  {m.text}
                </div>
                <span className="text-[9px] text-gray-400 mt-1 font-mono">{m.timestamp}</span>
              </div>
            ))}

            {isTyping && (
              <div className="mr-auto items-start max-w-[85%] flex flex-col">
                <div className="p-3 rounded-2xl bg-white text-gray-500 rounded-tl-xs border border-gray-100 text-xs flex gap-1 items-center">
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></span>
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-100"></span>
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-200"></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Advisory warning */}
          {demoMode && (
            <div className="px-4 py-1.5 bg-amber-50 border-y border-amber-100 flex items-center gap-1 text-[10px] text-amber-800 font-semibold">
              <ShieldAlert className="w-3.5 h-3.5 shrink-0 text-amber-500" />
              <span>Mode de démonstration hors ligne actif</span>
            </div>
          )}

          {/* Input text submit form */}
          <form onSubmit={handleSend} className="p-3 bg-white border-t border-gray-100 flex items-center gap-2">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Écrivez votre message..."
              className="flex-grow px-4 py-2.5 border border-gray-200 rounded-xl text-xs focus:outline-hidden focus:border-brand-green bg-gray-50/50"
            />
            <button
              type="submit"
              id="whatsapp-send-btn"
              className="p-2.5 bg-brand-green hover:bg-brand-green-hover text-white rounded-xl transition-all cursor-pointer shadow-md shadow-green-500/10"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

        </div>
      )}

    </div>
  );
}
