import { MapPin, Clock, Phone, MessageSquare } from 'lucide-react';

export default function LocationSection() {
  const addressQuery = "SHOBHNIL+TEA+&+PIZZA+CORNER,+Padmavati+Nagar,+Shirpur";

  return (
    <section id="location" className="py-24 px-4 bg-[#0a0a0a] border-t border-b border-white/5">
      <div className="max-w-5xl mx-auto">
        
        {/* Title */}
        <div className="text-center mb-16">
          <span className="text-[10px] sm:text-xs font-mono font-black tracking-[0.25em] text-[#D4AF37] uppercase block mb-1">
            Locate Us
          </span>
          <h2 className="font-sans font-black tracking-tight text-white text-3xl sm:text-5xl uppercase">
            Where to <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-[#D4AF37] to-amber-500">Find Us</span>
          </h2>
          <p className="text-stone-400 text-xs sm:text-sm max-w-lg mx-auto mt-2 font-sans font-light leading-relaxed break-words whitespace-normal">
            Conveniently located near the Recreation Garden inside Karwand Naka, Shirpur. Ready to serve you!
          </p>
        </div>

        {/* Location Grid Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Card Info details (cols: 5) */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              
              {/* Card Address */}
              <div className="bg-[#141414] border border-white/5 hover:border-[#D4AF37]/20 rounded-3xl p-5 flex items-start gap-4 transition-all">
                <div className="p-3 bg-[#D4AF37]/10 text-[#D4AF37] rounded-xl shrink-0">
                  <MapPin className="w-5 h-5 text-[#D4AF37]" />
                </div>
                <div>
                  <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-1 font-sans">Our Address</h4>
                  <p className="text-stone-400 text-xs leading-relaxed font-sans font-light">
                    Padmavati Nagar, near Recreation Garden Karwand, Shirpur, Naka, Shirpur-Warwade, Maharashtra 425405, India
                  </p>
                </div>
              </div>

              {/* Card Hours */}
              <div className="bg-[#1a1614] border border-white/5 hover:border-[#D4AF37]/20 rounded-3xl p-5 flex items-start gap-4 transition-all">
                <div className="p-3 bg-[#D4AF37]/10 text-[#D4AF37] rounded-xl shrink-0">
                  <Clock className="w-5 h-5 text-[#D4AF37]" />
                </div>
                <div>
                  <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-1 font-sans">Operating Hours</h4>
                  <p className="text-stone-300 text-xs leading-normal font-sans font-light">
                    Everyday: <span className="text-[#D4AF37] font-bold">9:30 AM to 10:00 PM</span>
                  </p>
                  <p className="text-[9px] text-[#D4AF37] font-mono mt-1 uppercase tracking-wider font-bold">Dine In • Takeaway • Hostel Delivery Available</p>
                </div>
              </div>

              {/* Card Contacts */}
              <div className="bg-[#141414] border border-white/5 hover:border-[#D4AF37]/20 rounded-3xl p-5 flex items-start gap-4 transition-all">
                <div className="p-3 bg-[#D4AF37]/10 text-[#D4AF37] rounded-xl shrink-0">
                  <Phone className="w-5 h-5 text-[#D4AF37]" />
                </div>
                <div>
                  <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-1 font-sans">Direct Helpline</h4>
                  <p className="text-stone-400 text-xs leading-normal font-sans font-light">
                    Phone: <span className="text-white font-mono font-bold">08888880627</span>
                  </p>
                  <p className="text-stone-400 text-xs leading-normal font-sans font-light">
                    WhatsApp: <span className="text-emerald-400 font-mono font-bold">08888880627</span>
                  </p>
                </div>
              </div>

            </div>

            {/* Direct WhatsApp Callout Button */}
            <a
              href="https://wa.me/918888880627?text=Hello+Vijay+Sir,+I+want+to+ask+about+Shobhnil+Tea+and+Pizza+Corner!"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-emerald-950/20 text-emerald-450 border border-emerald-500/20 hover:bg-emerald-500 hover:text-black font-extrabold rounded-2xl py-3.5 text-xs flex items-center justify-center gap-2 transition-all transform active:scale-98 shadow-md uppercase tracking-wider"
            >
              <MessageSquare className="w-4 h-4 fill-current" />
              <span>Connect on WhatsApp Chat</span>
            </a>
          </div>

          {/* Map display pane (cols: 7) */}
          <div className="lg:col-span-7 bg-[#141414] border border-white/10 rounded-[32px] p-3 flex flex-col justify-between shadow-xl min-h-[300px]">
            {/* Embedded maps iframe container */}
            <div className="w-full h-full rounded-2xl overflow-hidden relative border border-black min-h-[280px]">
              <iframe
                title="Google Maps Location SHOBHNIL TEA & PIZZA CORNER"
                src={`https://maps.google.com/maps?q=Shobhnil%20Tea%20and%20Pizza%20Corner,%20Shirpur,%20Maharashtra&t=&z=16&ie=UTF8&iwloc=&output=embed`}
                width="100%"
                height="100%"
                style={{ border: 0, filter: 'grayscale(0.7) invert(0.9) contrast(1.2)' }}
                allowFullScreen={true}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
