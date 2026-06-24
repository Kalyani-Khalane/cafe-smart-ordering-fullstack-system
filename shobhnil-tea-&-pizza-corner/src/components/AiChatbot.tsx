import { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ChatMessage } from '../types';

interface AiChatbotProps {
  onEventTrack: (type: 'page_view' | 'add_to_cart' | 'favorite_add' | 'ask_ai_customer' | 'ask_ai_owner') => void;
  isOpen: boolean;
  onToggle: () => void;
}

const SAMPLE_QUESTIONS = [
  'What is your cheapest pizza?',
  'Which items are under ₹100?',
  'Do you deliver to hostels?',
  'What time do you close?',
  'Do you have paneer options?'
];

export default function AiChatbot({ onEventTrack, isOpen, onToggle }: AiChatbotProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'ai',
      text: "Hey! I am Shobhnil's AI Cafe Assistant 🍕☕. Ask me anything about our pizzas, vadapav, maggie, timings, prices, or hostel deliveries within Shirpur!",
      timestamp: new Date().toISOString()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    // Track analytics event
    onEventTrack('ask_ai_customer');

    const userMsg: ChatMessage = {
      id: 'user_' + Date.now(),
      sender: 'user',
      text,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat/customer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history: messages })
      });

      const data = await response.json();
      const replyText = data.reply || "I didn't quite get that. Try asking for specific menu items, or message Vijay Dada at 08888880627!";

      setMessages(prev => [...prev, {
        id: 'ai_' + Date.now(),
        sender: 'ai',
        text: replyText,
        timestamp: new Date().toISOString()
      }]);

    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, {
        id: 'ai_' + Date.now(),
        sender: 'ai',
        text: "Uh oh! Our system took slightly longer to reply. Please check your connectivity and try again, or chat directly to Vijay Nikam on WhatsApp!",
        timestamp: new Date().toISOString()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div id="ai-chatbot-wrapper" className="fixed bottom-6 right-6 z-50">
      {/* Floating Sparkly Trigger Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            id="chat-trigger-btn"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onToggle}
            className="p-4 bg-[#D4AF37] text-black font-extrabold rounded-full flex items-center justify-center shadow-lg shadow-[#D4AF37]/20 border border-white/10 active:scale-95 animate-bounce-slow cursor-pointer relative"
          >
            {/* Sparkle badge */}
            <span className="absolute -top-1 -right-1 bg-white text-black font-semibold text-[8px] px-1.5 py-0.5 rounded-full border border-black uppercase font-mono tracking-widest leading-none">
              AI
            </span>
            <Bot className="w-6 h-6 animate-pulse" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Floating Chat Interface */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="chat-modal-window"
            initial={{ opacity: 0, y: 100, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.9 }}
            className="w-[90vw] sm:w-[380px] h-[520px] bg-[#0a0a0a] border border-white/10 rounded-[32px] shadow-2xl flex flex-col justify-between overflow-hidden"
          >
            {/* Header */}
            <div className="bg-[#141414] p-4 border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#D4AF37]/10 border border-[#D4AF37]/25 text-[#D4AF37] flex items-center justify-center relative">
                  <Bot className="w-4.5 h-4.5" />
                  <span className="absolute bottom-0 right-0 w-2 h-2 bg-green-500 border border-neutral-950 rounded-full" />
                </div>
                <div>
                  <h4 className="text-white font-black text-xs uppercase tracking-wide leading-none font-sans">Dada's AI Assistant</h4>
                  <span className="text-[9px] text-stone-500 font-mono tracking-widest mt-1 uppercase block font-semibold">Knowledge Base Active</span>
                </div>
              </div>
              <button
                onClick={onToggle}
                className="p-1.5 text-stone-500 hover:text-white rounded-lg bg-[#0a0a0a] border border-white/5 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages Pane */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-zinc-950/25 scrollbar-thin scrollbar-thumb-zinc-900 scrollbar-track-transparent">
              {messages.map(msg => {
                const isAi = msg.sender === 'ai';
                return (
                  <div
                    key={msg.id}
                    className={`flex ${isAi ? 'justify-start' : 'justify-end'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed ${
                        isAi
                           ? 'bg-[#141414] text-stone-200 border border-white/5 rounded-tl-none font-sans shadow'
                           : 'bg-[#D4AF37] text-black font-bold rounded-tr-none font-sans shadow-md shadow-[#D4AF37]/5'
                      }`}
                    >
                      {/* Splitting block text by newline if any to make it super elegant */}
                      {msg.text.split('\n').map((line, lIdx) => (
                        <span key={lIdx} className="block mt-1 first:mt-0 font-sans">
                          {line}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}

              {/* Loader */}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-[#141414] border border-white/5 text-stone-400 rounded-2xl rounded-tl-none px-4 py-3 flex items-center gap-1.5 text-[9px] font-mono font-semibold tracking-wider">
                    <Sparkles className="w-3.5 h-3.5 animate-spin text-[#D4AF37]" />
                    <span>Vijay Dada's Chef Bot reading menu...</span>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Quick Suggestions Shelf */}
            <div className="border-t border-white/5 bg-[#141414]/40 p-2 overflow-x-auto flex gap-1.5 scrollbar-none shrink-0">
              {SAMPLE_QUESTIONS.map(q => (
                <button
                  key={q}
                  onClick={() => handleSendMessage(q)}
                  className="px-2.5 py-1.5 bg-[#1a1614] hover:bg-neutral-900 text-[#D4AF37] font-semibold border border-[#D4AF37]/15 text-[10px] rounded-xl whitespace-nowrap transition-all font-sans cursor-pointer shrink-0"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Form submission */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage(inputText);
              }}
              className="p-3 border-t border-white/5 bg-white/5 flex items-center gap-2"
            >
              <input
                id="ai-user-query-input"
                type="text"
                placeholder="Ask about prices, veg options..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                disabled={isLoading}
                className="flex-1 bg-black border border-white/5 rounded-xl px-3 py-2.5 text-xs text-white placeholder-stone-600 focus:outline-none focus:border-[#D4AF37]/50"
              />
              <button
                id="ai-query-submit"
                type="submit"
                disabled={isLoading || !inputText.trim()}
                className="p-2.5 bg-[#D4AF37] hover:bg-[#D4AF37]/90 text-black font-bold rounded-xl cursor-pointer disabled:opacity-40"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
