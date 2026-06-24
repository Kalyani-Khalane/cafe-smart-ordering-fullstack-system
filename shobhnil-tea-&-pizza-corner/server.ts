import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { getDatabase, saveDatabase } from './server_db';
import { MenuItem, Order, Review, Feedback, AnalyticsEvent } from './src/types';

// Lazy-initialized Gemini client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is required to run AI integrations.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// REST-driven cellular SMS dispatcher (Dependency-free to guarantee compile stability)
async function sendActualSMS(toPhone: string, messageText: string, orderId: string) {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const fromPhone = process.env.TWILIO_PHONE_NUMBER || process.env.TWILIO_FROM;

  console.log(`[SMS Engine] Initiating SMS dispatch to: ${toPhone} for Order ${orderId}`);

  let status = 'Simulated';
  let api = 'sandbox';
  let errorMsg = '';

  let formattedTo = toPhone.trim().replace(/\D/g, '');
  if (formattedTo.length === 10) {
    formattedTo = '+91' + formattedTo;
  } else if (!formattedTo.startsWith('+')) {
    formattedTo = '+' + formattedTo;
  }

  if (accountSid && authToken && fromPhone) {
    try {
      const twilioUrl = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;
      const basicAuth = Buffer.from(`${accountSid}:${authToken}`).toString('base64');

      const params = new URLSearchParams();
      params.append('To', formattedTo);
      params.append('From', fromPhone);
      params.append('Body', messageText);

      const res = await fetch(twilioUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${basicAuth}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: params.toString()
      });

      if (res.ok) {
        status = 'Sent';
        api = 'twilio';
        console.log(`[Twilio Success] Real-time SMS dispatched to ${formattedTo}`);
      } else {
        status = 'Failed';
        api = 'twilio';
        errorMsg = await res.text();
        console.error(`[Twilio Error Response]`, errorMsg);
      }
    } catch (err: any) {
      status = 'Failed';
      api = 'twilio';
      errorMsg = err.message || 'Unknown network error';
      console.error(`[Twilio Server Error]`, err);
    }
  } else {
    // Attempt dispatch via free, open API (Textbelt) first before falling back fully to offline sandbox simulation
    try {
      console.log(`[SMS Engine] Twilio credentials omitted. Attempting FREE Textbelt open API dispatch to ${formattedTo}...`);
      const textbeltUrl = 'https://textbelt.com/text';
      const textbeltRes = await fetch(textbeltUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: formattedTo,
          message: messageText,
          key: 'textbelt'
        })
      });

      if (textbeltRes.ok) {
        const textbeltData = await textbeltRes.json();
        if (textbeltData && textbeltData.success) {
          status = 'Sent';
          api = 'textbelt';
          console.log(`[Textbelt Success] Free SMS dispatched successfully through open API to ${formattedTo}!`);
        } else {
          status = 'Simulated';
          api = 'sandbox';
          const originalError = textbeltData ? textbeltData.error || 'Quota limit reached' : 'Unknown gateway response';
          if (originalError.toLowerCase().includes('disabled') || originalError.toLowerCase().includes('abuse') || originalError.toLowerCase().includes('country')) {
            errorMsg = 'Offline sandbox fallback triggered due to international carrier delivery routing rules.';
            console.log(`[SMS Engine Info] Destination carrier rules applied. Safely fallback to local simulation sandbox logging.`);
          } else {
            errorMsg = originalError;
            console.log(`[SMS Engine Info] Fallback to safe database simulation. Reason: ${originalError}`);
          }
        }
      } else {
        status = 'Simulated';
        api = 'sandbox';
        errorMsg = `Textbelt HTTP Status ${textbeltRes.status}`;
        console.log(`[Textbelt Notice] Refused by gateway, fallback to safe sandbox database logging.`);
      }
    } catch (err: any) {
      status = 'Simulated';
      api = 'sandbox';
      errorMsg = err.message || 'Open API network issue';
      console.log(`[Open API Error] Fallback to safe sandbox database logging:`, err);
    }
  }

  // Record safe audit trace logs in db.json
  try {
    const db = getDatabase();
    if (!(db as any).sms_logs) {
      (db as any).sms_logs = [];
    }
    (db as any).sms_logs.push({
      id: 'SMS-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      orderId,
      recipient: toPhone,
      text: messageText,
      status,
      api,
      error: errorMsg || undefined,
      timestamp: new Date().toISOString()
    });
    saveDatabase(db);
  } catch (dbErr) {
    console.error("Failed to append SMS log in DB, proceeding as memory log:", dbErr);
  }

  return { status, api, error: errorMsg || undefined };
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Log active routes for development
  app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
  });

  // --- API ROUTES ---

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // Send SMS Invoice Directly (non-optional, called automatically)
  app.post('/api/send-sms', async (req, res) => {
    const { contactNumber, messageText, orderId } = req.body;
    if (!contactNumber || !messageText) {
      return res.status(400).json({ error: 'Missing contact number or message text.' });
    }

    const result = await sendActualSMS(contactNumber, messageText, orderId || 'N/A');
    res.json({ success: true, ...result });
  });

  // Read recorded SMS Logs
  app.get('/api/sms-logs', (req, res) => {
    const db = getDatabase();
    res.json((db as any).sms_logs || []);
  });

  // Get menu items
  app.get('/api/menu', (req, res) => {
    const db = getDatabase();
    res.json(db.menu_items);
  });

  // Create or Update menu item (Admin)
  app.post('/api/menu', (req, res) => {
    const db = getDatabase();
    const item: MenuItem = req.body;
    if (!item.id) {
      item.id = 'menu_item_' + Date.now();
    }
    const idx = db.menu_items.findIndex(i => i.id === item.id);
    if (idx >= 0) {
      db.menu_items[idx] = item;
    } else {
      db.menu_items.push(item);
    }
    saveDatabase(db);
    res.json({ success: true, item });
  });

  // Delete menu item (Admin)
  app.delete('/api/menu/:id', (req, res) => {
    const db = getDatabase();
    const id = req.params.id;
    db.menu_items = db.menu_items.filter(i => i.id !== id);
    saveDatabase(db);
    res.json({ success: true });
  });

  // Get orders (Admin filter)
  app.get('/api/orders', (req, res) => {
    const db = getDatabase();
    res.json(db.orders);
  });

  // Place a new order
  app.post('/api/orders', (req, res) => {
    const db = getDatabase();
    const orderData = req.body;
    const newOrder: Order = {
      id: 'ORD-' + (1000 + db.orders.length + 1),
      customerName: orderData.customerName || 'Anonymous Student',
      contactNumber: orderData.contactNumber || '08888880627',
      orderType: orderData.orderType || 'DineIn',
      address: orderData.address || '',
      items: orderData.items || [],
      grandTotal: orderData.grandTotal || 0,
      timestamp: new Date().toISOString(),
      status: 'Pending',
      upiId: orderData.upiId || '',
      utrNumber: orderData.utrNumber || '',
      paymentStatus: orderData.paymentStatus || 'Unpaid'
    };

    db.orders.push(newOrder);

    // Track order metrics in events
    db.analytics_events.push({
      id: 'evt_' + Date.now(),
      type: 'add_to_cart',
      timestamp: new Date().toISOString()
    });

    saveDatabase(db);
    res.json({ success: true, order: newOrder });
  });

  // Get active order status by ID
  app.get('/api/orders/:id', (req, res) => {
    const db = getDatabase();
    const id = req.params.id;
    const order = db.orders.find(o => o.id === id);
    if (order) {
      res.json(order);
    } else {
      res.status(404).json({ error: 'Order not found' });
    }
  });

  // Update order status (Admin or Client payment updates)
  app.patch('/api/orders/:id', (req, res) => {
    const db = getDatabase();
    const id = req.params.id;
    const { status, upiId, utrNumber, paymentStatus } = req.body;
    const order = db.orders.find(o => o.id === id);
    if (order) {
      if (status !== undefined) order.status = status;
      if (upiId !== undefined) order.upiId = upiId;
      if (utrNumber !== undefined) order.utrNumber = utrNumber;
      if (paymentStatus !== undefined) order.paymentStatus = paymentStatus;
      saveDatabase(db);
      res.json({ success: true, order });
    } else {
      res.status(404).json({ error: 'Order not found' });
    }
  });

  // Get reviews
  app.get('/api/reviews', (req, res) => {
    const db = getDatabase();
    res.json(db.reviews);
  });

  // Post a new review
  app.post('/api/reviews', (req, res) => {
    const db = getDatabase();
    const { customerName, rating, comment } = req.body;
    const newReview: Review = {
      id: 'rev_' + Date.now(),
      customerName: customerName || 'Anonymous',
      rating: Number(rating) || 5,
      comment: comment || '',
      timestamp: new Date().toISOString()
    };
    db.reviews.unshift(newReview);
    saveDatabase(db);
    res.json({ success: true, review: newReview });
  });

  // Respond to a review (Admin or owner)
  app.post('/api/reviews/:id/respond', (req, res) => {
    const db = getDatabase();
    const { response } = req.body;
    const id = req.params.id;
    const review = db.reviews.find(r => r.id === id);
    if (review) {
      review.ownerResponse = response;
      review.ownerResponseTimestamp = new Date().toISOString();
      saveDatabase(db);
      res.json({ success: true, review });
    } else {
      res.status(404).json({ error: 'Review not found' });
    }
  });

  // Submit feedback
  app.post('/api/feedback', (req, res) => {
    const db = getDatabase();
    const { customerName, rating, emailOrPhone, message } = req.body;
    const newFeedback: Feedback = {
      id: 'fd_' + Date.now(),
      customerName: customerName || 'Valued Guest',
      rating: Number(rating) || 5,
      emailOrPhone: emailOrPhone || '',
      message: message || '',
      timestamp: new Date().toISOString()
    };
    db.feedback.push(newFeedback);
    saveDatabase(db);
    res.json({ success: true, feedback: newFeedback });
  });

  // Get active feedback (Admin)
  app.get('/api/feedback', (req, res) => {
    const db = getDatabase();
    res.json(db.feedback);
  });

  // Save analytics events
  app.post('/api/analytics/event', (req, res) => {
    const db = getDatabase();
    const event: AnalyticsEvent = {
      id: 'evt_' + Date.now(),
      type: req.body.type,
      itemId: req.body.itemId,
      timestamp: new Date().toISOString()
    };
    db.analytics_events.push(event);
    saveDatabase(db);
    res.json({ success: true });
  });

  // Get business analytics numbers (Admin Only/Dashboard)
  app.get('/api/analytics', (req, res) => {
    const db = getDatabase();
    const orders = db.orders;
    const completedOrders = orders.filter(o => o.status === 'Completed' || o.status === 'Pending' || o.status === 'Accepted' || o.status === 'Preparing');
    
    // Revenue calculations
    const totalRevenue = completedOrders.reduce((acc, curr) => acc + curr.grandTotal, 0);
    const orderCount = orders.length;

    // Categories performances
    const itemSales: { [key: string]: { qty: number, rev: number } } = {};
    const categorySales: { [key: string]: { qty: number, rev: number } } = {};

    completedOrders.forEach(order => {
      order.items.forEach(item => {
        // Item specific
        if (!itemSales[item.name]) {
          itemSales[item.name] = { qty: 0, rev: 0 };
        }
        itemSales[item.name].qty += item.quantity;
        itemSales[item.name].rev += (item.price * item.quantity);

        // Category specific
        if (!categorySales[item.category]) {
          categorySales[item.category] = { qty: 0, rev: 0 };
        }
        categorySales[item.category].qty += item.quantity;
        categorySales[item.category].rev += (item.price * item.quantity);
      });
    });

    const popularItems = Object.entries(itemSales).map(([name, data]) => ({
      name,
      quantity: data.qty,
      revenue: data.rev
    })).sort((a, b) => b.quantity - a.quantity).slice(0, 5);

    const categoryPerformance = Object.entries(categorySales).map(([category, data]) => ({
      category,
      quantity: data.qty,
      revenue: data.rev
    })).sort((a, b) => b.revenue - a.revenue);

    // Feedbacks positive/negative overview
    const feedbacks = db.feedback;
    const avgFeedbackRating = feedbacks.length > 0 
      ? Number((feedbacks.reduce((acc, curr) => acc + curr.rating, 0) / feedbacks.length).toFixed(1)) 
      : 5.0;

    res.json({
      totalRevenue,
      orderCount,
      popularItems,
      categoryPerformance,
      avgFeedbackRating,
      totalFeedback: feedbacks.length,
      recentEvents: db.analytics_events.slice(-20)
    });
  });

  // --- AI FEATURE 1: CUSTOMER Q&A CHATBOT (RAG-BASED) ---
  app.post('/api/chat/customer', async (req, res) => {
    try {
      const { message, history = [] } = req.body;
      if (!message || message.trim() === '') {
        return res.status(400).json({ error: 'Message cannot be empty.' });
      }

      const db = getDatabase();
      
      // Build dynamic context string for the RAG engine
      const cafeInfo = `
CAFE NAME: SHOBHNIL TEA & PIZZA CORNER
TAGLINE: Shirpur's Favorite Gen-Z Tea & Pizza Spot
ADDRESS: Padmavati Nagar, near Recreation Garden Karwand, Shirpur Naka, Shirpur-Warwade, Maharashtra 425405, India
CONTACT & WHATSAPP NUMBER: 08888880627 (Vijay Nikam)
OPERATING HOURS: 9:30 AM to 10:00 PM (Every day)
SERVICES AVAILABLE: Dine In, Takeaway, Home Delivery (within Shirpur city limits)
DELIVERY TERMS: Home Delivery (within Shirpur city limits) is available. Hostel delivery is very popular, especially to RC Patel Institute of Technology (RCPIT) hostels.
PAYMENTS ACCEPTED: Cash, UPI (GPay, PhonePe, Paytm), and other Mobile Payments.
PARKING: Free Street Parking is available.
TARGET AUDIENCE: College students, RCPIT hostel groups, local residents, looking for affordable hangout and birthdays.
BIRTHDAY SPECIALITIES: Popular spot near Karwand Naka for birthday parties. The owner is Vijay Nikam (affectionately called Vijay Dada), who is very student-friendly.
      `;

      const menuList = db.menu_items.map(item => {
        let priceStr = '';
        if (item.prices.single) {
          priceStr = `₹${item.prices.single}`;
        } else {
          const parts: string[] = [];
          if (item.prices.size6) parts.push(`6-inch: ₹${item.prices.size6}`);
          if (item.prices.size9) parts.push(`9-inch: ₹${item.prices.size9}`);
          if (item.prices.half) parts.push(`Half: ₹${item.prices.half}`);
          if (item.prices.full) parts.push(`Full: ₹${item.prices.full}`);
          priceStr = parts.join(', ');
        }
        return `- [${item.category}] ${item.name} (${item.veg ? 'Veg' : 'Non-Veg'}): ${priceStr}. Description: ${item.description || ''}`;
      }).join('\n');

      const reviewsList = db.reviews.map(r => `Customer: ${r.customerName} rated ${r.rating}/5 stars. Comment: "${r.comment}". Owner responded: "${r.ownerResponse || 'None'}"`).join('\n');

      const systemInstruction = `
You are the dedicated AI Cafe Assistant for "SHOBHNIL TEA & PIZZA CORNER" of Shirpur, India.
Your mission is to help customers explore the menu, check pricing, understand delivery policies, find address details, and feel welcomed!

You must STRICTLY answer using ONLY the factual cafe knowledge provided below. DO NOT invent items, prices, or policies that are not present.
If a customer asks about a dish, size, or service detail that isn't mentioned or you cannot find in the data, respond exactly with:
"I don't have that information. Please contact Vijay Nikam at 08888880627 via WhatsApp for custom requests!"

Provide direct, concise, friendly, and helpful responses. Keep a youth-focused, Gen-Z friendly, polite tone.
Use bullet points and clear currency symbols (₹) when printing items to make them readable.

--- CAFE FACT BASE ---
${cafeInfo}

--- LIVE MENU BASE ---
${menuList}

--- REVIEWS & VISITOR SENTIMENT ---
${reviewsList}
      `;

      // Structure chat messages matches
      const chatContents = history.map((msg: any) => ({
        role: msg.sender === 'user' ? 'user' : 'model',
        parts: [{ text: msg.text }]
      }));

      // Append current user query
      chatContents.push({
        role: 'user',
        parts: [{ text: message }]
      });

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: chatContents,
        config: {
          systemInstruction,
          temperature: 0.2, // Low temperature for high precision RAG matching
        }
      });

      const responseText = response.text || "I don't have that information. Please contact Vijay Nikam directly!";
      res.json({ reply: responseText });

    } catch (error: any) {
      console.error("Gemini Assistant error:", error);
      res.status(500).json({ error: error.message || 'Error occurred while contacting the AI helper.' });
    }
  });

  // --- AI FEATURE 2: OWNER BUSINESS INTEL & RECOMMENDATIONS AGENT ---
  app.post('/api/chat/owner', async (req, res) => {
    try {
      const { message, history = [] } = req.body;
      if (!message || message.trim() === '') {
        return res.status(400).json({ error: 'Message cannot be empty.' });
      }

      const db = getDatabase();
      const orders = db.orders;
      const feedbacks = db.feedback;
      const reviews = db.reviews;

      // Compile current business statistics
      const totalRevenue = orders.reduce((sum, o) => sum + o.grandTotal, 0);
      const deliveryCount = orders.filter(o => o.orderType === 'Delivery').length;
      const takeawayCount = orders.filter(o => o.orderType === 'Takeaway').length;
      const dineInCount = orders.filter(o => o.orderType === 'DineIn').length;

      const businessData = {
        totalRevenueRupees: totalRevenue,
        totalOrdersCount: orders.length,
        dineInCount,
        takeawayCount,
        deliveryCount,
        customerFeedbackCount: feedbacks.length,
        customerReviewsCount: reviews.length,
        averageReviewStars: (reviews.reduce((sum, r) => sum + r.rating, 0) / (reviews.length || 1)).toFixed(1),
        allFeedbacks: feedbacks.map(f => `[Rating: ${f.rating}/5] Guest: ${f.customerName}. Message: "${f.message}"`),
        recentCompletedOrders: orders.slice(-10).map(o => `OrderID: ${o.id}, Customer: ${o.customerName}, Cost: ₹${o.grandTotal}, Type: ${o.orderType}, Items: ${o.items.map(i => `${i.name} (x${i.quantity})`).join(', ')}`),
      };

      const systemInstruction = `
You are the personal AI Business Coach and Owner Analytics Agent of "SHOBHNIL TEA & PIZZA CORNER" designed specifically to assist the owner, Vijay Nikam.
Your main role is to translate current order statistics, user reviews, feedback logs, and customer behaviors into strategic recommendations.

Be highly professional, realistic, motivating, and actionable. Provide actual data insights rather than generalities.
Use clear, clean headings, bullet points, and highlight business opportunities (e.g. promoting kit-kat shakes, addressing Friday crowd control, managing RC Patel students, expanding delivery to specific girls/boys hostels, and offering special combo packs like pizza + shake combos).

Speak directly to Vijay Nikam as "Vijay Sir" or "Vijay Dada". Avoid any complex corporate jargon; talk like a smart business accountant with cafe growth expertise!

CURRENT REAL-TIME BUSINESS HEALTH DATA:
${JSON.stringify(businessData, null, 2)}
      `;

      const chatContents = history.map((msg: any) => ({
        role: msg.sender === 'user' ? 'user' : 'model',
        parts: [{ text: msg.text }]
      }));

      chatContents.push({
        role: 'user',
        parts: [{ text: message }]
      });

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: chatContents,
        config: {
          systemInstruction,
          temperature: 0.7, // Slightly higher for rich creative promotions/insights
        }
      });

      res.json({ reply: response.text || "I was unable to analyze that. Please check back shortly!" });

    } catch (error: any) {
      console.error("Gemini Owner Insights error:", error);
      res.status(500).json({ error: error.message || 'Error occurred while contacting Owner AI agent.' });
    }
  });

  // --- VITE STATIC DEV AND PROD SERVING ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // PORT 3000 is required by the Antigravity sandbox config
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server fully operational on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("FATAIL ERROR - Dev Server failed to boot:", err);
});
