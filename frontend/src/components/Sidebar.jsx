import { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Droplets, History, Settings, LogOut, HelpCircle, X, Sprout, Zap, Bell } from 'lucide-react';
import { authService } from '../services/authService';

const Sidebar = ({ isOpen, onToggle }) => {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = event => { if (event.key === 'Escape') onToggle(); };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onToggle]);
  const primaryItems = [
    { name: 'Overview', icon: LayoutDashboard, path: '/dashboard' },
    { name: 'Irrigation planner', icon: Droplets, path: '/irrigation' },
    { name: 'Activity history', icon: History, path: '/history' },
  ];
  const toolsItems = [
    { name: 'Crop analysis', icon: Sprout, path: '/analysis' },
    { name: 'Automation', icon: Zap, path: '/automation' },
    { name: 'Notifications', icon: Bell, path: '/notifications' },
    { name: 'Help & support', icon: HelpCircle, path: '/support' },
    { name: 'Settings', icon: Settings, path: '/settings' },
  ];
  const renderItems = items => items.map(item => (
    <NavLink key={item.path} to={item.path} onClick={onToggle}>
      <item.icon size={18} strokeWidth={1.9} /><span>{item.name}</span>
    </NavLink>
  ));
  return (
    <>
      {isOpen && <button type="button" aria-label="Close navigation overlay" onClick={onToggle} className="sidebar-overlay" />}
      <aside id="app-navigation" className="app-sidebar" aria-label="Main navigation" aria-hidden={!isOpen} inert={!isOpen} style={{ position: 'fixed', inset: '14px auto 14px 14px', zIndex: 50, display: 'flex', flexDirection: 'column', maxHeight: 'calc(100dvh - 28px)', overflowY: 'auto', overscrollBehavior: 'contain', scrollbarWidth: 'none', msOverflowStyle: 'none', transform: isOpen ? 'translateX(0)' : 'translateX(calc(-100% - 24px))', transition: 'transform var(--transition)' }}>
        <div className="sidebar-brand">
          <div className="brand-mark"><Droplets size={21} strokeWidth={2.4} /></div>
          <div><div className="brand-name">JalSanchaee</div><div className="brand-caption">Water intelligence</div></div>
          <button className="sidebar-close" onClick={onToggle} aria-label="Close navigation"><X size={18} /></button>
        </div>
        <div className="nav-label">Workspace</div>
        <nav aria-label="Main navigation" className="sidebar-nav">{renderItems(primaryItems)}</nav>
        <div className="nav-label tools-label">Explore</div>
        <nav aria-label="Tools and support" className="sidebar-nav">{renderItems(toolsItems)}</nav>
        <div className="sidebar-bottom">
          <div className="sidebar-note"><span className="sidebar-note-dot" /><div><strong>Every drop matters</strong><small>Plan with your field in mind.</small></div></div>
          <button className="logout-btn" onClick={() => authService.logout()}><LogOut size={17} /> Sign out</button>
          <div className="sidebar-tagline">JAL SANCHAEE <span>•</span> FIELD WORKSPACE</div>
        </div>
      </aside>
    </>
  );
};
export default Sidebar;
