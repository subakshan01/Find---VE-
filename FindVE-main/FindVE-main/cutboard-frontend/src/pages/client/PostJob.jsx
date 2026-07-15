import { useState } from 'react';
import { motion } from 'framer-motion';
import { Video, DollarSign, Calendar, FileText, ChevronDown } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../lib/api';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../../store/useAuthStore';

const VIDEO_TYPES = ['YouTube Video', 'Short / Reel / TikTok', 'Corporate / Commercial', 'Wedding', 'Documentary', 'Music Video', 'Podcast Video', 'Other'];
const SOFTWARE_OPTIONS = ['Any Software', 'Premiere Pro', 'After Effects', 'DaVinci Resolve', 'Final Cut Pro', 'CapCut'];
const REVISION_OPTIONS = ['1 revision', '2 revisions', '3 revisions', 'Unlimited revisions'];

const PostJob = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    video_type: 'YouTube Video',
    budget_min: '',
    budget_max: '',
    deadline: '',
    required_software: 'Any Software',
    revisions: '3 revisions',
    requirements: ''
  });
  const [loading, setLoading] = useState(false);
  const [showUpiModal, setShowUpiModal] = useState(false);
  const [utr, setUtr] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (parseInt(formData.budget_min) >= parseInt(formData.budget_max)) {
      toast.error('Budget max must be higher than min');
      return;
    }
    setLoading(true);
    try {
      await api.post('/jobs', formData);
      toast.success('Job posted! Editors will start applying shortly.');
      navigate('/client/dashboard');
    } catch (error) {
      if (error.response?.status === 402) {
        setShowUpiModal(true);
      } else {
        toast.error(error.response?.data?.error || 'Failed to post job');
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentSubmit = async () => {
    if (utr.length !== 12) {
      toast.error('Please enter a valid 12-digit UTR.');
      return;
    }
    setLoading(true);
    try {
      await api.post('/jobs', { ...formData, transaction_id: utr });
      toast.success('Payment submitted & Job posted! It is pending verification.');
      setShowUpiModal(false);
      navigate('/client/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to verify payment or post job');
    } finally {
      setLoading(false);
    }
  };

  const Select = ({ name, options, label }) => (
    <div>
      <label className="block text-sm font-medium text-text-main mb-1.5">{label}</label>
      <div className="relative">
        <select name={name} className="input-field appearance-none pr-9 text-sm" onChange={handleChange} value={formData[name]}>
          {options.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
        <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
      </div>
    </div>
  );

  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-text-main mb-1">Post a new job</h1>
        <p className="text-sm text-text-muted">The more detail you add, the better the editor applications you'll get.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="glass-card p-5 space-y-4">
          <h2 className="text-sm font-semibold text-text-main">Project basics</h2>
          <div>
            <label className="block text-sm font-medium text-text-main mb-1.5">Project title</label>
            <input
              type="text"
              name="title"
              required
              placeholder="e.g. 10-min YouTube tech review — fast cuts, energetic pacing"
              className="input-field text-sm"
              onChange={handleChange}
            />
            <p className="text-xs text-text-muted mt-1">Be specific — vague titles get fewer applications</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-main mb-1.5">Description</label>
            <textarea
              name="description"
              required
              rows="5"
              placeholder="Describe the project in detail: what the video is about, the style/tone, any reference edits you like, what footage you'll provide, and any other context that matters..."
              className="input-field resize-none text-sm"
              onChange={handleChange}
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <Select name="video_type" label="Video type" options={VIDEO_TYPES} />
            <Select name="required_software" label="Software preference" options={SOFTWARE_OPTIONS} />
          </div>
        </div>

        <div className="glass-card p-5 space-y-4">
          <h2 className="text-sm font-semibold text-text-main">Budget & timeline</h2>
          <div>
            <label className="block text-sm font-medium text-text-main mb-1.5">Budget range (USD)</label>
            <div className="flex items-center gap-3">
              <div className="relative flex-1">
                <DollarSign size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
                <input type="number" name="budget_min" placeholder="Min" required min="1" className="input-field pl-7 text-sm" onChange={handleChange} />
              </div>
              <span className="text-text-muted text-sm flex-shrink-0">to</span>
              <div className="relative flex-1">
                <DollarSign size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
                <input type="number" name="budget_max" placeholder="Max" required min="1" className="input-field pl-7 text-sm" onChange={handleChange} />
              </div>
            </div>
            <p className="text-xs text-text-muted mt-1">Set a realistic range. Too low = fewer quality applications.</p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text-main mb-1.5">Deadline</label>
              <div className="relative">
                <Calendar size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none" />
                <input type="date" name="deadline" required className="input-field pl-8 text-sm" onChange={handleChange} />
              </div>
            </div>
            <Select name="revisions" label="Number of revisions" options={REVISION_OPTIONS} />
          </div>
        </div>

        <div className="glass-card p-5">
          <h2 className="text-sm font-semibold text-text-main mb-3">Additional requirements <span className="font-normal text-text-muted">(optional)</span></h2>
          <textarea
            name="requirements"
            rows="3"
            placeholder="e.g. Must have experience with talking-head videos, can handle raw 4K footage, available on weekends for quick feedback rounds..."
            className="input-field resize-none text-sm"
            onChange={handleChange}
          />
        </div>

        <div className="glass-card p-5 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-text-main">Open Task (Experience Mode)</h2>
            <p className="text-xs text-text-muted mt-1">Allow any editor to submit completed work. You only pay for the one you select.</p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" name="is_open_task" className="sr-only peer" onChange={(e) => setFormData({...formData, is_open_task: e.target.checked})} />
            <div className="w-9 h-5 bg-surface peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-text-muted after:border-border-color after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary peer-checked:after:bg-white border border-border-color"></div>
          </label>
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
          {loading ? 'Publishing...' : 'Publish job listing'}
        </button>
      </form>

      {/* Inline simplified payment modal */}
      {showUpiModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(5px)' }}>
          <div className="glass-card w-full max-w-sm p-6 text-center space-y-5">
            <div className="text-left">
              <h3 className="text-sm font-bold text-text-main">Job Posting Fee</h3>
              <p className="text-[10px] text-text-muted mt-0.5">You have exhausted your 3 free job posts.</p>
            </div>
            
            <div className="bg-surface border border-border-color rounded-xl p-4">
              <p className="text-xs text-text-muted">Standard Post Fee</p>
              <div className="flex justify-center items-baseline gap-1 mt-2.5">
                <span className="text-2xl font-bold text-text-main">$5</span>
                <span className="text-sm font-semibold text-primary">₹425 INR</span>
              </div>
            </div>

            <p className="text-[10px] text-text-muted">UPI ID: 9944146065@upi</p>

            <div className="space-y-1.5 text-left bg-surface border border-border-color rounded-xl p-3">
              <label className="block text-[9px] font-semibold uppercase tracking-wider text-text-muted">Enter 12-Digit UPI Ref No. / UTR</label>
              <input type="text" maxLength={12} value={utr} onChange={(e) => setUtr(e.target.value.replace(/\D/g, ''))} placeholder="e.g. 617283940182" className="input-field text-xs text-center tracking-widest font-mono py-1.5" />
            </div>

            <div className="border-t border-border-color pt-4 flex gap-3">
              <button type="button" onClick={() => setShowUpiModal(false)} className="btn-secondary text-xs py-2 flex-1">Cancel</button>
              <button type="button" onClick={handlePaymentSubmit} disabled={loading} className="btn-primary text-xs py-2 flex-1">{loading ? 'Verifying...' : 'Pay & Post'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PostJob;
