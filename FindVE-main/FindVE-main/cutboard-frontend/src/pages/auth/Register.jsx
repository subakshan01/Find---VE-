import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, User, Eye, EyeOff, ArrowRight, ArrowLeft, Briefcase, Video, MapPin, DollarSign, Plus, X, CheckCircle, Phone } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../lib/api';
import Logo from '../../components/Logo';

// --- Skill options for editor ---
const SKILL_OPTIONS = [
  'Premiere Pro', 'After Effects', 'DaVinci Resolve', 'Final Cut Pro',
  'Motion Graphics', 'Color Grading', 'Sound Design', 'VFX',
  'Short-form / Reels', 'Documentary', 'Corporate Video', 'YouTube'
];

// --------------------
// Step indicator
// --------------------
const Steps = ({ current, total }) => (
  <div className="flex items-center gap-2 mb-8">
    {Array.from({ length: total }).map((_, i) => (
      <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-300 ${i < current ? 'bg-text-main' : i === current ? 'bg-text-muted' : 'bg-border-color'}`} />
    ))}
  </div>
);

// --------------------
// Client Register (single step)
// --------------------
const ClientRegister = ({ onBack }) => {
  const [form, setForm] = useState({ name: '', email: '', password: '', company: '', mobile_number: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await api.post('/auth/register', { ...form, role: 'client' });
      toast.success(response.data.message || 'Account created!');
      await api.post('/auth/send-otp', { email: form.email });
      toast.success('Check your email for the verification code.');
      navigate('/verify-otp', { state: { email: form.email } });
    } catch (error) {
      toast.error(error.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
      <button onClick={onBack} className="flex items-center gap-1.5 text-sm text-text-muted hover:text-text-main mb-6 transition-colors">
        <ArrowLeft size={14} /> Change role
      </button>
      <div className="flex items-center gap-3 mb-6 p-3 bg-surface border border-border-color rounded-lg">
        <div className="w-8 h-8 rounded-md bg-text-main flex items-center justify-center">
          <Briefcase size={14} className="text-bg" />
        </div>
        <div>
          <p className="text-sm font-semibold text-text-main">Signing up as a Client</p>
          <p className="text-xs text-text-muted">You'll post jobs and hire editors</p>
        </div>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-text-main mb-1.5">Full name</label>
          <div className="relative">
            <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
            <input type="text" placeholder="Your name" required className="input-field pl-9"
              value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-text-main mb-1.5">Email</label>
          <div className="relative">
            <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
            <input type="email" placeholder="you@example.com" required className="input-field pl-9"
              value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-text-main mb-1.5">Mobile Number</label>
          <div className="relative">
            <Phone size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
            <input type="tel" placeholder="e.g. 9999911111" required className="input-field pl-9"
              value={form.mobile_number} onChange={e => setForm({ ...form, mobile_number: e.target.value })} />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-text-main mb-1.5">Company / Channel <span className="text-text-muted font-normal">(optional)</span></label>
          <input type="text" placeholder="e.g. Acme Corp or MrBeast" className="input-field"
            value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} />
        </div>
        <div>
          <label className="block text-sm font-medium text-text-main mb-1.5">Password</label>
          <div className="relative">
            <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
            <input type={showPw ? 'text' : 'password'} placeholder="At least 6 characters" required minLength={6}
              className="input-field pl-9 pr-9" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
            <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-main transition-colors">
              {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
          </div>
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full py-2.5 mt-2">
          {loading ? 'Creating account...' : 'Create account'}
        </button>
        <p className="text-xs text-text-muted text-center">
          By signing up, you agree to our{' '}
          <Link to="/terms" className="underline hover:text-text-main">Terms</Link> and{' '}
          <Link to="/privacy" className="underline hover:text-text-main">Privacy Policy</Link>.
        </p>
      </form>
    </motion.div>
  );
};

// --------------------
// Editor Register — Step 1: account
// --------------------
const EditorStep1 = ({ data, onChange, onNext }) => {
  const [showPw, setShowPw] = useState(false);
  const handleSubmit = (e) => { e.preventDefault(); onNext(); };
  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
      <div className="flex items-center gap-3 mb-6 p-3 bg-surface border border-border-color rounded-lg">
        <div className="w-8 h-8 rounded-md bg-text-main flex items-center justify-center">
          <Video size={14} className="text-bg" />
        </div>
        <div>
          <p className="text-sm font-semibold text-text-main">Signing up as an Editor</p>
          <p className="text-xs text-text-muted">You'll apply to jobs and get hired</p>
        </div>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-text-main mb-1.5">Full name</label>
          <div className="relative">
            <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
            <input type="text" placeholder="Your name" required className="input-field pl-9"
              value={data.name} onChange={e => onChange('name', e.target.value)} />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-text-main mb-1.5">Email</label>
          <div className="relative">
            <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
            <input type="email" placeholder="you@example.com" required className="input-field pl-9"
              value={data.email} onChange={e => onChange('email', e.target.value)} />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-text-main mb-1.5">Mobile Number</label>
          <div className="relative">
            <Phone size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
            <input type="tel" placeholder="e.g. 8888811111" required className="input-field pl-9"
              value={data.mobile_number} onChange={e => onChange('mobile_number', e.target.value)} />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-text-main mb-1.5">Password</label>
          <div className="relative">
            <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
            <input type={showPw ? 'text' : 'password'} placeholder="At least 6 characters" required minLength={6}
              className="input-field pl-9 pr-9" value={data.password} onChange={e => onChange('password', e.target.value)} />
            <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-main transition-colors">
              {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
          </div>
        </div>
        <button type="submit" className="btn-primary w-full py-2.5 group">
          Continue <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
        </button>
      </form>
    </motion.div>
  );
};

// --------------------
// Editor Register — Step 2: profile basics
// --------------------
const EditorStep2 = ({ data, onChange, onNext, onBack }) => {
  const [selectedSkills, setSelectedSkills] = useState([]);
  const toggleSkill = (skill) => {
    setSelectedSkills(prev => prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill]);
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    if (selectedSkills.length === 0) { toast.error('Pick at least one skill'); return; }
    onChange('skills', selectedSkills);
    onNext();
  };
  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
      <button onClick={onBack} className="flex items-center gap-1.5 text-sm text-text-muted hover:text-text-main mb-5 transition-colors">
        <ArrowLeft size={14} /> Back
      </button>
      <p className="text-sm text-text-muted mb-4">Tell clients what you do. This is the first thing they see.</p>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-text-main mb-2">Your skills <span className="text-text-muted font-normal text-xs">(select all that apply)</span></label>
          <div className="flex flex-wrap gap-2">
            {SKILL_OPTIONS.map(skill => (
              <button key={skill} type="button" onClick={() => toggleSkill(skill)}
                className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                  selectedSkills.includes(skill)
                    ? 'border-text-main bg-surface text-text-main font-medium'
                    : 'border-border-color text-text-muted hover:border-text-muted'
                }`}>
                {skill}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-text-main mb-1.5">Hourly rate (USD)</label>
            <div className="relative">
              <DollarSign size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
              <input type="number" placeholder="e.g. 45" required min="5" className="input-field pl-8"
                value={data.hourly_rate} onChange={e => onChange('hourly_rate', e.target.value)} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-text-main mb-1.5">Location</label>
            <div className="relative">
              <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
              <input type="text" placeholder="City, Country" className="input-field pl-8"
                value={data.location} onChange={e => onChange('location', e.target.value)} />
            </div>
          </div>
        </div>
        <button type="submit" className="btn-primary w-full py-2.5 group">
          Continue <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
        </button>
      </form>
    </motion.div>
  );
};

// --------------------
// Editor Register — Step 3: bio + portfolio
// --------------------
const EditorStep3 = ({ data, onChange, onSubmit, onBack, loading }) => {
  const [links, setLinks] = useState(['']);
  const addLink = () => setLinks([...links, '']);
  const updateLink = (i, val) => {
    const updated = [...links]; updated[i] = val; setLinks(updated);
    onChange('portfolio_links', updated.filter(Boolean));
  };
  const removeLink = (i) => {
    const updated = links.filter((_, idx) => idx !== i); setLinks(updated.length ? updated : ['']);
    onChange('portfolio_links', updated.filter(Boolean));
  };

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
      <button onClick={onBack} className="flex items-center gap-1.5 text-sm text-text-muted hover:text-text-main mb-5 transition-colors">
        <ArrowLeft size={14} /> Back
      </button>
      <p className="text-sm text-text-muted mb-4">Almost done. A good bio and real portfolio links make all the difference.</p>
      <div className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-text-main mb-1.5">Bio <span className="text-text-muted font-normal text-xs">(2–3 sentences)</span></label>
          <textarea rows={4} placeholder="Tell clients what kind of editor you are, what software you use, and what projects you love working on..."
            className="input-field resize-none" value={data.bio} onChange={e => onChange('bio', e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium text-text-main mb-2">Portfolio links <span className="text-text-muted font-normal text-xs">(YouTube or Vimeo)</span></label>
          <div className="space-y-2">
            {links.map((link, i) => (
              <div key={i} className="flex gap-2">
                <input type="url" placeholder="https://youtube.com/watch?v=..." className="input-field flex-1"
                  value={link} onChange={e => updateLink(i, e.target.value)} />
                {links.length > 1 && (
                  <button type="button" onClick={() => removeLink(i)} className="text-text-muted hover:text-red-500 transition-colors p-2">
                    <X size={14} />
                  </button>
                )}
              </div>
            ))}
          </div>
          {links.length < 5 && (
            <button type="button" onClick={addLink} className="mt-2 text-xs text-text-muted hover:text-text-main flex items-center gap-1 transition-colors">
              <Plus size={12} /> Add another link
            </button>
          )}
        </div>
        <button onClick={onSubmit} disabled={loading} className="btn-primary w-full py-2.5">
          {loading ? 'Creating your profile...' : (
            <><CheckCircle size={14} /> Create Editor Profile</>
          )}
        </button>
        <p className="text-xs text-text-muted text-center">
          By signing up, you agree to our{' '}
          <Link to="/terms" className="underline hover:text-text-main">Terms</Link> and{' '}
          <Link to="/privacy" className="underline hover:text-text-main">Privacy Policy</Link>.
        </p>
      </div>
    </motion.div>
  );
};

// --------------------
// Role Selection
// --------------------
const RoleSelection = ({ onSelect }) => (
  <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
    <p className="text-sm text-text-muted mb-6">I'm joining FindVE as a...</p>
    <div className="space-y-3">
      <button onClick={() => onSelect('client')}
        className="w-full flex items-center gap-4 p-4 rounded-xl border border-border-color hover:border-text-main/40 hover:bg-surface transition-all group text-left">
        <div className="w-10 h-10 rounded-lg border border-border-color group-hover:border-text-main/30 flex items-center justify-center transition-colors">
          <Briefcase size={18} className="text-text-muted group-hover:text-text-main transition-colors" />
        </div>
        <div>
          <p className="font-semibold text-text-main text-sm">Client</p>
          <p className="text-xs text-text-muted mt-0.5">I need to hire a video editor for my project</p>
        </div>
        <ArrowRight size={14} className="ml-auto text-text-muted group-hover:text-text-main group-hover:translate-x-0.5 transition-all" />
      </button>

      <button onClick={() => onSelect('editor')}
        className="w-full flex items-center gap-4 p-4 rounded-xl border border-border-color hover:border-text-main/40 hover:bg-surface transition-all group text-left">
        <div className="w-10 h-10 rounded-lg border border-border-color group-hover:border-text-main/30 flex items-center justify-center transition-colors">
          <Video size={18} className="text-text-muted group-hover:text-text-main transition-colors" />
        </div>
        <div>
          <p className="font-semibold text-text-main text-sm">Video Editor</p>
          <p className="text-xs text-text-muted mt-0.5">I want to find clients and grow my editing career</p>
        </div>
        <ArrowRight size={14} className="ml-auto text-text-muted group-hover:text-text-main group-hover:translate-x-0.5 transition-all" />
      </button>
    </div>
  </motion.div>
);

// --------------------
// Main Register Component
// --------------------
const Register = () => {
  const [role, setRole] = useState(null);
  const [editorStep, setEditorStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const [editorData, setEditorData] = useState({
    name: '', email: '', password: '', bio: '',
    skills: [], hourly_rate: '', location: '', portfolio_links: [],
    mobile_number: ''
  });
  const updateEditor = (key, val) => setEditorData(prev => ({ ...prev, [key]: val }));

  const EDITOR_STEPS = 3;

  const handleEditorSubmit = async () => {
    setLoading(true);
    try {
      const response = await api.post('/auth/register', { ...editorData, role: 'editor' });
      toast.success(response.data.message || 'Account created!');
      
      // Send OTP
      await api.post('/auth/send-otp', { email: editorData.email });
      toast.success('Check your email for the verification code.');
      navigate('/verify-otp', { state: { email: editorData.email } });
    } catch (error) {
      toast.error(error.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-sm"
      >
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 mb-8">
          <Logo size={28} />
          <span className="font-bold text-text-main tracking-tight leading-none mt-0.5">FindVE</span>
        </Link>

        <h1 className="text-2xl font-bold text-text-main mb-1">Create your account</h1>
        <p className="text-sm text-text-muted mb-7">
          {!role ? 'Who are you joining as?' : role === 'client' ? 'Set up your client account.' : `Step ${editorStep + 1} of ${EDITOR_STEPS}`}
        </p>

        {/* Editor steps indicator */}
        {role === 'editor' && <Steps current={editorStep} total={EDITOR_STEPS} />}

        <AnimatePresence mode="wait">
          {!role && (
            <RoleSelection key="role" onSelect={setRole} />
          )}
          {role === 'client' && (
            <ClientRegister key="client" onBack={() => setRole(null)} />
          )}
          {role === 'editor' && editorStep === 0 && (
            <EditorStep1 key="es1" data={editorData} onChange={updateEditor} onNext={() => setEditorStep(1)} onBack={() => setRole(null)} />
          )}
          {role === 'editor' && editorStep === 1 && (
            <EditorStep2 key="es2" data={editorData} onChange={updateEditor} onNext={() => setEditorStep(2)} onBack={() => setEditorStep(0)} />
          )}
          {role === 'editor' && editorStep === 2 && (
            <EditorStep3 key="es3" data={editorData} onChange={updateEditor} onSubmit={handleEditorSubmit} onBack={() => setEditorStep(1)} loading={loading} />
          )}
        </AnimatePresence>

        <p className="text-center text-sm text-text-muted mt-8">
          Already have an account?{' '}
          <Link to="/login" className="text-text-main font-medium hover:underline underline-offset-2">
            Log in
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Register;
