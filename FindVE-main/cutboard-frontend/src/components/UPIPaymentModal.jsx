import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShieldCheck, CreditCard } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../lib/api';
import useAuthStore from '../store/useAuthStore';

const PLAN_RATES_INR = {
  '1': 85,
  '3': 250,
  '5': 425
};

const UPIPaymentModal = ({ plan, onClose, onSuccess }) => {
  const { user, login } = useAuthStore();
  const [paying, setPaying] = useState(false);

  if (!plan) return null;

  const priceUSD = plan.price;
  const priceINR = PLAN_RATES_INR[priceUSD] || 250;

  const handleRazorpayPayment = async () => {
    setPaying(true);
    const toastId = toast.loading('Initializing secure checkout...');

    try {
      // 1. Create order on our backend
      const orderRes = await api.post('/payments/create-order', {
        amount: priceINR,
        plan_name: plan.name
      });
      const { order_id, amount, currency } = orderRes.data;

      toast.dismiss(toastId);

      // 2. Open Razorpay Checkout
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY || 'rzp_test_fallback', // Enter the Key ID generated from the Dashboard
        amount: amount,
        currency: currency,
        name: 'FindVE',
        description: `Upgrade to ${plan.name}`,
        image: 'https://cdn-icons-png.flaticon.com/512/8340/8340151.png', // Temporary placeholder logo for RZP
        order_id: order_id, // This is a sample Order ID. Pass the `id` obtained in the response of Step 1
        handler: async function (response) {
          const verifyToast = toast.loading('Verifying payment securely...');
          try {
            // 3. Verify signature on backend
            const verifyRes = await api.post('/payments/verify-signature', {
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature,
              amount: priceINR,
              plan_name: plan.name
            });

            // Payment valid! Update user state
            toast.success(verifyRes.data.message, { id: verifyToast });
            login({ ...user, is_premium: true }, localStorage.getItem('auth-storage') ? JSON.parse(localStorage.getItem('auth-storage')).state.token : null);
            
            if (onSuccess) onSuccess(plan);
            onClose();
          } catch (err) {
            console.error('Signature verification failed:', err);
            toast.error(err.response?.data?.error || 'Payment verification failed.', { id: verifyToast });
          }
        },
        prefill: {
          name: user?.name || '',
          email: user?.email || '',
        },
        theme: {
          color: '#10b981' // emerald-500
        }
      };

      const rzp = new window.Razorpay(options);
      
      rzp.on('payment.failed', function (response) {
        toast.error(`Payment failed: ${response.error.description}`);
      });

      rzp.open();

    } catch (error) {
      console.error('Payment initialization failed:', error);
      toast.error(error.response?.data?.error || 'Failed to start payment process.', { id: toastId });
    } finally {
      setPaying(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        key="upi-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        style={{ background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(5px)' }}
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          key="upi-panel"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="glass-card w-full max-w-sm p-6 text-center space-y-5"
        >
          {/* Header */}
          <div className="flex justify-between items-start">
            <div className="text-left">
              <h3 className="text-sm font-bold text-text-main flex items-center gap-1.5">
                <ShieldCheck size={16} className="text-primary" /> Upgrade Plan
              </h3>
              <p className="text-[10px] text-text-muted mt-0.5">Secure Razorpay Gateway</p>
            </div>
            <button onClick={onClose} className="p-1 rounded-lg hover:bg-surface text-text-muted transition-colors">
              <X size={16} />
            </button>
          </div>

          {/* Details */}
          <div className="bg-surface border border-border-color rounded-xl p-4">
            <p className="text-xs text-text-muted">Subscription Plan</p>
            <p className="text-sm font-bold text-text-main mt-0.5">{plan.name}</p>
            <div className="flex justify-center items-baseline gap-1 mt-2.5">
              <span className="text-2xl font-bold text-text-main">${priceUSD}</span>
              <span className="text-xs text-text-muted">/mo</span>
              <span className="text-xs text-text-muted mx-1">·</span>
              <span className="text-sm font-semibold text-primary">₹{priceINR} INR</span>
            </div>
          </div>

          <div className="text-[10px] text-text-muted py-2">
            By clicking "Pay Now", you will be redirected to the secure Razorpay checkout to complete your transaction via UPI, Card, or NetBanking.
          </div>

          <div className="border-t border-border-color pt-4 flex gap-3">
            <button onClick={onClose} className="btn-secondary text-xs py-2 flex-1">
              Cancel
            </button>
            <button
              onClick={handleRazorpayPayment}
              disabled={paying}
              className="btn-primary text-xs py-2 flex-1 flex items-center justify-center gap-2"
            >
              <CreditCard size={14} />
              {paying ? 'Loading...' : 'Pay Now'}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default UPIPaymentModal;
