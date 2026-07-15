import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { KeyRound } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../lib/api';
import useAuthStore from '../../store/useAuthStore';

const VerifyOTP = () => {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const email = location.state?.email;
  const login = useAuthStore((state) => state.login);

  if (!email) {
    navigate('/register');
    return null;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const response = await api.post('/auth/verify-otp', { email, code });
      toast.success('Email verified successfully!');
      
      // Store token (the mock login route can be called, or we just trust the token returned here)
      // For full flow, verify-otp returns JWT
      if (response.data.token) {
        login(null, response.data.token); // Mock user for now
        navigate('/');
      } else {
        navigate('/login');
      }
    } catch (error) {
      toast.error(error.response?.data?.error || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-[20%] right-[-10%] w-96 h-96 bg-primary/10 rounded-full blur-[100px]" />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="glass-card w-full max-w-md p-8 relative z-10 text-center"
      >
        <div className="mx-auto w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mb-6 text-primary">
          <KeyRound size={32} />
        </div>
        
        <h1 className="text-2xl font-bold text-white mb-2">Check your email</h1>
        <p className="text-gray-400 mb-8">
          We sent a 6-digit verification code to <br/>
          <span className="text-white font-medium">{email}</span>
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <input
            type="text"
            placeholder="000000"
            maxLength={6}
            required
            className="input-field text-center text-3xl tracking-[1em] font-mono py-4"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
          />

          <button 
            type="submit" 
            disabled={loading || code.length !== 6}
            className="btn-primary w-full h-12"
          >
            {loading ? 'Verifying...' : 'Verify & Continue'}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default VerifyOTP;
