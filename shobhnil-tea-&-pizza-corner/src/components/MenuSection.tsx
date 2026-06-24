import { useState, useMemo } from 'react';
import { MenuItem } from '../types';
import { Search, Heart, Plus, ShoppingBag, Sparkles, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface MenuSectionProps {
  menuItems: MenuItem[];
  favorites: string[];
  onToggleFavorite: (itemId: string) => void;
  onAddToCart: (item: MenuItem, sizeKey: 'single' | 'size6' | 'size9' | 'half' | 'full', price: number) => void;
}

const CATEGORIES = [
  'All',
  'Tea',
  'Pizza',
  'Pizza Pav',
  'Sandwich Pav',
  'Plain Sandwich',
  'Cheese Sandwich',
  'Vadapav',
  'Maggie',
  'Pasta',
  'Fries',
  'Momos',
  'Shakes',
  'Desserts'
];

export default function MenuSection({
  menuItems,
  favorites,
  onToggleFavorite,
  onAddToCart
}: MenuSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [sortBy, setSortBy] = useState<'popular' | 'priceLow' | 'priceHigh' | 'name'>('popular');

  // Track the size configuration toggles chosen by users on individual item cards
  // key: itemId, value: price key ('size6'/'size9' or 'half'/'full')
  const [itemSelections, setItemSelections] = useState<{ [key: string]: 'single' | 'size6' | 'size9' | 'half' | 'full' }>({});

  const handleSizeChange = (itemId: string, size: 'single' | 'size6' | 'size9' | 'half' | 'full') => {
    setItemSelections(prev => ({
      ...prev,
      [itemId]: size
    }));
  };

  // Filter and sort items dynamically
  const filteredItems = useMemo(() => {
    let result = [...menuItems];

    // Filter by search query
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      result = result.filter(item => 
        item.name.toLowerCase().includes(query) || 
        item.category.toLowerCase().includes(query) ||
        (item.description && item.description.toLowerCase().includes(query))
      );
    }

    // Filter by active category
    if (activeCategory !== 'All') {
      result = result.filter(item => {
        if (activeCategory === 'Fries') {
          return item.category === 'Fries' || item.category === 'Snacks';
        }
        return item.category === activeCategory;
      });
    }

    // Helper to get prices array cleanly
    const getPricesList = (prices: MenuItem['prices']): number[] => {
      const vals: number[] = [];
      if (prices.single !== undefined) vals.push(prices.single);
      if (prices.size6 !== undefined) vals.push(prices.size6);
      if (prices.size9 !== undefined) vals.push(prices.size9);
      if (prices.half !== undefined) vals.push(prices.half);
      if (prices.full !== undefined) vals.push(prices.full);
      return vals;
    };

    // Sort
    if (sortBy === 'popular') {
      result.sort((a, b) => (b.popular ? 1 : 0) - (a.popular ? 1 : 0));
    } else if (sortBy === 'priceLow') {
      result.sort((a, b) => {
        const aPrices = getPricesList(a.prices);
        const bPrices = getPricesList(b.prices);
        const aPrice = aPrices.length > 0 ? Math.min(...aPrices) : 0;
        const bPrice = bPrices.length > 0 ? Math.min(...bPrices) : 0;
        return aPrice - bPrice;
      });
    } else if (sortBy === 'priceHigh') {
      result.sort((a, b) => {
        const aPrices = getPricesList(a.prices);
        const bPrices = getPricesList(b.prices);
        const aPrice = aPrices.length > 0 ? Math.max(...aPrices) : 0;
        const bPrice = bPrices.length > 0 ? Math.max(...bPrices) : 0;
        return bPrice - aPrice;
      });
    } else if (sortBy === 'name') {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
  }, [menuItems, searchQuery, activeCategory, sortBy]);

  return (
    <section id="menu" className="py-24 px-4 bg-[#0a0a0a] border-t border-b border-white/5">
      <div className="max-w-6xl mx-auto">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <span className="text-[10px] sm:text-xs font-mono font-black tracking-[0.25em] text-[#D4AF37] uppercase block mb-1">
              Select & Savor
            </span>
            <h2 className="font-sans font-black tracking-tight text-white text-3xl sm:text-5xl uppercase">
              Menu <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-[#D4AF37] to-amber-500">Katta</span>
            </h2>
            <p className="text-stone-400 text-xs sm:text-sm font-light max-w-lg mt-2 font-sans leading-relaxed break-words whitespace-normal">
              Shirpur’s authentic items prepared hot and fresh. Customize your pizzas, load extra cheese, choose favorite sizes, and place your order.
            </p>
          </div>

          {/* Quick Sort Options */}
          <div className="flex items-center gap-3 text-xs font-medium self-start md:self-auto bg-[#1a1614] border border-white/5 p-2 rounded-xl">
            <span className="text-stone-500 font-mono px-2 uppercase text-[10px] tracking-wide font-bold">Sort By:</span>
            <select
              id="menu-sort-selector"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-[#0a0a0a] text-[#D4AF37] border border-white/15 rounded-lg px-2.5 py-1 focus:ring-1 focus:ring-[#D4AF37] transition-all font-sans cursor-pointer focus:outline-none text-[11px]"
            >
              <option value="popular">Popularity 🔥</option>
              <option value="priceLow">Price: Low to High 📈</option>
              <option value="priceHigh">Price: High to Low 📉</option>
              <option value="name">Alphabetical (A-Z)</option>
            </select>
          </div>
        </div>

        {/* Search Bar & Categories Swiper */}
        <div id="search-filter-controls" className="space-y-6 mb-12">
          {/* Search bar */}
          <div className="relative w-full max-w-xl mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-500 w-5 h-5 animate-pulse" />
            <input
              id="menu-search-input"
              type="text"
              placeholder="Search pizza, Pav, spicy Maggie, Paan shake..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#1a1614] hover:bg-[#141414] focus:bg-black border border-white/5 focus:border-[#D4AF37]/50 rounded-2xl pl-12 pr-4 py-3.5 text-white placeholder-stone-500 focus:outline-none text-xs transition-all shadow-inner shadow-black"
            />
          </div>

          {/* Categories Tab Pill Swiper */}
          <div id="menu-categories-rack" className="grid grid-cols-3 gap-1.5 sm:flex sm:flex-wrap sm:items-center sm:justify-center sm:gap-2 pb-4">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`w-full flex items-center justify-center text-center min-h-[38px] px-1 py-1 rounded-lg text-[8px] min-[350px]:text-[8.5px] min-[390px]:text-[9.5px] font-bold font-sans uppercase tracking-tight sm:w-auto sm:px-4 sm:py-2 sm:rounded-xl sm:text-[10px] sm:tracking-widest sm:whitespace-nowrap transition-all border cursor-pointer ${
                  activeCategory === cat
                    ? 'bg-[#D4AF37] text-black border-none font-black shadow-lg shadow-[#D4AF37]/30 scale-102'
                    : 'bg-[#1a1614] text-stone-400 border-white/5 hover:text-white hover:bg-[#141414] hover:border-white/10'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Menu Cards Grid */}
        <AnimatePresence mode="popLayout">
          {filteredItems.length === 0 ? (
            <motion.div
              id="menu-empty-state"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="text-center py-20 bg-zinc-950/30 border border-zinc-900 rounded-3xl max-w-md mx-auto"
            >
              <AlertCircle className="w-12 h-12 text-stone-600 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-white mb-1">No items found</h3>
              <p className="text-zinc-500 text-xs px-6">
                We couldn't find any menu item matching "{searchQuery}" under "{activeCategory}". Try searching on shorter terms!
              </p>
            </motion.div>
          ) : (
            <motion.div
              id="menu-grid-items"
              layout
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6"
            >
              {filteredItems.map((item, idx) => {
                // Determine sizes available
                const availableSizes: Array<'single' | 'size6' | 'size9' | 'half' | 'full'> = [];
                if (item.prices.single !== undefined) availableSizes.push('single');
                if (item.prices.size6 !== undefined) availableSizes.push('size6');
                if (item.prices.size9 !== undefined) availableSizes.push('size9');
                if (item.prices.half !== undefined) availableSizes.push('half');
                if (item.prices.full !== undefined) availableSizes.push('full');

                // Determine current selected price key
                const currentSelection = itemSelections[item.id] || availableSizes[0];
                const finalSelection = availableSizes.includes(currentSelection) ? currentSelection : availableSizes[0];
                const currentPrice = item.prices[finalSelection] || 0;

                // Favorite checked state
                const isFavorite = favorites.includes(item.id);

                // Alternating organic grid style
                const isDarker = idx % 2 === 0;
                const cardBg = isDarker ? "bg-[#141414]" : "bg-[#1a1614]";

                return (
                  <motion.div
                    key={item.id}
                    layoutId={item.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.35 }}
                    className={`group relative ${cardBg} hover:bg-[#1a1614] border border-white/5 hover:border-[#D4AF37]/35 rounded-2xl sm:rounded-3xl p-3.5 sm:p-6 flex flex-col justify-between transition-all duration-300 shadow-xl overflow-hidden`}
                  >
                    {/* Mobile compact layout (visible only on mobile) */}
                    <div className="flex flex-col sm:hidden w-full">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          {/* Badge & Veg Indicator */}
                          <div className="flex items-center gap-1.5 mb-1.5">
                            <span 
                              className={`w-3.5 h-3.5 rounded border flex items-center justify-center p-0.5 ${
                                item.veg ? 'border-green-600 bg-green-950/10' : 'border-red-600 bg-red-950/10'
                              }`}
                            >
                              <span className={`w-1 h-1 rounded-full ${item.veg ? 'bg-green-500' : 'bg-red-500'}`} />
                            </span>
                            {item.popular && (
                              <span className="bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/20 px-1.5 py-0.5 rounded text-[8px] uppercase font-bold tracking-wider font-mono">
                                Best 🔥
                              </span>
                            )}
                          </div>

                          {/* Title */}
                          <h3 className="text-sm font-bold text-white uppercase tracking-tight truncate">
                            {item.name}
                          </h3>

                          {/* Description */}
                          {item.description && (
                            <p className="text-stone-400 text-[11px] font-light leading-snug line-clamp-1 mt-0.5">
                              {item.description}
                            </p>
                          )}
                        </div>

                        {/* Favorite button */}
                        <button
                          onClick={() => onToggleFavorite(item.id)}
                          className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                            isFavorite
                              ? 'bg-[#D4AF37]/10 text-[#D4AF37] border-[#D4AF37]/30'
                              : 'bg-stone-900 text-stone-500 border-white/5'
                          }`}
                        >
                          <Heart className={`w-3.5 h-3.5 ${isFavorite ? 'fill-current' : ''}`} />
                        </button>
                      </div>

                      {/* Sizes Selection for Mobile if multiple */}
                      {availableSizes.length > 1 && (
                        <div className="flex items-center gap-1 bg-black/20 p-1 rounded-lg mt-2 border border-white/5 overflow-x-auto scrollbar-none">
                          <span className="text-[8.5px] uppercase font-mono font-bold text-stone-500 pl-1">Size:</span>
                          <div className="flex gap-1 ml-auto">
                            {availableSizes.map(sizeKey => {
                              const label = sizeKey === 'size6' ? '6"' 
                                          : sizeKey === 'size9' ? '9"'
                                          : sizeKey === 'half' ? '½'
                                          : 'Full';
                              const active = finalSelection === sizeKey;
                              return (
                                <button
                                  key={sizeKey}
                                  onClick={() => handleSizeChange(item.id, sizeKey)}
                                  className={`px-1.5 py-0.5 rounded text-[8px] font-bold font-sans transition-all uppercase cursor-pointer ${
                                    active
                                      ? 'bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37]/40'
                                      : 'text-stone-400'
                                  }`}
                                >
                                  {label} (₹{item.prices[sizeKey]})
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Price & Add Button */}
                      <div className="flex items-center justify-between border-t border-white/5 pt-2.5 mt-2.5">
                        <div>
                          <span className="text-stone-500 text-[8px] uppercase block font-mono font-bold leading-none mb-0.5">Price</span>
                          <span className="text-base font-black text-[#D4AF37] font-mono leading-none">
                            ₹{currentPrice}
                          </span>
                        </div>

                        <button
                          id={`add-to-cart-mob-${item.id}`}
                          onClick={() => onAddToCart(item, finalSelection, currentPrice)}
                          className="bg-[#1a1614] hover:bg-[#D4AF37] border border-[#D4AF37]/30 hover:border-[#D4AF37] text-[#D4AF37] hover:text-black font-black text-[10px] px-3 py-1.5 rounded-lg flex items-center gap-1 transition-all active:scale-95 cursor-pointer uppercase tracking-wider"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add</span>
                        </button>
                      </div>
                    </div>

                    {/* Desktop full detailed layout (hidden on mobile) */}
                    <div className="hidden sm:flex sm:flex-col sm:justify-between h-full w-full">
                      {/* Top tags */}
                      <div className="flex items-center justify-between mb-4">
                        {/* Veg indicator & Badge */}
                        <div className="flex items-center gap-1.5">
                          <span 
                            className={`w-4 h-4 rounded border flex items-center justify-center p-0.5 ${
                              item.veg ? 'border-green-600 bg-green-950/10' : 'border-red-600 bg-red-950/10'
                            }`}
                            title={item.veg ? "Pure Vegetarian" : "Non-Vegetarian"}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${item.veg ? 'bg-green-500' : 'bg-red-500'}`} />
                          </span>
                          
                          {item.popular && (
                            <span className="bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/20 px-2 py-0.5 rounded text-[9px] uppercase font-bold tracking-widest font-mono">
                              Bestseller 🔥
                            </span>
                          )}
                          {!item.popular && item.category === 'Pizza' && (
                            <span className="bg-stone-900 text-stone-400 border border-stone-800 px-2 py-0.5 rounded text-[9px] uppercase font-bold tracking-widest font-mono">
                              Pizza 🍕
                            </span>
                          )}
                        </div>

                        {/* Favorite Button */}
                        <button
                          onClick={() => onToggleFavorite(item.id)}
                          className={`p-2 rounded-xl border transition-all cursor-pointer ${
                            isFavorite
                              ? 'bg-[#D4AF37]/10 text-[#D4AF37] border-[#D4AF37]/30'
                              : 'bg-[#1a1614] text-stone-500 border-white/5 hover:text-white hover:border-stone-500'
                          }`}
                          title={isFavorite ? "Remove from Favorites" : "Mark as Favorite"}
                        >
                          <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
                        </button>
                      </div>

                      {/* Title & Desc */}
                      <div className="mb-4">
                        <h3 className="text-base font-bold text-white mb-1.5 group-hover:text-[#D4AF37] transition-colors font-sans uppercase tracking-tight">
                          {item.name}
                        </h3>
                        {item.description && (
                          <p className="text-stone-400 text-xs font-light leading-relaxed font-sans line-clamp-2">
                            {item.description}
                          </p>
                        )}
                      </div>

                      {/* Sizings Selector bar (Pizza / Shakes only) */}
                      {availableSizes.length > 1 && (
                        <div className="bg-black/35 border border-white/5 rounded-xl p-1 mb-4 flex items-center justify-between">
                          <span className="text-[9px] uppercase font-mono font-bold text-stone-400 px-2 tracking-wide">Selection:</span>
                          <div className="flex gap-1">
                            {availableSizes.map(sizeKey => {
                              const label = sizeKey === 'size6' ? '6"' 
                                          : sizeKey === 'size9' ? '9"'
                                          : sizeKey === 'half' ? '½'
                                          : 'Full';
                              const active = finalSelection === sizeKey;
                              return (
                                <button
                                  key={sizeKey}
                                  onClick={() => handleSizeChange(item.id, sizeKey)}
                                  className={`px-2 py-1 rounded-lg text-[9px] font-bold font-sans tracking-tight transition-all uppercase cursor-pointer ${
                                    active
                                      ? 'bg-[#D4AF37]/15 text-[#D4AF37] border border-[#D4AF37]/30 shadow'
                                      : 'text-stone-500 hover:text-stone-300'
                                  }`}
                                >
                                  {label} (₹{item.prices[sizeKey]})
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Sizing display for non-pizza standard size items */}
                      {availableSizes.length === 1 && (
                        <div className="h-6 mb-4 flex items-center">
                          <span className="text-[10px] font-mono text-stone-500 font-semibold uppercase tracking-wider">
                            Standard Portion (1 Serves)
                          </span>
                        </div>
                      )}

                      {/* Price and Add button area */}
                      <div className="flex items-center justify-between border-t border-white/5 pt-4 mt-2">
                        <div>
                          <span className="text-stone-500 text-[10px] uppercase block leading-none font-mono font-bold tracking-wider">Price</span>
                          <span className="text-2xl font-black text-[#D4AF37] font-mono">
                            ₹{currentPrice}
                          </span>
                        </div>

                        <button
                          id={`add-to-cart-${item.id}`}
                          onClick={() => onAddToCart(item, finalSelection, currentPrice)}
                          className="bg-[#141414] hover:bg-[#D4AF37] border border-[#D4AF37]/20 hover:border-[#D4AF37] text-[#D4AF37] hover:text-black font-black text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition-all shadow-md active:scale-95 cursor-pointer uppercase tracking-wider"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add To Cart</span>
                        </button>
                      </div>
                    </div>

                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
