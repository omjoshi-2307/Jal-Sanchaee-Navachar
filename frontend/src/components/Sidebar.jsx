import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Droplets,
  History,
  Settings,
  LogOut,
  HelpCircle,
  X
} from 'lucide-react';
import { authService } from '../services/authService';

const Sidebar = ({ isOpen, onToggle }) => {
  const navItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { name: 'Irrigation Planner', icon: Droplets, path: '/irrigation' },
    { name: 'History', icon: History, path: '/history' },
    { name: 'Help & Support', icon: HelpCircle, path: '/support' },
    { name: 'Settings', icon: Settings, path: '/settings' },
  ];

  return (
    <>
      {isOpen && (
        <div
          onClick={onToggle}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(12, 47, 42, 0.22)',
            backdropFilter: 'blur(5px)',
            zIndex: 40
          }}
        />
      )}

      <aside
        className="glass-panel-deep app-sidebar"
        style={{
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
          width: '280px',
          borderRight: '1px solid var(--glass-border)',
          zIndex: 50,
          padding: '30px 20px',
          display: 'flex',
          flexDirection: 'column',
          transform: isOpen ? 'translateX(0)' : 'translateX(-100%)',
          transition: 'var(--transition)',
          boxShadow: '4px 0 32px rgba(0, 0, 0, 0.08)',
          borderRadius: '0 24px 24px 0'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '40px', padding: '0 10px' }}>
          <div style={{
            width: '40px',
            height: '40px',
            background: 'linear-gradient(135deg, #16877b, #0e665f)',
            borderRadius: '13px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            boxShadow: '0 8px 18px rgba(17, 120, 111, 0.22)'
          }}>
            <Droplets size={23} />
          </div>
          <span style={{ fontSize: '1.2rem', fontWeight: '800', letterSpacing: '-0.04em', color: 'var(--text-main)' }}>JalSanchaee</span>
          <button onClick={onToggle} style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'var(--text-muted)' }} className="lg:hidden" aria-label="Close navigation">
            <X size={20} />
          </button>
        </div>

        <div style={{ padding: '0 12px 10px', color: '#8aa49c', fontSize: '0.68rem', fontWeight: 800, letterSpacing: '0.13em', textTransform: 'uppercase' }}>
          Workspace
        </div>
        <nav aria-label="Main navigation" style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '7px' }}>
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              onClick={() => window.innerWidth < 1024 && onToggle()}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 15px',
                borderRadius: '13px',
                color: isActive ? 'var(--white)' : 'var(--text-muted)',
                background: isActive ? 'var(--primary)' : 'transparent',
                fontWeight: isActive ? '700' : '600',
                fontSize: '0.9rem',
                transition: 'var(--transition)',
                boxShadow: isActive ? '0 8px 20px rgba(17, 120, 111, 0.18)' : 'none'
              })}
            >
              <item.icon size={19} strokeWidth={1.9} />
              {item.name}
            </NavLink>
          ))}
        </nav>

        <div style={{ marginTop: 'auto', borderTop: '1px solid rgba(95, 145, 132, 0.16)', paddingTop: '18px' }}>
          <button
            onClick={() => authService.logout()}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '12px 15px',
              borderRadius: '13px',
              color: '#b45d5d',
              background: 'rgba(195, 91, 91, 0.07)',
              border: '1px solid rgba(195, 91, 91, 0.08)',
              fontWeight: '650',
              transition: 'all 0.2s ease',
            }}
          >
            <LogOut size={19} />
            Logout
          </button>
          <div style={{ padding: '16px 10px 0', color: '#8aa49c', fontSize: '0.72rem' }}>
            Smart water. Healthier fields.
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
