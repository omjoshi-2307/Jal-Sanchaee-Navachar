import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Droplets, History, Settings, LogOut, HelpCircle, X, Sprout, Zap } from 'lucide-react';
import { authService } from '../services/authService';

const Sidebar = ({ isOpen, onToggle }) => {
  const primaryItems = [
    { name: 'Overview', icon: LayoutDashboard, path: '/dashboard' },
    { name: 'Irrigation planner', icon: Droplets, path: '/irrigation' },
    { name: 'Activity history', icon: History, path: '/history' },
  ];
  const toolsItems = [
    { name: 'Crop analysis', icon: Sprout, path: '/analysis' },
    { name: 'Automation', icon: Zap, path: '/automation' },
    { name: 'Help & support', icon: HelpCircle, path: '/support' },
    { name: 'Settings', icon: Settings, path: '/settings' },
  ];

  const renderItems = items => items.map(item => (
    <NavLink key={item.path} to={item.path} onClick={() => window.innerWidth < 900 && onToggle()}>
      <item.icon size={18} strokeWidth={1.9} />
      <span>{item.name}</span>
    </NavLink>
  ));

  return (
    <>
      {isOpen && <button type="button" aria-label="Close navigation overlay" onClick={onToggle} className="sidebar-overlay" />}
      <aside className="app-sidebar" style={{
        position: 'fixed', inset: '0 auto 0 0', zIndex: 50, display: 'flex', flexDirection: 'column',
        transform: isOpen ? 'translateX(0)' : 'translateX(-105%)', transition: 'transform var(--transition)'
      }}>
        <div className="sidebar-brand">
          <div className="brand-mark"><Droplets size={21} strokeWidth={2.4} /></div>
          <div>
            <div className="brand-name">JalSanchaee</div>
            <div className="brand-caption">Field intelligence</div>
          </div>
          <button className="sidebar-close" onClick={onToggle} aria-label="Close navigation"><X size={18} /></button>
        </div>

        <div className="nav-label">Workspace</div>
        <nav aria-label="Main navigation" className="sidebar-nav">{renderItems(primaryItems)}</nav>
        <div className="nav-label tools-label">Tools & support</div>
        <nav aria-label="Tools and support" className="sidebar-nav">{renderItems(toolsItems)}</nav>

        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <span className="sidebar-note-dot" />
            <div><strong>Growing smarter</strong><small>Every drop has a purpose.</small></div>
          </div>
          <button className="logout-btn" onClick={() => authService.logout()}>
            <LogOut size={17} /> Sign out
          </button>
          <div className="sidebar-tagline">JAL SANCHAEE <span>•</span> V2 EXPERIENCE</div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
