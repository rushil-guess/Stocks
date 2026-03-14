import express from 'express';
import { WebSocketServer } from 'ws';
import http from 'http';
import cors from 'cors';
import YahooFinance from 'yahoo-finance2';

const yahooFinance = new YahooFinance({ suppressNotices: ['yahooSurvey'] });
const app = express();
app.use(cors());

const server = http.createServer(app);
const wss = new WebSocketServer({ server });

// Support top US stocks and dynamically tracked searches
let symbols = ['AAPL', 'MSFT', 'NVDA', 'TSLA', 'AMZN', 'GOOGL', 'META'];

// REST APIs
app.get('/api/historical/:symbol', async (req, res) => {
  try {
    const { symbol } = req.params;
    const symbolUpper = symbol.toUpperCase();
    if (!symbols.includes(symbolUpper)) symbols.push(symbolUpper);
    const { interval = '15m', days = '5' } = req.query; 
    
    // Calculate period1 based on days ago
    const period1 = new Date();
    period1.setDate(period1.getDate() - parseInt(days));
    
    const queryOptions = { period1: period1, interval: interval };
    const response = await yahooFinance.chart(symbol, queryOptions);
    
    const formattedData = response.quotes.map(d => ({
      time: d.date.getTime(), // ms timestamp
      open: d.open,
      high: d.high,
      low: d.low,
      close: d.close,
      price: d.close, // alias for charting
      volume: d.volume
    })).filter(d => d.price !== null && d.price !== undefined);
    
    res.json(formattedData);
  } catch (error) {
    console.error(`Error fetching historical for ${req.params.symbol}:`, error.message);
    res.status(500).json({ error: 'Failed to fetch historical data' });
  }
});

app.get('/api/ticker/24hr', async (req, res) => {
  try {
    const quotes = await yahooFinance.quote(symbols);
    
    const data = quotes.map(t => ({
      symbol: t.symbol,
      name: t.shortName || t.symbol,
      price: t.regularMarketPrice,
      change: t.regularMarketChangePercent,
      volume: t.regularMarketVolume
    })).sort((a, b) => b.volume - a.volume);
    
    res.json(data);
  } catch (error) {
    console.error('Error fetching ticker:', error.message);
    res.status(500).json({ error: 'Failed to fetch ticker data' });
  }
});

app.get('/api/search/:query', async (req, res) => {
  try {
    const results = await yahooFinance.search(req.params.query);
    const validated = results.quotes.filter(q => q.quoteType === 'EQUITY' || q.quoteType === 'ETF').slice(0, 6);
    res.json(validated.map(e => ({ symbol: e.symbol, name: e.shortName || e.longName || e.symbol })));
  } catch (error) {
    console.error('Search error:', error.message);
    res.status(500).json({ error: 'Search failed' });
  }
});

let latestPrices = {};

// Simulate live tick data by occasionally calling the real API, and adding a slight random walk for high frequency.
// This provides a smooth "live" feel while remaining tethered to the actual real-time price.
async function pollRealPrices() {
  try {
    const quotes = await yahooFinance.quote(symbols);
    quotes.forEach(q => {
      latestPrices[q.symbol] = q.regularMarketPrice;
    });
  } catch (e) {
    console.error('Price poll error', e.message);
  }
}

// Poll real markets every 10 seconds
setInterval(pollRealPrices, 10000);
pollRealPrices();

// Generate tick data using brownian motion anchored to last polled real price
setInterval(() => {
  symbols.forEach(symbol => {
    if (latestPrices[symbol]) {
      // randomly drift by max 0.02%
      const drift = (Math.random() - 0.5) * 0.0004;
      latestPrices[symbol] = latestPrices[symbol] * (1 + drift);
      
      const msgStr = JSON.stringify({
        type: 'trade',
        symbol: symbol,
        price: latestPrices[symbol],
        time: Date.now()
      });
      
      wss.clients.forEach(client => {
        if (client.readyState === 1) {
          client.send(msgStr);
        }
      });
    }
  });
}, 500); // 2 ticks per second

wss.on('connection', (ws) => {
  console.log('Client connected to local WS');
});

const PORT = 3001;
server.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
