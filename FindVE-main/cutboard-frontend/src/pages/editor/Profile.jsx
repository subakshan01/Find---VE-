import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { DollarSign, CheckCircle, Plus, X, MapPin, Clock, ToggleLeft, ToggleRight, Camera, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../lib/api';
import useAuthStore from '../../store/useAuthStore';
import Loader from '../../components/Loader';
import CropModal from '../../components/CropModal';

const SKILL_OPTIONS = [
  'Premiere Pro', 'After Effects', 'DaVinci Resolve', 'Final Cut Pro',
  'Motion Graphics', 'Color Grading', 'Sound Design', 'VFX',
];

const PREFERRED_TYPES = [
  'Short-form / Reels', 'Documentary', 'Corporate Video', 'YouTube',
  'Wedding Video', 'Music Video', 'Animation', 'Podcast Video', 'Gaming', 'Vlog'
];

const RESPONSE_TIMES = ['Within a few hours', 'Within 24 hours', 'Within 2 days', 'Within a week'];

const getInitials = (name) => name?.split(' ').map(n => n[0]).join('').toUpperCase() || '?';

const EditorProfile = () => {
  const { user, updateUser } = useAuthStore();
  const [profile, setProfile] = useState({
    name: user?.name || '',
    bio: '',
    skills: [],
    hourly_rate: '',
    location: '',
    response_time: 'Within 24 hours',
    tagline: '',
    available: true,
    experience_years: '',
    portfolio_links: [''],
    social_links: [''],
    preferred_types: [],
    avatar_url: ''
  });
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [saved, setSaved] = useState(false);
  const [showCropModal, setShowCropModal] = useState(false);
  const [imageToCrop, setImageToCrop] = useState(null);
  const [cooldownDays, setCooldownDays] = useState(0);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get(`/profiles/${user.id}`);
        if (response.data) {
          const d = response.data;
          setProfile({
            name: d.name || user?.name || '',
            bio: d.bio || '',
            skills: d.skills || [],
            hourly_rate: d.hourly_rate || '',
            location: d.location || '',
            response_time: d.response_time || 'Within 24 hours',
            tagline: d.tagline || '',
            available: d.available !== false,
            experience_years: d.experience_years || '',
            portfolio_links: d.portfolio_links?.length ? d.portfolio_links : [''],
            social_links: d.social_links?.length ? d.social_links : [''],
            preferred_types: d.preferred_types || [],
            avatar_url: d.avatar_url || ''
          });

          // Sync global auth store
          if (d.name || d.avatar_url) {
            updateUser({ name: d.name || user?.name, avatar_url: d.avatar_url || null });
          }

          if (d.last_sensitive_update) {
            const lastUpdateDate = new Date(d.last_sensitive_update);
            const now = new Date();
            const diffTime = now - lastUpdateDate;
            const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)); 
            if (diffDays >= 0 && diffDays < 14) {
              setCooldownDays(14 - diffDays);
            }
          }
        }
      } catch {
        // Profile doesn't exist yet — use defaults
      } finally {
        setFetching(false);
      }
    };
    if (user?.id) fetchProfile();
  }, [user?.id]);

  const toggleSkill = (skill) => {
    setProfile(prev => ({
      ...prev,
      skills: prev.skills.includes(skill)
        ? prev.skills.filter(s => s !== skill)
        : [...prev.skills, skill]
    }));
  };

  const togglePreferredType = (type) => {
    setProfile(prev => ({
      ...prev,
      preferred_types: prev.preferred_types.includes(type)
        ? prev.preferred_types.filter(t => t !== type)
        : [...prev.preferred_types, type]
    }));
  };

  const updateLink = (i, val) => {
    const updated = [...profile.portfolio_links];
    updated[i] = val;
    setProfile(prev => ({ ...prev, portfolio_links: updated }));
  };
  const addLink = () => setProfile(prev => ({ ...prev, portfolio_links: [...prev.portfolio_links, ''] }));
  const removeLink = (i) => {
    const updated = profile.portfolio_links.filter((_, idx) => i !== idx);
    setProfile(prev => ({ ...prev, portfolio_links: updated.length ? updated : [''] }));
  };

  const updateSocial = (i, val) => {
    const updated = [...profile.social_links];
    updated[i] = val;
    setProfile(prev => ({ ...prev, social_links: updated }));
  };
  const addSocial = () => setProfile(prev => ({ ...prev, social_links: [...prev.social_links, ''] }));
  const removeSocial = (i) => {
    const updated = profile.social_links.filter((_, idx) => i !== idx);
    setProfile(prev => ({ ...prev, social_links: updated.length ? updated : [''] }));
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.addEventListener('load', () => {
        setImageToCrop(reader.result);
        setShowCropModal(true);
      });
      reader.readAsDataURL(file);
      e.target.value = null; // reset to allow same file selection again
    }
  };

  const handleCropComplete = (croppedImageBase64) => {
    setProfile(prev => ({ ...prev, avatar_url: croppedImageBase64 }));
    setShowCropModal(false);
    setImageToCrop(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (profile.skills.length === 0) { toast.error('Select at least one skill'); return; }
    setLoading(true);

    const formattedData = {
      ...profile,
      experience_years: profile.experience_years ? parseInt(profile.experience_years, 10) : null,
      portfolio_links: profile.portfolio_links.filter(Boolean),
      social_links: profile.social_links.filter(Boolean)
    };

    try {
      await api.post('/profiles/me', formattedData);
      setSaved(true);
      toast.success('Profile saved!');
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to save profile');
    } finally {
      setLoading(false);
    }
  };

  // Profile completeness
  const fields = [profile.bio, profile.skills.length > 0, profile.hourly_rate, profile.portfolio_links.filter(Boolean).length > 0, profile.tagline, profile.location];
  const completeness = Math.round((fields.filter(Boolean).length / fields.length) * 100);

  if (fetching) return <Loader text="Loading your profile..." />;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-text-main mb-1">Your Profile</h1>
        <p className="text-sm text-text-muted">This is what clients see when you apply to their jobs.</p>
      </div>

      {cooldownDays > 0 && (
        <div className="mb-6 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 text-sm flex items-start gap-3">
          <AlertCircle size={18} className="shrink-0 mt-0.5" />
          <p>
            <strong>Cooldown Active:</strong> You can only update your name and profile picture once every 14 days. 
            You can change them again in {cooldownDays} day{cooldownDays !== 1 ? 's' : ''}. Other fields can be updated anytime.
          </p>
        </div>
      )}

      {/* Completeness */}
      <div className="glass-card p-4 mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-text-main">Profile completeness</span>
          <span className="text-sm font-bold text-text-main">{completeness}%</span>
        </div>
        <div className="h-1.5 bg-surface rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${completeness}%` }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="h-full bg-text-main rounded-full"
          />
        </div>
        {completeness < 100 && (
          <p className="text-xs text-text-muted mt-2">
            {completeness < 50 ? 'Complete your profile to start getting hired.' : 'Almost there — fill in the remaining fields.'}
          </p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Avatar + Name + Availability */}
        <div className="glass-card p-5">
          <h2 className="text-sm font-semibold text-text-main mb-4">Basic Info</h2>
          <div className="flex items-center gap-4 mb-4">
            <div 
              className={`relative group ${cooldownDays > 0 ? 'cursor-not-allowed opacity-80' : 'cursor-pointer'}`} 
              onClick={() => cooldownDays === 0 && fileInputRef.current?.click()}
            >
              {profile.avatar_url ? (
                <img src={profile.avatar_url} alt="Profile" className="w-14 h-14 rounded-xl object-cover flex-shrink-0 border border-border-color" />
              ) : (
                <div className="w-14 h-14 rounded-xl bg-text-main flex items-center justify-center text-bg font-bold text-lg flex-shrink-0">
                  {getInitials(profile.name)}
                </div>
              )}
              {cooldownDays === 0 && (
                <div className="absolute inset-0 bg-black/40 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Camera size={18} className="text-white" />
                </div>
              )}
              <input type="file" accept="image/*" disabled={cooldownDays > 0} ref={fileInputRef} onChange={handleFileChange} className="hidden" />
            </div>
            <div className="flex-1 min-w-0">
              <input
                type="text"
                placeholder="Display name"
                required
                disabled={cooldownDays > 0}
                className="input-field font-medium disabled:opacity-60 disabled:cursor-not-allowed"
                value={profile.name}
                onChange={e => setProfile(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-text-muted mb-1.5">Tagline</label>
              <input type="text" placeholder="e.g. YouTube & doc specialist" className="input-field text-sm"
                value={profile.tagline} onChange={e => setProfile(prev => ({ ...prev, tagline: e.target.value }))} />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-muted mb-1.5">Location</label>
              <div className="relative">
                <MapPin size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
                <input type="text" placeholder="City, Country" className="input-field pl-8 text-sm"
                  value={profile.location} onChange={e => setProfile(prev => ({ ...prev, location: e.target.value }))} />
              </div>
            </div>
          </div>
          {/* Availability toggle */}
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-border-color">
            <div>
              <p className="text-sm font-medium text-text-main">Available for new projects</p>
              <p className="text-xs text-text-muted">Clients can see your availability status</p>
            </div>
            <button type="button" onClick={() => setProfile(prev => ({ ...prev, available: !prev.available }))}
              className={`transition-colors ${profile.available ? 'text-text-main' : 'text-text-muted'}`}>
              {profile.available ? <ToggleRight size={28} /> : <ToggleLeft size={28} />}
            </button>
          </div>
        </div>

        {/* Bio */}
        <div className="glass-card p-5">
          <h2 className="text-sm font-semibold text-text-main mb-3">About you</h2>
          <textarea
            rows={4}
            placeholder="Describe your experience, editing style, and what kinds of projects you love. Be honest and specific — generic bios get ignored."
            className="input-field resize-none text-sm"
            value={profile.bio}
            onChange={e => setProfile(prev => ({ ...prev, bio: e.target.value }))}
          />
          <p className="text-xs text-text-muted mt-1.5">{profile.bio.length} characters · aim for 100–300</p>
        </div>

        {/* Skills & Types */}
        <div className="glass-card p-5">
          <h2 className="text-sm font-semibold text-text-main mb-3">Software & Skills</h2>
          <div className="flex flex-wrap gap-2 mb-6">
            {SKILL_OPTIONS.map(skill => (
              <button key={skill} type="button" onClick={() => toggleSkill(skill)}
                className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                  profile.skills.includes(skill)
                    ? 'border-text-main bg-surface text-text-main font-medium'
                    : 'border-border-color text-text-muted hover:border-text-muted'
                }`}>
                {skill}
              </button>
            ))}
          </div>

          <h2 className="text-sm font-semibold text-text-main mb-3">Preferred Video Types</h2>
          <div className="flex flex-wrap gap-2">
            {PREFERRED_TYPES.map(type => (
              <button key={type} type="button" onClick={() => togglePreferredType(type)}
                className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                  profile.preferred_types.includes(type)
                    ? 'border-primary bg-primary/10 text-primary font-medium'
                    : 'border-border-color text-text-muted hover:border-text-muted'
                }`}>
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* Rate + Response */}
        <div className="glass-card p-5">
          <h2 className="text-sm font-semibold text-text-main mb-4">Rate & Availability</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-text-muted mb-1.5">Hourly rate (USD)</label>
              <div className="relative">
                <DollarSign size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
                <input type="number" min="5" placeholder="45" required className="input-field pl-8 text-sm"
                  value={profile.hourly_rate} onChange={e => setProfile(prev => ({ ...prev, hourly_rate: e.target.value }))} />
              </div>
              <p className="text-xs text-text-muted mt-1">Your typical starting rate</p>
            </div>
            <div>
              <label className="block text-xs font-medium text-text-muted mb-1.5">Response time</label>
              <div className="relative">
                <Clock size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
                <select className="input-field pl-8 text-sm appearance-none"
                  value={profile.response_time} onChange={e => setProfile(prev => ({ ...prev, response_time: e.target.value }))}>
                  {RESPONSE_TIMES.map(rt => <option key={rt} value={rt}>{rt}</option>)}
                </select>
              </div>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-border-color">
            <label className="block text-xs font-medium text-text-muted mb-1.5">Years of Experience</label>
            <input type="number" min="0" max="50" placeholder="e.g. 5" className="input-field text-sm w-full sm:w-1/2"
              value={profile.experience_years} onChange={e => setProfile(prev => ({ ...prev, experience_years: e.target.value }))} />
            <p className="text-xs text-text-muted mt-1">Helps clients understand your seniority level.</p>
          </div>
        </div>

        {/* Portfolio */}
        <div className="glass-card p-5">
          <h2 className="text-sm font-semibold text-text-main mb-1">Portfolio Links</h2>
          <p className="text-xs text-text-muted mb-4">YouTube or Vimeo links only. These appear on your public profile as video embeds.</p>
          <div className="space-y-2">
            {profile.portfolio_links.map((link, i) => (
              <div key={i} className="flex gap-2">
                <input type="url" placeholder={`https://youtube.com/watch?v=... (link ${i + 1})`}
                  className="input-field flex-1 text-sm"
                  value={link} onChange={e => updateLink(i, e.target.value)} />
                {profile.portfolio_links.length > 1 && (
                  <button type="button" onClick={() => removeLink(i)} className="text-text-muted hover:text-red-500 transition-colors p-2 flex-shrink-0">
                    <X size={14} />
                  </button>
                )}
              </div>
            ))}
          </div>
          {profile.portfolio_links.length < 8 && (
            <button type="button" onClick={addLink} className="mt-2 text-xs text-text-muted hover:text-text-main flex items-center gap-1.5 transition-colors">
              <Plus size={12} /> Add another link
            </button>
          )}
        </div>

        {/* Social Links */}
        <div className="glass-card p-5">
          <h2 className="text-sm font-semibold text-text-main mb-1">Social & Professional Links</h2>
          <p className="text-xs text-text-muted mb-4">LinkedIn, Twitter, Instagram, or personal website.</p>
          <div className="space-y-2">
            {profile.social_links.map((link, i) => (
              <div key={i} className="flex gap-2">
                <input type="url" placeholder={`https://linkedin.com/in/... (link ${i + 1})`}
                  className="input-field flex-1 text-sm"
                  value={link} onChange={e => updateSocial(i, e.target.value)} />
                {profile.social_links.length > 1 && (
                  <button type="button" onClick={() => removeSocial(i)} className="text-text-muted hover:text-red-500 transition-colors p-2 flex-shrink-0">
                    <X size={14} />
                  </button>
                )}
              </div>
            ))}
          </div>
          {profile.social_links.length < 5 && (
            <button type="button" onClick={addSocial} className="mt-2 text-xs text-text-muted hover:text-text-main flex items-center gap-1.5 transition-colors">
              <Plus size={12} /> Add another social link
            </button>
          )}
        </div>

        {/* Save */}
        <button type="submit" disabled={loading} className="btn-primary w-full py-2.5 flex items-center justify-center gap-2">
          {loading ? 'Saving...' : saved ? <><CheckCircle size={15} /> Saved!</> : <><CheckCircle size={15} /> Save Profile</>}
        </button>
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

export default EditorProfile;
