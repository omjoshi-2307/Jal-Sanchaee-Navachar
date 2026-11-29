import { useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Bell, UserRound, Search, Menu, Settings, LogOut, UserCircle, ChevronDown, ArrowRight } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

const NAV_ITEMS = [
  { label: 'Overview', description: 'Field dashboard and weather', path: '/dashboard', keywords: 'home dashboard weather' },
  { label: 'Irrigation planner', description: 'Create a field water estimate', path: '/irrigation', keywords: 'water schedule plan estimate' },
  { label: 'Activity history', description: 'Review saved irrigation estimates', path: '/history', keywords: 'records saved history' },
  { label: 'Crop analysis', description: 'Record field observations', path: '/analysis', keywords: 'crop symptoms observations' },
  { label: 'Automation & reminders', description: 'Manage local field reminders', path: '/automation', keywords: 'alerts reminders automation' },
  { label: 'Notifications', description: 'View schedule updates and reminders', path: '/notifications', keywords: 'alerts updates inbox' },
  { label: 'Profile', description: 'Manage account and farm details', path: '/profile', keywords: 'account personal details' },
  { label: 'Settings', description: 'Workspace display preferences', path: '/settings', keywords: 'preferences units date' },
  { label: 'Help & support', description: 'FAQs and contact support', path: '/support', keywords: 'help faq contact' },
];

const Header = ({ onMenuClick, isMenuOpen = false }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [query, setQuery] = useState('');
  const headerRef = useRef(null);
  const searchRef = useRef(null);
  const displayName = user?.displayName?.split(' ')[0] || 'Farmer';

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return NAV_ITEMS.slice(0, 5);
    return NAV_ITEMS.filter(item =>
      (item.label + ' ' + item.description + ' ' + item.keywords).toLowerCase().includes(normalized)
    ).slice(0, 6);
  }, [query]);

  useEffect(() => {
    const handleOutside = event => {
      if (headerRef.current && !headerRef.current.contains(event.target)) setActiveDropdown(null);
    };
    const handleShortcut = event => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k' && searchRef.current && window.getComputedStyle(searchRef.current.parentElement).display !== 'none') {
        event.preventDefault();
        setActiveDropdown('search');
        window.requestAnimationFrame(() => searchRef.current?.focus());
      }
      if (event.key === 'Escape') setActiveDropdown(null);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleShortcut);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleShortcut);
    };
  }, []);

  const go = path => {
    setActiveDropdown(null);
    setQuery('');
    navigate(path);
  };

  return (
    <header className="app-topbar" ref={headerRef}>
      <div className="topbar-left">
        <button type="button" className="icon-button menu-button" onClick={onMenuClick} aria-label="Toggle navigation" aria-expanded={isMenuOpen} aria-controls="app-navigation"><Menu size={20} /></button>
        <div className="topbar-context"><span className="topbar-eyebrow">JAL SANCHAEE / WORKSPACE</span><span className="topbar-title">Field management</span></div>
        <div className="header-search-wrap">
          <label className="search-container topbar-search" htmlFor="workspace-search">
            <Search size={17} />
            <input
              ref={searchRef}
              id="workspace-search"
              type="search"
              value={query}
              onChange={event => { setQuery(event.target.value); setActiveDropdown('search'); }}
              onFocus={() => setActiveDropdown('search')}
              onKeyDown={event => { if (event.key === 'Enter' && results[0]) go(results[0].path); }}
              placeholder="Search workspace"
              aria-label="Search workspace pages"
              aria-expanded={activeDropdown === 'search'}
              aria-controls="workspace-search-results"
              aria-autocomplete="list"
            />
            <kbd>Ctrl K</kbd>
          </label>
          <AnimatePresence>
            {activeDropdown === 'search' && (
              <motion.section id="workspace-search-results" className="topbar-popover search-popover" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} aria-label="Workspace search results">
                <div className="popover-heading"><div><strong>{query.trim() ? 'Matching pages' : 'Quick navigation'}</strong><small>{results.length ? 'Choose a destination' : 'No matching pages found'}</small></div><button type="button" onClick={() => { setActiveDropdown(null); setQuery(''); }}>Close</button></div>
                {results.map(item => (
                  <button type="button" className="search-result" key={item.path} onClick={() => go(item.path)}>
                    <span><strong>{item.label}</strong><small>{item.description}</small></span><ArrowRight size={15} />
                  </button>
                ))}
              </motion.section>
            )}
          </AnimatePresence>
        </div>
      </div>
      <div className="topbar-actions">
        <button type="button" className="icon-button notification-trigger" onClick={() => go('/notifications')} aria-label="Open notification centre"><Bell size={19} /></button>
        <button type="button" className="profile-trigger" onClick={() => setActiveDropdown(activeDropdown === 'profile' ? null : 'profile')} aria-expanded={activeDropdown === 'profile'} aria-haspopup="true">
          <span className="avatar">{user?.displayName?.[0]?.toUpperCase() || <UserRound size={17} />}</span><span className="profile-trigger-copy"><strong>{displayName}</strong><small>Farm account</small></span><ChevronDown size={15} />
        </button>
      </div>
      <AnimatePresence>
        {activeDropdown === 'profile' && (
          <motion.section className="topbar-popover profile-popover" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} aria-label="Account menu">
            <div className="popover-user"><span className="avatar large">{user?.displayName?.[0]?.toUpperCase() || <UserRound size={19} />}</span><div><strong>{user?.displayName || 'Farm account'}</strong><small>{user?.email || 'Signed-in account'}</small></div></div>
            <button type="button" onClick={() => go('/profile')}><UserCircle size={17} /> My profile</button>
            <button type="button" onClick={() => go('/settings')}><Settings size={17} /> Account settings</button>
            <button type="button" className="signout-action" onClick={() => { setActiveDropdown(null); logout(); }}><LogOut size={17} /> Sign out</button>
          </motion.section>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Header;
