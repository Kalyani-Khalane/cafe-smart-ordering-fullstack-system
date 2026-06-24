import { Pizza, Coffee, Sparkles, MessageSquare, ArrowRight, Flame } from 'lucide-react';
import { motion } from 'motion/react';

interface HeroProps {
  onOrderNowClick: () => void;
  onExploreMenuClick: () => void;
  onAskAiClick: () => void;
}

export default function Hero({ onOrderNowClick, onExploreMenuClick, onAskAiClick }: HeroProps) {
  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center justify-center pt-28 sm:pt-32 pb-16 px-4 overflow-hidden bg-black text-[#F5F5DC]"
    >
      {/* 
         Culinary Background Wallpaper:
         We blend an elegant high-contrast shot of gourmet hand-tossed Pizza and traditional Indian boiling cutting chai.
         Using a radial gradients mask we transition it into deep black, ensuring text is 100% accessible.
      */}
      <div 
        className="absolute inset-0 z-0 opacity-15 mix-blend-luminosity bg-cover bg-center scale-105 filter blur-[2px]" 
        style={{ 
          backgroundImage: "url('https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=2560&q=95')" 
        }} 
      />
      <div className="absolute inset-0 z-0 bg-gradient-to-t from-black via-black/85 to-black/90" />
      <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.06)_0%,transparent_70%)]" />
      
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#D4AF37]/5 rounded-full filter blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-900/5 rounded-full filter blur-[120px] pointer-events-none" />

      {/* Hero content container */}
      <div className="relative z-10 max-w-6xl mx-auto w-full flex flex-col gap-6">
        
        {/* Entrance Badges Group */}
        <div id="hero-badges" className="flex flex-wrap items-center gap-3 mb-2 px-2">
          {/* Open Status Badge */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#141414] border border-green-500/25 text-green-400 text-[11px] font-bold rounded-full uppercase tracking-widest font-mono shadow-sm"
          >
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            Open (9:30 AM - 10:00 PM)
          </motion.div>

          {/* Rating Badge */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-[#141414] border border-[#D4AF37]/25 text-[#D4AF37] text-[11px] font-bold rounded-full uppercase tracking-wider shadow-sm font-mono"
          >
            <span className="text-amber-400">★ 4.9</span>
            Shirpur Favourite
          </motion.div>

          {/* Home Delivery Badge */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-[#141414] border border-white/5 text-stone-300 text-[11px] font-bold rounded-full uppercase tracking-wider shadow-sm font-mono"
          >
            🛵 Hostels Delivery Available
          </motion.div>
        </div>

        {/* Bento Grid Main Structure */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          
          {/* Main Hero Card (col-span-8) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="col-span-12 lg:col-span-8 bg-[#141414]/90 rounded-[40px] p-6 sm:p-10 border border-white/5 flex flex-col justify-center relative overflow-hidden shadow-2xl backdrop-blur-md"
          >
            <div className="absolute -right-20 -top-20 w-80 h-80 bg-[#D4AF37]/5 blur-[100px] rounded-full" />
            
            <div className="relative z-10 space-y-6">
              <span className="inline-block bg-white/5 text-[9px] font-mono tracking-widest font-black px-4 py-1.5 rounded-full border border-white/10 uppercase text-[#D4AF37]">
                ✨ THE ORIGINAL SHOBHNIL CORNER KATTA
              </span>
              
              <h1 className="font-sans font-black tracking-tight text-white text-4xl sm:text-6xl md:text-[68px] leading-[0.95] uppercase">
                Shobhnil <br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-[#D4AF37] to-amber-500">
                  Tea & Pizza Corner.
                </span>
              </h1>
              
              <p className="text-stone-300 text-xs sm:text-sm md:text-base opacity-85 max-w-xl leading-relaxed font-sans font-light break-words whitespace-normal">
                Gourmet Cheese Burst Pizzas, hot Pizza Pav, thick Cold Coffees, and our classic Masala Chai crafted personally. Loved by Shirpur's student groups since day one.
              </p>

              {/* Action Controls */}
              <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
                <button
                  id="hero-order-now"
                  onClick={onOrderNowClick}
                  className="w-full sm:w-auto px-7 py-3.5 bg-[#D4AF37] hover:bg-[#D4AF37]/90 text-black font-extrabold rounded-2xl flex items-center justify-center gap-2 shadow-lg transition-all transform hover:scale-[1.02] active:scale-95 cursor-pointer text-xs uppercase tracking-wider"
                >
                  Order Now
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  id="hero-explore-menu"
                  onClick={onExploreMenuClick}
                  className="w-full sm:w-auto px-7 py-3.5 bg-white/5 border border-white/10 hover:bg-white/10 text-white font-bold rounded-2xl flex items-center justify-center gap-2 transition-all transform hover:scale-[1.02] active:scale-95 cursor-pointer text-xs uppercase tracking-wider"
                >
                  Explore Menu
                </button>

                <button
                  id="hero-ask-ai"
                  onClick={onAskAiClick}
                  className="w-full sm:w-auto px-7 py-3.5 bg-[#D4AF37]/10 border border-[#D4AF37]/35 hover:bg-[#D4AF37]/20 text-[#D4AF37] font-bold rounded-2xl flex items-center justify-center gap-2 shadow-inner transition-all transform hover:scale-[1.02] active:scale-95 cursor-pointer text-xs uppercase tracking-wider"
                >
                  <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                  <span>Recommend Me</span>
                </button>
              </div>
            </div>
          </motion.div>

          {/* Culinary Appetizing Bento Card featuring beautiful Chai/Pizza zoom image (col-span-4) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="col-span-12 lg:col-span-4 bg-[#141414] rounded-[40px] border border-white/5 flex flex-col justify-between shadow-2xl relative overflow-hidden group cursor-pointer"
          >
            {/* Split visuals image background: Cardamom tea brewing */}
            <div className="absolute inset-0 z-0">
              <img 
                src="/src/assets/images/traditional_cutting_chai_1782057090864.jpg" 
                alt="Masala Cutting Chai" 
                className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-110 opacity-40 mix-blend-overlay"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-[#141414]/70 to-black/40" />
            </div>

            <div className="relative z-10 p-6 flex flex-col h-full justify-between min-h-[300px]">
              <div>
                <span className="px-2 py-0.5 text-[8px] bg-amber-950/40 text-[#D4AF37] border border-[#D4AF37]/15 rounded font-mono font-bold uppercase tracking-wider">
                  Traditional Cutting Chai
                </span>
                <h3 className="text-xl font-black text-white uppercase tracking-tight mt-2.5 font-sans">
                  Steaming Chai & Toast Spot 🍵
                </h3>
                <p className="text-stone-300 text-xs mt-1.5 font-light leading-relaxed">
                  Brewed with fresh organic ginger, crushed peppercorns and premium hill cardamom, perfect for evening hostel discussions.
                </p>
              </div>

              {/* Mini visual indicator */}
              <div className="bg-black/60 border border-white/5 rounded-2xl p-3 flex items-center justify-between backdrop-blur-sm self-end w-full mt-4">
                <span className="text-[10px] text-stone-300 font-sans italic">Warm sips and sweet conversations ☕</span>
                <span className="text-[11px] text-[#D4AF37] font-mono font-bold">Starts at ₹10</span>
              </div>
            </div>
          </motion.div>

        </div>

        {/* Mini details strip (Bento Bottom Strip) */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full"
        >
          <div className="bg-[#141414]/90 border border-white/5 rounded-3xl p-5 text-center flex flex-col justify-center items-center backdrop-blur-md">
            <span className="block text-[10px] text-stone-500 uppercase font-mono tracking-widest font-black">Pizzas Pav Maggie</span>
            <span className="block text-xl font-bold text-white font-mono mt-1">₹15 - ₹270</span>
          </div>

          <div className="bg-[#141414]/90 border border-white/5 rounded-3xl p-5 text-center flex flex-col justify-center items-center backdrop-blur-md">
            <span className="block text-[10px] text-[#D4AF37] uppercase font-mono tracking-widest font-black">Vijay Dada Hotline</span>
            <span className="block text-base sm:text-lg font-bold text-white font-mono mt-1">08888 80627</span>
          </div>

          <div className="bg-[#141414]/90 border border-white/5 rounded-3xl p-5 text-center flex flex-col justify-center items-center backdrop-blur-md">
            <span className="block text-[10px] text-stone-500 uppercase font-mono tracking-widest font-black">Delivery Status</span>
            <span className="block text-sm font-semibold text-[#D4AF37] mt-1 font-mono">Delivery Available 🛵</span>
          </div>

          <div className="bg-[#141414]/90 border border-white/5 rounded-3xl p-5 text-center flex flex-col justify-center items-center backdrop-blur-md">
            <span className="block text-[10px] text-stone-500 uppercase font-mono tracking-widest font-black">Vibe Atmosphere</span>
            <span className="block text-[11px] font-semibold text-white mt-1 leading-tight text-center">
              Chill Cozy Hangout for Friends & Birthday Celebrations 🎉
            </span>
          </div>
        </motion.div>

      </div>
    </section>
  );
}
