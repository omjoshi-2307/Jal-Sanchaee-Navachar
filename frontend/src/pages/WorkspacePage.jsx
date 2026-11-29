import { useEffect, useMemo, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import { enquiryService } from '../services/enquiryService';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { toast } from 'react-hot-toast';
import {
  Activity, Bell, CalendarClock, Check, CheckCheck, ChevronRight, CircleHelp,
  Clock3, Droplets, Leaf, Loader2, Mail, Plus, Search, Settings, ShieldCheck,
  Sprout, Trash2
} from 'lucide-react';

const STORAGE = {
  preferences: 'jal-sanchaee-preferences-v1',
  reminders: 'jal-sanchaee-reminders-v1',
  readNotifications: 'jal-sanchaee-read-notifications-v1',
};
const readStorage = (key, fallback) => {
  try { const value = JSON.parse(localStorage.getItem(key)); return value ?? fallback; }
  catch { return fallback; }
};
const writeStorage = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; }
  catch { return false; }
};
const dateLabel = value => {
  if (!value) return 'Date unavailable';
  const date = value?.toDate ? value.toDate() : value?.seconds ? new Date(value.seconds * 1000) : new Date(value);
  if (Number.isNaN(date.getTime())) return 'Date unavailable';
  const prefs = readStorage(STORAGE.preferences, {});
  return prefs.dateFormat === 'iso' ? date.toISOString().slice(0, 16).replace('T', ' ') + ' UTC' : date.toLocaleString();
};
const formatWater = value => {
  const amount = Number(value || 0);
  const prefs = readStorage(STORAGE.preferences, {});
  return prefs.units === 'cubic-metres' ? (amount / 1000).toLocaleString(undefined, { maximumFractionDigits: 2 }) + ' m³' : amount.toLocaleString() + ' L';
};
const pageMeta = {
  history: { eyebrow: 'YOUR FARM RECORDS', title: 'Activity history', description: 'Review irrigation estimates saved to your account.' },
  notifications: { eyebrow: 'STAY INFORMED', title: 'Notifications', description: 'Recent schedule updates and reminders from this browser.' },
  settings: { eyebrow: 'WORKSPACE PREFERENCES', title: 'Settings', description: 'Choose how this browser presents your workspace.' },
  automation: { eyebrow: 'FIELD ROUTINES', title: 'Automation & reminders', description: 'Create local reminders for field checks and watering reviews.' },
  analysis: { eyebrow: 'FIELD OBSERVATIONS', title: 'Crop analysis', description: 'Record observations and get practical, non-diagnostic guidance.' },
  support: { eyebrow: 'WE ARE HERE TO HELP', title: 'Help & support', description: 'Find quick answers or send a support enquiry.' },
};

function PageShell({ type, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  return <div className="app-layout">
    <Sidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(value => !value)} />
    <main className="app-main" style={{ marginLeft: sidebarOpen ? '292px' : '0', width: sidebarOpen ? 'calc(100% - 292px)' : '100%', boxSizing: 'border-box', transition: 'var(--transition)' }}>
      <Header onMenuClick={() => setSidebarOpen(value => !value)} isMenuOpen={sidebarOpen} />
      <div className="page-content workspace-page">
        <header className="page-heading"><div><span className="eyebrow">{pageMeta[type].eyebrow}</span><h1>{pageMeta[type].title}</h1><p>{pageMeta[type].description}</p></div></header>
        {children}
      </div>
    </main>
  </div>;
}

function HistoryPage() {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const snapshot = await getDocs(collection(db, 'users', user.uid, 'irrigationSchedules'));
        const rows = snapshot.docs.map(item => ({ id: item.id, ...item.data() }));
        rows.sort((a, b) => {
          const time = item => item.createdAt?.toDate ? item.createdAt.toDate().getTime() : new Date(item.createdAt || 0).getTime();
          return time(b) - time(a);
        });
        if (active) setRecords(rows);
      } catch (err) {
        if (active) setError(err.code === 'permission-denied'
          ? 'Firestore rules do not currently allow this account to read its own irrigationSchedules records. Ask the project administrator to deploy the user-scoped rules.'
          : 'We could not load saved schedules. Check your connection and Firestore access, then retry.');
      } finally { if (active) setLoading(false); }
    };
    if (user?.uid) load();
    return () => { active = false; };
  }, [user]);
  const filtered = useMemo(() => records.filter(record => {
    const summary = record.summary || record;
    return String(summary.cropName || record.formData?.cropName || '').toLowerCase().includes(search.toLowerCase());
  }), [records, search]);
  return <section className="workspace-panel">
    <div className="workspace-toolbar"><label className="workspace-search"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by crop name" aria-label="Search history"/></label><span className="workspace-muted">{filtered.length} saved {filtered.length === 1 ? 'record' : 'records'}</span></div>
    {loading ? <div className="workspace-state"><Loader2 className="animate-spin"/> Loading your saved records…</div>
      : error ? <div className="workspace-state workspace-error"><ShieldCheck/><p>{error}</p></div>
      : !filtered.length ? <div className="workspace-empty"><Activity size={30}/><h2>{records.length ? 'No matching records' : 'No saved schedules yet'}</h2><p>{records.length ? 'Try another crop name.' : 'Generate an irrigation estimate in the planner. Successfully saved estimates will appear here.'}</p><Link className="workspace-primary-link" to="/irrigation">Open irrigation planner <ChevronRight size={16}/></Link></div>
      : <div className="history-list">{filtered.map(record => {
        const summary = record.summary || record;
        const form = record.formData || {};
        const periods = Array.isArray(record.schedule) ? record.schedule.length : 0;
        return <article className="history-record" key={record.id}><div className="history-record-icon"><Droplets size={20}/></div><div className="history-record-main"><div className="history-record-title"><strong>{summary.cropName || form.cropName || 'Irrigation estimate'}</strong><span>{dateLabel(record.createdAt)}</span></div><p>{form.area || '—'} {form.unit || 'acres'} · {form.season || 'Season not recorded'} · {form.soilType || 'Soil not recorded'}</p><small>{periods ? periods + ' planning periods' : 'Saved estimate'}</small></div><strong className="history-volume">{formatWater(summary.totalMonthlyWater)}</strong></article>;
      })}</div>}
  </section>;
}

function NotificationsPage() {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [reminders] = useState(() => readStorage(STORAGE.reminders, []));
  const [readIds, setReadIds] = useState(() => readStorage(STORAGE.readNotifications, []));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    getDocs(collection(db, 'users', user.uid, 'irrigationSchedules')).then(snapshot => {
      if (active) setRecords(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }).catch(fetchError => {
      if (active) setError(fetchError.code === 'permission-denied'
        ? 'Firestore rules do not currently allow this account to read its saved schedules. Ask the project administrator to deploy the user-scoped rules.'
        : 'We could not load notifications. Check your connection and Firestore access, then try again.');
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [user, reloadKey]);
  const items = [
    ...records.map(item => ({ id: 'schedule-' + item.id, title: 'Irrigation estimate saved', detail: (item.summary?.cropName || item.formData?.cropName || 'Your crop') + ' · ' + formatWater(item.summary?.totalMonthlyWater), date: item.createdAt, kind: 'schedule' })),
    ...reminders.map(item => ({ id: 'reminder-' + item.id, title: item.title, detail: 'Your local field reminder', date: item.createdAt, kind: 'reminder' })),
  ].sort((a,b) => new Date(b.date?.toDate ? b.date.toDate() : b.date || 0) - new Date(a.date?.toDate ? a.date.toDate() : a.date || 0));
  const markAll = () => { const next = items.map(item => item.id); setReadIds(next); writeStorage(STORAGE.readNotifications, next); };
  return <section className="workspace-panel">
    <div className="workspace-toolbar"><span className="workspace-muted">{items.filter(item => !readIds.includes(item.id)).length} unread updates</span><button className="workspace-quiet-button" onClick={markAll}><CheckCheck size={16}/> Mark all as read</button></div>
    {loading ? <div className="workspace-state"><Loader2 className="animate-spin"/> Loading updates…</div>
      : error ? <div className="workspace-state workspace-error" role="alert"><ShieldCheck/><p>{error}</p><button type="button" className="workspace-quiet-button" onClick={() => setReloadKey(value => value + 1)}>Try again</button></div>
      : !items.length ? <div className="workspace-empty"><Bell size={30}/><h2>You are all caught up</h2><p>Saved irrigation estimates and reminders will appear here. Reminder history is stored in this browser.</p></div>
      : <div className="notification-list">{items.map(item => <article className={'workspace-notification ' + (readIds.includes(item.id) ? 'is-read' : '')} key={item.id}><span className="notification-symbol">{item.kind === 'schedule' ? <Droplets size={18}/> : <CalendarClock size={18}/>}</span><div><strong>{item.title}</strong><p>{item.detail}</p><small>{dateLabel(item.date)}</small></div>{!readIds.includes(item.id) && <button aria-label="Mark notification as read" onClick={() => { const next = [...readIds, item.id]; setReadIds(next); writeStorage(STORAGE.readNotifications, next); }}><Check size={16}/></button>}</article>)}</div>}
    <p className="workspace-footnote">Notifications are assembled from your saved schedules and reminders. They are not a server-pushed alert service.</p>
  </section>;
}

function SettingsPage() {
  const [prefs, setPrefs] = useState(() => ({ units: 'litres', dateFormat: 'local', reminders: true, ...readStorage(STORAGE.preferences, {}) }));
  const save = event => { event.preventDefault(); if (writeStorage(STORAGE.preferences, prefs)) toast.success('Preferences saved in this browser.'); else toast.error('Could not save browser preferences.'); };
  return <form className="workspace-panel workspace-form" onSubmit={save}>
    <div className="workspace-section-heading"><Settings size={20}/><div><h2>Display preferences</h2><p>These settings apply to this browser and do not change farm calculations.</p></div></div>
    <div className="workspace-form-grid">
      <label className="workspace-field"><span>Water display unit</span><select value={prefs.units} onChange={e => setPrefs({...prefs, units:e.target.value})}><option value="litres">Litres (L)</option><option value="cubic-metres">Cubic metres (m³)</option></select></label>
      <label className="workspace-field"><span>Date presentation</span><select value={prefs.dateFormat} onChange={e => setPrefs({...prefs, dateFormat:e.target.value})}><option value="local">Use browser locale</option><option value="iso">ISO date (YYYY-MM-DD)</option></select></label>
    </div>
    <label className="workspace-toggle"><input type="checkbox" checked={prefs.reminders} onChange={e => setPrefs({...prefs, reminders:e.target.checked})}/><span><strong>Enable reminder checks</strong><small>Allow this open workspace to check locally saved reminders.</small></span></label>
    <div className="workspace-actions"><button className="workspace-primary" type="submit">Save preferences</button></div>
    <p className="workspace-footnote">Preferences are stored in local browser storage. They are not synced across devices or accounts.</p>
  </form>;
}

function AutomationPage() {
  const [items, setItems] = useState(() => readStorage(STORAGE.reminders, []));
  const [title, setTitle] = useState('Check soil moisture');
  const [when, setWhen] = useState('');
  const [permission, setPermission] = useState(typeof Notification === 'undefined' ? 'unsupported' : Notification.permission);
  const [fired, setFired] = useState(() => readStorage('jal-sanchaee-fired-reminders-v1', []));
  const [remindersEnabled] = useState(() => readStorage(STORAGE.preferences, {}).reminders !== false);
  useEffect(() => {
    if (!remindersEnabled) return undefined;
    const check = () => {
      const now = Date.now();
      items.forEach(item => {
        if (item.enabled && new Date(item.when).getTime() <= now && !fired.includes(item.id)) {
          if (typeof Notification !== 'undefined' && Notification.permission === 'granted') new Notification('JalSanchaee reminder', { body: item.title });
          const next = [...fired, item.id]; setFired(next); writeStorage('jal-sanchaee-fired-reminders-v1', next);
        }
      });
    };
    check();
    const timer = window.setInterval(check, 30000);
    return () => window.clearInterval(timer);
  }, [items, fired, remindersEnabled]);
  const add = event => {
    event.preventDefault();
    if (!when || new Date(when).getTime() <= Date.now()) return toast.error('Choose a future date and time.');
    const next = [...items, { id: crypto.randomUUID(), title: title.trim(), when: new Date(when).toISOString(), createdAt: new Date().toISOString(), enabled: true }];
    if (!title.trim()) return toast.error('Enter a reminder title.');
    setItems(next); writeStorage(STORAGE.reminders, next); setWhen(''); toast.success('Reminder added to this browser.');
  };
  const askPermission = async () => {
    if (typeof Notification === 'undefined') return toast.error('This browser does not support notifications.');
    const result = await Notification.requestPermission(); setPermission(result);
    if (result === 'granted') toast.success('Browser notifications enabled.');
    else toast('Notifications were not enabled.');
  };
  const remove = id => { const next = items.filter(item => item.id !== id); setItems(next); writeStorage(STORAGE.reminders, next); };
  return <div className="workspace-stack">
    <section className="workspace-panel workspace-form">
      <div className="workspace-section-heading"><CalendarClock size={20}/><div><h2>Create a field reminder</h2><p>{remindersEnabled ? 'Reminders run in this browser while the workspace is open.' : 'Reminder checks are paused. Enable them in Settings to resume local reminders.'}</p></div></div>
      <form onSubmit={add} className="workspace-reminder-form"><label className="workspace-field"><span>Reminder</span><input value={title} onChange={e => setTitle(e.target.value)} maxLength={90} required/></label><label className="workspace-field"><span>Date and time</span><input type="datetime-local" value={when} onChange={e => setWhen(e.target.value)} required/></label><button className="workspace-primary" type="submit"><Plus size={17}/> Add reminder</button></form>
      <div className="workspace-inline-note"><Bell size={16}/><span>Browser permission: <strong>{permission}</strong></span><button className="workspace-quiet-button" type="button" onClick={askPermission}>Enable notifications</button></div>
    </section>
    <section className="workspace-panel"><div className="workspace-section-heading"><Clock3 size={20}/><div><h2>Your reminders</h2><p>{items.length} saved in this browser</p></div></div>
      {!items.length ? <div className="workspace-empty compact"><CalendarClock size={26}/><p>No reminders yet. Add one above.</p></div> : <div className="reminder-list">{items.map(item => <article key={item.id} className="reminder-row"><div><strong>{item.title}</strong><small>{dateLabel(item.when)}</small></div><span className={'reminder-status ' + (fired.includes(item.id) ? 'done' : '')}>{fired.includes(item.id) ? 'Triggered' : 'Scheduled'}</span><button aria-label={'Delete ' + item.title} onClick={() => remove(item.id)}><Trash2 size={16}/></button></article>)}</div>}
    </section>
    <p className="workspace-footnote">This is reminder automation only. It does not control pumps, valves, irrigation hardware, or send alerts when the browser is closed. {remindersEnabled ? 'Checks are active while this page is open.' : 'Checks are currently disabled in Settings.'}</p>
  </div>;
}

function AnalysisPage() {
  const [crop, setCrop] = useState('Wheat');
  const [stage, setStage] = useState('Vegetative');
  const [symptoms, setSymptoms] = useState([]);
  const [notes, setNotes] = useState('');
  const [savedLogs, setSavedLogs] = useState(() => readStorage('jal-sanchaee-crop-observations-v1', []));
  const symptomOptions = ['Yellowing leaves','Wilting','Leaf spots','Slow growth','Dry soil','Waterlogged soil'];
  const toggle = value => setSymptoms(old => old.includes(value) ? old.filter(item => item !== value) : [...old, value]);
  const guidance = useMemo(() => {
    const tips = [];
    if (symptoms.includes('Yellowing leaves')) tips.push('Check whether yellowing begins on older or newer leaves, and review drainage and nutrient availability with a local agronomist.');
    if (symptoms.includes('Wilting')) tips.push('Check soil moisture at root depth before watering. Wilting can have several causes and does not always mean the crop needs more water.');
    if (symptoms.includes('Leaf spots')) tips.push('Photograph affected leaves and note whether spots are spreading. Avoid applying pesticides without a confirmed diagnosis.');
    if (symptoms.includes('Slow growth')) tips.push('Record planting date, recent weather, soil condition and crop stage; compare with local crop guidance.');
    if (symptoms.includes('Dry soil')) tips.push('Check moisture at more than one point in the field before deciding on irrigation.');
    if (symptoms.includes('Waterlogged soil')) tips.push('Inspect drainage and avoid adding water until the root zone condition is understood.');
    if (!tips.length) tips.push('Record regular observations and compare them over time. Select any visible symptoms to receive more focused field-check suggestions.');
    return tips;
  }, [symptoms]);
  const saveObservation = () => {
    const entry = { id: crypto.randomUUID(), crop, stage, symptoms, notes: notes.trim(), createdAt: new Date().toISOString() };
    const next = [entry, ...savedLogs].slice(0, 50);
    setSavedLogs(next); writeStorage('jal-sanchaee-crop-observations-v1', next); setNotes(''); toast.success('Field observation saved in this browser.');
  };
  return <div className="workspace-stack">
    <section className="workspace-panel workspace-form">
      <div className="workspace-section-heading"><Sprout size={20}/><div><h2>Field observation log</h2><p>Use this checklist to organize observations. It is not an AI diagnosis or disease detector.</p></div></div>
      <div className="workspace-form-grid"><label className="workspace-field"><span>Crop</span><select value={crop} onChange={e => setCrop(e.target.value)}>{['Wheat','Rice','Cotton','Soybean','Sugarcane','Other'].map(x => <option key={x}>{x}</option>)}</select></label><label className="workspace-field"><span>Growth stage</span><select value={stage} onChange={e => setStage(e.target.value)}>{['Germination','Seedling','Vegetative','Flowering','Fruiting','Maturity'].map(x => <option key={x}>{x}</option>)}</select></label></div>
      <div className="workspace-field"><span>What are you observing?</span><div className="symptom-grid">{symptomOptions.map(item => <label key={item} className={'symptom-option ' + (symptoms.includes(item) ? 'selected' : '')}><input type="checkbox" checked={symptoms.includes(item)} onChange={() => toggle(item)}/>{item}</label>)}</div></div>
      <label className="workspace-field"><span>Additional notes (optional)</span><textarea rows="3" maxLength="500" value={notes} onChange={e => setNotes(e.target.value)} placeholder="When did you first notice this? Which part of the field is affected?"/></label>
      <div className="workspace-actions"><button className="workspace-primary" type="button" onClick={saveObservation}><Plus size={17}/> Save observation</button></div>
    </section>
    {savedLogs.length > 0 && <section className="workspace-panel"><div className="workspace-section-heading"><Activity size={20}/><div><h2>Saved field observations</h2><p>{savedLogs.length} saved in this browser</p></div></div><div className="reminder-list">{savedLogs.map(item => <article className="reminder-row" key={item.id}><div><strong>{item.crop} · {item.stage}</strong><small>{item.symptoms.join(', ') || 'No symptoms selected'} · {dateLabel(item.createdAt)}</small>{item.notes && <small>{item.notes}</small>}</div><button aria-label="Delete observation" onClick={() => { const next = savedLogs.filter(log => log.id !== item.id); setSavedLogs(next); writeStorage('jal-sanchaee-crop-observations-v1', next); }}><Trash2 size={16}/></button></article>)}</div></section>}
    <section className="workspace-panel analysis-guidance"><div className="workspace-section-heading"><Leaf size={20}/><div><h2>Field-check suggestions</h2><p>{crop} · {stage} stage · based only on your selected observations</p></div></div><ul>{guidance.map(item => <li key={item}>{item}</li>)}</ul><p className="workspace-footnote">These are general observation prompts, not a diagnosis or treatment recommendation. For persistent or spreading crop problems, consult a qualified local agricultural extension professional.</p></section>
  </div>;
}

function SupportPage() {
  const { user } = useAuth();
  const [topic, setTopic] = useState('Account or sign-in');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const submit = async event => {
    event.preventDefault();
    if (message.trim().length < 12) return toast.error('Please provide a little more detail (at least 12 characters).');
    setSending(true);
    try {
      await enquiryService.saveEnquiry(user.uid, { topic, message: message.trim(), email: user.email || '', status: 'new', source: 'workspace-support' });
      setMessage(''); toast.success('Your support enquiry was submitted.');
    } catch (error) { toast.error(error.message || 'Unable to submit your enquiry.'); }
    finally { setSending(false); }
  };
  const faqs = [
    ['Why can’t I sign in?', 'Check that localhost and 127.0.0.1 are listed as authorized domains in Firebase Authentication, and confirm the selected sign-in provider is enabled.'],
    ['Are irrigation estimates exact?', 'No. The current planner uses fixed crop, season and soil multipliers. Confirm field conditions and local agricultural guidance before irrigating.'],
    ['Where are saved schedules?', 'Open Activity history. It reads records from your own users/{uid}/irrigationSchedules collection and requires matching Firestore security rules.'],
    ['Does automation control a pump?', 'No. Current reminders are browser-local and do not connect to pumps, valves or field hardware.'],
  ];
  return <div className="workspace-stack">
    <section className="workspace-panel"><div className="workspace-section-heading"><CircleHelp size={20}/><div><h2>Frequently asked questions</h2><p>Quick answers about the current workspace.</p></div></div><div className="faq-list">{faqs.map(([q,a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></section>
    <form className="workspace-panel workspace-form" onSubmit={submit}><div className="workspace-section-heading"><Mail size={20}/><div><h2>Contact support</h2><p>Send an enquiry to the support inbox configured for this project.</p></div></div><label className="workspace-field"><span>Topic</span><select value={topic} onChange={e => setTopic(e.target.value)}>{['Account or sign-in','Irrigation planner','Saved records','Weather information','Bug report','Other'].map(x => <option key={x}>{x}</option>)}</select></label><label className="workspace-field"><span>How can we help?</span><textarea rows="5" maxLength="3000" value={message} onChange={e => setMessage(e.target.value)} placeholder="Describe what happened and what you expected…" required/></label><div className="workspace-actions"><button className="workspace-primary" disabled={sending} type="submit">{sending ? <Loader2 className="animate-spin" size={17}/> : <Mail size={17}/>} Send enquiry</button></div><p className="workspace-footnote">Enquiries are saved under your authenticated user record. Submission depends on Firestore rules allowing the user-scoped enquiries collection.</p></form>
  </div>;
}

export default function WorkspacePage({ type = 'history' }) {
  return <PageShell type={type}>{type === 'history' ? <HistoryPage/> : type === 'notifications' ? <NotificationsPage/> : type === 'settings' ? <SettingsPage/> : type === 'automation' ? <AutomationPage/> : type === 'analysis' ? <AnalysisPage/> : <SupportPage/>}</PageShell>;
}
