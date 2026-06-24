import { Coffee, GraduationCap, Percent, Flame, Users, Zap } from 'lucide-react';
import { motion } from 'motion/react';

const FEATURE_CARDS = [
  {
    title: 'Great Tea',
    desc: 'Shirpur\'s standard of hot Special Tea. Brewed with real cardamom, fresh ginger, and high quality tea leaves. Perfect for late-night classes.',
    icon: Coffee,
    color: 'from-amber-600 to-yellow-505',
    accent: 'bg-amber-950/20 text-amber-400'
  },
  {
    title: 'Great Coffee',
    desc: 'Creamy, thick, blended and frothed cold coffee with a premium vanilla scoop. It\'s the ultimate brain-boost for final exams.',
    icon: Coffee,
    color: 'from-amber-800 to-amber-900',
    accent: 'bg-amber-900/10 text-amber-300'
  },
  {
    title: 'Affordable Prices',
    desc: 'Pocket-friendly rates tailored perfectly for hostel and college students. Pizzas starting at ₹130, Vadapav for just ₹15!',
    icon: Percent,
    color: 'from-rose-700 to-amber-700',
    accent: 'bg-rose-950/20 text-rose-300'
  },
  {
    title: 'Birthday Parties',
    desc: 'The official pre-booked birthday katta. Bring your friend group, order our giant Pizzas Pav and make memories with full customized music.',
    icon: Flame,
    color: 'from-yellow-700 to-amber-900',
    accent: 'bg-yellow-950/20 text-yellow-400'
  },
  {
    title: 'College Hangout Spot',
    desc: 'Near Recreation Garden Karwand Naka, we are the go-to spot for RCPIT student groups to talk, laugh, and brainstorm ideas.',
    icon: Users,
    color: 'from-indigo-700 to-amber-800',
    accent: 'bg-indigo-950/20 text-indigo-300'
  },
  {
    title: 'Fast Service',
    desc: 'No more waiting for hours. Super quick prep cycles so you can grab some hot Plain Maggie (₹30) and cheese vadapav in a flash.',
    icon: Zap,
    color: 'from-orange-600 to-yellow-600',
    accent: 'bg-orange-950/20 text-orange-400'
  }
];

export default function Features() {
  return (
    <section id="why-us" className="py-24 px-4 bg-[#0a0a0a] border-t border-b border-white/5">
      <div className="max-w-5xl mx-auto">
        
        {/* Title */}
        <div className="text-center mb-16">
          <span className="text-[10px] sm:text-xs font-mono font-black tracking-[0.25em] text-[#D4AF37] uppercase block mb-1">
            Student Centered
          </span>
          <h2 className="font-sans font-black tracking-tight text-white text-3xl sm:text-5xl uppercase">
            Why Students <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-[#D4AF37] to-amber-500">Love Us</span>
          </h2>
          <p className="text-stone-400 text-xs sm:text-sm max-w-lg mx-auto mt-2 font-sans font-light leading-relaxed break-words whitespace-normal">
            Conveniently situated in Shirpur near Recreation Garden, we bring premium-quality treats, custom celebratory zones, and hostel-friendly student rates.
          </p>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURE_CARDS.map((card, i) => {
            const IconComponent = card.icon;
            // Alternate card backgrounds for organic look
            const isDarker = i % 2 === 0;
            const bgClass = isDarker ? "bg-[#141414]" : "bg-[#1a1614]";
            
            return (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className={`group relative ${bgClass} hover:bg-[#1a1614] border border-white/5 hover:border-[#D4AF37]/30 p-6 rounded-3xl transition-all duration-300 shadow-xl overflow-hidden cursor-pointer hover:shadow-2xl hover:shadow-black`}
              >
                {/* Accent glow on hover */}
                <div className="absolute -right-10 -top-10 w-24 h-24 bg-[#D4AF37]/5 rounded-full filter blur-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                
                {/* Icon wrapper */}
                <div className="p-3 bg-white/5 border border-white/10 rounded-xl w-fit mb-4 text-[#D4AF37] group-hover:scale-110 transition-transform">
                  <IconComponent className="w-5 h-5 text-[#D4AF37]" />
                </div>

                {/* Card Title */}
                <h3 className="text-base font-bold text-white mb-2 font-sans group-hover:text-[#D4AF37] transition-colors uppercase tracking-tight">
                  {card.title}
                </h3>

                {/* Card Description */}
                <p className="text-stone-400 text-xs leading-relaxed font-sans font-light">
                  {card.desc}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
