import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Bell, UserRound, Search, Menu, Settings, LogOut, UserCircle, CheckCircle2, Clock, ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

const INITIAL_NOTIFICATIONS = [
  { id: 1, icon: CheckCircle2, tone: 'success', title: 'Irrigation update', time: 'Recently', desc: 'Your latest irrigation estimate is ready.', isRead: false },
  { id: 2, icon: Bell, tone: 'info', title: 'Weather information', time: 'Today', desc: 'Review the local forecast before watering.', isRead: false },
  { id: 3, icon: Clock, tone: 'warning', title: 'Farm check-in', time: 'This week', desc: 'Remember to review field conditions.', isRead: true }
];

const Header = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const headerRef = useRef(null);
  const unreadCount = notifications.filter(item => !item.isRead).length;
  const displayName = user?.displayName?.split(' ')[0] || 'Farmer';

  useEffect(() => {
    const handleOutside = event => {
      if (headerRef.current && !headerRef.current.contains(event.target)) setActiveDropdown(null);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const go = path => { setActiveDropdown(null); navigate(path); };
  const markAllRead = () => setNotifications(items => items.map(item => ({ ...item, isRead: true })));

  return (
    <header className="app-topbar" ref={headerRef}>
      <div className="topbar-left">
        <button className="icon-button menu-button" onClick={onMenuClick} aria-label="Toggle navigation"><Menu size={20} /></button>
        <div className="topbar-context">
          <span className="topbar-eyebrow">FARM MANAGEMENT</span>
          <span className="topbar-title">Your workspace</span>
        </div>
        <label className="search-container topbar-search">
          <Search size={17} />
          <input type="search" placeholder="Search your workspace" aria-label="Search your workspace" />
          <kbd>⌘ K</kbd>
        </label>
      </div>

      <div className="topbar-actions">
        <button className="icon-button notification-trigger" onClick={() => setActiveDropdown(activeDropdown === 'notifications' ? null : 'notifications')} aria-label="Notifications" aria-expanded={activeDropdown === 'notifications'}>
          <Bell size={19} />
          {unreadCount > 0 && <span className="notification-dot" />}
        </button>
        <button className="profile-trigger" onClick={() => setActiveDropdown(activeDropdown === 'profile' ? null : 'profile')} aria-expanded={activeDropdown === 'profile'}>
          <span className="avatar">{user?.displayName?.[0]?.toUpperCase() || <UserRound size={17} />}</span>
          <span className="profile-trigger-copy"><strong>{displayName}</strong><small>Farm account</small></span>
          <ChevronDown size={15} />
        </button>
      </div>

      <AnimatePresence>
        {activeDropdown === 'notifications' && (
          <motion.section className="topbar-popover notifications-popover" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} aria-label="Notifications">
            <div className="popover-heading"><div><strong>Notifications</strong><small>{unreadCount ? `${unreadCount} unread updates` : 'You are all caught up'}</small></div><button onClick={markAllRead}>Mark all read</button></div>
            {notifications.map(item => {
              const Icon = item.icon;
              return <button className={`notification-item ${item.isRead ? 'is-read' : ''}`} key={item.id} onClick={() => go('/notifications')}>
                <span className={`notification-icon ${item.tone}`}><Icon size={17} /></span>
                <span className="notification-copy"><strong>{item.title}</strong><small>{item.desc}</small><em>{item.time}</em></span>
                {!item.isRead && <i />}
              </button>;
            })}
            <button className="popover-footer" onClick={() => go('/notifications')}>View notification centre</button>
          </motion.section>
        )}
        {activeDropdown === 'profile' && (
          <motion.section className="topbar-popover profile-popover" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}>
            <div className="popover-user"><span className="avatar large">{user?.displayName?.[0]?.toUpperCase() || <UserRound size={19} />}</span><div><strong>{user?.displayName || 'Farm account'}</strong><small>{user?.email || 'Signed-in account'}</small></div></div>
            <button onClick={() => go('/profile')}><UserCircle size={17} /> My profile</button>
            <button onClick={() => go('/settings')}><Settings size={17} /> Account settings</button>
            <button className="signout-action" onClick={() => { setActiveDropdown(null); logout(); }}><LogOut size={17} /> Sign out</button>
          </motion.section>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Header;
