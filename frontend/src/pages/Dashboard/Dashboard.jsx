import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import Header from '../../components/Header';
import { weatherService } from '../../services/weatherService';
import { Droplets, Wind, Thermometer, CloudRain, ArrowUpRight, CalendarDays, Sprout, ArrowRight, Loader2, AlertCircle, Leaf, RefreshCw } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';

const StatCard = ({ icon: Icon, label, value, unit, tone, onClick, active, loading }) => (
  <button type="button" className={`stat-card ${active ? 'stat-card-active' : ''}`} onClick={onClick}>
    <span className={`stat-icon ${tone}`}><Icon size={20} /></span>
    <span className="stat-label">{label}</span>
    <span className="stat-value">{loading ? <Loader2 size={20} className="animate-spin" /> : value}</span>
    <span className="stat-unit">{unit}</span>
    <span className="stat-hint">{active ? 'Showing forecast' : 'View forecast'} <ArrowUpRight size={13} /></span>
  </button>
);

const FeatureCard = ({ icon: Icon, title, description, onClick, label }) => (
  <motion.button type="button" className="feature-card" whileTap={{ scale: .985 }} onClick={onClick}>
    <span className="feature-icon"><Icon size={20} /></span>
    <span className="feature-copy"><small>{label}</small><h3>{title}</h3><p>{description}</p></span>
    <ArrowRight className="feature-arrow" size={18} />
  </motion.button>
);

const Dashboard = () => {
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [weather, setWeather] = useState(null);
  const [loadingWeather, setLoadingWeather] = useState(true);
  const [weatherError, setWeatherError] = useState('');
  const [selectedParam, setSelectedParam] = useState('precip');
  const [checkedHabits, setCheckedHabits] = useState([]);
  const navigate = useNavigate();

  const fetchWeather = useCallback(async () => {
    try {
      setLoadingWeather(true);
      setWeatherError('');
      const { lat, lon } = await weatherService.getLocation();
      const data = await weatherService.getWeatherData(lat, lon);
      setWeather(data);
    } catch (error) {
      setWeatherError(error instanceof Error ? error.message : 'Weather data is currently unavailable.');
    } finally {
      setLoadingWeather(false);
    }
  }, []);

  useEffect(() => { fetchWeather(); }, [fetchWeather]);

  const getForecast = () => {
    if (!weather?.daily?.time?.length) return null;
    const labels = weather.daily.time.map(value => new Date(value).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' }));
    const configs = {
      temp: { title: 'Temperature outlook', unit: '°C', values: weather.daily.temperature_2m_max || [] },
      wind: { title: 'Wind speed outlook', unit: 'km/h', values: weather.daily.wind_speed_10m_max || [] },
      precip: { title: 'Rainfall outlook', unit: 'mm', values: weather.daily.precipitation_sum || [] },
      humidity: { title: 'Humidity outlook', unit: '%', values: Array.from({ length: Math.min(7, labels.length) }, (_, day) => {
        const values = weather.hourly?.relative_humidity_2m?.slice(day * 24, (day + 1) * 24) || [];
        return values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) : 0;
      }) }
    };
    const config = configs[selectedParam];
    return { ...config, data: config.values.slice(0, 7).map((value, index) => ({ day: labels[index], value: Number(value) || 0 })) };
  };

  const forecast = getForecast();
  const current = weather?.current || {};
  const rainfallTotal = weather?.daily?.precipitation_sum?.slice(0, 7).reduce((sum, value) => sum + (Number(value) || 0), 0);
  const rainfallDays = (weather?.daily?.time || []).slice(0, 7).map((date, index) => ({ date: new Date(date).toLocaleDateString('en-IN', { weekday: 'short' }), amount: Number(weather?.daily?.precipitation_sum?.[index]) || 0 }));
  const rainyDays = rainfallDays.filter(day => day.amount > 0).length;
  const fieldHabits = ['Check soil moisture before watering', 'Inspect pipes and drip lines for leaks', 'Review the local rainfall forecast'];

  return (
    <div className="app-layout">
      <Sidebar isOpen={isSidebarOpen} onToggle={() => setSidebarOpen(!isSidebarOpen)} />
      <main className="app-main" style={{ marginLeft: isSidebarOpen ? '292px' : '0', width: isSidebarOpen ? 'calc(100% - 292px)' : '100%', boxSizing: 'border-box', transition: 'var(--transition)' }}>
        <Header onMenuClick={() => setSidebarOpen(!isSidebarOpen)} isMenuOpen={isSidebarOpen} />
        <div className="dashboard-content">
          <div className="page-heading">
            <div><span className="eyebrow">FIELD OVERVIEW</span><h1>Good day, farmer.</h1><p>Your field conditions, weather outlook and water planning — all in one place.</p></div>
            <button className="btn-secondary refresh-button" onClick={fetchWeather} disabled={loadingWeather}><RefreshCw size={16} className={loadingWeather ? 'animate-spin' : ''} /> Refresh weather</button>
          </div>

          <section className="dashboard-hero water-hero">
            <div className="water-hero-copy"><span className="hero-kicker"><Leaf size={13} /> JAL SANCHAEE · WATER INTELLIGENCE</span><h2>Plan smarter. Preserve every drop.</h2><p>Turn local weather and field observations into clearer irrigation decisions — so every drop supports healthier crops and more resilient water use.</p><button className="hero-action" onClick={() => navigate('/irrigation')}>Build an irrigation plan <ArrowRight size={17} /></button></div>
            <div className="water-hero-art" aria-hidden="true"><div className="water-orbit orbit-one" /><div className="water-orbit orbit-two" /><svg viewBox="0 0 260 250" role="presentation"><defs><linearGradient id="waterDropGradient" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#b8f5f2" /><stop offset="100%" stopColor="#32b8d0" /></linearGradient></defs><path d="M130 24C108 61 67 108 67 151a63 63 0 0 0 126 0c0-43-41-90-63-127Z" fill="url(#waterDropGradient)" opacity=".96"/><path d="M104 151c0-17 10-35 23-52" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" opacity=".58"/><path d="M37 195c27 15 54 15 81 0s54-15 81 0 27 15 27 15" fill="none" stroke="#8be5e7" strokeWidth="5" strokeLinecap="round" opacity=".8"/><circle cx="205" cy="54" r="8" fill="#d6f7ee" opacity=".8"/><circle cx="48" cy="78" r="5" fill="#d6f7ee" opacity=".7"/></svg></div>
          </section>

          <div className="section-row"><div><span className="section-overline">LIVE CONDITIONS</span><h2 className="section-title">Weather at a glance</h2></div><span className="data-source">Local forecast · Open-Meteo</span></div>
          {weatherError && <div className="inline-alert"><AlertCircle size={17} /><span>{weatherError}</span></div>}
          <div className="stat-grid">
            <StatCard icon={Droplets} label="Relative humidity" value={current.relative_humidity_2m ?? '—'} unit="%" tone="mint" loading={loadingWeather} active={selectedParam === 'humidity'} onClick={() => setSelectedParam('humidity')} />
            <StatCard icon={Thermometer} label="Temperature" value={current.temperature_2m ?? '—'} unit="°C" tone="amber" loading={loadingWeather} active={selectedParam === 'temp'} onClick={() => setSelectedParam('temp')} />
            <StatCard icon={Wind} label="Wind speed" value={current.wind_speed_10m ?? '—'} unit="km/h" tone="blue" loading={loadingWeather} active={selectedParam === 'wind'} onClick={() => setSelectedParam('wind')} />
            <StatCard icon={CloudRain} label="7-day precipitation" value={Number.isFinite(rainfallTotal) ? rainfallTotal.toFixed(1) : '—'} unit="mm total" tone="violet" loading={loadingWeather} active={selectedParam === 'precip'} onClick={() => setSelectedParam('precip')} />
          </div>

          <div className="content-grid">
            <section className="content-panel forecast-panel">
              <div className="panel-heading"><div><span className="section-overline">NEXT 7 DAYS</span><h2 className="section-title">{forecast?.title || 'Forecast overview'}</h2></div><div className="forecast-tabs">
                {[['precip','Rain'],['temp','Temp'],['humidity','Humidity'],['wind','Wind']].map(([key,label]) => <button key={key} className={selectedParam === key ? 'active' : ''} onClick={() => setSelectedParam(key)}>{label}</button>)}
              </div></div>
              {loadingWeather ? <div className="chart-empty"><Loader2 className="animate-spin" /> Loading local forecast…</div> : forecast?.data?.length ? (
                <div className="forecast-chart"><ResponsiveContainer width="100%" height="100%">
                  {selectedParam === 'precip' ? <BarChart data={forecast.data} margin={{ top: 10, right: 8, left: -22, bottom: 0 }}><CartesianGrid stroke="#edf1eb" vertical={false} strokeDasharray="4 4" /><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#89968d', fontSize: 11 }} dy={10} /><YAxis axisLine={false} tickLine={false} tick={{ fill: '#89968d', fontSize: 11 }} /><Tooltip formatter={value => [`${value} ${forecast.unit}`, forecast.title]} /><Bar dataKey="value" fill="#6d9e80" radius={[6,6,0,0]} maxBarSize={34} /></BarChart> : <LineChart data={forecast.data} margin={{ top: 10, right: 8, left: -22, bottom: 0 }}><CartesianGrid stroke="#edf1eb" vertical={false} strokeDasharray="4 4" /><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#89968d', fontSize: 11 }} dy={10} /><YAxis axisLine={false} tickLine={false} tick={{ fill: '#89968d', fontSize: 11 }} /><Tooltip formatter={value => [`${value} ${forecast.unit}`, forecast.title]} /><Line type="monotone" dataKey="value" stroke="#39765b" strokeWidth={3} dot={{ r: 4, fill: '#fff', stroke: '#39765b', strokeWidth: 2 }} activeDot={{ r: 6 }} /></LineChart>}
                </ResponsiveContainer></div>
              ) : <div className="chart-empty">Forecast data is unavailable. Try refreshing weather.</div>}
            </section>

            <section className="content-panel insight-panel">
              <span className="section-overline">PLANNING NOTE</span><div className="insight-icon"><Sprout size={21} /></div><h2 className="section-title">Start with the field, not the formula.</h2>
              <p>Use the forecast as context, then check soil moisture, crop stage and local conditions before making irrigation decisions.</p>
              <div className="insight-rule" />
              <div className="insight-meta"><span>FIELD-FIRST GUIDANCE</span><span>01 / 03</span></div>
            </section>
          </div>

          <section className="water-insights-grid" aria-label="Water planning insights">
            <div className="content-panel rainfall-panel">
              <div className="panel-heading"><div><span className="section-overline">RAIN WATCH · 7 DAYS</span><h2 className="section-title">Rainfall rhythm</h2></div><span className="rainfall-total">{Number.isFinite(rainfallTotal) ? rainfallTotal.toFixed(1) : '—'} <small>mm forecast</small></span></div>
              {rainfallDays.length ? <div className="rainfall-bars">{rainfallDays.map((day, index) => {
                const maxRain = Math.max(1, ...rainfallDays.map(item => item.amount));
                return <div className="rainfall-day" key={`${day.date}-${index}`}><span className="rainfall-amount">{day.amount.toFixed(1)}</span><div className="rainfall-track"><span style={{ height: `${Math.max(day.amount > 0 ? 8 : 3, (day.amount / maxRain) * 100)}%` }} /></div><span className="rainfall-label">{day.date}</span></div>;
              })}</div> : <div className="rainfall-empty">Rainfall outlook will appear when local weather is available.</div>}
              <div className="rainfall-footnote"><CloudRain size={15} /> {loadingWeather ? 'Fetching forecast…' : `${rainyDays} forecast ${rainyDays === 1 ? 'day' : 'days'} with rainfall`} <span>Forecast context only</span></div>
            </div>
            <div className="content-panel field-check-panel">
              <div className="panel-heading"><div><span className="section-overline">FIELD ROUTINE</span><h2 className="section-title">Water-wise check-in</h2></div><span className="check-progress">{checkedHabits.length}/{fieldHabits.length}</span></div>
              <p className="check-intro">A quick reminder list before your next irrigation decision.</p>
              <div className="field-check-list">{fieldHabits.map((habit, index) => <label className={`field-check-item ${checkedHabits.includes(index) ? 'is-checked' : ''}`} key={habit}><input type="checkbox" checked={checkedHabits.includes(index)} onChange={() => setCheckedHabits(items => items.includes(index) ? items.filter(item => item !== index) : [...items, index])} /><span className="custom-check"><span /></span><span>{habit}</span></label>)}</div>
              <div className="check-footnote">This checklist is temporary and resets when the page is refreshed.</div>
            </div>
          </section>

          <div className="section-row actions-heading"><div><span className="section-overline">GET THINGS DONE</span><h2 className="section-title">Your farm tools</h2></div><span className="data-source">Choose where to start</span></div>
          <div className="feature-grid">
            <FeatureCard icon={CalendarDays} label="PLAN" title="Irrigation planner" description="Create a baseline water estimate using your crop, soil and farm area." onClick={() => navigate('/irrigation')} />
            <FeatureCard icon={Sprout} label="EXPLORE" title="Crop analysis" description="A dedicated space for crop-health insights as the product evolves." onClick={() => navigate('/analysis')} />
            <FeatureCard icon={Droplets} label="MANAGE" title="Water activity" description="Review your recent planning activity and saved records." onClick={() => navigate('/history')} />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
