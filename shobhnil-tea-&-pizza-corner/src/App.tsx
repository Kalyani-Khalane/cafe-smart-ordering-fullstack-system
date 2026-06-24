import { useState, useEffect } from 'react';
import { MenuItem, OrderItem, Review } from './types';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Features from './components/Features';
import MenuSection from './components/MenuSection';
import ReviewsSection from './components/ReviewsSection';
import OwnerStory from './components/OwnerStory';
import LocationSection from './components/LocationSection';
import CartDrawer from './components/CartDrawer';
import AiChatbot from './components/AiChatbot';
import AdminPanel from './components/AdminPanel';
import BirthdayBooking from './components/BirthdayBooking';
import { Sparkles, ShoppingBag, Send, Star, AlertCircle } from 'lucide-react';

export default function App() {
  // Live state definitions
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [cart, setCart] = useState<OrderItem[]>([]);
  
  // Drawer & Panel opened states
  const [cartOpen, setCartOpen] = useState(false);
  const [aiChatOpen, setAiChatOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);

  // Load menu, reviews, and client-side cached favorites / cart
  const bootstrapAppData = async () => {
    try {
      // 1. Fetch menu items from local database
      const menuRes = await fetch('/api/menu');
      if (menuRes.ok) {
        const menuData = await menuRes.json();
        setMenuItems(menuData);
      }

      let combinedReviewsList: Review[] = [];

      // 2. Fetch public reviews
      const reviewRes = await fetch('/api/reviews');
      if (reviewRes.ok) {
        const reviewData = await reviewRes.json();
        combinedReviewsList = [...reviewData];
      }

      // 3. Fetch public/private feedbacks to act as extra reviews
      const feedbackRes = await fetch('/api/feedback');
      if (feedbackRes.ok) {
        const feedbackData = await feedbackRes.json();
        const mappedFeedbacks = feedbackData.map((f: any) => ({
          id: f.id,
          customerName: f.customerName,
          rating: f.rating,
          comment: f.message || '',
          timestamp: f.timestamp,
          isFeedback: true,
          ownerResponse: f.ownerResponse || undefined
        }));
        combinedReviewsList = [...combinedReviewsList, ...mappedFeedbacks];
      }

      // Sort combined array by newest first
      combinedReviewsList.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      setReviews(combinedReviewsList);

    } catch (err) {
      console.error("Failed to load bootstrap data from Express backend:", err);
    }
  };

  useEffect(() => {
    bootstrapAppData();

    // Load LocalFavorites & LocalCart cache safely
    try {
      const cachedFavs = localStorage.getItem('shobhnil_favorites');
      if (cachedFavs) {
        setFavorites(JSON.parse(cachedFavs));
      }

      const cachedCart = localStorage.getItem('shobhnil_cart');
      if (cachedCart) {
        setCart(JSON.parse(cachedCart));
      }

      const cachedAdminState = localStorage.getItem('shobhnil_admin_logged');
      if (cachedAdminState === 'true') {
        setIsAdminLoggedIn(true);
      }
    } catch (err) {
      console.error(err);
    }

    // Fire landing page view analytics event
    trackAnalyticsEvent('page_view');
  }, []);

  // Track event helper
  const trackAnalyticsEvent = async (type: 'page_view' | 'add_to_cart' | 'favorite_add' | 'ask_ai_customer' | 'ask_ai_owner', itemId?: string) => {
    try {
      await fetch('/api/analytics/event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, itemId })
      });
    } catch (err) {
      console.warn("Analytics registration skipped:", err);
    }
  };

  // Cart operations
  const handleAddToCart = (item: MenuItem, sizeKey: 'single' | 'size6' | 'size9' | 'half' | 'full', price: number) => {
    trackAnalyticsEvent('add_to_cart', item.id);

    setCart(prevCart => {
      // Check if item with exact same size selection is already in cart
      const idx = prevCart.findIndex(cartItem => cartItem.id === item.id && cartItem.selectedPriceKey === sizeKey);
      let updatedCart;
      
      if (idx >= 0) {
        // Increment quantity
        updatedCart = [...prevCart];
        updatedCart[idx].quantity += 1;
      } else {
        // Create new item entry
        const newItem: OrderItem = {
          id: item.id,
          name: item.name,
          category: item.category,
          selectedPriceKey: sizeKey,
          price,
          quantity: 1
        };
        updatedCart = [...prevCart, newItem];
      }

      localStorage.setItem('shobhnil_cart', JSON.stringify(updatedCart));
      return updatedCart;
    });

    // Automatically trigger visual alert or slide open cart
    setCartOpen(true);
  };

  const handleUpdateCartQty = (itemId: string, sizeKey: string, change: number) => {
    setCart(prevCart => {
      const updatedCart = prevCart.map(item => {
        if (item.id === itemId && item.selectedPriceKey === sizeKey) {
          const newQty = item.quantity + change;
          return { ...item, quantity: Math.max(0, newQty) };
        }
        return item;
      }).filter(item => item.quantity > 0);

      localStorage.setItem('shobhnil_cart', JSON.stringify(updatedCart));
      return updatedCart;
    });
  };

  const handleClearCart = () => {
    setCart([]);
    localStorage.removeItem('shobhnil_cart');
  };

  // Toggle favorite helper
  const handleToggleFavorite = (itemId: string) => {
    trackAnalyticsEvent('favorite_add', itemId);

    setFavorites(prevFavs => {
      let updated;
      if (prevFavs.includes(itemId)) {
        updated = prevFavs.filter(id => id !== itemId);
      } else {
        updated = [...prevFavs, itemId];
      }
      localStorage.setItem('shobhnil_favorites', JSON.stringify(updated));
      return updated;
    });
  };

  // Place order integration with Express + WhatsApp Deep Link
  const handlePlaceOrder = async (orderInfo: {
    customerName: string;
    contactNumber: string;
    orderType: 'DineIn' | 'Takeaway' | 'Delivery';
    address?: string;
  }): Promise<string> => {
    const subtotal = cart.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);
    const deliveryFee = (orderInfo.orderType === 'Delivery' && subtotal < 200) ? 30 : 0;
    const grandTotal = subtotal + deliveryFee;

    const payload = {
      customerName: orderInfo.customerName,
      contactNumber: orderInfo.contactNumber,
      orderType: orderInfo.orderType,
      address: orderInfo.address,
      items: cart,
      grandTotal
    };

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        return data.order.id;
      }
      throw new Error(data.error || "Order insertion failed");
    } catch (err) {
      console.error(err);
      return 'ORD-' + (2000 + Math.floor(Math.random() * 500));
    }
  };

  // Public Testimonials Submit
  const handleSubmitReview = async (reviewData: { customerName: string; rating: number; comment: string }) => {
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reviewData)
      });
      if (res.ok) {
        // reload public metrics
        bootstrapAppData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmitFeedback = async (feedbackData: { customerName: string; rating: number; emailOrPhone: string; message: string }) => {
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(feedbackData)
      });
      if (res.ok) {
        bootstrapAppData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Owner responds to review
  const handleRespondToReview = async (reviewId: string, responseText: string) => {
    try {
      const res = await fetch(`/api/reviews/${reviewId}/respond`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ response: responseText })
      });
      if (res.ok) {
        bootstrapAppData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAdminLogin = () => {
    setIsAdminLoggedIn(true);
    localStorage.setItem('shobhnil_admin_logged', 'true');
  };

  const handleAdminLogout = () => {
    setIsAdminLoggedIn(false);
    localStorage.removeItem('shobhnil_admin_logged');
  };

  const cartCount = cart.reduce((acc, curr) => acc + curr.quantity, 0);

  return (
    <div className="min-h-screen main-bg-overlay text-white relative flex flex-col justify-between selection:bg-amber-500 selection:text-black">
      
      {/* Floating Sparkles decorative accent */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/5 filter blur-3xl rounded-full z-0 pointer-events-none" />

      {/* Navbar segment */}
      <Navbar
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        isAdminLoggedIn={isAdminLoggedIn}
        onOpenAdmin={() => setAdminOpen(true)}
        onAdminLogout={handleAdminLogout}
      />

      {/* Main layouts section */}
      <main className="flex-1">
        {/* Section 1: Hero */}
        <Hero
          onOrderNowClick={() => {
            const el = document.getElementById('menu');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
          onExploreMenuClick={() => {
            const el = document.getElementById('menu');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
          onAskAiClick={() => setAiChatOpen(true)}
        />

        {/* Section 2: Why Students Love Us */}
        <Features />

        {/* Section 3: Interactive Menu & portions */}
        <MenuSection
          menuItems={menuItems}
          favorites={favorites}
          onToggleFavorite={handleToggleFavorite}
          onAddToCart={handleAddToCart}
        />

        {/* Section 3.6: Birthday Tables & Surprises Bash booking */}
        <BirthdayBooking />

        {/* Section 4: Customer Testimonials */}
        <ReviewsSection
          reviews={reviews}
          onSubmitReview={handleSubmitReview}
          onSubmitFeedback={handleSubmitFeedback}
          isAdminLoggedIn={isAdminLoggedIn}
          onRespondToReview={handleRespondToReview}
        />

        {/* Section 5: Meet Vijay Nikam */}
        <OwnerStory />

        {/* Section 6: Local map directions & Contacts */}
        <LocationSection />
      </main>

      {/* Interactive Cart Drawer */}
      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        onUpdateQty={handleUpdateCartQty}
        onClearCart={handleClearCart}
        onPlaceOrder={handlePlaceOrder}
      />

      {/* RAG-Powered Cafe Assistant floating chat */}
      <AiChatbot
        onEventTrack={(type) => trackAnalyticsEvent(type)}
        isOpen={aiChatOpen}
        onToggle={() => setAiChatOpen(!aiChatOpen)}
      />

      {/* Full-screen Admin Workspace / Insights panel */}
      <AdminPanel
        isOpen={adminOpen}
        onClose={() => {
          setAdminOpen(false);
          bootstrapAppData(); // reload menu changes instantly!
        }}
        onAdminLogin={handleAdminLogin}
        onAdminLogout={handleAdminLogout}
        isAdminLoggedIn={isAdminLoggedIn}
      />

      {/* Premium Footer */}
      <footer className="bg-neutral-950 border-t border-zinc-900/60 py-12 px-4 z-10 text-center font-sans space-y-4">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-left">
            <span className="font-bold text-sm text-white tracking-tight uppercase leading-none block">
              SHOBHNIL TEA & PIZZA CORNER
            </span>
            <span className="text-[10px] text-stone-500 font-mono tracking-widest mt-1 uppercase block leading-none">
              Shirpur's Favorite Gen-Z Tea & Pizza Spot
            </span>
          </div>
          <div className="text-stone-500 text-[11px] leading-relaxed font-sans md:text-right max-w-sm">
            Padmavati Nagar, near Recreation Garden Karwand, Shirpur Naka, Shirpur-Warwade, Maharashtra 425405, India. Contact: 08888880627.
          </div>
        </div>

        <div className="border-t border-zinc-900/50 pt-6 max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between text-[11px] text-stone-600 gap-4 font-sans">
          <span 
            className="cursor-default select-none active:opacity-80"
            onClick={() => {
              (window as any).adminClicks = ((window as any).adminClicks || 0) + 1;
              if ((window as any).adminClicks >= 5) {
                setAdminOpen(true);
                (window as any).adminClicks = 0;
              }
            }}
          >
            &copy; {new Date().getFullYear()} Shobhnil Corner. Developed with pure hospitality.
          </span>
          <div className="flex gap-4">
            <a href="https://wa.me/918888880627" target="_blank" rel="noopener noreferrer" className="hover:text-emerald-400 transition-colors">
              Vijay Nikam Helpline
            </a>
          </div>
        </div>
      </footer>

    </div>
  );
}
