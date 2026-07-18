import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, MessageSquare, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../lib/api';
import Navbar from '../../components/Navbar';
import Footer from '../Home/Footer';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await api.post('/contact', formData);
      toast.success('Message sent! We\'ll get back to you within 24 hours.');
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to send. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg text-text-main flex flex-col">
      <Navbar />

      <div className="flex-grow max-w-6xl mx-auto w-full px-5 sm:px-8 pt-28 pb-16">
        <div className="grid md:grid-cols-5 gap-14 items-start">
          
          {/* Left: Info */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="md:col-span-2"
          >
            <p className="section-label mb-4">Contact</p>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-text-main mb-4">
              Let's talk.
            </h1>
            <p className="text-sm text-text-muted leading-relaxed mb-8">
              Got a question about the platform, a technical issue, or a partnership idea? 
              Drop us a line and we'll respond within 24 hours.
            </p>
            
            <div className="space-y-5">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg border border-border-color flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Mail size={16} className="text-text-muted" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-text-main">Email us directly</h3>
                  <p className="text-sm text-text-muted mt-0.5">findve26@gmail.com</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg border border-border-color flex items-center justify-center flex-shrink-0 mt-0.5">
                  <MessageSquare size={16} className="text-text-muted" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-text-main">Support</h3>
                  <p className="text-sm text-text-muted mt-0.5">Usually responds within 24 hours</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right: Form */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="md:col-span-3 glass-card p-7 sm:p-9"
          >
            <h2 className="text-lg font-semibold text-text-main mb-6">Send a message</h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-text-main mb-1.5">Your name</label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Alex Rivera"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text-main mb-1.5">Email</label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-text-main mb-1.5">Subject</label>
                <input
                  type="text"
                  name="subject"
                  required
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder="What's this about?"
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-text-main mb-1.5">Message</label>
                <textarea
                  name="message"
                  required
                  rows="5"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Tell us what's on your mind..."
                  className="input-field resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full py-2.5 mt-1"
              >
                {loading ? 'Sending...' : (
                  <>
                    Send message <Send size={15} />
                  </>
                )}
              </button>
            </form>
          </motion.div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Contact;
