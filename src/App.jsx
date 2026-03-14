import React, { useState } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import StockChart from './components/StockChart';
import MarketMover from './components/MarketMover';
import './App.css';

function App() {
  const [selectedAsset, setSelectedAsset] = useState({ symbol: 'AAPL', name: 'Apple Inc.' });
  const [timeframe, setTimeframe] = useState('1D');
  const [currentView, setCurrentView] = useState('Dashboard');

  const timeframes = ['1H', '1D', '1W', '1M', '1Y'];

  return (
    <div className="app-container">
      <Sidebar currentView={currentView} setCurrentView={setCurrentView} />
      <main className="main-content">
        <Header onSelectAsset={setSelectedAsset} />
        
        {currentView === 'Dashboard' ? (
          <>
            <div className="dashboard-header animate-slide-in">
              <div>
                <h1 className="text-gradient">Market Overview</h1>
                <p className="text-muted">Real-time local backend socket data streams</p>
              </div>
              <div className="header-buttons">
                {timeframes.map(tf => (
                  <button 
                    key={tf}
                    className={`glow-btn ${timeframe === tf ? '' : 'secondary'}`}
                    onClick={() => setTimeframe(tf)}
                  >
                    {tf}
                  </button>
                ))}
                <button className="glow-btn">AI Predict</button>
              </div>
            </div>

            <div className="dashboard">
              <div className="main-chart-container glass-panel animate-slide-in" style={{animationDelay: '0.1s'}}>
                <StockChart symbol={selectedAsset.symbol} name={selectedAsset.name} timeframe={timeframe} />
              </div>
              
              <div className="side-panel">
                <MarketMover title="Top Movers" onSelectSymbol={setSelectedAsset} activeSymbol={selectedAsset.symbol} />
                
                <div className="ai-insight-panel glass-panel animate-slide-in" style={{animationDelay: '0.2s', padding: '24px'}}>
                  <h3 style={{marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px'}}>
                    <span className="text-gradient">✨ AI Agent Insights</span>
                  </h3>
                  <p className="text-muted" style={{fontSize: '0.9rem', marginBottom: '16px'}}>
                    Based on current volatility and order book flow mapping of {selectedAsset.name}, the agent detects a localized uptrend over the next 15m window.
                  </p>
                  <div className="progress-bar-bg" style={{height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px', overflow: 'hidden'}}>
                    <div className="progress-bar-fill" style={{height: '100%', width: '74%', background: 'linear-gradient(90deg, var(--accent-primary), var(--accent-positive))'}}></div>
                  </div>
                  <div style={{display: 'flex', justifyContent: 'space-between', marginTop: '8px', fontSize: '0.8rem'}} className="text-muted">
                    <span>Bearish</span>
                    <span className="text-gradient-positive" style={{fontWeight: 'bold'}}>74% Bullish</span>
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="placeholder-view glass-panel animate-slide-in" style={{padding: '80px 40px', textAlign: 'center', marginTop: '20px'}}>
            <h2 className="text-gradient" style={{fontSize: '2.5rem', marginBottom: '16px'}}>{currentView}</h2>
            <p className="text-muted" style={{fontSize: '1.2rem', maxWidth: '600px', margin: '0 auto'}}>
              This module is currently in active development. Market integration configurations are being assembled for {currentView}.
            </p>
            <button className="glow-btn" style={{marginTop: '30px'}} onClick={() => setCurrentView('Dashboard')}>
              Return to Dashboard
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
