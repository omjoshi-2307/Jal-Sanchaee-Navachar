import { useState } from 'react';
import Sidebar from '../../components/Sidebar';
import Header from '../../components/Header';
import { irrigationService } from '../../services/irrigationService';
import ScheduleView from './ScheduleView';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { weatherService } from '../../services/weatherService';
import { Sprout, MapPin, CloudSun, Layers, Waves, ChevronRight, Loader2, CheckCircle2, Droplets, Info, Timer, Wheat } from 'lucide-react';

const Planner = () => {
  const { user } = useAuth();
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [schedule, setSchedule] = useState(null);
  const [formData, setFormData] = useState({ area: '', unit: 'acres', cropName: '', season: 'Kharif', soilType: 'Loamy', availability: '4hours /day', waterSources: [] });

  const waterSourceOptions = [
    { id: 'canal', label: 'Canal', icon: Waves }, { id: 'borewell', label: 'Borewell', icon: MapPin },
    { id: 'pond', label: 'Pond', icon: Droplets }, { id: 'drip', label: 'Drip', icon: Droplets },
    { id: 'sprinkler', label: 'Sprinkler', icon: CloudSun }, { id: 'river', label: 'River', icon: Waves }
  ];

  const update = (key, value) => setFormData(previous => ({ ...previous, [key]: value }));
  const handleSourceToggle = id => update('waterSources', formData.waterSources.includes(id) ? formData.waterSources.filter(source => source !== id) : [...formData.waterSources, id]);

  const handleSubmit = async event => {
    event.preventDefault();
    setLoading(true);
    try {
      // The baseline calculation is independent of weather availability.
      // Forecast context is optional and must never block the user's estimate.
      const result = await irrigationService.generateSchedule(user, formData);
      try {
        const { lat, lon } = await weatherService.getLocation();
        const weatherData = await weatherService.getWeatherData(lat, lon);
        const rainfall = weatherData.daily?.precipitation_sum;
        if (Array.isArray(rainfall) && rainfall.length >= 2 && rainfall.slice(0, 2).every(Number.isFinite)) {
          const forecastRainfall = rainfall.slice(0, 2).reduce((total, value) => total + value, 0);
          result.summary.weatherNotice = 'Weather forecast: ' + forecastRainfall.toFixed(1) + ' mm of precipitation across the next two forecast days. Review local field conditions; this baseline estimate is not automatically adjusted for rainfall.';
        } else {
          result.summary.weatherNotice = 'A local forecast was unavailable. This baseline estimate uses your field details only; verify conditions before irrigating.';
        }
      } catch {
        result.summary.weatherNotice = 'Weather could not be retrieved, but your baseline estimate was generated from your field details. Verify local conditions before irrigating.';
      }
      setSchedule(result);
      toast.success('Your baseline irrigation estimate is ready.');
    } catch (error) {
      console.error(error);
      toast.error(error instanceof Error ? error.message : 'Unable to generate the estimate.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-layout">
      <Sidebar isOpen={isSidebarOpen} onToggle={() => setSidebarOpen(!isSidebarOpen)} />
      <main className="app-main" style={{ marginLeft: isSidebarOpen ? '264px' : '0', transition: 'var(--transition)' }}>
        <Header onMenuClick={() => setSidebarOpen(!isSidebarOpen)} isMenuOpen={isSidebarOpen} />
        <div className="page-content planner-page">
          <header className="page-heading"><div><span className="eyebrow">WATER PLANNING WORKSPACE</span><h1>Irrigation planner</h1><p>Build a baseline estimate around your field, crop and available water sources.</p></div><span className="status-pill"><span /> WEATHER-AWARE</span></header>

          <div className="planner-intro"><div className="planner-intro-icon"><Droplets size={23} /></div><div><strong>A considered starting point for your field.</strong><p>Complete the farm details below. Your estimate uses fixed crop, season and soil multipliers, with local forecast context.</p></div></div>

          <AnimatePresence mode="wait">
            {!schedule ? (
              <motion.form key="planner-form" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} onSubmit={handleSubmit} className="planner-form">
                <section className="planner-section">
                  <div className="planner-section-heading"><span className="step-number">01</span><div><h2>Tell us about your field</h2><p>Start with the size and the crop you are growing.</p></div></div>
                  <div className="field-grid field-grid-two">
                    <div className="input-group"><label className="input-label" htmlFor="farm-area"><MapPin size={15} /> Farm area</label><div className="field-with-suffix"><input id="farm-area" type="number" min="0.1" step="0.1" required value={formData.area} onChange={event => update('area', event.target.value)} placeholder="e.g. 2.5" className="auth-input" /><select aria-label="Area unit" value={formData.unit} onChange={event => update('unit', event.target.value)} className="auth-input unit-select"><option value="acres">Acres</option><option value="hectares">Hectares</option><option value="sqft">Sq Ft</option></select></div></div>
                    <div className="input-group"><label className="input-label" htmlFor="crop-name"><Wheat size={15} /> Crop name</label><input id="crop-name" type="text" required value={formData.cropName} onChange={event => update('cropName', event.target.value)} placeholder="e.g. Rice, Wheat, Cotton" className="auth-input" /></div>
                  </div>
                </section>

                <section className="planner-section">
                  <div className="planner-section-heading"><span className="step-number">02</span><div><h2>Growing conditions</h2><p>These details help shape the preliminary water estimate.</p></div></div>
                  <div className="field-grid field-grid-three">
                    <div className="input-group"><label className="input-label" htmlFor="season"><CloudSun size={15} /> Growing season</label><select id="season" className="auth-input" value={formData.season} onChange={event => update('season', event.target.value)}><option>Kharif</option><option>Rabi</option><option>Zaid</option></select></div>
                    <div className="input-group"><label className="input-label" htmlFor="soil"><Layers size={15} /> Soil texture</label><select id="soil" className="auth-input" value={formData.soilType} onChange={event => update('soilType', event.target.value)}><option>Loamy</option><option>Sandy</option><option>Clay</option><option>Silt</option></select></div>
                    <div className="input-group"><label className="input-label" htmlFor="availability"><Timer size={15} /> Water availability</label><input id="availability" type="text" className="auth-input" value={formData.availability} onChange={event => update('availability', event.target.value)} placeholder="e.g. 4 hours/day" /></div>
                  </div>
                </section>

                <section className="planner-section">
                  <div className="planner-section-heading"><span className="step-number">03</span><div><h2>Available water sources</h2><p>Select all sources currently available to your farm.</p></div></div>
                  <div className="source-grid">{waterSourceOptions.map(option => { const Icon = option.icon; const selected = formData.waterSources.includes(option.id); return <button key={option.id} type="button" className={`source-option ${selected ? 'selected' : ''}`} aria-pressed={selected} onClick={() => handleSourceToggle(option.id)}><Icon size={18} /><span>{option.label}</span>{selected && <CheckCircle2 size={16} />}</button>; })}</div>
                </section>

                <div className="planner-submit-row"><div className="planner-disclaimer"><Info size={16} /><span>Preliminary estimate only. Check field conditions and local agricultural guidance.</span></div><button type="submit" disabled={loading} className="submit-btn planner-submit">{loading ? <><Loader2 className="animate-spin" size={18} /> Preparing estimate…</> : <>Generate estimate <ChevronRight size={18} /></>}</button></div>
              </motion.form>
            ) : <ScheduleView scheduleData={schedule} onReset={() => setSchedule(null)} />}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};

export default Planner;
