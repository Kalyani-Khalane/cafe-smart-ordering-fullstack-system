import { Users, Shield, Award, HeartHandshake } from 'lucide-react';
import { motion } from 'motion/react';

export default function OwnerStory() {
  return (
    <section id="about" className="py-24 px-4 bg-[#0a0a0a] overflow-hidden relative border-t border-b border-white/5">
      
      {/* Visual glowing points */}
      <div className="absolute top-1/2 left-0 w-80 h-80 bg-[#D4AF37]/5 rounded-full filter blur-3xl pointer-events-none" />

      <div className="max-w-5xl mx-auto">
        <div id="owner-split" className="grid grid-cols-1 md:grid-cols-12 gap-12 items-center">
          
          {/* Text Story panel (Column 7/12) */}
          <div className="md:col-span-7 space-y-6">
            <div>
              <span className="text-[10px] sm:text-xs font-mono font-black tracking-[0.25em] text-[#D4AF37] uppercase block mb-1">
                The Katta Pioneer
              </span>
              <h2 className="font-sans font-black tracking-tight text-white text-3xl sm:text-5xl uppercase">
                Meet the Owner, <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-[#D4AF37] to-amber-500">Vijay Nikam</span>
              </h2>
            </div>

            <p className="text-stone-300 text-xs sm:text-sm leading-relaxed font-sans font-light">
              Lovingly called <span className="text-[#D4AF37] font-bold">Vijay Dada</span> by hundreds of engineering and medical students in Shirpur, Vijay Nikam founded Shobhnil Tea & Pizza Corner with a simple mission: to build a warm space where college students can get nutritious, mouth-watering pizzas and high-quality tea without burning a hole in their pockets.
            </p>

            <p className="text-stone-400 text-xs sm:text-sm leading-relaxed font-sans font-light italic">
              "When I see students celebrating their exam clearances, birthdays, or placement results here with our double-cheese pizza pav and hot ginger tea, it brings absolute joy to my heart. We aren't just selling food; we are organizing community, supporting friendships, and building the favorite tea katta of Shirpur!"
            </p>

            {/* Quick credentials / trusts */}
            <div className="grid grid-cols-2 gap-4 pt-4">
              <div className="flex items-start gap-3 bg-[#141414] p-4 rounded-3xl border border-white/5">
                <div className="p-2.5 rounded-xl bg-[#D4AF37]/10 text-[#D4AF37]">
                  <HeartHandshake className="w-5 h-5 text-[#D4AF37]" />
                </div>
                <div>
                  <span className="block text-white font-bold text-xs uppercase tracking-tight">Student-Loved</span>
                  <span className="block text-stone-500 text-[10px] mt-0.5">Friendly hospitality</span>
                </div>
              </div>

              <div className="flex items-start gap-3 bg-[#141414] p-4 rounded-3xl border border-white/5">
                <div className="p-2.5 rounded-xl bg-[#D4AF37]/10 text-[#D4AF37]">
                  <Shield className="w-5 h-5 text-[#D4AF37]" />
                </div>
                <div>
                  <span className="block text-white font-bold text-xs uppercase tracking-tight">Strict Hygiene</span>
                  <span className="block text-stone-500 text-[10px] mt-0.5">Fresh kitchen daily</span>
                </div>
              </div>
            </div>
          </div>

          {/* Graphics illustration block (Column 5/12) */}
          <div className="md:col-span-5 relative">
            {/* Artistic dark-lux frame placeholder representing the shop owner's warm greeting */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="bg-[#141414] border border-white/10 rounded-[40px] p-8 pb-10 text-center relative overflow-hidden shadow-xl"
            >
              {/* Gold rim profile badge */}
              <div className="w-24 h-24 rounded-full mx-auto bg-gradient-to-tr from-amber-500 via-[#D4AF37] to-amber-700 p-1 mb-6 relative">
                <div className="w-full h-full rounded-full bg-stone-950 flex items-center justify-center text-[#D4AF37] font-bold font-mono text-3xl">
                  VN
                </div>
                <span className="absolute bottom-0 right-1 bg-[#D4AF37] text-black text-[9px] uppercase font-bold px-1.5 py-0.5 rounded border border-neutral-950 font-mono scale-90 leading-none">
                  Owner
                </span>
              </div>

              <h3 className="font-bold text-sm text-white font-sans max-w-xs mx-auto uppercase tracking-wider">
                Vijay Nikam
              </h3>
              <p className="text-[10px] text-[#D4AF37]/90 font-mono tracking-widest mt-0.5 font-bold uppercase">
                Owner & Founder
              </p>

              <div className="mt-6 border-t border-white/5 pt-6 space-y-2.5 font-sans text-stone-400 text-xs max-w-xs mx-auto">
                <div className="flex items-center justify-between p-1.5 bg-[#0a0a0a]/50 rounded-lg">
                  <span className="font-medium text-stone-500 text-[10px]">WhatsApp:</span>
                  <span className="font-bold text-white font-mono text-[11px]">08888880627</span>
                </div>
                <div className="flex items-center justify-between p-1.5 bg-[#0a0a0a]/50 rounded-lg">
                  <span className="font-medium text-stone-500 text-[10px]">Kitchen Ethos:</span>
                  <span className="font-bold text-green-400 font-mono text-[10px] uppercase tracking-wider">100% Pure Veg & Fresh</span>
                </div>
                <div className="flex items-center justify-between p-1.5 bg-[#0a0a0a]/50 rounded-lg pb-2">
                  <span className="font-medium text-stone-500 text-[10px]">Daily Slogan:</span>
                  <span className="font-bold text-[#D4AF37] text-[10px] leading-tight text-right uppercase tracking-tight">student satisfaction!</span>
                </div>
              </div>
            </motion.div>
          </div>

        </div>
      </div>
    </section>
  );
}
