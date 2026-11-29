import { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import Header from '../../components/Header';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';
import { toast } from 'react-hot-toast';
import { User, Mail, Phone, MapPin, Layers, Droplets, Save, Loader2, Calendar, Shield } from 'lucide-react';

const formatJoinedDate = value => {
  if (!value) return 'N/A';
  const date = typeof value.toDate === 'function' ? value.toDate() : value.seconds ? new Date(value.seconds * 1000) : new Date(value);
  return Number.isNaN(date.getTime()) ? 'N/A' : date.toLocaleDateString();
};
const getRoleLabel = role => {
  if (role === 'admin' || role === 'platform_admin') return 'Administrator';
  if (role === 'community_coordinator') return 'Coordinator';
  return 'Member';
};

const Profile = () => {
  const { user } = useAuth();
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [locating, setLocating] = useState(false);
  const [profileData, setProfileData] = useState({ fullName: '', email: '', phone: '', village: '', farmSize: '', irrigationType: 'Drip' });

  const handleLocateMe = async () => {
    if (!navigator.geolocation) return toast.error('Geolocation is not supported by your browser');
    setLocating(true);
    navigator.geolocation.getCurrentPosition(async position => {
      try {
        const { latitude, longitude } = position.coords;
        const url = 'https://nominatim.openstreetmap.org/reverse?format=json&lat=' + latitude + '&lon=' + longitude + '&zoom=10&addressdetails=1';
        const response = await fetch(url);
        if (!response.ok) throw new Error('Location lookup failed.');
        const data = await response.json();
        const address = data.address || {};
        const areaName = address.city || address.town || address.village || address.suburb || address.district || 'Unknown Area';
        setProfileData(prev => ({ ...prev, village: areaName }));
        toast.success('Located: ' + areaName);
      } catch {
        toast.error('Failed to resolve location name');
      } finally {
        setLocating(false);
      }
    }, () => {
      toast.error('Location access denied');
      setLocating(false);
    });
  };

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) return;
      try {
        const data = await authService.getUserProfile(user.uid);
        if (data) setProfileData({
          fullName: data.fullName || '', email: data.email || '', phone: data.phone || '',
          village: data.village || '', farmSize: data.farmSize || '', irrigationType: data.irrigationType || 'Drip',
          role: data.role || 'user', createdAt: data.createdAt
        });
      } catch {
        toast.error('Failed to load profile data');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [user]);

  const handleChange = event => setProfileData({ ...profileData, [event.target.name]: event.target.value });
  const handleSubmit = async event => {
    event.preventDefault();
    setSaving(true);
    try {
      await authService.updateUserProfile(user.uid, {
        fullName: profileData.fullName, phone: profileData.phone, village: profileData.village,
        farmSize: profileData.farmSize, irrigationType: profileData.irrigationType
      });
      toast.success('Profile updated successfully!');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="profile-loading"><Loader2 className="animate-spin" size={34} /></div>;

  return (
    <div className="app-layout">
      <Sidebar isOpen={isSidebarOpen} onToggle={() => setSidebarOpen(!isSidebarOpen)} />
      <main className="app-main" style={{ marginLeft: isSidebarOpen ? '264px' : '0', transition: 'var(--transition)' }}>
        <Header onMenuClick={() => setSidebarOpen(!isSidebarOpen)} isMenuOpen={isSidebarOpen} />
        <div className="page-content profile-page">
          <header className="page-heading"><div><span className="eyebrow">ACCOUNT / PERSONAL DETAILS</span><h1>Profile</h1><p>Keep your account and farm details up to date.</p></div></header>
          <section className="profile-card">
            <div className="profile-identity">
              <div className="profile-avatar"><User size={29} /></div>
              <div><h2>{profileData.fullName || 'Your profile'}</h2><div className="profile-meta"><span><Shield size={14} /> {getRoleLabel(profileData.role)}</span><span><Calendar size={14} /> Joined {formatJoinedDate(profileData.createdAt)}</span></div></div>
            </div>
            <form className="profile-form" onSubmit={handleSubmit}>
              <div className="profile-form-grid">
                <div className="input-group"><label className="input-label" htmlFor="profile-name">Full name</label><div className="input-wrapper"><User className="input-icon" size={17} /><input id="profile-name" name="fullName" value={profileData.fullName} onChange={handleChange} className="auth-input" /></div></div>
                <div className="input-group"><label className="input-label" htmlFor="profile-email">Email address</label><div className="input-wrapper"><Mail className="input-icon" size={17} /><input id="profile-email" value={profileData.email} disabled className="auth-input" /></div></div>
                <div className="input-group"><label className="input-label" htmlFor="profile-phone">Phone number</label><div className="input-wrapper"><Phone className="input-icon" size={17} /><input id="profile-phone" name="phone" value={profileData.phone} onChange={handleChange} className="auth-input" /></div></div>
                <div className="input-group"><label className="input-label" htmlFor="profile-village">Village / location</label><div className="input-wrapper"><MapPin className="input-icon" size={17} /><input id="profile-village" name="village" value={profileData.village} onChange={handleChange} placeholder="Village name" className="auth-input" /><button type="button" className="locate-button" onClick={handleLocateMe} disabled={locating} title="Use current location">{locating ? <Loader2 size={16} className="animate-spin" /> : <MapPin size={16} />}</button></div></div>
                <div className="input-group"><label className="input-label" htmlFor="profile-size">Farm size (acres)</label><div className="input-wrapper"><Layers className="input-icon" size={17} /><input id="profile-size" name="farmSize" type="number" step="0.1" value={profileData.farmSize} onChange={handleChange} className="auth-input" /></div></div>
                <div className="input-group"><label className="input-label" htmlFor="profile-irrigation">Irrigation type</label><div className="input-wrapper"><Droplets className="input-icon" size={17} /><select id="profile-irrigation" name="irrigationType" value={profileData.irrigationType} onChange={handleChange} className="auth-input"><option value="Drip">Drip</option><option value="Sprinkler">Sprinkler</option><option value="Flood">Flood</option><option value="Manual">Manual</option></select></div></div>
              </div>
              <div className="profile-actions"><button type="submit" disabled={saving} className="submit-btn">{saving ? <Loader2 className="animate-spin" size={18} /> : <><Save size={17} /> Save profile</>}</button></div>
            </form>
          </section>
        </div>
      </main>
    </div>
  );
};
export default Profile;