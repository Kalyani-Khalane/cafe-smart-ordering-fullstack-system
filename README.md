# SHOBHNIL 'tea & pizza' corner 
> **City's favorite Gen-Z hangout spot for gourmet pizzas, hot traditional cutting chai, and thick cold coffees.**

A modern, highly polished, full-stack web application designed for Shobhnil Tea & Pizza Corner. Built with a responsive **React (Vite) + TypeScript** frontend, a lightweight **Express** server, and fully integrated with the **Google Gemini Pro API** for an interactive, RAG-enabled artificial intelligence assistant.

---

## 🚀 Key Features

- **📱 Smart Mobile-First Menu**: Fully responsive menu interface displaying category filters in an elegant grid layout. Sizing selections (e.g. 6" vs 9" Pizzas, Half vs Full Shakes/Teas) update dynamically with instant price calculations.
- **🛒 Interactive Cart & Checkout**: Interactive side drawer managing items, quantities, and portion adjustments, persisting client state seamlessly.
- **💬 WhatsApp Deep-Linking**:
  - **Orders**: Generates beautifully formatted WhatsApp messages detailing itemized lists, pricing, and client details for zero-friction order placement.
  - **Table & Event Reservation**: Dedicated table booking form converting user requirements into formatted reservation requests directly directed to the manager's WhatsApp.
- **🤖 RAG-Powered Gemini AI Assistant**: A custom server-side chatbot powered by the `@google/genai` SDK. It reads the local menu database to provide accurate recommendations, ingredient breakdowns, and direct assistance in real-time.
- **📊 Admin Panel & Owner Insights**: Secure built-in manager dashboard showcasing key metrics, active order feedback, customer reviews, and sales analytics.

---

## 🛠️ Software & Technology Stack

### Frontend (Client)
- **React 18 & TypeScript**: Ensures strict type-safety, rapid rendering cycles, and stable component architectures.
- **Vite**: Rapid Hot Module Replacement and production-optimized bundling pipeline.
- **Tailwind CSS**: High-utility styling for modern typography, custom shadow properties, and responsive layout constraints (`sm:`, `md:`, `lg:`).
- **Framer Motion (`motion/react`)**: Smooth entry transitions, hover interactions, micro-animations, and responsive layouts.
- **Lucide React**: Clean, modern vector icons utilized throughout the platform.

### Backend (Server)
- **Node.js & Express**: High-performance RESTful API endpoint configuration, server-side asset rendering, and JSON endpoint routing.
- **Express + Vite Middleware Integration**: Automatically binds Vite's bundler during dev mode and serves optimized static assets from the `dist/` production folder.
- **Gemini Pro API SDK (`@google/genai`)**: Orchestrates context-aware AI interactions securely behind server endpoints, protecting user-sensitive API credentials.
- **Lightweight JSON Database**: Dynamic reading and writing mechanisms ensuring persistence of customer feedback, site analytics, and user preferences.

---

## 📂 File Architecture

```text
├── assets/                 # Applet metadata and environment setups
├── db.json                 # Core local database storing menu information, logs, and reviews
├── server.ts               # Express backend application entry point & Gemini integration
├── server_db.ts            # Lightweight DB handlers for reading and writing to db.json
├── package.json            # Dependencies and npm script execution configuration
├── tsconfig.json           # Compiler rules for modern TypeScript
├── vite.config.ts          # Custom build configuration for dev server, proxy, and builds
└── src/
    ├── main.tsx            # DOM initialization and mounting file
    ├── App.tsx             # Main client wrapper managing core layouts
    ├── index.css           # Styling hub containing Tailwind definitions and theme overrides
    ├── types.ts            # Strict interface structures for menu items, cart state, and logs
    └── components/         # Highly modular React elements
        ├── Navbar.tsx      # Elegant navigation header containing the high-contrast branding logo
        ├── Hero.tsx        # High-impact landing showcase featuring curated action links
        ├── MenuSection.tsx # Grid-based menu section supporting dynamic list resizing on mobile
        ├── CartDrawer.tsx  # Interactive order summary slide-out
        ├── AiChatbot.tsx   # Fixed floating Gemini interface with real-time streaming capability
        ├── AdminPanel.tsx  # Back-office monitoring dashboards and charts
        ├── OwnerStory.tsx  # Curated insights section detailing the legacy of the cafe
        └── LocationSection.tsx # Contact and coordinate panel with instant mapping buttons
```

---

## 💻 Local Setup & Installation

### Prerequisites
Make sure you have Node.js (v18 or higher) and npm installed on your machine.

### 1. Clone the Repository
```bash
git clone https://github.com/Kalyani-Khalane/cafe-smart-ordering-fullstack-system.git
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Setup
Create a `.env` file in your root folder (reference `.env.example`):
```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Gemini API Integration (Get yours from Google AI Studio)
GEMINI_API_KEY=your_gemini_api_key_here
```

### 4. Launch Development Server
Starts the Express full-stack application and hooks Vite middleware instantly:
```bash
npm run dev
```
Open your browser and navigate to `http://localhost:3000` to preview your site.

### 5. Build for Production
Compiles client static bundles and compiles the Express TypeScript backend into optimized JavaScript inside `/dist`:
```bash
npm run build
```

---

## 🎨 Design Theme & Aesthetic Choices

- **Deep Obsidian Palette**: Set against charcoal `#141414` background and rich amber `#D4AF37` borders to create an ultra-modern premium night vibe.
- **High-contrast Branding Emblem**: Scaled and bordered carefully in the top navigation panel with responsive scaling supporting high retina clarity.
- **Balanced Negative Space**: Ample paddings, subtle container highlights, and elegant card outlines prevent visual clutter while emphasizing core menu offerings.

---

## 📄 License
This project is licensed under the MIT License - see the LICENSE file for details.
