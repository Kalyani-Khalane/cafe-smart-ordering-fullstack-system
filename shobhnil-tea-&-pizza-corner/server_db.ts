import fs from 'fs';
import path from 'path';
import { MenuItem, Order, Review, Feedback, AnalyticsEvent } from './src/types';

const DB_FILE = path.join(process.cwd(), 'db.json');

interface Database {
  menu_items: MenuItem[];
  orders: Order[];
  reviews: Review[];
  feedback: Feedback[];
  analytics_events: AnalyticsEvent[];
}

const DEFAULT_MENU: MenuItem[] = [
  // Tea & Hot Brews
  { id: 't1', name: 'Traditional Cutting Chai', category: 'Tea', prices: { single: 10 }, popular: true, veg: true, description: 'Traditional masala cutting chai brewed with premium cardamoms, organic ginger, and crushed peppercorns.' },
  { id: 't2', name: 'Special Cardamom Chai', category: 'Tea', prices: { single: 15 }, popular: true, veg: true, description: 'Fresh organic milk premium cardamom flavor brewed to perfection.' },
  { id: 't3', name: 'Ginger Lemon Tea', category: 'Tea', prices: { single: 15 }, popular: false, veg: true, description: 'Black tea infused with organic fresh ginger, real lemon juice and fresh garden mint.' },

  // Pizza (6" and 9")
  { id: 'p1', name: 'Onion Pizza', category: 'Pizza', prices: { size6: 130, size9: 200 }, popular: false, veg: true, description: 'Traditional flatbread loaded with crisp onions and classic sauce' },
  { id: 'p2', name: 'Capsicum Pizza', category: 'Pizza', prices: { size6: 130, size9: 200 }, popular: false, veg: true, description: 'Bell pepper loaded classic cheese pizza with absolute crunch' },
  { id: 'p3', name: 'Mix Veg Pizza', category: 'Pizza', prices: { size6: 170, size9: 240 }, popular: true, veg: true, description: 'Onions, capsicum, tomato, sweetcorn, and black olives' },
  { id: 'p4', name: 'Paneer Pizza', category: 'Pizza', prices: { size6: 170, size9: 270 }, popular: true, veg: true, description: 'Succulent cubes of marinated paneer on a cheesy base' },
  { id: 'p5', name: 'Cheese Burst Pizza', category: 'Pizza', prices: { size6: 180, size9: 270 }, popular: true, veg: true, description: 'Liquid cheese overflowing from the crust - cheese lover\'s dream' },
  { id: 'p6', name: 'Peri Peri Pizza', category: 'Pizza', prices: { size6: 180, size9: 250 }, popular: false, veg: true, description: 'Tangy and hot peri-peri sauce drizzle over cheese' },
  { id: 'p7', name: 'Peri Peri Paneer Pizza', category: 'Pizza', prices: { size6: 190, size9: 270 }, popular: true, veg: true, description: 'Spicy marinated paneer with capsicums and high peri-peri fire' },
  { id: 'p8', name: 'Peri Peri Corn Pizza', category: 'Pizza', prices: { size6: 160, size9: 260 }, popular: false, veg: true, description: 'Sweetcorn, peri peri base and melting mozzarella' },
  { id: 'p9', name: 'Tandoor Pizza', category: 'Pizza', prices: { size6: 160, size9: 220 }, popular: false, veg: true, description: 'Smoky oven flavor sauce topped with golden capsicums' },
  { id: 'p10', name: 'Tandoor Paneer Pizza', category: 'Pizza', prices: { size6: 180, size9: 250 }, popular: true, veg: true, description: 'Clay-oven style paneer with direct charcoal smoke sauce' },
  { id: 'p11', name: 'Corn Pizza', category: 'Pizza', prices: { size6: 160, size9: 220 }, popular: false, veg: true, description: 'American sweet corn kernels blanketed in soft cheese' },
  { id: 'p12', name: 'Corn Tandoor Pizza', category: 'Pizza', prices: { size6: 180, size9: 250 }, popular: false, veg: true, description: 'Spicy sweetcorn with genuine tandoori spices and smoke' },

  // Pizza Pav
  { id: 'pp1', name: 'Cheese Pizza Pav', category: 'Pizza Pav', prices: { single: 80 }, popular: true, veg: true, description: 'Classic pav bread baked like a mini pizza loaded with cheese' },
  { id: 'pp2', name: 'Corn Pizza Pav', category: 'Pizza Pav', prices: { single: 90 }, popular: false, veg: true, description: 'Fleshy sweetcorn with cheese stuffed inside baked fluffy pav' },
  { id: 'pp3', name: 'Paneer Pizza Pav', category: 'Pizza Pav', prices: { single: 90 }, popular: true, veg: true, description: 'Spicy paneer chunk stuffing with pizza sauce and golden melt' },
  { id: 'pp4', name: 'Tandoor Pizza Pav', category: 'Pizza Pav', prices: { single: 80 }, popular: false, veg: true, description: 'Tandoor spices, smoked pizza sauce layered pav' },
  { id: 'pp5', name: 'Peri Peri Pizza Pav', category: 'Pizza Pav', prices: { single: 80 }, popular: false, veg: true, description: 'Hot peri peri seasoning layered rich cheese pav' },
  { id: 'pp6', name: 'Katori Pizza', category: 'Pizza Pav', prices: { single: 80 }, popular: true, veg: true, description: 'NEW: Crispy bread cups filled with pizza sauce, cheese and toppings' },

  // Sandwich Pav (No changes, same prices)
  { id: 'sp1', name: 'Cheese Sandwich Pav', category: 'Sandwich Pav', prices: { single: 70 }, popular: false, veg: true, description: 'Savory sandwich pav stuffed with rich melting cheese slice' },
  { id: 'sp2', name: 'Corn Sandwich Pav', category: 'Sandwich Pav', prices: { single: 80 }, popular: false, veg: true, description: 'Juicy corn kernels mixed with mayo and grilled in pav' },
  { id: 'sp3', name: 'Paneer Sandwich Pav', category: 'Sandwich Pav', prices: { single: 90 }, popular: true, veg: true, description: 'Marinated paneer chunks with spicy mint sauce and raw onions' },
  { id: 'sp4', name: 'Tandoor Sandwich Pav', category: 'Sandwich Pav', prices: { single: 80 }, popular: false, veg: true, description: 'Smoky tandoori spread with fresh tomato and layered pav' },
  { id: 'sp5', name: 'Peri Peri Sandwich Pav', category: 'Sandwich Pav', prices: { single: 80 }, popular: false, veg: true, description: 'Fiery peri-peri mayonnaise and potato filling' },

  // Sandwich Plain
  { id: 's_pl3', name: 'Onion Sandwich', category: 'Plain Sandwich', prices: { single: 60 }, popular: false, veg: true, description: 'Thinly sliced crisp onions, spices and green chutney' },
  { id: 's_pl4', name: 'Capsicum Sandwich', category: 'Plain Sandwich', prices: { single: 50 }, popular: false, veg: true, description: 'Plain sandwich layered with fresh sweet peppers and butter' },
  { id: 's_pl6', name: 'Peri Peri Sandwich', category: 'Plain Sandwich', prices: { single: 70 }, popular: false, veg: true, description: 'Crushed potato filling with premium peri-peri dust' },
  { id: 's_pl7', name: 'Tandoor Sandwich', category: 'Plain Sandwich', prices: { single: 70 }, popular: false, veg: true, description: 'Dry tandoori spices and chopped veggies in plain white bread' },

  // Sandwich Cheese (Grilled)
  { id: 's_ch1', name: 'Cheese Base Sandwich', category: 'Cheese Sandwich', prices: { single: 90 }, popular: true, veg: true, description: 'Hot grilled sandwich overflowing with pure cream and grated cheese' },
  { id: 's_ch2', name: 'Paneer Sandwich (Cheese)', category: 'Cheese Sandwich', prices: { single: 90 }, popular: true, veg: true, description: 'Grilled paneer loaded with double cheese and green chili spread' },
  { id: 's_ch5', name: 'Corn Sandwich (Cheese)', category: 'Cheese Sandwich', prices: { single: 80 }, popular: false, veg: true, description: 'Sweet spiced yellow corn, grated cheese grilled crisp' },
  { id: 's_ch6', name: 'Mix Veg Sandwich (Cheese)', category: 'Cheese Sandwich', prices: { single: 90 }, popular: true, veg: true, description: 'All garden veggies combined, cheese stacked, toasted brown' },
  { id: 's_ch7', name: 'Peri Peri Sandwich (Cheese)', category: 'Cheese Sandwich', prices: { single: 80 }, popular: false, veg: true, description: 'Spicy peri-peri mayo paneer/veggies and thick cheese layer' },
  { id: 's_ch8', name: 'Peri Peri Paneer Sandwich (Cheese)', category: 'Cheese Sandwich', prices: { single: 100 }, popular: true, veg: true, description: 'Premium spiced paneer, peri peri fire grill, extra cheese' },
  { id: 's_ch9', name: 'Peri Peri Corn Sandwich (Cheese)', category: 'Cheese Sandwich', prices: { single: 90 }, popular: false, veg: true, description: 'Sweet gold corn with hot peri-peri glaze and cheese' },
  { id: 's_ch10', name: 'Tandoor Sandwich (Cheese)', category: 'Cheese Sandwich', prices: { single: 80 }, popular: false, veg: true, description: 'Clay-oven spice base grilled cheese goodness' },
  { id: 's_ch11', name: 'Tandoor Paneer Sandwich (Cheese)', category: 'Cheese Sandwich', prices: { single: 100 }, popular: true, veg: true, description: 'Smoked paneer, thick cheddar cheese gratin grilled' },
  { id: 's_ch12', name: 'Tandoor Corn Sandwich (Cheese)', category: 'Cheese Sandwich', prices: { single: 90 }, popular: false, veg: true, description: 'Smoked yellow corn grilled beautifully with golden cheese' },

  // Vadapav
  { id: 'v1', name: 'Plain Vadapav', category: 'Vadapav', prices: { single: 15 }, popular: false, veg: true, description: 'Shirpur\'s favorite hot batatavada placed inside fresh red garlic pav' },
  { id: 'v2', name: 'Mayonnaise Vadapav', category: 'Vadapav', prices: { single: 20 }, popular: true, veg: true, description: 'Hot batatavada smothered in thick white garlic mayonnaise sweet spread' },
  { id: 'v3', name: 'Cheese Vadapav', category: 'Vadapav', prices: { single: 25 }, popular: true, veg: true, description: 'Grated premium cheese slice melted on hot batatavada inside warm pav' },
  { id: 'v4', name: 'Peri Peri Vadapav', category: 'Vadapav', prices: { single: 25 }, popular: true, veg: true, description: 'NEW: Spicy batatavada with fiery peri peri seasoning inside warm baked pav' },
  { id: 'v5', name: 'Tandoor Vadapav', category: 'Vadapav', prices: { single: 25 }, popular: true, veg: true, description: 'NEW: Smoky claypot tandoori chutney spread over hot batatavada' },

  // Maggie
  { id: 'm1', name: 'Plain Maggie', category: 'Maggie', prices: { single: 30 }, popular: false, veg: true, description: 'Shirpur college student\'s midnight savior cooked in signature spices' },
  { id: 'm2', name: 'Schezwan Maggie', category: 'Maggie', prices: { single: 50 }, popular: true, veg: true, description: 'Super hot Schezwan chilli pepper sauce blended into delicious noodles' },
  { id: 'm3', name: 'Chili Maggie', category: 'Maggie', prices: { single: 40 }, popular: false, veg: true, description: 'Spiced up with fresh sliced green chillies and light garlic stir fry' },
  { id: 'm4', name: 'Corn Maggie', category: 'Maggie', prices: { single: 40 }, popular: false, veg: true, description: 'Delicate sweet gold corn boiled with hot instant noodles' },
  { id: 'm5', name: 'Cheese Butter Maggie', category: 'Maggie', prices: { single: 70 }, popular: true, veg: true, description: 'Generous scoop of Amul butter topped with heap of cheese' },
  { id: 'm6', name: 'Cheese Schezwan Maggie', category: 'Maggie', prices: { single: 70 }, popular: true, veg: true, description: 'NEW: Creamy melted cheese blended with spiciest schezwan sauce noodles' },
  { id: 'm7', name: 'Cheese Tadka Maggie', category: 'Maggie', prices: { single: 80 }, popular: true, veg: true, description: 'Indian spices tadka sizzling over creamy melted cheese noodle plate' },
  { id: 'm8', name: 'Peri Peri Maggie', category: 'Maggie', prices: { single: 80 }, popular: false, veg: true, description: 'Noodles tossed in high quality imported peri-peri fire spice' },
  { id: 'm9', name: 'Tandoor Maggie', category: 'Maggie', prices: { single: 80 }, popular: false, veg: true, description: 'Smoked clay tandoori sauce masala mixed instant noodles' },

  // Pasta
  { id: 'ps1', name: 'Corn Pasta', category: 'Pasta', prices: { single: 70 }, popular: false, veg: true, description: 'Penne pasta cooked in white cream sauce and sweetcorn kernels' },
  { id: 'ps2', name: 'Cheese Pasta', category: 'Pasta', prices: { single: 80 }, popular: true, veg: true, description: 'Overflowing creamy white cheese base penne garnished with parsley' },
  { id: 'ps3', name: 'Takda Pasta', category: 'Pasta', prices: { single: 80 }, popular: true, veg: true, description: 'Fiery Indian-style spicy red tadka masala penne pasta' },
  { id: 'ps4', name: 'White Sauce Pasta', category: 'Pasta', prices: { single: 80 }, popular: true, veg: true, description: 'NEW: Creamy white bechamel sauce tossed with Italian herbs and cheese' },

  // Snacks (renamed from Chatpat)
  { id: 'f1', name: 'Plain French Fries', category: 'Snacks', prices: { single: 70 }, popular: false, veg: true, description: 'Perfectly skin-cut deep fried golden potatoes with salt' },
  { id: 'f2', name: 'Masala French Fries', category: 'Snacks', prices: { single: 80 }, popular: true, veg: true, description: 'Spiced with Chat Masala, peri peri and Indian street spices' },
  { id: 'f3', name: 'Paneer Pop', category: 'Snacks', prices: { single: 100 }, popular: true, veg: true, description: 'NEW: Bite-sized crunchy fired paneer pops with spicy core marinade' },

  // Momos
  { id: 'mo1', name: 'Veg Momos', category: 'Momos', prices: { single: 90 }, popular: false, veg: true, description: 'Steamed thin-wrapper momos stuffed with minced cabbage and paneer' },
  { id: 'mo2', name: 'Paneer Momos', category: 'Momos', prices: { single: 130 }, popular: true, veg: true, description: 'Rich loaded paneer cottage cheese steamed momos with spicy chutney' },
  { id: 'mo3', name: 'Cheese Momos', category: 'Momos', prices: { single: 130 }, popular: true, veg: true, description: 'Steamed momos bursting with liquid cheddar and sweet vegetables' },
  { id: 'mo4', name: 'Crunchy Momos', category: 'Momos', prices: { single: 130 }, popular: true, veg: true, description: 'Double crispy batter-fried momos with ultimate cornflake outer shell texturing' },

  // Shakes
  { id: 'sh1', name: 'Cold Coffee', category: 'Shakes', prices: { half: 50, full: 70 }, popular: true, veg: true, description: 'Gen-Z approved thick, blended cold coffee with vanilla ice cream scoop' },
  { id: 'sh2', name: 'Kiwi Shake', category: 'Shakes', prices: { half: 50, full: 70 }, popular: false, veg: true, description: 'Fruity kiwi pulp blended with raw honey, fresh cream, and milk' },
  { id: 'sh3', name: 'Litchi Shake', category: 'Shakes', prices: { half: 50, full: 70 }, popular: false, veg: true, description: 'Exotic fragrant litchi pulp milkshake' },
  { id: 'sh4', name: 'Mango Shake', category: 'Shakes', prices: { half: 50, full: 70 }, popular: true, veg: true, description: 'Traditional thick Alphonso mango shake with cut nuts' },
  { id: 'sh5', name: 'Butter Scotch Shake', category: 'Shakes', prices: { half: 50, full: 100 }, popular: true, veg: true, description: 'Creamy milk blend loaded with real crunchy butterscotch nuts' },
  { id: 'sh6', name: 'Black Current Shake', category: 'Shakes', prices: { half: 50, full: 100 }, popular: false, veg: true, description: 'Tangy and creamy black currant ice cream milk shake' },
  { id: 'sh7', name: 'Kit-Kat Shake', category: 'Shakes', prices: { full: 80 }, popular: true, veg: true, description: 'Crunchy Kit-Kat chocolate blocks blended raw into thick cream' },
  { id: 'sh8', name: 'Oreo Shake', category: 'Shakes', prices: { full: 80 }, popular: true, veg: true, description: 'Delectable Oreo cookies spun in deep vanilla bean cocoa cream' },
  { id: 'sh9', name: 'Chocolate Shake', category: 'Shakes', prices: { full: 80 }, popular: false, veg: true, description: 'Gooey chocolate syrup and dark chips blended shake' },
  { id: 'sh10', name: 'Chocolate Crush', category: 'Shakes', prices: { full: 100 }, popular: true, veg: true, description: 'Ultra premium thick dark fudge cocoa shake with crushed brownies' },
  { id: 'sh11', name: 'Strawberry Shake', category: 'Shakes', prices: { half: 50, full: 70 }, popular: false, veg: true, description: 'Vibrant sweet strawberries matching standard college vibes' },
  { id: 'sh12', name: 'Mix Fruit Shake', category: 'Shakes', prices: { half: 50, full: 100 }, popular: false, veg: true, description: 'Healthy and rich blend of cocktail fruits' },
  { id: 'sh13', name: 'Paan Shake', category: 'Shakes', prices: { half: 50, full: 100 }, popular: true, veg: true, description: 'Exotic traditional sweet gulkand paan leaf infused Gen-Z favorite shake' },

  // Desserts
  { id: 'd1', name: 'Choco Lava Cake', category: 'Desserts', prices: { single: 70 }, popular: true, veg: true, description: 'NEW: Decadent hot chocolate cake with a molten lava dark chocolate center flowing out' }
];

const DEFAULT_REVIEWS: Review[] = [
  {
    id: 'r1',
    customerName: 'Pratik Patil',
    rating: 5,
    comment: 'Best tea in Shirpur! Also the Pizza and burger are taste awesome. High quality products in very pocket friendly price rate.',
    timestamp: '2026-06-12T15:30:00Z',
    ownerResponse: 'Thank you Pratik! Appreciate your original support, see you again tomorrow!',
    ownerResponseTimestamp: '2026-06-12T18:15:00Z'
  },
  {
    id: 'r2',
    customerName: 'Shubham Patil',
    rating: 5,
    comment: 'Ultimate place for evening hangout with RCPIT college friends. Shobhnil Chai is absolutely premium, and we love their Cheese Crust pizza combos.',
    timestamp: '2026-06-15T19:42:00Z',
    ownerResponse: 'Thanks Shubham! We work hard to serve perfect quality food for your student meet-ups.',
    ownerResponseTimestamp: '2026-06-16T09:20:00Z'
  },
  {
    id: 'r3',
    customerName: 'Bhavesh Chaudhari',
    rating: 5,
    comment: 'One of the best place for pizza and maggi near Karwand Naka. Food quality is excellent, hospitality of Vijay Dada is incredible.',
    timestamp: '2026-06-18T14:10:00Z',
    ownerResponse: 'Always happy to serve you and keep the vibes cozy, Bhavesh!',
    ownerResponseTimestamp: '2026-06-18T16:00:00Z'
  }
];

const DEFAULT_FEEDBACK: Feedback[] = [
  {
    id: 'f_b1',
    customerName: 'Prasad Patil',
    rating: 4,
    emailOrPhone: 'prasad@gmail.com',
    message: 'Love the Plain Maggie. Can you add a double cheese option specifically on customized order screens? Sometimes it gets very crowded on Friday evenings, so adding online token system would be great.',
    timestamp: '2026-06-16T18:22:00Z'
  },
  {
    id: 'f_b2',
    customerName: 'Kunal Patil',
    rating: 5,
    emailOrPhone: '8899882200',
    message: 'The tea standard is absolutely gold. No other place matches Shobhnil Tea inside Shirpur!',
    timestamp: '2026-06-18T20:10:00Z'
  }
];

const DEFAULT_ORDERS: Order[] = [
  {
    id: 'ORD-1001',
    customerName: 'Kunal Patil',
    contactNumber: '0888880620',
    orderType: 'Takeaway',
    items: [
      { id: 'pp1', name: 'Cheese Pizza Pav', category: 'Pizza Pav', selectedPriceKey: 'single', price: 70, quantity: 2 },
      { id: 'sh1', name: 'Cold Coffee', category: 'Shakes', selectedPriceKey: 'full', price: 70, quantity: 1 }
    ],
    grandTotal: 210,
    timestamp: '2026-06-13T10:15:00Z',
    status: 'Completed'
  },
  {
    id: 'ORD-1002',
    customerName: 'Megha Sharma',
    contactNumber: '0777700221',
    orderType: 'Delivery',
    address: 'RCPIT Girls Hostel, Room 302, Shirpur',
    items: [
      { id: 'p7', name: 'Peri peri Panir Pizza', category: 'Pizza', selectedPriceKey: 'size6', price: 190, quantity: 1 },
      { id: 'm12', name: 'Sejwan Corn Maggie', category: 'Maggie', selectedPriceKey: 'single', price: 80, quantity: 1 },
      { id: 'sh13', name: 'Paan Shake', category: 'Shakes', selectedPriceKey: 'full', price: 100, quantity: 1 }
    ],
    grandTotal: 370,
    timestamp: '2026-06-14T19:30:00Z',
    status: 'Completed'
  },
  {
    id: 'ORD-1003',
    customerName: 'Aditya Rajput',
    contactNumber: '1122334455',
    orderType: 'DineIn',
    items: [
      { id: 'v3', name: 'Cheese Vadapav', category: 'Vadapav', selectedPriceKey: 'single', price: 25, quantity: 4 },
      { id: 'f2', name: 'Masala French Fries', category: 'Fries', selectedPriceKey: 'single', price: 80, quantity: 2 }
    ],
    grandTotal: 260,
    timestamp: '2026-06-15T15:10:00Z',
    status: 'Completed'
  },
  {
    id: 'ORD-1004',
    customerName: 'Prof. Nilesh Chaudhari',
    contactNumber: '9988776655',
    orderType: 'DineIn',
    items: [
      { id: 's_ch11', name: 'Tandoor Panir Sandwich (Cheese)', category: 'Cheese Sandwich', selectedPriceKey: 'single', price: 100, quantity: 2 },
      { id: 'sh1', name: 'Cold Coffee', category: 'Shakes', selectedPriceKey: 'full', price: 70, quantity: 2 }
    ],
    grandTotal: 340,
    timestamp: '2026-06-16T12:05:00Z',
    status: 'Completed'
  },
  {
    id: 'ORD-1005',
    customerName: 'Pranav Nikam',
    contactNumber: '0888880625',
    orderType: 'Delivery',
    address: 'Near Old Bus Stand, Shirpur',
    items: [
      { id: 'p5', name: 'Cheese Brust Pizza', category: 'Pizza', selectedPriceKey: 'size9', price: 270, quantity: 2 },
      { id: 'sh10', name: 'Chochlate Crush', category: 'Shakes', selectedPriceKey: 'full', price: 100, quantity: 2 }
    ],
    grandTotal: 740,
    timestamp: '2026-06-18T21:40:00Z',
    status: 'Completed'
  }
];

const DEFAULT_EVENTS: AnalyticsEvent[] = [
  { id: 'e1', type: 'page_view', timestamp: '2026-06-18T10:00:00Z' },
  { id: 'e2', type: 'add_to_cart', itemId: 'p5', timestamp: '2026-06-18T11:15:00Z' },
  { id: 'e3', type: 'favorite_add', itemId: 'sh13', timestamp: '2026-06-18T14:30:00Z' },
  { id: 'e4', type: 'ask_ai_customer', timestamp: '2026-06-18T15:20:00Z' }
];

export function getDatabase(): Database {
  if (!fs.existsSync(DB_FILE)) {
    const defaultData: Database = {
      menu_items: DEFAULT_MENU,
      orders: DEFAULT_ORDERS,
      reviews: DEFAULT_REVIEWS,
      feedback: DEFAULT_FEEDBACK,
      analytics_events: DEFAULT_EVENTS
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(defaultData, null, 2), 'utf-8');
    return defaultData;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (error) {
    console.error("Error reading database file, returning default menu", error);
    return {
      menu_items: DEFAULT_MENU,
      orders: DEFAULT_ORDERS,
      reviews: DEFAULT_REVIEWS,
      feedback: DEFAULT_FEEDBACK,
      analytics_events: DEFAULT_EVENTS
    };
  }
}

export function saveDatabase(data: Database): void {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error("Error writing database file", error);
  }
}
