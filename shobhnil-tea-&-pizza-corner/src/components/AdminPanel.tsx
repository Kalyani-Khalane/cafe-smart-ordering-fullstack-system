import { useState, useEffect, FormEvent } from 'react';
import { Order, MenuItem, Review, Feedback } from '../types';
import {
  X, Check, Trash2, Edit3, Plus, Bot, Key, DollarSign,
  TrendingUp, ListOrdered, Sparkles, MessageCircle, RefreshCw, Star, Heart, FileText, LayoutDashboard, UtensilsCrossed
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onAdminLogin: () => void;
  onAdminLogout: () => void;
  isAdminLoggedIn: boolean;
}

export default function AdminPanel({
  isOpen,
  onClose,
  onAdminLogin,
  onAdminLogout,
  isAdminLoggedIn
}: AdminPanelProps) {
  // Passcode gate state
  const [passcode, setPasscode] = useState('');
  const [loginError, setLoginError] = useState('');

  // Active section inside the Admin panel
  const [activeTab, setActiveTab] = useState<'dashboard' | 'orders' | 'menu' | 'reviews'>('dashboard');

  // Business analytics data states
  const [analytics, setAnalytics] = useState<any>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [loadingStats, setLoadingStats] = useState(false);

  // Owner AI Assistant Chat state
  const [aiHistory, setAiHistory] = useState<any[]>([
    {
      sender: 'ai',
      text: "Namaste Vijay Sir! 👑 I am your Personal Cafe Analytics Coach. Ask me about your top selling items, student comments this week, Saturday promo ideas, or raw revenue trends!",
      timestamp: new Date().toISOString()
    }
  ]);
  const [aiInput, setAiInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  // Menu editor states
  const [isEditingItem, setIsEditingItem] = useState<string | null>(null);
  const [editPriceSingle, setEditPriceSingle] = useState<number>(0);
  const [editPriceSize6, setEditPriceSize6] = useState<number>(0);
  const [editPriceSize9, setEditPriceSize9] = useState<number>(0);
  const [editPriceHalf, setEditPriceHalf] = useState<number>(0);
  const [editPriceFull, setEditPriceFull] = useState<number>(0);
  const [editPopular, setEditPopular] = useState<boolean>(false);

  // Add new menu item state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('Pizza');
  const [newPrice, setNewPrice] = useState<number>(100);
  const [newVeg, setNewVeg] = useState(true);
  const [newDesc, setNewDesc] = useState('');

  // Fetch admin database metrics
  const fetchAllAdminData = async () => {
    setLoadingStats(true);
    try {
      const analyticRes = await fetch('/api/analytics');
      const orderRes = await fetch('/api/orders');
      const menuRes = await fetch('/api/menu');
      const reviewRes = await fetch('/api/reviews');
      const feedRes = await fetch('/api/feedback');

      const analyticData = await analyticRes.json();
      const orderData = await orderRes.json();
      const menuData = await menuRes.json();
      const reviewData = await reviewRes.json();
      const feedData = await feedRes.json();

      setAnalytics(analyticData);
      setOrders(orderData.reverse()); // latest first
      setMenuItems(menuData);
      setReviews(reviewData);
      setFeedback(feedData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingStats(false);
    }
  };

  useEffect(() => {
    if (isOpen && isAdminLoggedIn) {
      fetchAllAdminData();
    }
  }, [isOpen, isAdminLoggedIn]);

  const handleLoginSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (passcode === 'vijay152') {
      onAdminLogin();
      setPasscode('');
      setLoginError('');
    } else {
      setLoginError('Invalid Passcode! Hint: check owner PIN codes "vijay152"');
    }
  };

  const updateOrderStatus = async (orderId: string, status: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        fetchAllAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const updateOrderPaymentStatus = async (orderId: string, paymentStatus: 'VerifiedPaid' | 'Unpaid' | 'PendingVerification', additionalStatus?: string) => {
    try {
      const payload: any = { paymentStatus };
      if (additionalStatus) {
        payload.status = additionalStatus;
      }
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        fetchAllAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveItemEdit = async (item: MenuItem) => {
    const updatedItem: MenuItem = {
      ...item,
      prices: {
        ...item.prices,
        ...(item.prices.single !== undefined ? { single: Number(editPriceSingle) } : {}),
        ...(item.prices.size6 !== undefined ? { size6: Number(editPriceSize6) } : {}),
        ...(item.prices.size9 !== undefined ? { size9: Number(editPriceSize9) } : {}),
        ...(item.prices.half !== undefined ? { half: Number(editPriceHalf) } : {}),
        ...(item.prices.full !== undefined ? { full: Number(editPriceFull) } : {})
      },
      popular: editPopular
    };

    try {
      const res = await fetch('/api/menu', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedItem)
      });
      if (res.ok) {
        setIsEditingItem(null);
        fetchAllAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddNewItem = async (e: FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const pricesPayload: any = {};
    if (newCategory === 'Pizza') {
      pricesPayload.size6 = Number(newPrice);
      pricesPayload.size9 = Math.round(Number(newPrice) * 1.5);
    } else if (newCategory === 'Shakes') {
      pricesPayload.half = Math.round(Number(newPrice) * 0.7);
      pricesPayload.full = Number(newPrice);
    } else {
      pricesPayload.single = Number(newPrice);
    }

    const newItemPayload = {
      name: newName,
      category: newCategory,
      prices: pricesPayload,
      popular: false,
      veg: newVeg,
      description: newDesc
    };

    try {
      const res = await fetch('/api/menu', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newItemPayload)
      });
      if (res.ok) {
        setNewName('');
        setNewDesc('');
        setNewPrice(100);
        setShowAddForm(false);
        fetchAllAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteItem = async (itemId: string) => {
    if (!confirm("Are you sure you want to delete this menu item?")) return;
    try {
      const res = await fetch(`/api/menu/${itemId}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        fetchAllAdminData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleOwnerSearchQuery = async (queryText: string) => {
    if (!queryText.trim() || aiLoading) return;
    const userMsg = { sender: 'user', text: queryText, timestamp: new Date().toISOString() };
    setAiHistory(prev => [...prev, userMsg]);
    setAiInput('');
    setAiLoading(true);

    try {
      const res = await fetch('/api/chat/owner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: queryText, history: aiHistory })
      });
      const data = await res.json();
      setAiHistory(prev => [...prev, {
        sender: 'ai',
        text: data.reply || "I encountered an error retrieving those analytics. Please try again!",
        timestamp: new Date().toISOString()
      }]);
    } catch (err) {
      console.error(err);
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div id="admin-panel-overlay" className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4">
          
          {/* Main Modal container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            className="w-full max-w-6xl h-[90vh] bg-[#0a0a0a] border border-white/10 rounded-[32px] overflow-hidden flex flex-col md:flex-row shadow-2xl relative animate-fade-in"
          >
            {/* Absolute close button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 z-50 p-2 bg-white/5 border border-white/10 hover:bg-white/10 rounded-xl hover:text-white transition-all text-stone-400 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* NOT LOGGED IN GATE */}
            {!isAdminLoggedIn ? (
              <div id="login-gate-wrapper" className="flex-1 flex flex-col items-center justify-center p-8 bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.03)_0%,transparent_60%)] animate-fade-in">
                <div className="max-w-xs text-center space-y-6">
                  <div className="w-16 h-16 rounded-3xl bg-[#D4AF37]/10 border border-[#D4AF37]/20 text-[#D4AF37] flex items-center justify-center mx-auto shadow-inner mb-2">
                    <Key className="w-6 h-6 text-[#D4AF37]" />
                  </div>
                  <div>
                    <h2 className="text-xl font-sans font-black tracking-tight text-white uppercase">Owner Katta Gate</h2>
                    <p className="text-stone-550 text-xs font-light mt-1.5 leading-relaxed font-sans">
                      Secure login for Vijay Nikam to manage menu items, examine customer transactions, and converse with Owner Business Intel AI.
                    </p>
                  </div>

                  <form onSubmit={handleLoginSubmit} className="space-y-4 text-left">
                    <div className="space-y-1.5">
                      <label className="block text-[9px] font-mono text-stone-500 uppercase tracking-widest leading-none font-bold">Enter Owner Passcode</label>
                      <input
                        id="admin-passcode-input"
                        type="password"
                        placeholder="••••••••"
                        required
                        value={passcode}
                        onChange={(e) => setPasscode(e.target.value)}
                        className="w-full bg-black border border-white/5 focus:border-[#D4AF37]/50 rounded-xl px-4 py-3 text-center text-sm tracking-widest text-white focus:outline-none"
                      />
                    </div>

                    {loginError && (
                      <p className="text-[10px] text-rose-400 text-center font-mono leading-relaxed bg-rose-950/10 p-2 rounded-lg border border-rose-900/20">
                        {loginError}
                      </p>
                    )}

                    <button
                      id="admin-login-btn"
                      type="submit"
                      className="w-full bg-[#D4AF37] hover:bg-[#D4AF37]/90 text-black font-extrabold text-xs uppercase tracking-wider rounded-xl py-3 shadow transition-all transform active:scale-98 cursor-pointer"
                    >
                      Authenticate and Enter
                    </button>
                  </form>
                </div>
              </div>
            ) : (
              /* LOGGED IN CABINET PANEL */
              <>
                {/* Lateral Sidebar (Left Column) */}
                <div id="admin-sidebar" className="w-full md:w-64 bg-zinc-950 border-r border-zinc-900 p-5 flex flex-col justify-between shrink-0">
                  <div className="space-y-8">
                    {/* Header */}
                    <div>
                      <span className="text-[9px] font-mono font-bold tracking-widest text-amber-500 uppercase block mb-0.5">Control Suite</span>
                      <h3 className="font-sans font-black text-white text-base tracking-tight block uppercase leading-none">Dada's Dashboard</h3>
                      <span className="text-[10px] text-stone-500 block mt-1">Admin: Vijay Nikam</span>
                    </div>

                    {/* Navigation Pills */}
                    <div className="flex md:flex-col gap-1.5 overflow-x-auto pb-3 md:pb-0 scrollbar-none font-sans font-medium text-xs">
                      <button
                        onClick={() => setActiveTab('dashboard')}
                        className={`flex items-center gap-2.5 px-4 py-3 rounded-xl transition-all cursor-pointer text-left w-full whitespace-nowrap ${
                          activeTab === 'dashboard'
                            ? 'bg-amber-500 text-black font-bold shadow'
                            : 'text-stone-400 hover:text-white hover:bg-zinc-900/55'
                        }`}
                      >
                        <LayoutDashboard className="w-4 h-4" />
                        <span>Business Intel & AI</span>
                      </button>

                      <button
                        onClick={() => setActiveTab('orders')}
                        className={`flex items-center gap-2.5 px-4 py-3 rounded-xl transition-all cursor-pointer text-left w-full whitespace-nowrap ${
                          activeTab === 'orders'
                            ? 'bg-amber-500 text-black font-bold shadow'
                            : 'text-stone-400 hover:text-white hover:bg-zinc-900/55'
                        }`}
                      >
                        <ListOrdered className="w-4 h-4" />
                        <span>Work Orders</span>
                      </button>

                      <button
                        onClick={() => setActiveTab('menu')}
                        className={`flex items-center gap-2.5 px-4 py-3 rounded-xl transition-all cursor-pointer text-left w-full whitespace-nowrap ${
                          activeTab === 'menu'
                            ? 'bg-amber-500 text-black font-bold shadow'
                            : 'text-stone-400 hover:text-white hover:bg-zinc-900/55'
                        }`}
                      >
                        <UtensilsCrossed className="w-4 h-4" />
                        <span>Manage Menu</span>
                      </button>

                      <button
                        onClick={() => setActiveTab('reviews')}
                        className={`flex items-center gap-2.5 px-4 py-3 rounded-xl transition-all cursor-pointer text-left w-full whitespace-nowrap ${
                          activeTab === 'reviews'
                            ? 'bg-amber-500 text-black font-bold shadow'
                            : 'text-stone-400 hover:text-white hover:bg-zinc-900/55'
                        }`}
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>Visitor Reviews</span>
                      </button>
                    </div>
                  </div>

                  {/* Sidebar bottom action */}
                  <button
                    onClick={onAdminLogout}
                    className="hidden md:block w-full py-2.5 mt-4 bg-zinc-900 hover:bg-red-950/20 text-stone-500 hover:text-red-400 border border-zinc-850/50 hover:border-red-900/20 text-xs font-mono rounded-xl transition-colors cursor-pointer"
                  >
                    Log Out Admin Mode
                  </button>
                </div>

                {/* Primary Content Cabinet (Right Space) */}
                <div id="admin-main-view" className="flex-1 overflow-y-auto p-6 md:p-8 bg-zinc-950/30">
                  
                  {/* TAB 1: DASHBOARD & AI INSIGHTS */}
                  {activeTab === 'dashboard' && (
                    <div className="space-y-8">
                      {/* Overview Grid stats */}
                      <div className="flex items-center justify-between">
                        <h4 className="font-sans font-black text-white text-xl tracking-tight uppercase">Live Business Metrics</h4>
                        <button
                          onClick={fetchAllAdminData}
                          disabled={loadingStats}
                          className="p-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-850 text-stone-400 hover:text-white transition-all"
                          title="Refresh Stats"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${loadingStats ? 'animate-spin text-amber-500' : ''}`} />
                        </button>
                      </div>

                      {analytics && (
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                          {/* Stat 1 */}
                          <div className="bg-zinc-90 w/40 border border-zinc-900 rounded-2xl p-4 shadow">
                            <span className="text-[10px] text-stone-500 uppercase font-mono tracking-wider leading-none">Gross Revenue</span>
                            <span className="text-3xl font-black text-amber-400 font-mono block mt-1">₹{analytics.totalRevenue}</span>
                            <span className="text-[10px] text-green-405 font-mono block mt-1 uppercase">● Active Sales</span>
                          </div>

                          {/* Stat 2 */}
                          <div className="bg-zinc-90 w/40 border border-zinc-900 rounded-2xl p-4 shadow">
                            <span className="text-[10px] text-stone-500 uppercase font-mono tracking-wider leading-none">Total Transactions</span>
                            <span className="text-3xl font-black text-white font-mono block mt-1">{analytics.orderCount}</span>
                            <span className="text-[10px] text-stone-550 block mt-1 uppercase">Dine In + Deliveries</span>
                          </div>

                          {/* Stat 3 */}
                          <div className="bg-zinc-90 w/40 border border-zinc-900 rounded-2xl p-4 shadow">
                            <span className="text-[10px] text-stone-500 uppercase font-mono tracking-wider leading-none">Avg stars Rating</span>
                            <span className="text-3xl font-black text-amber-400 font-mono block mt-1">★ {reviews.length > 0 ? (reviews.reduce((acc, curr) => acc + curr.rating, 0) / reviews.length).toFixed(1) : '5.0'}</span>
                            <span className="text-[10px] text-stone-550 block mt-1 uppercase font-mono">{reviews.length} written logs</span>
                          </div>

                          {/* Stat 4 */}
                          <div className="bg-zinc-90 w/40 border border-zinc-900 rounded-2xl p-4 shadow">
                            <span className="text-[10px] text-stone-500 uppercase font-mono tracking-wider leading-none">Feedback messages</span>
                            <span className="text-3xl font-black text-white font-mono block mt-1">{analytics.totalFeedback}</span>
                            <span className="text-[10px] text-stone-555 block mt-1 uppercase">Suggestions filed</span>
                          </div>
                        </div>
                      )}

                      {/* Middle layout row */}
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                        
                        {/* Top categories breakdown list (Cols: 5) */}
                        <div className="lg:col-span-5 bg-zinc-900/40 border border-zinc-900 rounded-2xl p-5 flex flex-col justify-between">
                          <div>
                            <h5 className="font-bold text-sm text-stone-200 mb-4 uppercase tracking-wider font-sans">Category Popularity</h5>
                            {analytics && analytics.categoryPerformance ? (
                              <div className="space-y-4">
                                {analytics.categoryPerformance.map((item: any, i: number) => {
                                  // Normalize with top item for relative percentage bar filling
                                  const topRev = analytics.categoryPerformance[0]?.revenue || 1;
                                  const pct = Math.max(10, Math.round((item.revenue / topRev) * 100));
                                  return (
                                    <div key={item.category} className="space-y-1">
                                      <div className="flex items-center justify-between text-xs">
                                        <span className="font-bold text-stone-300">{item.category} (x{item.quantity})</span>
                                        <span className="font-mono text-amber-400 font-semibold">₹{item.revenue}</span>
                                      </div>
                                      <div className="w-full bg-stone-950 rounded-full h-1.5 overflow-hidden">
                                        <div 
                                          className="bg-amber-500 h-full rounded-full"
                                          style={{ width: `${pct}%` }}
                                        />
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            ) : (
                              <p className="text-stone-500 text-xs">No transactions currently recorded to draw patterns.</p>
                            )}
                          </div>
                        </div>

                        {/* RAG-OWNER INTEL AGENT CHAT PANEL (Cols: 7) */}
                        <div className="lg:col-span-7 bg-stone-950 border border-zinc-900 rounded-3xl p-5 flex flex-col justify-between overflow-hidden min-h-[380px]">
                          {/* Header */}
                          <div className="flex items-center gap-2 border-b border-zinc-900 pb-3.5 mb-4 shrink-0">
                            <Bot className="w-5 h-5 text-amber-500" />
                            <div>
                              <h5 className="font-bold text-stone-200 text-sm leading-none">Business Analytics Coach</h5>
                              <span className="text-[9px] text-stone-550 font-mono tracking-widest mt-1 uppercase block leading-none">Trained On Sales & Reviews</span>
                            </div>
                          </div>

                          {/* Historical chats */}
                          <div className="flex-1 overflow-y-auto space-y-3.5 pr-1 max-h-[220px] scrollbar-thin scrollbar-thumb-zinc-900 scrollbar-track-transparent">
                            {aiHistory.map((msg, i) => {
                              const isAi = msg.sender === 'ai';
                              return (
                                <div key={i} className={`flex ${isAi ? 'justify-start' : 'justify-end'}`}>
                                  <div className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-xs ${
                                    isAi 
                                      ? 'bg-zinc-900 text-stone-200 border border-zinc-800' 
                                      : 'bg-amber-500 text-black font-semibold'
                                  }`}>
                                    {msg.text.split('\n').map((line: any, liIdx: number) => (
                                      <span key={liIdx} className="block mt-1 first:mt-0 font-sans">
                                        {line}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              );
                            })}

                            {aiLoading && (
                              <div className="flex justify-start">
                                <div className="p-2 px-3 bg-zinc-900 text-amber-500 border border-zinc-900 rounded-xl text-[10px] font-mono flex items-center gap-1.5">
                                  <Sparkles className="w-3.5 h-3.5 animate-spin" />
                                  <span>Vijay Dada, let me look at our receipts ledger...</span>
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Chat prompt recommendations */}
                          <div className="flex gap-1 overflow-x-auto pb-1 mt-3 scrollbar-none select-none">
                            {[
                              'What are the top selling items?',
                              'What complaints appear repeatedly?',
                              'What should we promote this weekend?',
                              'Summarize customer reviews'
                            ].map(p => (
                              <button
                                key={p}
                                onClick={() => handleOwnerSearchQuery(p)}
                                className="px-2.5 py-1 bg-zinc-900 hover:bg-zinc-850 hover:text-white border border-zinc-900/30 text-[9px] text-stone-400 rounded-lg whitespace-nowrap transition-all font-sans cursor-pointer"
                              >
                                {p}
                              </button>
                            ))}
                          </div>

                          {/* Chat actions */}
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              handleOwnerSearchQuery(aiInput);
                            }}
                            className="flex items-center gap-2 border-t border-zinc-900/50 pt-3.5 mt-3 shrink-0"
                          >
                            <input
                              type="text"
                              placeholder="Vijay Dada, ask: what should we promo this sat?"
                              value={aiInput}
                              onChange={(e) => setAiInput(e.target.value)}
                              disabled={aiLoading}
                              className="flex-1 bg-zinc-905 border border-zinc-900 rounded-xl px-3 py-2.5 text-xs text-white placeholder-stone-600 focus:outline-none focus:border-amber-500/50"
                            />
                            <button
                              type="submit"
                              disabled={aiLoading || !aiInput.trim()}
                              className="bg-amber-500 hover:bg-amber-400 text-black font-semibold rounded-xl px-3 py-2 text-xs flex items-center justify-center cursor-pointer disabled:opacity-40"
                            >
                              Consult AI
                            </button>
                          </form>
                        </div>

                      </div>
                    </div>
                  )}

                  {/* TAB 2: ACTIVE WORK ORDERS */}
                  {activeTab === 'orders' && (
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <h4 className="font-sans font-black text-white text-xl tracking-tight uppercase">Recent Work Orders</h4>
                        <span className="text-xs text-stone-500 uppercase font-mono">Count: {orders.length} orders total</span>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs font-sans text-stone-300">
                          <thead className="text-[10px] uppercase tracking-widest font-mono text-stone-500 border-b border-zinc-900">
                            <tr>
                              <th className="py-3 px-2">Order ID</th>
                              <th className="py-3 px-2">Customer / Pin</th>
                              <th className="py-3 px-2">Order Type</th>
                              <th className="py-3 px-2">Items Breakdown</th>
                              <th className="py-3 px-2">Total Price</th>
                              <th className="py-3 px-2">Payment / UPI Status</th>
                              <th className="py-3 px-2">Order Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-zinc-900/60 leading-normal">
                            {orders.map(o => (
                              <tr key={o.id} className="hover:bg-zinc-900/30 transition-colors">
                                <td className="py-4 px-2 font-mono font-bold text-amber-500">{o.id}</td>
                                <td className="py-4 px-2">
                                  <span className="block font-bold text-white">{o.customerName}</span>
                                  <span className="block text-[10px] text-stone-500">{o.contactNumber}</span>
                                  {o.address && <span className="block text-[10px] text-amber-400 max-w-[150px] truncate" title={o.address}>Address: {o.address}</span>}
                                </td>
                                <td className="py-4 px-2 font-medium">
                                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                    o.orderType === 'Delivery' ? 'bg-indigo-950/40 text-indigo-400' :
                                    o.orderType === 'Takeaway' ? 'bg-orange-950/40 text-orange-400' : 'bg-green-950/40 text-green-400'
                                  }`}>
                                    {o.orderType}
                                  </span>
                                </td>
                                <td className="py-4 px-2 max-w-[200px] truncate">
                                  {o.items.map(i => `${i.name} (x${i.quantity})`).join(', ')}
                                </td>
                                <td className="py-4 px-2 font-mono font-extrabold text-white">₹{o.grandTotal}</td>
                                <td className="py-4 px-2">
                                  {o.utrNumber ? (
                                    <div className="space-y-1">
                                      <div className="text-[10px] leading-tight text-stone-400">
                                        <span className="block font-sans">UPI VPA: <span className="font-mono text-white font-medium">{o.upiId || 'N/A'}</span></span>
                                        <span className="block font-sans">UTR: <span className="font-mono text-emerald-400 font-bold tracking-wider select-all">{o.utrNumber}</span></span>
                                      </div>
                                      <div className="pt-0.5">
                                        {o.paymentStatus === 'VerifiedPaid' ? (
                                          <span className="inline-flex items-center gap-1 bg-emerald-500/10 text-emerald-400 text-[9px] font-black uppercase px-2 py-0.5 border border-emerald-500/15 rounded">
                                            ✓ CREDITED (PAID)
                                          </span>
                                        ) : o.paymentStatus === 'PendingVerification' ? (
                                          <div className="space-y-1.5">
                                            <span className="inline-flex items-center gap-1 bg-yellow-500/10 text-yellow-500 text-[9px] font-black uppercase px-2 py-0.5 border border-yellow-500/15 rounded animate-pulse">
                                              ⏳ PENDING LEDGER MATCH
                                            </span>
                                            <div className="flex gap-1.5">
                                              <button
                                                onClick={() => updateOrderPaymentStatus(o.id, 'VerifiedPaid', 'Accepted')}
                                                className="bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-[9px] uppercase px-2 py-0.5 rounded cursor-pointer transition-colors"
                                              >
                                                Verify Match
                                              </button>
                                              <button
                                                onClick={() => updateOrderPaymentStatus(o.id, 'Unpaid', 'Cancelled')}
                                                className="bg-red-500/20 hover:bg-red-500/40 text-red-400 font-extrabold text-[9px] uppercase px-2 py-0.5 rounded cursor-pointer transition-colors"
                                              >
                                                Reject
                                              </button>
                                            </div>
                                          </div>
                                        ) : (
                                          <span className="inline-flex items-center gap-1 bg-red-500/10 text-red-400 text-[9px] font-black uppercase px-2 py-0.5 border border-red-550/15 rounded">
                                            ✗ UNPAID / DECLINED
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  ) : (
                                    <div>
                                      <span className="inline-flex items-center bg-stone-850 text-stone-400 text-[9px] font-bold uppercase px-2 py-0.5 border border-white/5 rounded">
                                        💵 Spot Cash / COD
                                      </span>
                                    </div>
                                  )}
                                </td>
                                <td className="py-4 px-2">
                                  <select
                                    value={o.status}
                                    onChange={(e) => updateOrderStatus(o.id, e.target.value)}
                                    className={`text-xs font-bold rounded-lg border-none px-2 py-1 cursor-pointer focus:outline-none ${
                                      o.status === 'Completed' ? 'bg-emerald-900 text-emerald-300' :
                                      o.status === 'Pending' ? 'bg-amber-950 text-amber-400 animate-pulse' :
                                      o.status === 'Accepted' ? 'bg-blue-950 text-blue-300' :
                                      o.status === 'Preparing' ? 'bg-orange-950 text-orange-400' : 'bg-stone-900 text-stone-400'
                                    }`}
                                  >
                                    <option value="Pending">🕒 Pending</option>
                                    <option value="Accepted">✅ Accepted</option>
                                    <option value="Preparing">🔥 Preparing</option>
                                    <option value="Completed">🚚 Completed</option>
                                    <option value="Cancelled">❌ Cancelled</option>
                                  </select>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* TAB 3: MANAGE MENU PRICING (CRUD) */}
                  {activeTab === 'menu' && (
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <h4 className="font-sans font-black text-white text-xl tracking-tight uppercase">Menu Catalog Katta</h4>
                        <button
                          id="admin-add-item-trigger"
                          onClick={() => setShowAddForm(!showAddForm)}
                          className="flex items-center gap-1 bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs px-3.5 py-2 rounded-xl"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Add New Item</span>
                        </button>
                      </div>

                      {/* Add Item Overlay / Drawer form */}
                      <AnimatePresence>
                        {showAddForm && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="bg-zinc-900/60 border border-zinc-900 rounded-2xl p-5 mb-6 overflow-hidden"
                          >
                            <form onSubmit={handleAddNewItem} className="grid grid-cols-1 md:grid-cols-12 gap-4">
                              <div className="md:col-span-4 space-y-1">
                                <label className="block text-[10px] font-mono text-stone-500">Item Name</label>
                                <input
                                  type="text"
                                  required
                                  placeholder="Double Cheese Tandoor Pizza"
                                  value={newName}
                                  onChange={(e) => setNewName(e.target.value)}
                                  className="w-full bg-stone-950 text-white border border-zinc-850 rounded-lg p-2 text-xs focus:outline-none focus:border-amber-500/50"
                                />
                              </div>

                              <div className="md:col-span-2 space-y-1">
                                <label className="block text-[10px] font-mono text-stone-500">Category</label>
                                <select
                                  value={newCategory}
                                  onChange={(e) => setNewCategory(e.target.value)}
                                  className="w-full bg-stone-950 text-white border border-zinc-850 rounded-lg p-2 text-xs focus:outline-none"
                                >
                                  <option value="Pizza">Pizza</option>
                                  <option value="Pizza Pav">Pizza Pav</option>
                                  <option value="Sandwich Pav">Sandwich Pav</option>
                                  <option value="Plain Sandwich">Plain Sandwich</option>
                                  <option value="Cheese Sandwich">Cheese Sandwich</option>
                                  <option value="Vadapav">Vadapav</option>
                                  <option value="Maggie">Maggie</option>
                                  <option value="Pasta">Pasta</option>
                                  <option value="Fries">Fries</option>
                                  <option value="Momos">Momos</option>
                                  <option value="Shakes">Shakes</option>
                                </select>
                              </div>

                              <div className="md:col-span-2 space-y-1">
                                <label className="block text-[10px] font-mono text-stone-500">Base Price (₹)</label>
                                <input
                                  type="number"
                                  required
                                  value={newPrice}
                                  onChange={(e) => setNewPrice(Number(e.target.value))}
                                  className="w-full bg-stone-950 text-white border border-zinc-850 rounded-lg p-2 text-xs focus:outline-none"
                                />
                              </div>

                              <div className="md:col-span-1 space-y-1">
                                <label className="block text-[10px] font-mono text-stone-500">Veg</label>
                                <select
                                  value={newVeg ? 'true' : 'false'}
                                  onChange={(e) => setNewVeg(e.target.value === 'true')}
                                  className="w-full bg-stone-950 text-white border border-zinc-850 rounded-lg p-2 text-xs focus:outline-none"
                                >
                                  <option value="true">Veg</option>
                                  <option value="false">Non</option>
                                </select>
                              </div>

                              <div className="md:col-span-3 space-y-1">
                                <label className="block text-[10px] font-mono text-stone-500">Friendly Description</label>
                                <input
                                  type="text"
                                  placeholder="Mouth watering double cheese paneer block..."
                                  value={newDesc}
                                  onChange={(e) => setNewDesc(e.target.value)}
                                  className="w-full bg-stone-950 text-white border border-zinc-850 rounded-lg p-2 text-xs focus:outline-none focus:border-amber-500/50"
                                />
                              </div>

                              <div className="md:col-span-12 flex justify-end gap-2 mt-2">
                                <button
                                  type="button"
                                  onClick={() => setShowAddForm(false)}
                                  className="px-4 py-2 bg-zinc-950 text-xs text-stone-400 hover:text-white border border-zinc-900 rounded-xl"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="submit"
                                  className="px-4 py-2 bg-amber-500 text-black font-semibold text-xs rounded-xl"
                                >
                                  Insert Item
                                </button>
                              </div>
                            </form>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Items listing table for quick price tweaking */}
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs font-sans text-stone-300">
                          <thead className="text-[10px] uppercase font-mono tracking-widest text-stone-500 border-b border-zinc-900">
                            <tr>
                              <th className="py-2.5 px-2">ID</th>
                              <th className="py-2.5 px-2">Category</th>
                              <th className="py-2.5 px-2">Item Name</th>
                              <th className="py-2.5 px-2">Adjustable Prices</th>
                              <th className="py-2.5 px-2 text-center">Bestseller?</th>
                              <th className="py-2.5 px-2 text-center">Manage</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-zinc-900/60 leading-normal">
                            {menuItems.map(item => {
                              const isEditing = isEditingItem === item.id;
                              return (
                                <tr key={item.id} className="hover:bg-zinc-900/20 transition-all">
                                  <td className="py-3 px-2 font-mono font-bold text-stone-605">{item.id}</td>
                                  <td className="py-3 px-2">
                                    <span className="p-1 px-2 rounded-lg bg-zinc-900 border border-zinc-850 text-[10px] text-stone-400 uppercase font-mono font-bold">
                                      {item.category}
                                    </span>
                                  </td>
                                  <td className="py-3 px-2">
                                    <span className="block font-bold text-white">{item.name}</span>
                                    {item.description && <span className="block text-[10px] text-zinc-500 max-w-[200px] truncate" title={item.description}>{item.description}</span>}
                                  </td>
                                  <td className="py-2.5 px-2">
                                    {isEditing ? (
                                      <div className="flex flex-wrap gap-2.5 items-center">
                                        {item.prices.single !== undefined && (
                                          <div className="flex items-center gap-1">
                                            <span className="text-[9px] text-stone-500 uppercase font-mono font-semibold">Single:</span>
                                            <input
                                              type="number"
                                              className="w-16 bg-stone-950 border border-amber-900/30 text-amber-400 p-1 text-xs text-center rounded-lg focus:outline-none"
                                              value={editPriceSingle}
                                              onChange={(e) => setEditPriceSingle(Number(e.target.value))}
                                            />
                                          </div>
                                        )}
                                        {item.prices.size6 !== undefined && (
                                          <div className="flex items-center gap-1">
                                            <span className="text-[9px] text-stone-500 uppercase font-mono font-semibold">6":</span>
                                            <input
                                              type="number"
                                              className="w-16 bg-stone-950 border border-amber-900/30 text-amber-400 p-1 text-xs text-center rounded-lg focus:outline-none"
                                              value={editPriceSize6}
                                              onChange={(e) => setEditPriceSize6(Number(e.target.value))}
                                            />
                                          </div>
                                        )}
                                        {item.prices.size9 !== undefined && (
                                          <div className="flex items-center gap-1">
                                            <span className="text-[9px] text-stone-500 uppercase font-mono font-semibold">9":</span>
                                            <input
                                              type="number"
                                              className="w-16 bg-stone-950 border border-amber-900/30 text-amber-400 p-1 text-xs text-center rounded-lg focus:outline-none"
                                              value={editPriceSize9}
                                              onChange={(e) => setEditPriceSize9(Number(e.target.value))}
                                            />
                                          </div>
                                        )}
                                        {item.prices.half !== undefined && (
                                          <div className="flex items-center gap-1">
                                            <span className="text-[9px] text-stone-500 uppercase font-mono font-semibold">Half:</span>
                                            <input
                                              type="number"
                                              className="w-16 bg-stone-950 border border-amber-900/30 text-amber-400 p-1 text-xs text-center rounded-lg focus:outline-none"
                                              value={editPriceHalf}
                                              onChange={(e) => setEditPriceHalf(Number(e.target.value))}
                                            />
                                          </div>
                                        )}
                                        {item.prices.full !== undefined && (
                                          <div className="flex items-center gap-1">
                                            <span className="text-[9px] text-stone-500 uppercase font-mono font-semibold">Full:</span>
                                            <input
                                              type="number"
                                              className="w-16 bg-stone-950 border border-amber-900/30 text-amber-400 p-1 text-xs text-center rounded-lg focus:outline-none"
                                              value={editPriceFull}
                                              onChange={(e) => setEditPriceFull(Number(e.target.value))}
                                            />
                                          </div>
                                        )}
                                      </div>
                                    ) : (
                                      <div className="space-y-0.5 text-[11px]">
                                        {item.prices.single !== undefined && <span>Standard: <span className="text-amber-400 font-bold font-mono">₹{item.prices.single}</span></span>}
                                        {item.prices.size6 !== undefined && <span className="mr-3">6": <span className="text-amber-400 font-bold font-mono">₹{item.prices.size6}</span></span>}
                                        {item.prices.size9 !== undefined && <span>9": <span className="text-amber-400 font-bold font-mono">₹{item.prices.size9}</span></span>}
                                        {item.prices.half !== undefined && <span className="mr-3">Half: <span className="text-amber-400 font-bold font-mono">₹{item.prices.half}</span></span>}
                                        {item.prices.full !== undefined && <span>Full: <span className="text-amber-400 font-bold font-mono">₹{item.prices.full}</span></span>}
                                      </div>
                                    )}
                                  </td>
                                  <td className="py-2.5 px-2 text-center">
                                    {isEditing ? (
                                      <input
                                        type="checkbox"
                                        checked={editPopular}
                                        onChange={(e) => setEditPopular(e.target.checked)}
                                        className="w-4 h-4 text-amber-500 focus:ring-0 focus:ring-offset-0 bg-stone-950 border border-zinc-900 rounded"
                                      />
                                    ) : (
                                      <span className={`${item.popular ? 'text-amber-400 font-bold uppercase text-[10px]' : 'text-stone-701 font-mono text-[9px]'}`}>
                                        {item.popular ? '🔥 Yes Bestseller' : 'No'}
                                      </span>
                                    )}
                                  </td>
                                  <td className="py-2.5 px-2 text-center">
                                    {isEditing ? (
                                      <div className="flex items-center justify-center gap-1.5">
                                        <button
                                          onClick={() => handleSaveItemEdit(item)}
                                          className="p-1 px-2.5 bg-green-500 text-black font-semibold rounded-lg text-[10px] hover:bg-green-400"
                                        >
                                          Save
                                        </button>
                                        <button
                                          onClick={() => setIsEditingItem(null)}
                                          className="p-1 px-2.5 bg-zinc-900 text-stone-400 hover:text-white rounded-lg text-[10px] border border-zinc-850"
                                        >
                                          Cancel
                                        </button>
                                      </div>
                                    ) : (
                                      <div className="flex items-center justify-center gap-2">
                                        <button
                                          onClick={() => {
                                            setIsEditingItem(item.id);
                                            setEditPriceSingle(item.prices.single || 0);
                                            setEditPriceSize6(item.prices.size6 || 0);
                                            setEditPriceSize9(item.prices.size9 || 0);
                                            setEditPriceHalf(item.prices.half || 0);
                                            setEditPriceFull(item.prices.full || 0);
                                            setEditPopular(item.popular);
                                          }}
                                          className="p-1 text-amber-400 hover:text-white hover:bg-zinc-900 rounded-lg"
                                          title="Edit Price"
                                        >
                                          <Edit3 className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                          onClick={() => handleDeleteItem(item.id)}
                                          className="p-1 text-rose-500 hover:text-white hover:bg-zinc-900 rounded-lg"
                                          title="Delete Item"
                                        >
                                          <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                      </div>
                                    )}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* TAB 4: REVIEWS & FEEDBACK TICKETS */}
                  {activeTab === 'reviews' && (
                    <div className="space-y-8">
                      {/* Section 1: Feedback */}
                      <div className="space-y-4">
                        <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
                          <h4 className="font-sans font-black text-white text-base tracking-tight uppercase">Raw Customer Feedback ({feedback.length})</h4>
                          <span className="text-[10px] text-stone-500 font-mono italic">Submitted via dynamic panel</span>
                        </div>

                        <div className="space-y-3.5 max-h-[220px] overflow-y-auto pr-2 scrollbar-thin">
                          {feedback.map(fd => (
                            <div key={fd.id} className="bg-zinc-900/40 border border-zinc-900 rounded-xl p-4 text-xs font-sans">
                              <div className="flex items-start justify-between mb-2">
                                <div>
                                  <span className="block font-bold text-white">{fd.customerName}</span>
                                  <span className="block text-[10px] text-stone-500">{fd.emailOrPhone || 'No contact provided'}</span>
                                </div>
                                <div className="flex items-center gap-0.5" title={`${fd.rating} stars`}>
                                  {Array.from({ length: 5 }).map((_, idx) => (
                                    <Star
                                      key={idx}
                                      className={`w-3 h-3 ${idx < fd.rating ? 'text-amber-400 fill-current' : 'text-stone-800'}`}
                                    />
                                  ))}
                                </div>
                              </div>
                              <p className="text-stone-300 font-light leading-relaxed">"{fd.message}"</p>
                              <span className="block text-[9px] text-stone-550 font-mono mt-1 text-right">{new Date(fd.timestamp).toLocaleString()}</span>
                            </div>
                          ))}
                          {feedback.length === 0 && <p className="text-xs text-stone-500 font-light">No anonymous suggestions filed yet.</p>}
                        </div>
                      </div>

                      {/* Section 2: Manage active user reviews */}
                      <div className="space-y-4">
                        <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
                          <h4 className="font-sans font-black text-white text-base tracking-tight uppercase">User Testimonials ({reviews.length})</h4>
                          <span className="text-[10px] text-stone-500 font-mono italic">Publicly displayed</span>
                        </div>

                        <p className="text-xs text-stone-400 font-light">
                          Note: Vijay Dada can write reply messages under testimonials directly in the main website reviews list. Make sure you are logged in, then click the "Respond" button of the corresponding card in reviews section!
                        </p>
                      </div>
                    </div>
                  )}

                </div>
              </>
            )}

          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
