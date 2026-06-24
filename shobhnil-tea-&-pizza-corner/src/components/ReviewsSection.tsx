import { useState, FormEvent } from 'react';
import { Review } from '../types';
import { Star, MessageSquare, Compass, Send, CheckCircle2, Award, HeartHandshake } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ReviewsSectionProps {
  reviews: Review[];
  onSubmitReview: (reviewData: { customerName: string; rating: number; comment: string }) => Promise<void>;
  onSubmitFeedback: (feedbackData: { customerName: string; rating: number; emailOrPhone: string; message: string }) => Promise<void>;
  isAdminLoggedIn: boolean;
  onRespondToReview: (reviewId: string, responseText: string) => Promise<void>;
}

export default function ReviewsSection({
  reviews,
  onSubmitReview,
  onSubmitFeedback,
  isAdminLoggedIn,
  onRespondToReview
}: ReviewsSectionProps) {
  // Dual-Tab selection active state
  const [activeFormTab, setActiveFormTab] = useState<'review' | 'feedback'>('review');

  // Shared form inputs
  const [formName, setFormName] = useState('');
  const [formRating, setFormRating] = useState(5);
  const [formComment, setFormComment] = useState('');
  const [feedbackEmail, setFeedbackEmail] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // States for owner responses
  const [activeRespondId, setActiveRespondId] = useState<string | null>(null);
  const [responseText, setResponseText] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formComment.trim()) return;

    setIsSubmitting(true);
    try {
      if (activeFormTab === 'review') {
        await onSubmitReview({
          customerName: formName,
          rating: formRating,
          comment: formComment
        });
      } else {
        await onSubmitFeedback({
          customerName: formName,
          rating: formRating,
          emailOrPhone: feedbackEmail,
          message: formComment
        });
      }

      setFormName('');
      setFormComment('');
      setFeedbackEmail('');
      setFormRating(5);
      setSubmitSuccess(true);
      setTimeout(() => setSubmitSuccess(false), 4000);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRespondSubmit = async (reviewId: string) => {
    if (!responseText.trim()) return;
    try {
      await onRespondToReview(reviewId, responseText);
      setResponseText('');
      setActiveRespondId(null);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <section id="reviews" className="py-24 px-4 bg-[#0a0a0a] border-t border-b border-white/5">
      <div className="max-w-5xl mx-auto">
        
        {/* Title */}
        <div className="text-center mb-16">
          <span className="text-[10px] sm:text-xs font-mono font-black tracking-[0.25em] text-[#D4AF37] uppercase block mb-1">
            Student Testimonials
          </span>
          <h2 className="font-sans font-black tracking-tight text-white text-3xl sm:text-5xl uppercase">
            What Shirpur Says <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-[#D4AF37] to-amber-500">About Us</span>
          </h2>
          <p className="text-stone-400 text-xs sm:text-sm max-w-lg mx-auto mt-2 font-sans font-light leading-relaxed break-words whitespace-normal">
            Loved by RCPIT college hostel students, local families, and group celebrations. Read our original student feedback Kattas.
          </p>
        </div>

        {/* Outer Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* Reviews List (Columns: 7/12) */}
          <div className="lg:col-span-7 space-y-6">
            <h3 className="text-sm font-bold text-white flex items-center justify-between mb-4 font-sans border-b border-white/5 pb-3 uppercase tracking-wider">
              <span className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#D4AF37]" />
                <span>Visitor Reviews & Feedbacks ({reviews.length})</span>
              </span>
              <span className="text-[9px] font-mono text-stone-500 normal-case">Includes Direct Suggestions</span>
            </h3>

            <div className="space-y-4 max-h-[700px] overflow-y-auto pr-2 scrollbar-none">
              <AnimatePresence mode="popLayout">
                {reviews.map((rev, i) => {
                  const isDarker = i % 2 === 0;
                  const revBg = isDarker ? "bg-[#141414]" : "bg-[#1a1614]";
                  return (
                    <motion.div
                      key={rev.id}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.4, delay: i * 0.05 }}
                      className={`${revBg} border border-white/5 hover:border-[#D4AF37]/20 rounded-3xl p-5 shadow-lg transition-all`}
                    >
                      {/* Review Header */}
                      <div className="flex items-start justify-between gap-4 mb-2.5">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="font-bold text-sm text-white uppercase tracking-tight leading-none">
                              {rev.customerName}
                            </h4>
                            
                            {/* Feedback badge indicators */}
                            {rev.isFeedback ? (
                              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-[8px] bg-amber-950/40 text-[#D4AF37] border border-[#D4AF37]/15 font-bold tracking-wider rounded font-mono uppercase leading-none">
                                <Award className="w-2.5 h-2.5" /> Direct Suggestion
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[8px] bg-stone-900 text-stone-400 border border-white/5 font-mono rounded uppercase leading-none">
                                Public card
                              </span>
                            )}
                          </div>
                          <span className="text-[9px] text-stone-500 font-mono tracking-wider block">
                            {new Date(rev.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                          </span>
                        </div>

                        {/* Display Stars count */}
                        <div className="flex items-center gap-0.5" title={`${rev.rating} stars`}>
                          {Array.from({ length: 5 }).map((_, idx) => (
                            <Star
                              key={idx}
                              className={`w-3.5 h-3.5 ${
                                idx < rev.rating ? 'text-[#D4AF37] fill-current' : 'text-stone-800'
                              }`}
                            />
                          ))}
                        </div>
                      </div>

                      {/* Customer Comment Message */}
                      <p className="text-stone-300 text-xs font-light leading-relaxed mb-4 font-sans block italic">
                        "{rev.comment}"
                      </p>

                      {/* Owner Response block */}
                      {rev.ownerResponse ? (
                        <div className="bg-[#D4AF37]/5 border-l-2 border-[#D4AF37] rounded-r-2xl p-3 text-xs text-amber-205">
                          <span className="block font-bold text-[#D4AF37] uppercase tracking-widest text-[8px] font-mono mb-1 leading-none">
                            Vijay Dada Reply:
                          </span>
                          <p className="font-serif italic font-light">"{rev.ownerResponse}"</p>
                        </div>
                      ) : (
                        isAdminLoggedIn && (
                          <div className="mt-2.5 border-t border-white/5 pt-2.5">
                            {activeRespondId === rev.id ? (
                              <div className="space-y-2">
                                <textarea
                                  value={responseText}
                                  onChange={(e) => setResponseText(e.target.value)}
                                  placeholder="Write owner response... (visible on main page)"
                                  className="w-full bg-[#0a0a0a] text-[#F5F5DC] border border-white/10 rounded-xl p-2.5 text-xs focus:outline-none focus:border-[#D4AF37]/45"
                                  rows={2}
                                />
                                <div className="flex justify-end gap-2 text-[11px]">
                                  <button
                                    onClick={() => {
                                      setActiveRespondId(null);
                                      setResponseText('');
                                    }}
                                    className="px-3 py-1 bg-white/5 hover:bg-white/10 text-stone-300 rounded-lg cursor-pointer text-[10px]"
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    onClick={() => handleRespondSubmit(rev.id)}
                                    className="px-3 py-1 bg-[#D4AF37] text-black font-semibold rounded-lg hover:bg-[#D4AF37]/90 cursor-pointer text-[10px]"
                                  >
                                    Post Reply
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <button
                                onClick={() => {
                                  setActiveRespondId(rev.id);
                                  setResponseText('');
                                }}
                                className="text-[10px] font-mono text-[#D4AF37] hover:text-[#D4AF37]/80 flex items-center gap-1 cursor-pointer"
                              >
                                ✍️ Respond to {rev.customerName.split(' ')[0]}
                              </button>
                            )}
                          </div>
                        )
                      )}

                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>

          {/* Form Create Review & Feedback Tabs (Columns: 5/12) */}
          <div className="lg:col-span-5 bg-[#141414] border border-white/10 rounded-[40px] p-6 sm:p-8 shadow-xl relative overflow-hidden">
            
            {/* Ambient gold glow */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#D4AF37]/5 rounded-full filter blur-2xl pointer-events-none" />

            {/* TAB TRIGGERS SELECTOR */}
            <div className="flex bg-black/60 border border-white/5 p-1 rounded-2xl gap-1 mb-6">
              <button
                type="button"
                onClick={() => {
                  setActiveFormTab('review');
                  setSubmitSuccess(false);
                }}
                className={`flex-1 py-2 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
                  activeFormTab === 'review'
                    ? 'bg-[#D4AF37] text-black shadow'
                    : 'text-stone-400 hover:text-white'
                }`}
              >
                Public Review
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveFormTab('feedback');
                  setSubmitSuccess(false);
                }}
                className={`flex-1 py-2 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
                  activeFormTab === 'feedback'
                    ? 'bg-[#D4AF37] text-black shadow'
                    : 'text-stone-400 hover:text-white'
                }`}
              >
                Guest Feedback
              </button>
            </div>

            <h3 className="text-sm font-extrabold text-white flex items-center gap-2 mb-1.5 font-sans uppercase tracking-tight">
              {activeFormTab === 'review' ? (
                <>
                  <Compass className="w-4 h-4 text-[#D4AF37]" />
                  <span>Post Public Review</span>
                </>
              ) : (
                <>
                  <HeartHandshake className="w-4 h-4 text-[#D4AF37]" />
                  <span>Direct Kitchen Suggestion</span>
                </>
              )}
            </h3>
            
            <p className="text-stone-400 text-xs font-light tracking-normal leading-relaxed mb-6">
              {activeFormTab === 'review' 
                ? "Had an awesome tea session or loved our double-cheese pizza pav? Drop your public review to help guides!"
                : "Submit detailed private quality notes, hostel timing wishes, or special pizza crust designs straight to Vijay Dada!"
              }
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Name Input */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-mono text-stone-400 uppercase tracking-widest leading-none">Your Name</label>
                <input
                  type="text"
                  required
                  placeholder="Rahul Patidar (RCPIT Student)"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full bg-[#1a1614] border border-white/5 rounded-xl px-4 py-2.5 text-xs text-white placeholder-stone-600 focus:outline-none focus:border-[#D4AF37]/50"
                />
              </div>

              {/* Conditional Email/Phone Input only for Feedback */}
              {activeFormTab === 'feedback' && (
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-mono text-stone-400 uppercase tracking-widest leading-none">Email or Phone (Optional)</label>
                  <input
                    type="text"
                    placeholder="9988XXXXXX (to reply directly)"
                    value={feedbackEmail}
                    onChange={(e) => setFeedbackEmail(e.target.value)}
                    className="w-full bg-[#1a1614] border border-white/5 rounded-xl px-4 py-2.5 text-xs text-white placeholder-stone-600 focus:outline-none focus:border-[#D4AF37]/50"
                  />
                </div>
              )}

              {/* Star rating selector */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-mono text-stone-400 uppercase tracking-widest leading-none">Overall Quality Rating</label>
                <div className="flex items-center gap-1 bg-[#1a1614] p-2.5 rounded-xl w-fit border border-white/5">
                  {Array.from({ length: 5 }).map((_, idx) => {
                    const starVal = idx + 1;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setFormRating(starVal)}
                        className="text-stone-650 hover:scale-110 active:scale-95 transition-all text-[#D4AF37] cursor-pointer animate-pulse-slow"
                      >
                        <Star
                          className={`w-4 h-4 ${
                            starVal <= formRating ? 'text-[#D4AF37] fill-current' : 'text-stone-800'
                          }`}
                        />
                      </button>
                    );
                  })}
                  <span className="text-xs font-bold text-stone-300 ml-2 font-mono">{formRating}/5</span>
                </div>
              </div>

              {/* Comment text area */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-mono text-stone-400 uppercase tracking-widest leading-none">
                  {activeFormTab === 'review' ? 'Comment Message' : 'Direct Message'}
                </label>
                <textarea
                  required
                  placeholder={
                    activeFormTab === 'review'
                      ? "Absolutely loved the tandoori pizza pav! The cheese was loaded and hot. Friendly service!"
                      : "Suggest: Please add chocolate fudge dip for fries, and keep delivery services open till 11:00 PM during exam seasons!"
                  }
                  rows={3}
                  value={formComment}
                  onChange={(e) => setFormComment(e.target.value)}
                  className="w-full bg-[#1a1614] border border-white/5 rounded-xl px-4 py-2.5 text-xs text-white placeholder-stone-600 focus:outline-none focus:border-[#D4AF37]/50"
                />
              </div>

              {/* Submit Feedback Notification info */}
              {submitSuccess && (
                <div className="flex items-center gap-2 text-green-400 text-xs font-mono bg-green-950/20 border border-green-905/30 p-3 rounded-lg leading-normal">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span>
                    {activeFormTab === 'review' 
                      ? "Review published successfully! It shows up on the left."
                      : "Direct Suggestion posted! It will be listed as an extra review below."
                    }
                  </span>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#D4AF37] hover:bg-[#D4AF37]/90 text-black font-extrabold rounded-xl py-3.5 text-xs flex items-center justify-center gap-2 shadow-lg shadow-[#D4AF37]/20 transform active:scale-98 transition-all disabled:opacity-50 cursor-pointer uppercase tracking-wider"
              >
                <Send className="w-3.5 h-3.5 text-black" />
                <span>
                  {isSubmitting 
                    ? 'Posting...' 
                    : activeFormTab === 'review' ? 'Post Testimonial' : 'Submit Feedback'
                  }
                </span>
              </button>
            </form>
          </div>

        </div>

      </div>
    </section>
  );
}
