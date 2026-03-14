import React, { useState, useEffect, useRef } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Activity } from 'lucide-react';
import axios from 'axios';

export default function StockChart({ symbol, name, timeframe }) {
  const [data, setData] = useState([]);
  const [currentPrice, setCurrentPrice] = useState(0);
  const [priceChange, setPriceChange] = useState(0);
  const [isLive, setIsLive] = useState(false);
  const wsRef = useRef(null);
  const prevPriceRef = useRef(0);

  const tfConfig = {
    '1H': { interval: '1m', days: 1, format: 'time' },   
    '1D': { interval: '15m', days: 5, format: 'time' },
    '1W': { interval: '60m', days: 30, format: 'datetime' },
    '1M': { interval: '1d', days: 90, format: 'date' },
    '1Y': { interval: '1wk', days: 365, format: 'date' }
  };

  useEffect(() => {
    let active = true;

    const initData = async () => {
      try {
        const config = tfConfig[timeframe] || tfConfig['1D'];
        const res = await axios.get(`http://localhost:3001/api/historical/${symbol}?interval=${config.interval}&days=${config.days}`);
        
        let lastPrice = 0;
        const formatted = res.data.map(d => {
          lastPrice = d.price;
          const date = new Date(d.time);
          let timeLabel = '';
          if (config.format === 'time') {
            timeLabel = date.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
          } else if (config.format === 'date') {
            timeLabel = date.toLocaleDateString();
          } else {
            timeLabel = date.toLocaleString([], {month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'});
          }
          return { time: timeLabel, price: d.price };
        });
        
        if (!active) return;

        setData(formatted);
        if (lastPrice > 0) {
          setCurrentPrice(lastPrice);
          setPriceChange(0);
          prevPriceRef.current = lastPrice;
        }
      } catch (e) {
        console.error('Failed to fetch historical:', e);
      }
    };
    initData();

    const ws = new WebSocket('ws://localhost:3001');
    wsRef.current = ws;

    ws.onopen = () => setIsLive(true);
    ws.onclose = () => setIsLive(false);

    ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.type === 'trade' && message.symbol === symbol) {
        const newPrice = message.price;
        setCurrentPrice(newPrice);
        setPriceChange(newPrice - prevPriceRef.current);
        prevPriceRef.current = newPrice;

        setData(prev => {
          if (prev.length === 0) return prev;
          const updated = [...prev];
          updated[updated.length - 1] = { ...updated[updated.length - 1], price: newPrice };
          return updated;
        });
      }
    };

    return () => {
      active = false;
      if (wsRef.current) wsRef.current.close();
    };
  }, [symbol, timeframe]);

  const isPositive = priceChange >= 0;

  return (
    <div className="chart-wrapper">
      <div className="chart-header">
        <div className="asset-info">
          <div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
            <h2 className="text-gradient" style={{fontSize: '1.8rem'}}>{name}</h2>
            {isLive && (
              <span className="live-badge">
                <Activity size={12} className="animate-pulse" /> LIVE
              </span>
            )}
          </div>
          <p className="text-muted" style={{marginTop: '4px'}}>Data Stream: Local Node / {symbol}</p>
        </div>
        
        <div className="price-display">
          <h1 className="current-price" style={{
            color: 'var(--text-main)', 
            fontSize: '2.5rem', 
            fontWeight: 'bold',
            textShadow: priceChange ? (isPositive ? 'var(--glow-positive)' : '0 0 20px rgba(255, 59, 59, 0.3)') : 'none',
            transition: 'color 0.3s'
          }}>
            ${currentPrice < 10 ? currentPrice.toFixed(4) : currentPrice.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
          </h1>
          <div className={`price-change-chip ${isPositive ? 'positive' : 'negative'}`}>
            {isPositive ? '+' : ''}{priceChange.toFixed(2)} 
          </div>
        </div>
      </div>

      <div className="chart-container text-main" style={{height: '380px', marginTop: '30px', position: 'relative'}}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 0, left: 10, bottom: 0 }}>
            <defs>
              <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={isPositive ? "var(--accent-positive)" : "var(--accent-primary)"} stopOpacity={0.5}/>
                <stop offset="95%" stopColor={isPositive ? "var(--accent-positive)" : "var(--accent-primary)"} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
            <XAxis 
              dataKey="time" 
              stroke="var(--text-muted)" 
              axisLine={false} 
              tickLine={false} 
              tick={{fontSize: 12, fill: 'var(--text-muted)'}} 
              minTickGap={40} 
              dy={10}
            />
            <YAxis 
              domain={['auto', 'auto']} 
              stroke="var(--text-muted)" 
              axisLine={false} 
              tickLine={false} 
              tickFormatter={(val) => `$${val < 10 ? val.toFixed(2) : val.toLocaleString()}`} 
              tick={{fontSize: 12, fill: 'var(--text-muted)'}} 
              width={80} 
              dx={-10}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'rgba(18, 20, 28, 0.85)', 
                border: '1px solid rgba(255,255,255,0.1)', 
                borderRadius: '12px', 
                backdropFilter: 'blur(16px)',
                boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
                color: '#fff'
              }}
              itemStyle={{ color: isPositive ? 'var(--accent-positive)' : 'var(--accent-primary)', fontWeight: 'bold' }}
            />
            <Area 
              type="monotoneX" 
              dataKey="price" 
              stroke={isPositive ? "var(--accent-positive)" : "var(--accent-primary)"} 
              strokeWidth={3} 
              fillOpacity={1} 
              fill="url(#colorPrice)" 
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
