import { motion } from 'framer-motion';
import { Droplets, CalendarDays, Info, RotateCcw, Sprout, CheckCircle2 } from 'lucide-react';

const ScheduleView = ({ scheduleData, onReset }) => {
  if (!scheduleData) return null;
  const { summary, schedule } = scheduleData;

  return (
    <motion.section className="schedule-container" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <div className="schedule-result-header"><div><span className="eyebrow">YOUR FIELD ESTIMATE</span><h2>Baseline irrigation estimate</h2><p>A preliminary estimate for <strong>{summary.cropName}</strong>, based on the details you provided.</p></div><button className="btn-secondary" onClick={onReset}><RotateCcw size={16} /> Edit inputs</button></div>
      {summary.weatherNotice && <div className="weather-notice"><Info size={18} /><p>{summary.weatherNotice}</p></div>}
      <div className="total-water-card"><div className="total-water-icon"><Droplets size={22} /></div><div><span>ESTIMATED MONTHLY WATER</span><strong>{summary.totalMonthlyWater.toLocaleString()} <small>litres</small></strong></div><span className="estimate-status"><CheckCircle2 size={14} /> Estimate generated</span></div>
      <div className="section-row schedule-heading"><div><span className="section-overline">WEEK-BY-WEEK</span><h3 className="section-title">Suggested distribution</h3></div><span className="data-source">{schedule.length} planning periods</span></div>
      <div className="schedule-grid">{schedule.map((item, index) => (
        <motion.article className="schedule-week" key={item.week ?? index} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * .06 }}>
          <div className="schedule-week-top"><span className="week-icon"><CalendarDays size={17} /></span><span>WEEK {item.week}</span></div>
          <strong className="week-volume">{item.waterQuantityLiters.toLocaleString()} <small>L</small></strong>
          <span className="week-frequency"><Droplets size={14} /> {item.frequency}</span>
          <p>{item.instructions}</p>
        </motion.article>
      ))}</div>
      <div className="estimate-note"><span className="note-icon"><Sprout size={19} /></span><div><strong>How to use this estimate</strong><p>This estimate uses fixed crop, season and soil multipliers. It is not a validated agronomic recommendation. Confirm water needs with local agricultural guidance, soil moisture, crop growth stage and actual field conditions before irrigating.</p></div></div>
    </motion.section>
  );
};

export default ScheduleView;
