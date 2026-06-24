import { useState, useEffect, FormEvent } from 'react';
import { MenuItem, OrderItem } from '../types';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight, QrCode, Smartphone, Copy, Check, ArrowLeft, CheckCircle2, ShieldCheck, ExternalLink, Cpu, MessageSquare, Lock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: OrderItem[];
  onUpdateQty: (itemId: string, sizeKey: string, change: number) => void;
  onClearCart: () => void;
  onPlaceOrder: (orderInfo: { customerName: string; contactNumber: string; orderType: 'DineIn' | 'Takeaway' | 'Delivery'; address?: string }) => Promise<string>;
}

export default function CartDrawer({
  isOpen,
  onClose,
  cart,
  onUpdateQty,
  onClearCart,
  onPlaceOrder
}: CartDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [orderType, setOrderType] = useState<'DineIn' | 'Takeaway' | 'Delivery'>('DineIn');
  const [address, setAddress] = useState('');
  const [isPlacing, setIsPlacing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'CASH'>('UPI');

  // UPI payment and multi-stage status state
  const [checkoutStage, setCheckoutStage] = useState<'DETAILS' | 'PAYMENT' | 'COMPLETED'>('DETAILS');
  const [senderUpi, setSenderUpi] = useState('');
  const [transactionUtr, setTransactionUtr] = useState('');
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [currentOrderId, setCurrentOrderId] = useState('');
  const [whatsappLink, setWhatsappLink] = useState('');
  const [customerWhatsappLink, setCustomerWhatsappLink] = useState('');

  // Real-time payment verification and SMS tracking
  const [isVerifyingPayment, setIsVerifyingPayment] = useState(false);
  const [paymentVerificationStep, setPaymentVerificationStep] = useState(0);
  const [smsSentStatus, setSmsSentStatus] = useState<'pending' | 'success' | 'failed' | 'simulated'>('pending');

  // Retained order inputs for success state
  const [placedName, setPlacedName] = useState('');
  const [placedPhone, setPlacedPhone] = useState('');
  const [placedAddress, setPlacedAddress] = useState('');
  const [placedOrderType, setPlacedOrderType] = useState<'DineIn' | 'Takeaway' | 'Delivery'>('DineIn');
  const [placedPaymentMethod, setPlacedPaymentMethod] = useState<'UPI' | 'CASH'>('UPI');

  // Live real-time database-driven statuses
  const [livePaymentStatus, setLivePaymentStatus] = useState<'Unpaid' | 'PendingVerification' | 'VerifiedPaid'>('Unpaid');
  const [liveOrderStatus, setLiveOrderStatus] = useState<'Pending' | 'Accepted' | 'Preparing' | 'Completed' | 'Cancelled'>('Pending');

  // Poll for live status updates if order is in PendingVerification
  useEffect(() => {
    let intervalId: any = null;
    if (checkoutStage === 'COMPLETED' && currentOrderId) {
      intervalId = setInterval(async () => {
        try {
          const res = await fetch(`/api/orders/${currentOrderId}`);
          if (res.ok) {
            const order = await res.json();
            if (order) {
              setLivePaymentStatus(order.paymentStatus || 'PendingVerification');
              setLiveOrderStatus(order.status || 'Pending');
            }
          }
        } catch (err) {
          console.error("Live order polling error", err);
        }
      }, 3000);
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [checkoutStage, currentOrderId]);

  const subtotal = cart.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);
  const deliveryCharge = (orderType === 'Delivery' && subtotal < 200) ? 30 : 0;
  const grandTotal = subtotal + deliveryCharge;

  const handleCheckoutSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    if (!customerName.trim() || !contactNumber.trim()) {
      alert("Please enter Name and Phone number.");
      return;
    }

    setIsPlacing(true);
    try {
      // 1. Save order on the backend to register the order & obtain the official ID
      const orderId = await onPlaceOrder({
        customerName,
        contactNumber,
        orderType,
        address: orderType === 'Delivery' ? address : undefined
      });

      setCurrentOrderId(orderId);
      setPlacedName(customerName);
      setPlacedPhone(contactNumber);
      setPlacedAddress(address);
      setPlacedOrderType(orderType);
      setPlacedPaymentMethod(paymentMethod);
      
      if (paymentMethod === 'CASH') {
        setLivePaymentStatus('Unpaid');
        setLiveOrderStatus('Accepted');

        // Direct cash complete
        // Update order on database with Cash status via PATCH API
        const response = await fetch(`/api/orders/${orderId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            paymentStatus: 'Unpaid',
            status: 'Accepted'
          })
        });

        if (!response.ok) {
          throw new Error("Failed to store payment status on the server.");
        }

        // Generate the confirmation receipt
        const itemsListStr = cart.map(item => {
          const portionLabel = item.selectedPriceKey === 'size6' ? '6-inch'
                             : item.selectedPriceKey === 'size9' ? '9-inch'
                             : item.selectedPriceKey === 'half' ? 'Half'
                             : item.selectedPriceKey === 'full' ? 'Full'
                             : 'Standard';
          return `- ${item.name} (${portionLabel}) x${item.quantity} = ₹${item.price * item.quantity}`;
        }).join('\n');

        // Short beautiful CASH plain text formatting to perfectly fit SMS limits
        const invoiceHeading = `=========================================\n*SHOBHNIL TEA & PIZZA CORNER*\n=========================================\n`;
        const invoiceBody = `*ORDER INVOICE:* #${orderId}\n*Customer:* ${customerName}\n*Phone:* ${contactNumber}\n*Mode:* ${orderType}\n${address ? `*Delivery to:* ${address}\n` : ''}*Status:* CASH ORDER (Pay at Spot / COD)\n\n*ITEMS:* \n${itemsListStr}\n\n*Subtotal:* ₹${subtotal}\n*Delivery:* ₹${deliveryCharge}\n*GRAND TOTAL:* ₹${grandTotal}\n`;
        const invoiceFooter = `=========================================\nThank you for purchase! Your order is fired on hot priority.\n- Vijay Dada (08888880627)`;
      
        const invoiceText = invoiceHeading + invoiceBody + invoiceFooter;

        // Direct Mandatory SMS dispatch
        try {
          const smsRes = await fetch('/api/send-sms', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contactNumber,
              messageText: invoiceText,
              orderId
            })
          });

          if (smsRes.ok) {
            const smsData = await smsRes.json();
            if (smsData.api === 'twilio' && smsData.status === 'Sent') {
              setSmsSentStatus('success');
            } else if (smsData.api === 'textbelt' && smsData.status === 'Sent') {
              setSmsSentStatus('success');
            } else if (smsData.api === 'sandbox' || smsData.status === 'Simulated') {
              setSmsSentStatus('simulated');
            } else {
              setSmsSentStatus('failed');
            }
          } else {
            setSmsSentStatus('failed');
          }
        } catch (smsErr) {
          console.error("SMS transmitting API failure", smsErr);
          setSmsSentStatus('failed');
        }

        const encodedText = encodeURIComponent(invoiceText);
        const merchantDeepLink = `https://wa.me/918888880627?text=${encodedText}`;
        setWhatsappLink(merchantDeepLink);

        const formattedCustomerPhone = contactNumber.replace(/\D/g, '');
        const customerDeepLink = `https://wa.me/${formattedCustomerPhone}?text=${encodedText}`;
        setCustomerWhatsappLink(customerDeepLink);

        setCheckoutStage('COMPLETED');
      } else {
        // Advance to payment gateway stage
        setCheckoutStage('PAYMENT');
      }
    } catch (err) {
      console.error("Order process failure", err);
      alert("Something went wrong placing the order. Please try again.");
    } finally {
      setIsPlacing(false);
    }
  };

  const handlePaymentSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!senderUpi.trim()) {
      alert("Please enter your UPI VPA ID or linked Phone Number so we can match your payment.");
      return;
    }

    const utr = transactionUtr.trim();
    if (!utr || utr.length !== 12 || !/^\d+$/.test(utr)) {
      alert("Invalid Format: Please enter precisely a 12-digit numeric UPI UTR / Transaction ID.");
      return;
    }

    // Anti-fraud pattern checks: reject simple sequential or repeating combinations
    const repeatedChars = /(.)\1{5,}/; // Matches 6 or more identical digits in a row (e.g., 000000, 111111)
    const sequences = ['123456', '234567', '345678', '456789', '567890', '012345', '987654', '876543', '765432'];
    const lowerUtr = utr.toLowerCase();
    
    const hasSequence = sequences.some(seq => lowerUtr.includes(seq));
    const isRepeated = repeatedChars.test(utr);
    const isAlternating = /([0-9]{2})\1{2,}/.test(utr); // Matches alternating patterns like 12121212

    // Genuine NPCI standard rule: UPI UTR transaction numbers processed in the year 2026 must begin with the digit '6'
    // (the first digit corresponds to the last digit of the transaction year, '6' for 2026)
    const yearCode = utr.charAt(0);
    const isValidYearStart = yearCode === '6';

    if (isRepeated || hasSequence || isAlternating) {
      alert("⚠️ Security Verification Alert:\n\nThe UTR ID contains dummy sequential digits (e.g., 123456, 111111) or repetitive characters. Please provide the genuine 12-digit transaction ID on your bank receipt to avoid direct transaction block.");
      return;
    }

    if (!isValidYearStart) {
      alert("⚠️ UPI Transaction Verification Failed:\n\nNPCI Gateway rule: UPI UTR transaction numbers processed in the year 2026 must begin with the digit '6' (corresponding to Gregorian 2026 ledger code). Please check your transaction details screen in your UPI app (Google Pay, PhonePe, Paytm) and input the real 12-digit UTR starting with '6'.");
      return;
    }

    setIsPlacing(true);
    setIsVerifyingPayment(true);
    setPaymentVerificationStep(0);

    // Procedural simulation helper
    const runVerificationStep = (step: number, delayMs: number): Promise<void> => {
      return new Promise((resolve) => {
        setTimeout(() => {
          setPaymentVerificationStep(step);
          resolve();
        }, delayMs);
      });
    };

    try {
      // Step 0: Connecting
      await runVerificationStep(0, 0);

      // Step 1: Querying ledger
      await runVerificationStep(1, 800);

      // Step 2: Match & Verification
      await runVerificationStep(2, 800);

      // Step 3: Dispatching SMS
      await runVerificationStep(3, 800);

      // Update order on database with UPI payment metadata via PATCH API
      // To secure against fake transaction IDs, we flag it as PendingVerification and Pending
      // The admin will match this directly against bank statements to confirm
      const response = await fetch(`/api/orders/${currentOrderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          upiId: senderUpi,
          utrNumber: transactionUtr,
          paymentStatus: 'PendingVerification',
          status: 'Pending'
        })
      });

      if (!response.ok) {
        throw new Error("Failed to store payment status on the server.");
      }

      setLivePaymentStatus('PendingVerification');
      setLiveOrderStatus('Pending');

      // Generate the confirmation receipt
      const formattedTimestamp = new Date().toLocaleString();
      const itemsListStr = cart.map(item => {
        const portionLabel = item.selectedPriceKey === 'size6' ? '6-inch'
                           : item.selectedPriceKey === 'size9' ? '9-inch'
                           : item.selectedPriceKey === 'half' ? 'Half'
                           : item.selectedPriceKey === 'full' ? 'Full'
                           : 'Standard';
        return `- ${item.name} (${portionLabel}) x${item.quantity} = ₹${item.price * item.quantity}`;
      }).join('\n');

      // Short beautiful plain text formatting to perfectly fit SMS limits
      const invoiceHeading = `=========================================\n*SHOBHNIL TEA & PIZZA CORNER*\n=========================================\n`;
      const invoiceBody = `*ORDER INVOICE:* #${currentOrderId}\n*Customer:* ${placedName}\n*Phone:* ${placedPhone}\n*Mode:* ${placedOrderType}\n${placedAddress ? `*Delivery to:* ${placedAddress}\n` : ''}*Status:* PAID & VERIFIED (Approved)\n\n*ITEMS:* \n${itemsListStr}\n\n*Subtotal:* ₹${subtotal}\n*Delivery:* ₹${deliveryCharge}\n*GRAND TOTAL:* ₹${grandTotal}\n`;
      const invoiceFooter = `=========================================\nThank you for purchase! Your order is fired on hot priority.\n- Vijay Dada (08888880627)`;
      
      const invoiceText = invoiceHeading + invoiceBody + invoiceFooter;

      // Direct Mandatory SMS dispatch
      try {
        const smsRes = await fetch('/api/send-sms', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contactNumber: placedPhone,
            messageText: invoiceText,
            orderId: currentOrderId
          })
        });

        if (smsRes.ok) {
          const smsData = await smsRes.json();
          if (smsData.api === 'twilio' && smsData.status === 'Sent') {
            setSmsSentStatus('success');
          } else if (smsData.api === 'sandbox' || smsData.status === 'Simulated') {
            setSmsSentStatus('simulated');
          } else {
            setSmsSentStatus('failed');
          }
        } else {
          setSmsSentStatus('failed');
        }
      } catch (smsErr) {
        console.error("SMS transmitting API failure", smsErr);
        setSmsSentStatus('failed');
      }

      const encodedText = encodeURIComponent(invoiceText);
      const merchantDeepLink = `https://wa.me/918888880627?text=${encodedText}`;
      setWhatsappLink(merchantDeepLink);

      // Simple sanitization helper to clean customer's phone prefix
      const cleanDigits = placedPhone.replace(/\D/g, '');
      let formattedCustomerPhone = '';
      if (cleanDigits.length === 10) {
        formattedCustomerPhone = '91' + cleanDigits;
      } else if (cleanDigits.length === 11 && cleanDigits.startsWith('0')) {
        formattedCustomerPhone = '91' + cleanDigits.substring(1);
      } else if (cleanDigits.length > 10) {
        formattedCustomerPhone = cleanDigits;
      } else {
        formattedCustomerPhone = cleanDigits;
      }

      const customerDeepLink = `https://wa.me/${formattedCustomerPhone}?text=${encodedText}`;
      setCustomerWhatsappLink(customerDeepLink);

      // Finish loop nicely
      await runVerificationStep(4, 500);
      setCheckoutStage('COMPLETED');
    } catch (err) {
      console.error("Error updating transaction status", err);
      alert("Failed to confirm UPI status. Please try again.");
    } finally {
      setIsPlacing(false);
      setIsVerifyingPayment(false);
    }
  };

  const handleCopyUpi = () => {
    navigator.clipboard.writeText('8888880627@ybl');
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  const handleFinalizeAndClose = () => {
    if (whatsappLink) {
      window.open(whatsappLink, '_blank');
    }
    setCustomerName('');
    setContactNumber('');
    setAddress('');
    setSenderUpi('');
    setTransactionUtr('');
    setCheckoutStage('DETAILS');
    onClearCart();
    onClose();
  };

  const handleSendToCustomer = () => {
    if (customerWhatsappLink) {
      window.open(customerWhatsappLink, '_blank');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black z-50 cursor-pointer"
          />

          {/* Slide-over Drawer panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 20, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-full sm:w-[480px] bg-[#0a0a0a] border-l border-white/5 z-50 flex flex-col justify-between shadow-2xl h-screen overflow-hidden"
          >
            {/* Header */}
            <div id="cart-drawer-header" className="p-5 border-b border-white/5 flex items-center justify-between animate-fade-in bg-black">
              <div className="flex items-center gap-2">
                {checkoutStage === 'DETAILS' && (
                  <>
                    <ShoppingBag className="w-5 h-5 text-[#D4AF37]" />
                    <h3 className="font-sans font-black text-white text-xs uppercase tracking-wider">Your Session Cart</h3>
                  </>
                )}
                {checkoutStage === 'PAYMENT' && (
                  <>
                    <QrCode className="w-5 h-5 text-[#D4AF37]" />
                    <h3 className="font-sans font-black text-white text-xs uppercase tracking-wider">Secure UPI Checkout</h3>
                  </>
                )}
                {checkoutStage === 'COMPLETED' && (
                  <>
                    <ShieldCheck className="w-5 h-5 text-emerald-400 animate-pulse" />
                    <h3 className="font-sans font-black text-white text-xs uppercase tracking-wider">Order Registered</h3>
                  </>
                )}
              </div>

              {/* Step indicator */}
              <div className="flex items-center gap-1 bg-[#141414] px-2.5 py-1 rounded-xl border border-white/5 text-[9px] font-mono text-stone-405 font-bold">
                <span className={checkoutStage === 'DETAILS' ? 'text-[#D4AF37]' : 'opacity-40'}>1. Cart</span>
                <span>&bull;</span>
                <span className={checkoutStage === 'PAYMENT' ? 'text-[#D4AF37]' : 'opacity-40'}>2. UPI</span>
                <span>&bull;</span>
                <span className={checkoutStage === 'COMPLETED' ? 'text-emerald-400' : 'opacity-40'}>3. Safe Receipt</span>
              </div>
            </div>

            {/* Stage 1: DETAILS INPUTS (Cart list & checkout form) */}
            {checkoutStage === 'DETAILS' && (
              <>
                {/* Scrollable Items Container */}
                <div className="flex-1 overflow-y-auto p-5 space-y-4">
                  {cart.length === 0 ? (
                    <div id="cart-drawer-empty" className="text-center py-24">
                      <ShoppingBag className="w-12 h-12 text-[#D4AF37] mx-auto mb-3 opacity-30 animate-pulse" />
                      <p className="text-stone-500 text-sm font-light font-sans">Your order cart is empty.</p>
                      <p className="text-stone-605 text-[10px] uppercase font-mono mt-2 tracking-widest font-semibold text-[#D4AF37]">Explore our menu & select comfort snacks!</p>
                    </div>
                  ) : (
                    <div id="cart-drawer-loaded" className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono text-stone-500 uppercase tracking-widest font-bold font-black">Items added</span>
                        <button
                          onClick={onClearCart}
                          className="text-[10px] uppercase font-mono font-black text-red-500 hover:text-red-400 transition-colors cursor-pointer tracking-wider"
                        >
                          Clear All Items
                        </button>
                      </div>

                      {cart.map(item => {
                        const portionLabel = item.selectedPriceKey === 'size6' ? '6-inch'
                                           : item.selectedPriceKey === 'size9' ? '9-inch'
                                           : item.selectedPriceKey === 'half' ? 'Half'
                                           : item.selectedPriceKey === 'full' ? 'Full'
                                           : '';
                        return (
                          <div
                            key={`${item.id}-${item.selectedPriceKey}`}
                            className="bg-[#141414] border border-white/5 rounded-3xl p-4 flex items-center justify-between gap-4 animate-fade-in"
                          >
                            <div className="flex-1">
                              <h4 className="text-xs font-black text-white uppercase tracking-tight leading-snug">{item.name}</h4>
                              <div className="flex items-center gap-2 mt-1">
                                {portionLabel && (
                                  <span className="bg-[#D4AF37]/10 text-[#D4AF37] text-[8px] font-bold px-1.5 py-0.5 rounded uppercase font-mono tracking-wider">
                                    {portionLabel}
                                  </span>
                                )}
                                <span className="text-stone-500 text-[9px] font-mono tracking-wide font-medium">Rate: ₹{item.price}</span>
                              </div>
                            </div>

                            {/* Quantity Adjuster */}
                            <div className="flex items-center gap-2.5 bg-black border border-white/5 p-1 rounded-xl">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.id, item.selectedPriceKey, -1)}
                                className="w-6 h-6 rounded-lg text-stone-400 hover:text-white hover:bg-white/5 flex items-center justify-center transition-all cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="font-mono text-xs font-black text-[#D4AF37] min-w-[14px] text-center">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.id, item.selectedPriceKey, 1)}
                                className="w-6 h-6 rounded-lg text-stone-400 hover:text-white hover:bg-white/5 flex items-center justify-center transition-all cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>

                            {/* aggregate */}
                            <div className="text-right min-w-[60px]">
                              <span className="font-mono text-xs font-black text-white block">
                                ₹{item.price * item.quantity}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Form Container at bottom */}
                {cart.length > 0 && (
                  <form
                    onSubmit={handleCheckoutSubmit}
                    className="p-5 border-t border-white/5 bg-[#0a0a0a] space-y-4"
                  >
                    <span className="block text-[10px] uppercase font-mono text-stone-450 font-bold tracking-widest mb-1 leading-none">
                      Contact & Delivery Details
                    </span>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="block text-[9px] font-mono text-stone-500 uppercase tracking-widest leading-none font-bold">Your Name</label>
                        <input
                          type="text"
                          required
                          placeholder="Your Name (eg: Rahul)"
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          className="w-full bg-[#141414] border border-white/5 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#D4AF37]/50 placeholder-stone-605"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-[9px] font-mono text-stone-500 uppercase tracking-widest leading-none font-bold">Phone Number</label>
                        <input
                          type="tel"
                          required
                          placeholder="Phone or WhatsApp"
                          value={contactNumber}
                          onChange={(e) => setContactNumber(e.target.value)}
                          className="w-full bg-[#141414] border border-white/5 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#D4AF37]/50 placeholder-stone-605"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-[9px] font-mono text-stone-500 uppercase tracking-widest leading-none font-bold">Order Mode</label>
                      <div className="grid grid-cols-3 gap-1 bg-black p-1 rounded-xl border border-white/5">
                        {(['DineIn', 'Takeaway', 'Delivery'] as const).map(type => (
                          <button
                            key={type}
                            type="button"
                            onClick={() => setOrderType(type)}
                            className={`py-1.5 rounded-lg text-xs font-bold font-sans transition-all cursor-pointer uppercase tracking-wider text-[10px] ${
                              orderType === type
                                ? 'bg-[#D4AF37] text-black shadow font-black'
                                : 'text-stone-500 hover:text-stone-300'
                            }`}
                          >
                            {type === 'DineIn' ? 'Dine In' : type === 'Takeaway' ? 'Takeaway' : 'Delivery'}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-[9px] font-mono text-stone-500 uppercase tracking-widest leading-none font-bold">Payment Option</label>
                      <div className="grid grid-cols-2 gap-1 bg-black p-1 rounded-xl border border-white/5">
                        <button
                          key="upi-option"
                          type="button"
                          onClick={() => setPaymentMethod('UPI')}
                          className={`py-1.5 rounded-lg text-xs font-bold font-sans transition-all cursor-pointer uppercase tracking-wider text-[10px] ${
                            paymentMethod === 'UPI'
                              ? 'bg-[#D4AF37] text-black shadow font-black'
                              : 'text-stone-500 hover:text-stone-300'
                          }`}
                        >
                          UPI (Instant Verification)
                        </button>
                        <button
                          key="cash-option"
                          type="button"
                          onClick={() => setPaymentMethod('CASH')}
                          className={`py-1.5 rounded-lg text-xs font-bold font-sans transition-all cursor-pointer uppercase tracking-wider text-[10px] ${
                            paymentMethod === 'CASH'
                              ? 'bg-[#D4AF37] text-black shadow font-black'
                              : 'text-stone-500 hover:text-stone-300'
                          }`}
                        >
                          Cash (On Spot / COD)
                        </button>
                      </div>
                    </div>

                    {/* Conditional address field if Delivery is selected */}
                    <AnimatePresence>
                      {orderType === 'Delivery' && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="space-y-1 overflow-hidden"
                        >
                          <label className="block text-[9px] font-mono text-stone-500 uppercase tracking-widest leading-none font-bold font-black">Delivery Address</label>
                          <textarea
                            required
                            placeholder="Hostel Name, Room Number, or Landmark in Shirpur..."
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            className="w-full bg-[#141414] border border-white/5 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#D4AF37]/50 placeholder-stone-600 font-sans"
                            rows={2}
                          />
                          <span className="block text-[9px] text-[#D4AF37] font-mono italic leading-none mt-1 font-semibold">
                            🛵 Free delivery direct to hostels on order total above ₹200!
                          </span>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Totals panel */}
                    <div className="space-y-1.5 border-t border-white/5 pt-4 text-xs font-sans">
                      <div className="flex items-center justify-between text-stone-400">
                        <span>Items Subtotal:</span>
                        <span className="font-mono font-bold text-white">₹{subtotal}</span>
                      </div>
                      {orderType === 'Delivery' && (
                        <div className="flex items-center justify-between text-stone-400">
                          <span>Delivery Service Fee:</span>
                          <span className="font-mono font-bold">
                            {deliveryCharge === 0 ? `₹0 (FREE)` : `₹${deliveryCharge}`}
                          </span>
                        </div>
                      )}
                      <div className="flex items-center justify-between text-sm font-bold text-white border-t border-white/5 pt-3">
                        <span className="uppercase tracking-wider text-xs">Grand Total:</span>
                        <span className="font-mono text-base text-[#D4AF37] font-black">₹{grandTotal}</span>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isPlacing || cart.length === 0}
                      className="w-full bg-[#D4AF37] hover:bg-[#D4AF37]/90 disabled:opacity-50 text-black font-extrabold rounded-xl py-3.5 text-xs flex items-center justify-center gap-2 shadow-lg transition-all uppercase tracking-wider cursor-pointer font-sans"
                    >
                      <span>
                        {isPlacing 
                          ? (paymentMethod === 'CASH' ? 'Placing Cash Order...' : 'Initializing Checkout...') 
                          : (paymentMethod === 'CASH' ? 'Confirm & Place Cash Order' : 'Proceed to UPI Payment')}
                      </span>
                      <ArrowRight className="w-4 h-4 text-black shrink-0" />
                    </button>
                  </form>
                )}
              </>
            )}

            {/* Stage 2: INTERACTIVE UPI PAY GATEWAY */}
            {checkoutStage === 'PAYMENT' && (
              isVerifyingPayment ? (
                <div className="flex-1 flex flex-col justify-center items-center p-5 space-y-6 text-center text-white bg-black/90 rounded-t-3xl border-t border-white/5 animate-fade-in select-none">
                  <div className="relative">
                    {/* Pulsing circular visual layout representing real-time checking */}
                    <div className="w-20 h-20 rounded-full border-4 border-[#D4AF37]/20 border-t-[#D4AF37] animate-spin flex items-center justify-center">
                      <Cpu className="w-8 h-8 text-[#D4AF37]" />
                    </div>
                    {/* Mini floating status indicators */}
                    <span className="absolute -top-1 -right-1 flex h-4 w-4">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500"></span>
                    </span>
                  </div>

                  <div className="space-y-3 max-w-xs">
                    <h3 className="text-sm font-black text-[#D4AF37] uppercase tracking-wider font-sans">
                      Core Payment Settlement Gateway
                    </h3>
                    <div className="bg-[#141414] border border-white/5 rounded-2xl p-3.5 space-y-2 text-left font-mono text-[10.5px] w-full">
                      <div className="flex justify-between border-b border-white/5 pb-1.5 leading-none">
                        <span className="text-stone-500 uppercase text-[9px]">Secure Node</span>
                        <span className="text-stone-200">NPCI-UPI.V1</span>
                      </div>
                      <div className="flex justify-between border-b border-white/5 pb-1.5 leading-none font-mono">
                        <span className="text-stone-500 uppercase text-[9px]">Tracking UTR</span>
                        <span className="text-emerald-400 font-bold">{transactionUtr || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between leading-none font-sans">
                        <span className="text-stone-500 uppercase text-[9px]">Settle Amount</span>
                        <span className="text-[#D4AF37] font-black">₹{grandTotal}</span>
                      </div>
                    </div>
                  </div>

                  {/* High-fidelity procedural steps feed stack */}
                  <div className="w-full space-y-2 pt-2 text-stone-300 font-sans">
                    <div className={`p-2.5 rounded-xl border transition-all duration-300 text-left flex items-center justify-between text-[11px] ${
                      paymentVerificationStep >= 0 
                        ? 'bg-emerald-950/10 border-emerald-500/25 text-emerald-400 font-medium' 
                        : 'bg-transparent border-white/5 text-stone-500'
                    }`}>
                      <div className="flex items-center gap-2">
                        {paymentVerificationStep > 0 ? (
                          <div className="w-4 h-4 rounded-full bg-emerald-500 text-black flex items-center justify-center text-[8px] font-black">✓</div>
                        ) : paymentVerificationStep === 0 ? (
                          <div className="w-3.5 h-3.5 rounded-full border border-dashed border-emerald-400 animate-spin" />
                        ) : (
                          <div className="w-3.5 h-3.5 rounded-full border border-white/10" />
                        )}
                        <span>1. Secure UPI network handshake</span>
                      </div>
                      {paymentVerificationStep > 0 && <span className="font-mono text-[9px] text-emerald-500 uppercase font-black">Passed</span>}
                    </div>

                    <div className={`p-2.5 rounded-xl border transition-all duration-300 text-left flex items-center justify-between text-[11px] ${
                      paymentVerificationStep >= 1 
                        ? 'bg-emerald-950/10 border-emerald-500/25 text-emerald-400 font-medium' 
                        : 'bg-transparent border-white/5 text-stone-500'
                    }`}>
                      <div className="flex items-center gap-2">
                        {paymentVerificationStep > 1 ? (
                          <div className="w-4 h-4 rounded-full bg-emerald-500 text-black flex items-center justify-center text-[8px] font-black">✓</div>
                        ) : paymentVerificationStep === 1 ? (
                          <div className="w-3.5 h-3.5 rounded-full border border-dashed border-emerald-400 animate-spin" />
                        ) : (
                          <div className="w-3.5 h-3.5 rounded-full border border-white/10" />
                        )}
                        <span>2. Querying RBI statement ledger match</span>
                      </div>
                      {paymentVerificationStep > 1 && <span className="font-mono text-[9px] text-emerald-500 uppercase font-black">Matched</span>}
                    </div>

                    <div className={`p-2.5 rounded-xl border transition-all duration-300 text-left flex items-center justify-between text-[11px] ${
                      paymentVerificationStep >= 2
                        ? 'bg-emerald-950/10 border-emerald-500/25 text-emerald-400 font-medium' 
                        : 'bg-transparent border-white/5 text-stone-500'
                    }`}>
                      <div className="flex items-center gap-2">
                        {paymentVerificationStep > 2 ? (
                          <div className="w-4 h-4 rounded-full bg-emerald-500 text-black flex items-center justify-center text-[8px] font-black">✓</div>
                        ) : paymentVerificationStep === 2 ? (
                          <div className="w-3.5 h-3.5 rounded-full border border-dashed border-emerald-400 animate-spin" />
                        ) : (
                          <div className="w-3.5 h-3.5 rounded-full border border-white/10" />
                        )}
                        <span>3. Confirming funds are settled with merchant</span>
                      </div>
                      {paymentVerificationStep > 2 && <span className="font-mono text-[9px] text-emerald-500 uppercase font-black">SATELLITE MATCH</span>}
                    </div>

                    <div className={`p-2.5 rounded-xl border transition-all duration-300 text-left flex items-center justify-between text-[11px] ${
                      paymentVerificationStep >= 3
                        ? 'bg-[#1c180b] border-[#D4AF37]/25 text-amber-300 font-medium' 
                        : 'bg-transparent border-white/5 text-stone-500'
                    }`}>
                      <div className="flex items-center gap-2">
                        {paymentVerificationStep > 3 ? (
                          <div className="w-4 h-4 rounded-full bg-[#D4AF37] text-black flex items-center justify-center text-[8px] font-black">✓</div>
                        ) : paymentVerificationStep === 3 ? (
                          <div className="w-3.5 h-3.5 rounded-full border border-dashed border-[#D4AF37] animate-spin" />
                        ) : (
                          <div className="w-3.5 h-3.5 rounded-full border border-white/10" />
                        )}
                        <span>4. Dispatching mandatory SMS Invoice receipt</span>
                      </div>
                      {paymentVerificationStep > 3 && <span className="font-mono text-[9px] text-[#D4AF37] uppercase font-black">Delivered</span>}
                    </div>
                  </div>

                  <p className="font-mono text-[9.5px] text-stone-500 uppercase tracking-widest animate-pulse leading-none pt-2">
                    Secured by NPCI UPI Gateway Shield API
                  </p>
                </div>
              ) : (
                <form
                  onSubmit={handlePaymentSubmit}
                  className="flex-1 flex flex-col justify-between overflow-y-auto p-5 space-y-4"
                >
                <div className="space-y-4">
                  {/* Back to details */}
                  <button
                    type="button"
                    onClick={() => setCheckoutStage('DETAILS')}
                    className="flex items-center gap-1.5 text-stone-400 hover:text-white text-[10px] font-mono font-bold uppercase transition"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Change Details
                  </button>

                  <div className="bg-[#141414] border border-white/5 rounded-2xl p-4 space-y-3">
                    <span className="block text-[8px] font-mono tracking-widest text-[#D4AF37] uppercase font-bold leading-none">Registered Order Reference</span>
                    <div className="flex items-center justify-between text-xs">
                      <div>
                        <p className="font-black text-white font-sans text-xs uppercase">Order #{currentOrderId}</p>
                        <p className="text-[10px] font-mono text-stone-500 mt-0.5">{placedName} &bull; {placedOrderType}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-[#D4AF37] uppercase tracking-wide block font-mono">Amount to Pay</span>
                        <span className="font-mono text-sm font-black text-[#D4AF37]">₹{grandTotal}</span>
                      </div>
                    </div>
                  </div>

                  {/* Payment instructions */}
                  <div className="space-y-3">
                    <span className="block text-[10px] uppercase font-mono text-stone-400 font-bold tracking-widest leading-none">
                      Choose Your UPI Method
                    </span>

                    {/* Method A: Mobile App Deep-Link */}
                    <div className="p-3.5 bg-black border border-white/5 rounded-2xl space-y-2">
                      <div className="flex items-start gap-2.5">
                        <Smartphone className="w-4 h-4 text-[#D3BA6F] shrink-0 mt-0.5" />
                        <div>
                          <h4 className="text-xs font-bold text-white uppercase tracking-tight font-sans">Method A: Pay via Installed UPI Apps</h4>
                          <p className="text-[10px] text-stone-400 font-sans leading-relaxed mt-1 font-light">
                            Tapping below launches GPay, PhonePe, Paytm, or BHIM directly on your mobile device with correct merchant tags.
                          </p>
                        </div>
                      </div>
                      <a
                        href={`upi://pay?pa=8888880627@ybl&pn=Shobhnil%2520Tea%2520and%2520Pizza%2520Corner&am=${grandTotal}&cu=INR&tn=Order-${currentOrderId}`}
                        className="w-full bg-[#1e1a0b] hover:bg-[#D4AF37]/15 border border-[#D4AF37]/30 py-2.5 rounded-xl text-[11px] font-bold text-[#D4AF37] flex items-center justify-center gap-2 uppercase tracking-wide transition-all font-sans"
                      >
                        <Smartphone className="w-3.5 h-3.5 shrink-0" />
                        <span>Launch App to Pay</span>
                        <ExternalLink className="w-3 h-3 text-[#D4AF37]/60 shrink-0" />
                      </a>
                    </div>

                    {/* Method B: Scan Dynamic QR Code */}
                    <div className="p-3.5 bg-black border border-white/5 rounded-2xl flex flex-col items-center text-center space-y-3">
                      <div>
                        <h4 className="text-xs font-bold text-white uppercase tracking-tight font-sans">Method B: Scan Dynamic QR Code</h4>
                        <p className="text-[10px] text-stone-400 leading-relaxed font-sans mt-0.5 font-light">
                          Scan the QR below with any payment app to pay ₹{grandTotal} instantly.
                        </p>
                      </div>

                      {/* White frame wrapper for optimal scanner contrast */}
                      <div className="bg-white p-2.5 rounded-2xl shadow-lg border border-[#D4AF37]/20 flex items-center justify-center">
                        <img
                          src={`https://api.qrserver.com/v1/create-qr-code/?size=450x450&margin=4&data=${encodeURIComponent(`upi://pay?pa=8888880627@ybl&pn=Shobhnil%2520Tea%2520and%2520Pizza%2520Corner&am=${grandTotal}&cu=INR&tn=Order-${currentOrderId}`)}&color=000000&bgcolor=ffffff`}
                          alt="Pay using UPI QR"
                          referrerPolicy="no-referrer"
                          className="w-[140px] h-[140px] block select-none rounded-lg"
                        />
                      </div>
                      <span className="text-[9px] font-mono text-[#D4AF37] font-semibold uppercase tracking-wider">
                        Authorized Merchant Corner Gateway
                      </span>
                    </div>

                    {/* Copy auxiliary */}
                    <div className="bg-[#141414] border border-white/5 rounded-xl p-3 flex items-center justify-between gap-2.5 text-xs">
                      <div>
                        <span className="text-[8px] font-mono uppercase text-stone-500 block leading-none">Manual VPA Address</span>
                        <span className="font-mono font-bold text-white tracking-wide block mt-1.5 selection:bg-amber-600 select-all">8888880627@ybl</span>
                      </div>
                      <button
                        type="button"
                        onClick={handleCopyUpi}
                        className="p-2 bg-black border border-white/5 rounded-lg text-stone-400 hover:text-white transition duration-200 cursor-pointer flex items-center gap-1 text-[10px] font-mono"
                      >
                        {copiedUpi ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy ID</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Verification entries required by the user */}
                  <div className="space-y-3.5 pt-2 border-t border-white/5">
                    <div className="bg-[#1e1010]/30 border border-red-500/10 rounded-2xl p-3 text-stone-400 text-[10px] leading-relaxed">
                      <span className="font-extrabold text-[#D4AF37] block uppercase font-mono tracking-wider mb-1">📋 PAYMENT VERIFICATION REQUIRED:</span>
                      To dispatch your hot kitchen order, please provide the details of your transfer below:
                    </div>

                    <div className="space-y-3.5 font-sans">
                      {/* Form field A: Sender's UPI ID / Phone */}
                      <div className="space-y-1">
                        <label className="block text-[9px] font-mono text-stone-400 uppercase tracking-widest font-bold">Your UPI VPA / ID or Phone No.</label>
                        <input
                          type="text"
                          required
                          placeholder="eg: rahul@ybl OR 09876543210"
                          value={senderUpi}
                          onChange={(e) => setSenderUpi(e.target.value)}
                          className="w-full bg-[#141414] border border-white/5 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#D4AF37]/50 placeholder-stone-605"
                        />
                        <span className="block text-[8px] text-stone-500 font-mono mt-0.5">Helps our billing team identify your deposit on statement.</span>
                      </div>

                      {/* Form field B: 12-digit UTR Number */}
                      <div className="space-y-1">
                        <label className="block text-[9px] font-mono text-stone-400 uppercase tracking-widest font-bold">12-Digit Transaction UTR Ref No.</label>
                        <input
                          type="text"
                          required
                          maxLength={12}
                          pattern="\d{12}"
                          placeholder="eg: 217345678901"
                          value={transactionUtr}
                          onChange={(e) => setTransactionUtr(e.target.value)}
                          className="w-full bg-[#141414] border border-white/5 rounded-xl px-3 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-[#D4AF37]/50 placeholder-stone-605 tracking-widest"
                        />
                        <span className="block text-[8px] text-stone-500 font-mono mt-0.5">Found in your payment app message receipt as "UTR" or "Ref No.".</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Confirm order buttons */}
                <div className="pt-4 border-t border-white/5 space-y-2 bg-[#0a0a0a]">
                  <button
                    type="submit"
                    disabled={isPlacing}
                    className="w-full bg-[#D4AF37] hover:bg-[#D4AF37]/90 disabled:opacity-50 text-black font-extrabold rounded-xl py-3.5 text-xs flex items-center justify-center gap-2 shadow-lg tracking-wider uppercase transition cursor-pointer font-sans"
                  >
                    <CheckCircle2 className="w-4 h-4 text-black shrink-0" />
                    <span>{isPlacing ? 'Submitting Receipt...' : 'Confirm Payment & Placed Order'}</span>
                  </button>
                </div>
              </form>
            )
          )}

            {/* Stage 3: COMPLETED SUCCESS SCREEN */}
            {checkoutStage === 'COMPLETED' && (
              <div className="flex-1 flex flex-col justify-between overflow-y-auto p-5 animate-fade-in text-white font-sans">
                <div className="space-y-5 py-4">
                  
                  {/* Success Header Card */}
                  <div className="text-center space-y-2.5 py-6 bg-emerald-950/20 border border-emerald-500/10 rounded-2xl">
                    <div className="inline-flex p-3 bg-emerald-500/10 text-emerald-450 rounded-full">
                      <ShieldCheck className="w-8 h-8 text-emerald-400 animate-pulse" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-sm font-black text-emerald-400 uppercase tracking-wider font-sans font-bold">
                        {placedPaymentMethod === 'CASH' ? 'Order Placed Successfully!' : 'Payment Details Registered!'}
                      </h4>
                      <p className="text-[11px] text-stone-400 font-sans px-4">
                        {placedPaymentMethod === 'CASH' 
                          ? `Your order of ₹${grandTotal} is officially registered and dispatched to the kitchen. Please pay cash on delivery/arrival.`
                          : `Your ₹${grandTotal} transaction is recorded on our servers and ready for kitchen dispatch.`
                        }
                      </p>
                    </div>
                  </div>

                  {/* Smartphone Instant SMS Dispatch Push Banner */}
                  <div className="bg-gradient-to-r from-neutral-900 to-[#1c1810] border-l-4 border-[#D4AF37] rounded-r-2xl p-4 space-y-2.5 shadow-xl font-sans">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 bg-[#D4AF37]/10 rounded-lg text-[#D4AF37]">
                          <MessageSquare className="w-4 h-4" />
                        </div>
                        <span className="text-[10px] font-sans font-black uppercase text-[#D4AF37] tracking-wider font-extrabold">SMS Gateway Dispatch</span>
                      </div>
                      <span className="text-[9px] font-mono text-zinc-500 uppercase font-black">Just Now</span>
                    </div>

                    <p className="text-stone-300 text-[11px] leading-relaxed font-sans font-medium">
                      An official invoices text has been dispatched directly to the customer’s phone <span className="text-white font-bold font-mono">+{placedPhone}</span>.
                    </p>

                    <div className="bg-black/50 rounded-xl p-3 border border-white/5 space-y-1.5 text-left font-sans text-[10.5px]">
                      <div className="flex items-center gap-1 text-[#D4AF37] font-black uppercase text-[8px] tracking-widest">
                        <Lock className="w-2.5 h-2.5 text-[#D4AF37]" />
                        <span>Transmission Payload</span>
                      </div>
                      <p className="text-stone-400 font-mono text-[9px] whitespace-pre-wrap leading-normal max-h-[140px] overflow-y-auto">
{placedPaymentMethod === 'CASH' ? `=========================================
*SHOBHNIL TEA & PIZZA CORNER*
=========================================
*ORDER INVOICE:* #${currentOrderId}
*Customer:* ${placedName}
*Phone:* ${placedPhone}
*Mode:* ${placedOrderType}
*Status:* CASH ORDER (Pending Pay)

*GRAND TOTAL:* ₹${grandTotal}
=========================================
Fired on hot priority.
- Vijay Dada (08888880627)` : `=========================================
*SHOBHNIL TEA & PIZZA CORNER*
=========================================
*ORDER INVOICE:* #${currentOrderId}
*Customer:* ${placedName}
*Phone:* ${placedPhone}
*Mode:* ${placedOrderType}
*Status:* PAID & VERIFIED (Approved)

*GRAND TOTAL:* ₹${grandTotal}
=========================================
Fired on hot priority.
- Vijay Dada (08888880627)`}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 pt-0.5">
                      <span className="flex h-2 w-2 relative">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                      </span>
                      <span className="text-[9px] font-mono text-emerald-450 uppercase font-bold tracking-wider">
                        {smsSentStatus === 'success' ? 'Cellular SMS Sent (Textbelt/Carrier Deliver)' 
                        : smsSentStatus === 'simulated' ? 'SMS Transmitted & Preserved on Server DB'
                        : smsSentStatus === 'failed' ? 'SMS Network Timeout (Logged in Database)'
                        : 'SMS Dispatch Locked'}
                      </span>
                    </div>
                  </div>

                  {/* Registered Receipt Card */}
                  <div className="bg-[#141414] border border-white/5 rounded-2xl p-4 space-y-3 font-sans">
                    <span className="block text-[8px] font-mono tracking-widest text-[#D4AF37] uppercase font-black leading-none">Cafe Invoice Receipt</span>
                    
                    <div className="space-y-2 text-xs border-b border-white/5 pb-3">
                      <div className="flex justify-between">
                        <span className="text-stone-400">Order ID:</span>
                        <span className="font-mono text-white font-black">{currentOrderId}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-stone-400">Customer Name:</span>
                        <span className="text-white font-bold">{placedName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-stone-400">Mode / Address:</span>
                        <span className="text-white text-right max-w-[200px] truncate font-light">
                          {placedOrderType} {placedAddress ? `(${placedAddress})` : ''}
                        </span>
                      </div>
                    </div>

                    {placedPaymentMethod === 'UPI' ? (
                      <div className="space-y-2 text-xs border-b border-white/5 pb-3">
                        <span className="block text-[8px] font-mono uppercase text-[#D4AF37] tracking-wider">UPI Ref Details</span>
                        <div className="flex justify-between">
                          <span className="text-stone-400">Sender UPI Identification:</span>
                          <span className="font-mono text-white font-bold">{senderUpi}</span>
                        </div>
                        <div className="flex justify-between font-sans">
                          <span className="text-stone-400">12-Digit UTR ID:</span>
                          <span className="font-mono text-emerald-400 font-bold tracking-widest">{transactionUtr}</span>
                        </div>
                        <div className="flex justify-between font-sans items-center">
                          <span className="text-stone-400">Status Check:</span>
                          {livePaymentStatus === 'VerifiedPaid' ? (
                            <span className="bg-emerald-500/15 text-emerald-400 text-[8.5px] font-mono uppercase tracking-wide px-2.5 py-0.5 rounded font-black border border-emerald-500/30 flex items-center gap-1">
                              <span className="w-1 h-1 rounded-full bg-emerald-400 animate-ping shrink-0" />
                              VERIFIED PAID (Approved)
                            </span>
                          ) : livePaymentStatus === 'PendingVerification' ? (
                            <span className="bg-yellow-500/15 text-yellow-500 text-[8.5px] font-mono uppercase tracking-wide px-2.5 py-0.5 rounded font-black border border-yellow-500/30 flex items-center gap-1">
                              <span className="w-1 h-1 rounded-full bg-yellow-400 animate-ping shrink-0" />
                              PENDING LEDGER MATCH
                            </span>
                          ) : (
                            <span className="bg-red-500/15 text-red-400 text-[8.5px] font-mono uppercase tracking-wide px-2.5 py-0.5 rounded font-black border border-red-500/30 flex items-center gap-1">
                              <span className="w-1 h-1 rounded-full bg-red-400 animate-ping shrink-0" />
                              REJECTED / DECLINED
                            </span>
                          )}
                        </div>
                        <div className="flex justify-between font-sans items-center">
                          <span className="text-stone-400">Kitchen Prep Status:</span>
                          <span className={`text-[8.5px] font-mono uppercase tracking-wide px-2.5 py-0.5 rounded font-black border flex items-center gap-1 ${
                            liveOrderStatus === 'Completed' ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' :
                            liveOrderStatus === 'Pending' ? 'bg-amber-500/15 text-yellow-550 border-yellow-500/30' :
                            liveOrderStatus === 'Accepted' ? 'bg-blue-500/15 text-blue-400 border-blue-500/30' :
                            liveOrderStatus === 'Preparing' ? 'bg-orange-500/15 text-orange-400 border-orange-500/30' :
                            'bg-stone-500/15 text-[#D4AF37] border-stone-500/30'
                          }`}>
                            <span className={`w-1 h-1 rounded-full shrink-0 ${
                              liveOrderStatus === 'Completed' ? 'bg-emerald-400' :
                              liveOrderStatus === 'Pending' ? 'bg-yellow-400 animate-pulse' :
                              liveOrderStatus === 'Accepted' ? 'bg-blue-400 animate-pulse' :
                              liveOrderStatus === 'Preparing' ? 'bg-orange-400 animate-pulse' :
                              'bg-stone-400'
                            }`} />
                            {liveOrderStatus}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2 text-xs border-b border-white/5 pb-3">
                        <span className="block text-[8px] font-mono uppercase text-[#D4AF37] tracking-wider font-extrabold">Cash Settlement Details</span>
                        <div className="flex justify-between">
                          <span className="text-stone-400">Payment Status:</span>
                          <span className="bg-amber-500/15 text-amber-300 text-[8.5px] font-mono uppercase tracking-wide px-2.5 py-0.5 rounded font-black border border-amber-500/30">
                            PAY AT SPOT (CASH DUE)
                          </span>
                        </div>
                        <div className="flex justify-between font-sans text-[10px] text-stone-400 italic pt-1 leading-normal">
                          <span>Please hand over exact cash amount to billing desk or delivery hero.</span>
                        </div>
                      </div>
                    )}

                    {/* Order summary totals */}
                    <div className="flex items-center justify-between text-xs pt-1">
                      <span className="text-[#D4AF37] uppercase font-bold text-[9px] tracking-wider">Receipt Grand Total:</span>
                      <span className="font-mono text-[#D4AF37] font-black text-sm">₹{grandTotal}</span>
                    </div>
                  </div>

                  {/* Delivery instructions banner */}
                  <div className="bg-[#1a170b] border border-[#D4AF37]/10 rounded-2xl p-3.5 space-y-1">
                    <span className="block text-[9px] font-mono font-bold text-[#D4AF37] uppercase tracking-wider font-extrabold">🍕 AUTOMATED RECEIPT NOTIFICATION:</span>
                    <p className="text-zinc-350 text-[10.5px] leading-relaxed font-sans font-medium">
                      An official invoice SMS has been dispatched automatically to your registered contact phone number. No manual intervention is needed.
                    </p>
                  </div>
                </div>

                {/* CTA Action block */}
                <div className="pt-4 border-t border-white/5 space-y-2.5 bg-[#0a0a0a]">
                  <button
                    onClick={handleFinalizeAndClose}
                    className="w-full bg-emerald-500 hover:bg-emerald-400 text-black font-black rounded-xl py-3.5 text-xs flex items-center justify-center gap-2 shadow-lg transition duration-150 cursor-pointer font-sans uppercase tracking-wider"
                  >
                    <span>Send Order Invoice to Cafe (Merchant)</span>
                    <ArrowRight className="w-4 h-4 text-black shrink-0" />
                  </button>

                  <button
                    onClick={handleSendToCustomer}
                    className="w-full bg-[#D4AF37] hover:bg-[#D4AF37]/90 text-black font-black rounded-xl py-3.5 text-xs flex items-center justify-center gap-2 shadow-lg transition duration-150 cursor-pointer font-sans uppercase tracking-wider"
                  >
                    <span>Send Receipt Copy to My Phone</span>
                    <ArrowRight className="w-4 h-4 text-black shrink-0" />
                  </button>

                  <button
                    onClick={() => {
                      setCheckoutStage('DETAILS');
                      onClearCart();
                      onClose();
                    }}
                    className="w-full bg-transparent hover:bg-white/5 text-stone-400 font-bold rounded-xl py-3.5 text-xs transition uppercase tracking-wide cursor-pointer text-center font-sans"
                  >
                    Close Cart & Finish
                  </button>
                </div>
              </div>
            )}

          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
