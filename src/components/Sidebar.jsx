import React from 'react';
import { Home, LineChart, Activity, PieChart, Hexagon } from 'lucide-react';

export default function Sidebar({ currentView, setCurrentView }) {
  const navItems = [
    { icon: <Home size={20} />, label: 'Dashboard' },
    { icon: <LineChart size={20} />, label: 'Markets' },
    { icon: <Activity size={20} />, label: 'Live Trading' },
    { icon: <PieChart size={20} />, label: 'Portfolio' },
  ];

  return (
    <aside className="sidebar glass-panel">
      <div className="sidebar-logo">
        <Hexagon size={28} className="logo-icon animate-pulse" color="var(--accent-primary)" />
        <h2 className="text-gradient">AI Market</h2>
      </div>
      
      <nav className="sidebar-nav">
        {navItems.map((item, index) => (
          <a 
            key={index} 
            href="#" 
            onClick={(e) => { e.preventDefault(); setCurrentView(item.label); }}
            className={`nav-item ${currentView === item.label ? 'active' : ''}`}
          >
            {item.icon}
            <span>{item.label}</span>
          </a>
        ))}
      </nav>
      {/* Settings and logout authentication blocks removed for public access app */}
    </aside>
  );
}
