import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { motion } from 'framer-motion';
import { ArrowLeft, Sparkles } from 'lucide-react';

const PlaceholderPage = ({ title, icon: Icon, description }) => {
  const [isSidebarOpen, setSidebarOpen] = useState(() => window.innerWidth >= 900);
  const navigate = useNavigate();

  return (
    <div className="app-layout">
      <Sidebar isOpen={isSidebarOpen} onToggle={() => setSidebarOpen(!isSidebarOpen)} />
      <main className="app-main" style={{ marginLeft: isSidebarOpen ? '264px' : '0', transition: 'var(--transition)' }}>
        <Header onMenuClick={() => setSidebarOpen(!isSidebarOpen)} />
        <div className="page-content empty-state-page">
          <motion.section className="empty-state-card" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
            <span className="empty-state-icon"><Icon size={30} /></span>
            <span className="section-overline">ON THE ROADMAP</span>
            <h1>{title}</h1>
            <p>{description}</p>
            <div className="coming-soon"><Sparkles size={14} /> Planned for a future release</div>
            <div><button className="btn-secondary empty-back" onClick={() => navigate('/dashboard')}><ArrowLeft size={15} /> Back to overview</button></div>
          </motion.section>
        </div>
      </main>
    </div>
  );
};

export default PlaceholderPage;
