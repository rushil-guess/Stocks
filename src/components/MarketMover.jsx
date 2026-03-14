import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import axios from 'axios';

export default function MarketMover({ title, onSelectSymbol, activeSymbol }) {
  const [movers, setMovers] = useState([]);

  useEffect(() => {
    // initial fetch
    axios.get('http://localhost:3001/api/ticker/24hr')
      .then(res => setMovers(res.data.slice(0, 6)))
      .catch(console.error);

    // WebSocket connect for trades
    const ws = new WebSocket('ws://localhost:3001');
    ws.onmessage = (e) => {
      const data = JSON.parse(e.data);
      if (data.type === 'trade') {
        setMovers(prev => prev.map(m => {
          if (m.symbol === data.symbol) {
            return { ...m, price: data.price };
          }
          return m;
        }));
      }
    };

    return () => ws.close();
  }, []);

  return (
    <div className="glass-panel animate-slide-in" style={{padding: '24px', display: 'flex', flexDirection: 'column'}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px'}}>
        <h3 style={{fontSize: '1.2rem', fontWeight: '600'}}>{title}</h3>
        <button className="text-muted" style={{background:'none', border:'none', cursor:'pointer', fontSize:'0.9rem'}}>View All</button>
      </div>
      <div className="movers-list" style={{display: 'flex', flexDirection: 'column', gap: '16px'}}>
        {movers.map(m => (
          <div 
            key={m.symbol} 
            className={`mover-item ${activeSymbol === m.symbol ? 'active' : ''}`}
            onClick={() => onSelectSymbol(m)}
            style={{cursor: 'pointer', border: activeSymbol === m.symbol ? '1px solid rgba(0, 229, 255, 0.5)' : '1px solid transparent'}}
          >
            <div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
              <div className="crypto-icon">
                {m.symbol.charAt(0)}
              </div>
              <div>
                <div style={{fontWeight: 'bold', fontSize: '1rem', color: 'var(--text-main)'}}>{m.symbol}</div>
                <div className="text-muted" style={{fontSize: '0.85rem'}}>{m.name}</div>
              </div>
            </div>
            <div style={{textAlign: 'right'}}>
              <div style={{fontWeight: '600', fontSize: '1rem'}}>
                ${m.price < 10 ? m.price.toFixed(4) : m.price.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
              </div>
              <div style={{
                fontSize: '0.85rem', 
                fontWeight: '500',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                gap: '4px',
                color: m.change >= 0 ? 'var(--accent-positive)' : 'var(--accent-negative)'
              }}>
                {m.change >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                {Math.abs(m.change).toFixed(2)}%
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
