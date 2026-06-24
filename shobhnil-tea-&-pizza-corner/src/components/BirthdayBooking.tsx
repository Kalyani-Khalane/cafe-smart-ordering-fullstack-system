import { useState, FormEvent } from 'react';
import { Gift, Calendar, Users, Music, Sparkles, Send, Check } from 'lucide-react';
import { motion } from 'motion/react';

export default function BirthdayBooking() {
  const [hostName, setHostName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('Evening Hangout (5:00 PM - 7:00 PM)');
  const [guestCount, setGuestCount] = useState('5 to 10 friends');
  const [surpriseAddons, setSurpriseAddons] = useState<string[]>([]);
  const [customMsg, setCustomMsg] = useState('');
  const [isBooked, setIsBooked] = useState(false);

  const toggleAddon = (addon: string) => {
    setSurpriseAddons(prev => 
      prev.includes(addon) ? prev.filter(i => i !== addon) : [...prev, addon]
    );
  };

  const handleBookingSubmit = (e: FormEvent) => {
    e.preventDefault();
    
    // Generate lovely custom WhatsApp API content representing actual intent
    const formattedDate = new Date(eventDate).toLocaleDateString(undefined, { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });

    const addonsText = surpriseAddons.length > 0 ? surpriseAddons.join(', ') : 'None requested';
    
    const whatsappMessage = `🎂 *SHOBHNIL BIRTHDAY CELEBRATION BOOKING* 🎂
--------------------------------------------
🎈 *NEW PARTY RESERVATION INCOMING!*

👤 *Host Name:* ${hostName}
📞 *Contact Number:* ${phoneNumber}
📅 *Event Date:* ${formattedDate}
🕒 *Preferred Time Slot:* ${timeSlot}
👥 *Approx. Friend Count:* ${guestCount}

✨ *Special Surprise Add-ons Requested:*
${addonsText}

💬 *Additional Wishes / Requests:*
"${customMsg || 'Make it memorable for us!'}"

--------------------------------------------
Please reply to confirm our surprise booking reservation!`;

    const encodedMessage = encodeURIComponent(whatsappMessage);
    const whatsappLink = `https://wa.me/918888880627?text=${encodedMessage}`;
    
    setIsBooked(true);
    setTimeout(() => {
      setIsBooked(false);
      window.open(whatsappLink, '_blank');
    }, 1500);
  };

  return (
    <section id="birthday-katta" className="py-24 px-4 bg-black border-t border-b border-white/5 relative overflow-hidden">
      {/* Decorative party confetti blurred bubbles background */}
      <div className="absolute top-10 right-10 w-72 h-72 bg-purple-900/10 rounded-full filter blur-[100px] pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-72 h-72 bg-amber-900/10 rounded-full filter blur-[100px] pointer-events-none" />

      <div className="max-w-5xl mx-auto relative z-10">
        
        {/* Title */}
        <div className="text-center mb-16">
          <span className="text-[10px] sm:text-xs font-mono font-black tracking-[0.25em] text-[#D4AF37] uppercase block mb-1">
            Student Celebrations
          </span>
          <h2 className="font-sans font-black tracking-tight text-white text-3xl sm:text-5xl uppercase">
            Birthday <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-[#D4AF37]">Bash & Surprises</span>
          </h2>
          <p className="text-stone-400 text-xs sm:text-sm max-w-lg mx-auto mt-2 font-sans font-light leading-relaxed break-words whitespace-normal">
            Planning a surprise birthday party or regular hangout for your best friend? Let Vijay Dada set up the balloons, snacks, and perfect music!
          </p>
        </div>

        {/* Form Container splits - Premium Bento layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          
          {/* Info Side (Cols: 5) */}
          <div className="lg:col-span-5 bg-[#141414] border border-white/5 rounded-[32px] p-6 sm:p-8 flex flex-col justify-between space-y-8 min-h-full">
            <div className="space-y-6">
              <span className="text-[10px] text-[#D4AF37] uppercase font-mono tracking-widest font-black block">
                The Celebration Package
              </span>
              <h3 className="font-sans font-black text-white text-2xl uppercase tracking-tight leading-none break-words">
                Hassle-Free Surprises 🎉
              </h3>
              <p className="text-stone-400 text-xs leading-relaxed font-light break-words">
                Why celebrate in crowded streets? Reserve our cozy corner for your friends' gang. Vijay Dada will personally coordinate your requirements to make sure your friend feels like a king!
              </p>

              <ul className="space-y-3.5 text-xs text-stone-300">
                <li className="flex items-center gap-3">
                  <div className="p-1.5 bg-[#D4AF37]/10 text-[#D4AF37] rounded-lg">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span>Reserve customized seating zones for up to 30 friends free of cost.</span>
                </li>
                <li className="flex items-center gap-3">
                  <div className="p-1.5 bg-[#D4AF37]/10 text-[#D4AF37] rounded-lg">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span>Optional custom balloon decor and banners can be pre-arranged by staff.</span>
                </li>
                <li className="flex items-center gap-3">
                  <div className="p-1.5 bg-[#D4AF37]/10 text-[#D4AF37] rounded-lg">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span>Play your group's special birthday memories track on our sound system!</span>
                </li>
              </ul>
            </div>

            {/* Micro image block or fun design */}
            <div className="bg-gradient-to-br from-[#1a1614] to-[#120f0e] rounded-2xl p-4 border border-white/5 flex items-center gap-3">
              <div className="text-3xl">🎂</div>
              <div>
                <p className="text-xs text-white font-bold font-sans">Student Hot-Spot Discount</p>
                <p className="text-[10px] text-stone-500 leading-tight mt-0.5">Let Vijay Dada know you're RCPIT hostel students to get free cake candles!</p>
              </div>
            </div>
          </div>

          {/* Interactive Form Side (Cols: 7) */}
          <div className="lg:col-span-7 bg-[#141414] border border-white/5 rounded-[32px] p-6 sm:p-8 shadow-2xl relative">
            <h4 className="text-white font-black uppercase text-xs tracking-wider mb-6 font-sans flex items-center gap-2">
              <Gift className="w-4 h-4 text-pink-400" /> Celebration Booking Sheet
            </h4>
            
            <form onSubmit={handleBookingSubmit} className="space-y-4 font-sans text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Host Name input */}
                <div className="space-y-1">
                  <label className="text-stone-400 font-medium block">Host / Student Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter your name"
                    value={hostName}
                    onChange={(e) => setHostName(e.target.value)}
                    className="w-full bg-black border border-white/5 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#D4AF37]/50"
                  />
                </div>

                {/* WhatsApp Phone number */}
                <div className="space-y-1">
                  <label className="text-stone-400 font-medium block">WhatsApp Contact Number</label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 0987654321"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="w-full bg-black border border-white/5 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#D4AF37]/50 font-mono"
                  />
                </div>

              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Date slot selector */}
                <div className="space-y-1">
                  <label className="text-stone-400 font-medium block">Date of Party</label>
                  <div className="relative">
                    <input
                      type="date"
                      required
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="w-full bg-black border border-white/5 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#D4AF37]/50 font-mono uppercase"
                    />
                  </div>
                </div>

                {/* Time slot selector */}
                <div className="space-y-1">
                  <label className="text-stone-400 font-medium block">Preferred Event Slot</label>
                  <select
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    className="w-full bg-black border border-white/5 rounded-xl px-3 py-2.5 text-xs text-stone-300 focus:outline-none focus:border-[#D4AF37]/50"
                  >
                    <option>Afternoon Hangout (1:00 PM - 3:00 PM)</option>
                    <option>After College Chill (3:00 PM - 5:00 PM)</option>
                    <option>Evening Hangout (5:00 PM - 7:00 PM)</option>
                    <option>Dinner Bash (7:00 PM - 9:00 PM)</option>
                    <option>Late Night Evening tea (9:00 PM - 10:00 PM)</option>
                  </select>
                </div>

              </div>

              {/* Guest Count selector */}
              <div className="space-y-1">
                <label className="text-stone-400 font-medium block">Number of Guests (Friends Group)</label>
                <div className="grid grid-cols-3 gap-2">
                  {['Under 5 Friends', '5 to 10 friends', '10 to 20 group', '20+ Massive Party'].slice(0, 3).map(option => (
                    <button
                      type="button"
                      key={option}
                      onClick={() => setGuestCount(option)}
                      className={`py-2 rounded-xl border text-[10px] font-bold uppercase transition-all whitespace-nowrap cursor-pointer ${
                        guestCount === option 
                        ? 'bg-[#D4AF37] border-[#D4AF37] text-black shadow' 
                        : 'bg-black border-white/5 text-stone-400 hover:border-white/10'
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>

              {/* Surprise Custom Services Selection */}
              <div className="space-y-2 pt-2">
                <label className="text-stone-400 font-medium block flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" /> Surprise Party Extras (Staff Service)
                </label>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[
                    { id: 'balloons', label: 'Surprise Balloons & Ribbons Table Decor', emoji: '🎈' },
                    { id: 'banners', label: 'Pre-Hung Birthday Boy/Girl Banners', emoji: '🎉' },
                    { id: 'speaker', label: 'Sound System access for Background Musics', emoji: '🎵' },
                    { id: 'candles', label: 'Magic Sparkling Candles on Cake Cut', emoji: '✨' }
                  ].map(addon => {
                    const isSelected = surpriseAddons.includes(addon.label);
                    return (
                      <button
                        type="button"
                        key={addon.id}
                        onClick={() => toggleAddon(addon.label)}
                        className={`p-3 rounded-xl border flex items-center gap-2.5 transition-all text-[11px] text-left cursor-pointer font-sans ${
                          isSelected 
                          ? 'bg-[#1a1614] border-[#D4AF37]/50 text-white font-bold' 
                          : 'bg-black border-white/5 text-stone-400 hover:border-white/10'
                        }`}
                      >
                        <span className="text-lg filter drop-shadow">{addon.emoji}</span>
                        <span className="leading-tight">{addon.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Extra wishes message area */}
              <div className="space-y-1">
                <label className="text-stone-400 font-medium block">Custom Needs (e.g. customized pre-order details, chocolate dip request...)</label>
                <textarea
                  placeholder="Tell Vijay Dada if you want specific customized cold coffees or paneer pizzas ready when your friend arrives!"
                  value={customMsg}
                  onChange={(e) => setCustomMsg(e.target.value)}
                  className="w-full bg-black border border-white/5 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#D4AF37]/50 placeholder-stone-700 min-h-[60px]"
                />
              </div>

              {/* Reserve action trigger */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isBooked}
                  className="w-full bg-[#D4AF37] hover:bg-[#D4AF37]/90 text-black font-black uppercase tracking-widest rounded-xl py-3.5 text-xs flex items-center justify-center gap-2 transition-all transform active:scale-98 shadow-md cursor-pointer"
                >
                  {isBooked ? (
                    <>
                      <Check className="w-4 h-4 stroke-[3px]" />
                      <span>Formulating Booking WhatsApp...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Reserve Table via WhatsApp</span>
                    </>
                  )}
                </button>
              </div>

            </form>
          </div>

        </div>

      </div>
    </section>
  );
}
