# Stocks (AI Stock Analyzer)

A beautifully designed, real-time stock market analysis dashboard powered by complete Local Node.js backend. The application features a stunning glassmorphic interface, global market searches, and dynamic timeframe syncing using public market data API (`yahoo-finance2`).

## Features
- **Real-Time Simulation Trading**: Anchored to live underlying assets, the system calculates millisecond simulated WebSockets to create a zero-latency "live tape" effect.
- **Dynamic Asset Search**: Find any globally listed stock or ETF straight from the UI and map it natively into the analytical dashboard.
- **Interactive Technical Charts**: Smooth SVG-based data rendering via Recharts with automatic bounds adjusting, tooltips, and timeframe selections (1H, 1D, 1W, 1M, 1Y).
- **Glassmorphism Aesthetic**: Complete and consistent application styling with gradients, variable glows, frosted glass cards, and pulsing badges.

## Tech Stack
- **Frontend Engine**: React 19 + Vite
- **Styling**: Pure CSS (Custom Tokens, Animations, Flex/Grid Layouts)
- **Icons**: Lucide-React
- **Charts**: Recharts
- **Backend Frame**: Node.js + Express
- **WebSocket Broker**: `ws`
- **Data Oracle**: `yahoo-finance2`
- **Orchestration**: `concurrently`

## Getting Started

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Run Application (Client + Server concurrently)**
   ```bash
   npm run dev
   ```

3. **Open Browser**
   Access the dashboard at `http://localhost:5173`.
