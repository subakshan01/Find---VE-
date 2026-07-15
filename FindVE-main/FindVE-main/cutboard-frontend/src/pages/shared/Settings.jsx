import { useState, useEffect, useRef } from 'react';
import { User, Palette, Shield, Key, Lock, AlertTriangle, CheckCircle, Save, Camera } from 'lucide-react';
import useAuthStore from '../../store/useAuthStore';
import useThemeStore from '../../store/useThemeStore';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import { e2ee } from '../../lib/e2ee';
import CropModal from '../../components/CropModal';

const getInitials = (name) => name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?';

const Settings = () => {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState('profile');

  return (
    <div className="max-w-6xl mx-auto flex flex-col md:flex-row gap-8 items-start">
      
      {/* Sidebar Tabs */}
      <div className="w-full md:w-64 flex flex-col gap-2 shrink-0">
        <h1 className="text-2xl font-bold px-3 mb-4">Settings</h1>
        <button 
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-sm ${activeTab === 'profile' ? 'bg-text-main text-bg shadow-md' : 'text-text-muted hover:bg-surface'}`}
        >
          <User size={18} /> Profile
        </button>
        <button 
          onClick={() => setActiveTab('appearance')}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-sm ${activeTab === 'appearance' ? 'bg-text-main text-bg shadow-md' : 'text-text-muted hover:bg-surface'}`}
        >
          <Palette size={18} /> Appearance
        </button>
      </div>

      {/* Content Area */}
      <div className="flex-1 w-full min-w-0">
        {activeTab === 'profile' && <ProfileTab user={user} />}
        {activeTab === 'appearance' && <AppearanceTab />}
      </div>
    </div>
  );
};

// ─── Profile Tab ─────────────────────────────────────────────────────────────
const ProfileTab = ({ user }) => {
  const { updateUser } = useAuthStore();
  const [profile, setProfile] = useState({ name: '', bio: '', hourly_rate: '', skills: [], avatar_url: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showCropModal, setShowCropModal] = useState(false);
  const [imageToCrop, setImageToCrop] = useState(null);
  const [cooldownDays, setCooldownDays] = useState(0);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get(`/profiles/${user.id}`);
        if (res.data?.profile) {
          setProfile(prev => ({
            ...prev,
            name: res.data.profile.name,
            avatar_url: res.data.profile.avatar_url,
            last_sensitive_update: res.data.profile.last_sensitive_update,
            bio: res.data.profile.bio || '',
            hourly_rate: res.data.profile.hourly_rate || '',
            skills: res.data.profile.skills || []
          }));

          updateUser({ name: res.data.profile.name, avatar_url: res.data.profile.avatar_url });

          if (res.data.profile.last_sensitive_update) {
            const lastUpdateDate = new Date(res.data.profile.last_sensitive_update);
            const now = new Date();
            const diffTime = now - lastUpdateDate;
            const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)); 
            if (diffDays >= 0 && diffDays < 14) {
              setCooldownDays(14 - diffDays);
            } else {
              setCooldownDays(0);
            }
          }
        }
      } catch (err) {
        console.error('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [user.id, updateUser]);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.addEventListener('load', () => {
        setImageToCrop(reader.result);
        setShowCropModal(true);
      });
      reader.readAsDataURL(file);
      e.target.value = null; // reset
    }
  };

  const handleCropComplete = (croppedImageBase64) => {
    setProfile(prev => ({ ...prev, avatar_url: croppedImageBase64 }));
    setShowCropModal(false);
    setImageToCrop(null);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.post('/profiles/me', profile);
      if (res.data?.profile) {
        updateUser({ name: res.data.profile.name, avatar_url: res.data.profile.avatar_url });
        if (res.data.profile.last_sensitive_update) {
          const lastUpdateDate = new Date(res.data.profile.last_sensitive_update);
          const now = new Date();
          const diffTime = now - lastUpdateDate;
          const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)); 
          if (diffDays >= 0 && diffDays < 14) {
            setCooldownDays(14 - diffDays);
          } else {
            setCooldownDays(0);
          }
        }
      }
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error('Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-text-muted">Loading profile...</div>;

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="text-xl font-bold">Profile Information</h2>
        <p className="text-sm text-text-muted mt-1">Update your personal details and how others see you on the platform.</p>
      </div>

      {cooldownDays > 0 && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 text-sm flex items-start gap-3">
          <AlertTriangle size={18} className="shrink-0 mt-0.5" />
          <p>
            <strong>Cooldown Active:</strong> You can only update your name and profile picture once every 14 days. 
            You can change them again in {cooldownDays} day{cooldownDays !== 1 ? 's' : ''}. Other fields can be updated anytime.
          </p>
        </div>
      )}

      <form onSubmit={handleSave} className="glass-card p-6 space-y-5">
        <div className="flex items-center gap-4 mb-4">
          <div 
            className={`relative group ${cooldownDays > 0 ? 'cursor-not-allowed opacity-80' : 'cursor-pointer'}`} 
            onClick={() => cooldownDays === 0 && fileInputRef.current?.click()}
          >
            {profile.avatar_url ? (
              <img src={profile.avatar_url} alt="Profile" className="w-16 h-16 rounded-xl object-cover flex-shrink-0 border border-border-color" />
            ) : (
              <div className="w-16 h-16 rounded-xl bg-text-main flex items-center justify-center text-bg font-bold text-xl flex-shrink-0">
                {getInitials(profile.name)}
              </div>
            )}
            {cooldownDays === 0 && (
              <div className="absolute inset-0 bg-black/40 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Camera size={20} className="text-white" />
              </div>
            )}
            <input type="file" accept="image/*" disabled={cooldownDays > 0} ref={fileInputRef} onChange={handleFileChange} className="hidden" />
          </div>
          <div>
            <p className="text-sm font-medium text-text-main">Profile Picture</p>
            <p className="text-xs text-text-muted">Click to update your avatar</p>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5">Full Name</label>
          <input 
            type="text" 
            required
            disabled={cooldownDays > 0}
            value={profile.name}
            onChange={(e) => setProfile({...profile, name: e.target.value})}
            className="input-field disabled:opacity-60 disabled:cursor-not-allowed" 
            placeholder="e.g. Alex Rivera" 
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5">Bio</label>
          <textarea 
            rows="4" 
            value={profile.bio}
            onChange={(e) => setProfile({...profile, bio: e.target.value})}
            className="input-field resize-none" 
            placeholder="Tell clients about your experience..." 
          />
        </div>
        {user.role === 'editor' && (
          <div>
            <label className="block text-sm font-medium mb-1.5">Hourly Rate ($)</label>
            <input 
              type="number" 
              value={profile.hourly_rate}
              onChange={(e) => setProfile({...profile, hourly_rate: e.target.value})}
              className="input-field" 
              placeholder="e.g. 45" 
            />
          </div>
        )}
        <div className="pt-4 border-t border-border-color flex justify-end">
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </form>
      
      {showCropModal && imageToCrop && (
        <CropModal
          imageSrc={imageToCrop}
          onCropComplete={handleCropComplete}
          onCancel={() => { setShowCropModal(false); setImageToCrop(null); }}
        />
      )}
    </div>
  );
};

// ─── Appearance Tab ──────────────────────────────────────────────────────────
const AppearanceTab = () => {
  const { theme, color, scale, radius, setTheme, setColor, setScale, setRadius, resetToDefaults } = useThemeStore();

  const themes = [
    { id: 'light', label: 'Light' },
    { id: 'dark', label: 'Dark' },
    { id: 'system', label: 'System' }
  ];

  const colors = [
    { id: 'indigo', hex: '#4f46e5', label: 'Indigo' },
    { id: 'emerald', hex: '#10b981', label: 'Emerald' },
    { id: 'rose', hex: '#e11d48', label: 'Rose' },
    { id: 'amber', hex: '#d97706', label: 'Amber' },
    { id: 'violet', hex: '#7c3aed', label: 'Violet' },
    { id: 'sky', hex: '#0284c7', label: 'Sky' }
  ];

  const scales = [
    { id: 'compact', label: 'Compact' },
    { id: 'standard', label: 'Standard' },
    { id: 'large', label: 'Large' }
  ];

  const radii = [
    { id: 'sharp', label: 'Sharp' },
    { id: 'rounded', label: 'Rounded' },
    { id: 'pill', label: 'Pill' }
  ];

  return (
    <div className="space-y-8 max-w-2xl">
      <div>
        <h2 className="text-xl font-bold flex justify-between items-center">
          Appearance
          <button onClick={resetToDefaults} className="text-sm font-medium text-text-muted hover:text-text-main transition-colors">
            Reset to defaults
          </button>
        </h2>
        <p className="text-sm text-text-muted mt-1">Customize the interface to match your preference.</p>
      </div>

      {/* Theme Mode */}
      <div className="space-y-3">
        <label className="section-label">Theme Mode</label>
        <div className="flex gap-3">
          {themes.map(t => (
            <button
              key={t.id}
              onClick={() => setTheme(t.id)}
              className={`flex-1 py-3 px-4 rounded-xl border font-medium text-sm transition-all ${theme === t.id ? 'border-primary bg-primary/10 text-primary' : 'border-border-color bg-surface text-text-muted hover:border-text-muted'}`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Accent Color */}
      <div className="space-y-3">
        <label className="section-label">Accent Color</label>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
          {colors.map(c => (
            <button
              key={c.id}
              onClick={() => setColor(c.id)}
              className={`group flex flex-col items-center gap-2 p-2 rounded-xl border transition-all ${color === c.id ? 'border-primary bg-primary/5' : 'border-transparent hover:bg-surface'}`}
            >
              <div 
                className="w-8 h-8 rounded-full shadow-sm group-hover:scale-110 transition-transform" 
                style={{ backgroundColor: c.hex }}
              />
              <span className={`text-xs font-medium ${color === c.id ? 'text-primary' : 'text-text-muted'}`}>{c.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* UI Scale */}
      <div className="space-y-3">
        <label className="section-label">Interface Scale</label>
        <div className="flex gap-3">
          {scales.map(s => (
            <button
              key={s.id}
              onClick={() => setScale(s.id)}
              className={`flex-1 py-3 px-4 rounded-xl border font-medium text-sm transition-all ${scale === s.id ? 'border-primary bg-primary/10 text-primary' : 'border-border-color bg-surface text-text-muted hover:border-text-muted'}`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Border Radius */}
      <div className="space-y-3">
        <label className="section-label">Corners</label>
        <div className="flex gap-3">
          {radii.map(r => (
            <button
              key={r.id}
              onClick={() => setRadius(r.id)}
              className={`flex-1 py-3 px-4 border font-medium text-sm transition-all ${
                r.id === 'sharp' ? 'rounded-none' : r.id === 'rounded' ? 'rounded-xl' : 'rounded-full'
              } ${radius === r.id ? 'border-primary bg-primary/10 text-primary' : 'border-border-color bg-surface text-text-muted hover:border-text-muted'}`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

    </div>
  );
};



export default Settings;
