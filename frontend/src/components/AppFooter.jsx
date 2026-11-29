import { Link } from 'react-router-dom';
import { Droplets, Leaf, ArrowUpRight } from 'lucide-react';

const AppFooter = () => (
  <footer className="global-footer">
    <div className="global-footer-main">
      <div className="footer-brand-block">
        <Link to="/dashboard" className="footer-brand"><span className="footer-brand-mark"><Droplets size={19} /></span><span>JalSanchaee</span></Link>
        <p>Thoughtful water planning starts with understanding your field.</p>
        <span className="footer-motto"><Leaf size={14} /> Make every drop count.</span>
      </div>
      <div className="footer-link-group"><strong>Workspace</strong><Link to="/dashboard">Overview</Link><Link to="/irrigation">Irrigation planner</Link><Link to="/history">Activity history</Link></div>
      <div className="footer-link-group"><strong>Explore</strong><Link to="/analysis">Crop analysis</Link><Link to="/automation">Automation</Link><Link to="/support">Help &amp; support</Link></div>
      <div className="footer-source-block"><strong>Data &amp; guidance</strong><p>Weather information is provided by Open-Meteo when available. Forecasts are context, not a substitute for field measurements or local agronomic advice.</p><a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo <ArrowUpRight size={13} /></a></div>
    </div>
    <div className="global-footer-bottom"><span>© {new Date().getFullYear()} JalSanchaee. All rights reserved.</span><span className="footer-bottom-note">Built for more mindful water use <Droplets size={13} /></span></div>
  </footer>
);

export default AppFooter;
