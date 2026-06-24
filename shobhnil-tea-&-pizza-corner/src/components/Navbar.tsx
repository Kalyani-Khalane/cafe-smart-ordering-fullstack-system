import { useState, useEffect } from 'react';
import { Coffee, Pizza, ShoppingBag, User, LogOut } from 'lucide-react';

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
  isAdminLoggedIn: boolean;
  onOpenAdmin: () => void;
  onAdminLogout: () => void;
}

export default function Navbar({
  cartCount,
  onOpenCart,
  isAdminLoggedIn,
  onOpenAdmin,
  onAdminLogout
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <nav
      id="main-navbar"
      className={`fixed top-3 left-3 right-3 sm:top-4 sm:left-4 sm:right-4 z-50 transition-all duration-300 px-4 md:px-6 py-3 md:py-4 flex items-center justify-between rounded-2xl md:rounded-3xl border ${
        scrolled
          ? 'bg-[#1a1614]/95 backdrop-blur-md border-[#D4AF37]/30 shadow-2xl'
          : 'bg-[#1a1614]/80 border-white/10 backdrop-blur-sm'
      }`}
    >
      {/* Brand Logo */}
      <div 
        id="navbar-logo"
        className="flex items-center gap-2 cursor-pointer group"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      >
        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden border-2 border-[#D4AF37] shadow-[0_0_15px_rgba(212,175,55,0.4)] transition-all group-hover:scale-110 duration-300 flex items-center justify-center bg-stone-950 group-hover:border-amber-400 group-hover:shadow-[0_0_25px_rgba(212,175,55,0.7)]">
          <img 
            src="/src/assets/images/shobhnil_logo_1782062161598.jpg" 
            alt="Shobhnil Tea & Pizza Corner Logo"
            className="w-full h-full object-cover scale-[1.04] select-none rounded-full"
            referrerPolicy="no-referrer"
          />
        </div>
        <div>
          <span className="font-sans font-black tracking-tight text-base sm:text-lg text-white block">
            SHOBHNIL
          </span>
          <span className="font-mono text-[9px] tracking-[0.2em] text-[#D4AF37] block -mt-1 font-bold uppercase">
            Tea & Pizza Corner
          </span>
        </div>
      </div>

      {/* Navigation Desktop Links */}
      <div id="navbar-links" className="hidden md:flex items-center gap-8 text-xs font-semibold text-stone-300 tracking-wider uppercase">
        <button onClick={() => scrollToSection('home')} className="hover:text-[#D4AF37] transition-colors cursor-pointer">
          Home
        </button>
        <button onClick={() => scrollToSection('why-us')} className="hover:text-[#D4AF37] transition-colors cursor-pointer">
          Why Gen-Z Loves Us
        </button>
        <button onClick={() => scrollToSection('menu')} className="hover:text-[#D4AF37] transition-colors cursor-pointer">
          Menu Katta
        </button>
        <button onClick={() => scrollToSection('reviews')} className="hover:text-[#D4AF37] transition-colors cursor-pointer">
          Reviews
        </button>
        <button onClick={() => scrollToSection('about')} className="hover:text-[#D4AF37] transition-colors cursor-pointer">
          The Owner
        </button>
        <button onClick={() => scrollToSection('location')} className="hover:text-[#D4AF37] transition-colors cursor-pointer">
          Location
        </button>
      </div>

      {/* Action Indicators */}
      <div id="navbar-actions" className="flex items-center gap-2 sm:gap-3">
        {/* Logout button only shown when active */}
        {isAdminLoggedIn && (
          <button
            id="admin-logout-btn"
            onClick={onAdminLogout}
            className="flex items-center gap-1 bg-red-950/20 hover:bg-red-900/40 text-red-300 border border-red-900/30 px-3 py-1.5 rounded-xl text-xs font-mono transition-all cursor-pointer"
            title="Log out of Admin Panel"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Logout Admin</span>
          </button>
        )}

        {/* Shopping Cart Button */}
        <button
          id="cart-drawer-trigger"
          onClick={onOpenCart}
          className="relative bg-[#D4AF37] hover:bg-[#D4AF37]/90 text-black font-extrabold rounded-xl p-2 sm:p-2.5 flex items-center justify-center transition-all transform hover:scale-105 active:scale-95 shadow-md shadow-[#D4AF37]/25 cursor-pointer"
        >
          <ShoppingBag className="w-4 sm:w-5 h-4 sm:h-5 text-black" />
          {cartCount > 0 && (
            <span
              id="cart-badge-count"
              className="absolute -top-1.5 -right-1.5 bg-white text-black font-extrabold text-[10px] w-5 h-5 rounded-full flex items-center justify-center border-2 border-[#1a1614] animate-pulse"
            >
              {cartCount}
            </span>
          )}
        </button>
      </div>
    </nav>
  );
}
