import React, { useState, useEffect, useRef } from 'react';
import { Search, Activity } from 'lucide-react';
import axios from 'axios';

export default function Header({ onSelectAsset }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    // Click outside to close map
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (query.trim().length > 0) {
        setIsSearching(true);
        axios.get(`http://localhost:3001/api/search/${query}`)
          .then(res => {
            setResults(res.data);
            setShowDropdown(true);
          })
          .catch(err => console.error('Search error', err))
          .finally(() => setIsSearching(false));
      } else {
        setResults([]);
        setShowDropdown(false);
      }
    }, 400); // 400ms debounce

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  const handleSelect = (asset) => {
    onSelectAsset(asset);
    setQuery('');
    setResults([]);
    setShowDropdown(false);
  };

  return (
    <header className="app-header glass-panel animate-slide-in">
      <div className="search-container" ref={dropdownRef} style={{ position: 'relative', flex: 1, maxWidth: '500px' }}>
        <div className="search-bar" style={{ width: '100%' }}>
          <Search size={20} className="text-muted" />
          <input 
            type="text" 
            placeholder="Search stocks or ETFs to analyze (e.g. AAPL, TSLA)..." 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => query && setShowDropdown(true)}
          />
          {isSearching && <Activity size={16} className="text-muted animate-pulse" />}
        </div>
        
        {showDropdown && results.length > 0 && (
          <div className="search-dropdown glass-panel" style={{
            position: 'absolute',
            top: 'calc(100% + 10px)',
            left: 0,
            width: '100%',
            zIndex: 50,
            overflow: 'hidden',
            padding: '8px 0',
            animation: 'slide-in-bottom 0.2s forwards'
          }}>
            {results.map((r, i) => (
              <div 
                key={`${r.symbol}-${i}`} 
                className="search-result-item"
                onClick={() => handleSelect(r)}
                style={{
                  padding: '12px 20px',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  borderBottom: i !== results.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none'
                }}
                onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                onMouseOut={(e) => e.currentTarget.style.background = 'none'}
              >
                <div>
                  <div style={{fontWeight: 'bold', color: 'var(--accent-primary)'}}>{r.symbol}</div>
                  <div className="text-muted" style={{fontSize: '0.85rem'}}>{r.name}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      <div className="header-actions">
        {/* Removed auth-related user badges entirely to adhere to public requirement */}
        <div className="public-welcome text-muted" style={{ fontSize: '0.9rem', fontStyle: 'italic' }}>
          Public Beta Access
        </div>
      </div>
    </header>
  );
}
