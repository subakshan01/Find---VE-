import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Send, Paperclip, AlertCircle, RefreshCw, Star, CheckCircle, Lock, Key } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import api from '../../lib/api';
import useAuthStore from '../../store/useAuthStore';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { e2ee } from '../../lib/e2ee';

const ProjectChat = () => {
  const { id } = useParams();
  const { user, token } = useAuthStore();
  const [project, setProject] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [hasReviewed, setHasReviewed] = useState(false);
  const messagesEndRef = useRef(null);

  // E2EE State
  const [e2eeStatus, setE2eeStatus] = useState('loading'); // loading, setup_needed, locked, unlocked
  const [pin, setPin] = useState('');
  const [privateKey, setPrivateKey] = useState(null);
  const [recipientPubKey, setRecipientPubKey] = useState(null);
  const [confirmPin, setConfirmPin] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const isClient = project ? user.id === project.client_id : false;
  const otherPartyId = project ? (isClient ? project.editor_id : project.client_id) : null;
  const otherPartyEmail = project ? (isClient ? project.editor?.email : project.client?.email) : null;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // ─── 1. Check E2EE Status ──────────────────────────────────────────────
  useEffect(() => {
    const checkSecurity = async () => {
      try {
        const res = await api.get('/keys/me');
        if (res.data.public_key) {
          const localKey = localStorage.getItem(`e2ee_priv_${user.id}`);
          if (localKey) {
            setPrivateKey(localKey);
            setE2eeStatus('unlocked');
          } else {
            setE2eeStatus('locked');
          }
        } else {
          setE2eeStatus('setup_needed');
        }
      } catch (err) {
        if (err.response?.status === 404) {
          setE2eeStatus('setup_needed');
        }
      }
    };
    checkSecurity();
  }, [user.id]);

  // ─── 2. Fetch Project & Recipient Key ─────────────────────────────────
  useEffect(() => {
    if (e2eeStatus !== 'unlocked') return;

    const fetchInitialData = async () => {
      try {
        // Fetch project
        const projRes = await api.get(`/projects/${id}`);
        setProject(projRes.data);

        // Fetch recipient public key
        const recId = projRes.data.client_id === user.id ? projRes.data.editor_id : projRes.data.client_id;
        try {
          const keyRes = await api.get(`/keys/${recId}`);
          setRecipientPubKey(keyRes.data.public_key);
        } catch (e) {
          console.warn('Recipient has not set up E2EE yet.');
        }

        // Fetch messages
        const msgRes = await api.get(`/projects/${id}/messages`);
        await processAndSetMessages(msgRes.data);
        setLoading(false);
      } catch (error) {
        toast.error('Failed to load project data');
        setLoading(false);
      }
    };

    fetchInitialData();
  }, [id, e2eeStatus]);

  // ─── 3. Decrypt incoming messages ─────────────────────────────────────
  const processAndSetMessages = async (rawMessages) => {
    const decrypted = await Promise.all(rawMessages.map(async (msg) => {
      if (msg.is_system) return msg;
      
      // Decrypt if it has E2EE envelope
      if (msg.iv && msg.sender_enc_key && msg.receiver_enc_key) {
        try {
          const encKey = msg.sender_id === user.id ? msg.sender_enc_key : msg.receiver_enc_key;
          const plaintext = await e2ee.decryptMessage(msg.content, msg.iv, encKey, privateKey);
          return { ...msg, content: plaintext };
        } catch (e) {
          return { ...msg, content: '[Message cannot be decrypted. Key missing or corrupted.]' };
        }
      }
      return msg; // Fallback for old plaintext messages (if any)
    }));
    setMessages(decrypted);
  };

  // ─── 4. Realtime Subscription ─────────────────────────────────────────
  useEffect(() => {
    if (e2eeStatus !== 'unlocked' || !privateKey) return;

    const channel = supabase
      .channel(`project_${id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `project_id=eq.${id}` },
        async (payload) => {
          const msg = payload.new;
          if (msg.is_system) {
            setMessages((prev) => [...prev, msg]);
          } else if (msg.iv) {
            try {
              const encKey = msg.sender_id === user.id ? msg.sender_enc_key : msg.receiver_enc_key;
              const plaintext = await e2ee.decryptMessage(msg.content, msg.iv, encKey, privateKey);
              setMessages((prev) => [...prev, { ...msg, content: plaintext }]);
            } catch (e) {
              setMessages((prev) => [...prev, { ...msg, content: '[Message cannot be decrypted]' }]);
            }
          } else {
            setMessages((prev) => [...prev, msg]);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [id, e2eeStatus, privateKey]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // ─── Actions ────────────────────────────────────────────────────────
  const handleUnlockKeys = async (e) => {
    e.preventDefault();
    const toastId = toast.loading('Unlocking secure vault...');
    try {
      const res = await api.get('/keys/me');
      const privKey = await e2ee.decryptPrivateKeyWithPin({
        encryptedPrivateKey: res.data.encrypted_private_key,
        salt: res.data.e2ee_salt,
        iv: res.data.e2ee_iv
      }, pin);
      localStorage.setItem(`e2ee_priv_${user.id}`, privKey);
      setPrivateKey(privKey);
      setE2eeStatus('unlocked');
      toast.success('Decrypted successfully!', { id: toastId });
    } catch (err) {
      toast.error('Incorrect PIN', { id: toastId });
    }
  };

  const handleSetupE2EE = async (e) => {
    e.preventDefault();
    if (pin.length !== 4) return toast.error('PIN must be 4 digits');
    if (pin !== confirmPin) return toast.error('PINs do not match');

    setIsProcessing(true);
    const toastId = toast.loading('Generating keys...');
    
    try {
      const keyPair = await e2ee.generateKeyPair();
      const pubKey = await e2ee.exportKey(keyPair.publicKey);
      const privKey = await e2ee.exportKey(keyPair.privateKey);

      toast.loading('Securing keys...', { id: toastId });
      const { encryptedPrivateKey, salt, iv } = await e2ee.encryptPrivateKeyWithPin(privKey, pin);

      toast.loading('Syncing...', { id: toastId });
      await api.post('/keys', { public_key: pubKey, encrypted_private_key: encryptedPrivateKey, e2ee_salt: salt, e2ee_iv: iv });

      localStorage.setItem(`e2ee_priv_${user.id}`, privKey);
      setPrivateKey(privKey);
      setE2eeStatus('unlocked');
      setPin(''); setConfirmPin('');
      toast.success('Encryption enabled!', { id: toastId });
    } catch (err) {
      toast.error('Failed to setup E2EE', { id: toastId });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleResetE2EE = async () => {
    if (!window.confirm('WARNING: Resetting your keys will permanently delete your ability to read past messages. Are you sure?')) return;
    setIsProcessing(true);
    try {
      await api.post('/keys', { public_key: null, encrypted_private_key: null, e2ee_salt: null, e2ee_iv: null });
      localStorage.removeItem(`e2ee_priv_${user.id}`);
      setE2eeStatus('setup_needed');
      setPrivateKey(null);
      toast.success('Keys reset.');
    } catch (err) {
      toast.error('Failed to reset keys');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    if (!recipientPubKey) {
      toast.error('Cannot send secure message. Recipient has not set up their encryption keys yet.');
      return;
    }

    try {
      // Fetch my public key (for sender_enc_key)
      const myKeyRes = await api.get('/keys/me');
      const myPubKey = myKeyRes.data.public_key;

      const envelope = await e2ee.encryptMessage(newMessage, recipientPubKey, myPubKey);
      
      await api.post(`/projects/${id}/messages`, {
        content: envelope.ciphertext,
        iv: envelope.iv,
        sender_enc_key: envelope.sender_enc_key,
        receiver_enc_key: envelope.receiver_enc_key,
        is_system: false
      });
      setNewMessage('');
    } catch (error) {
      toast.error('Encryption failed or could not send message.');
    }
  };

  const handleRequestRevision = async () => {
    try {
      await api.post(`/projects/${id}/revision`, {});
      toast.success('Revision requested');
      setProject(prev => ({ ...prev, revision_count: prev.revision_count + 1, stage: 'Under Review' }));
    } catch (error) {
      toast.error('Failed to request revision');
    }
  };

  const handleCompleteProject = async () => {
    if (!window.confirm('Mark this project as completed?')) return;
    try {
      await api.post(`/projects/${id}/complete`, {});
      toast.success('Project completed!');
      setProject(prev => ({ ...prev, stage: 'Completed' }));
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to complete project');
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/reviews`, {
        project_id: project.id,
        reviewee_id: otherPartyId,
        rating: reviewForm.rating,
        comment: reviewForm.comment
      });
      toast.success('Review submitted!');
      setHasReviewed(true);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to submit review');
    }
  };

  // ─── Rendering overlays ─────────────────────────────────────────────
  if (e2eeStatus === 'loading' || (e2eeStatus === 'unlocked' && loading)) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-160px)]">
        <div className="w-6 h-6 border-2 border-border-color border-t-emerald-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (e2eeStatus === 'setup_needed') {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-160px)] max-w-md mx-auto text-center px-4">
        <div className="w-16 h-16 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mb-6">
          <Lock size={32} />
        </div>
        <h2 className="text-2xl font-bold mb-2">Secure Messaging</h2>
        <p className="text-text-muted mb-8">
          To ensure your privacy, all messages are end-to-end encrypted. Setup a 4-digit PIN to generate your cryptographic keys and start chatting.
        </p>
        <form onSubmit={handleSetupE2EE} className="w-full space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <input type="password" maxLength={4} required value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} className="input-field text-center tracking-widest text-xl py-3" placeholder="PIN" />
            <input type="password" maxLength={4} required value={confirmPin} onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ''))} className="input-field text-center tracking-widest text-xl py-3" placeholder="Confirm" />
          </div>
          <button type="submit" disabled={isProcessing || pin.length !== 4} className="btn-primary w-full py-3">
            <Key size={16} className="mr-2"/> Enable Encryption
          </button>
        </form>
      </div>
    );
  }

  if (e2eeStatus === 'locked') {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-160px)] max-w-xs mx-auto text-center px-4">
        <div className="w-16 h-16 bg-surface border border-border-color rounded-2xl flex items-center justify-center mb-6">
          <Lock size={28} className="text-text-muted" />
        </div>
        <h2 className="text-xl font-bold mb-2">Unlock Messages</h2>
        <p className="text-sm text-text-muted mb-6">
          Enter your 4-digit PIN to decrypt your messages on this device.
        </p>
        <form onSubmit={handleUnlockKeys} className="w-full">
          <input
            type="password"
            maxLength={4}
            required
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
            className="input-field text-center text-xl tracking-widest mb-4 py-3"
            placeholder="••••"
          />
          <button type="submit" disabled={pin.length !== 4} className="btn-primary w-full py-3">
            <Key size={16} className="mr-2" /> Unlock
          </button>
          <div className="text-center pt-4">
            <button type="button" onClick={handleResetE2EE} className="text-xs text-text-muted hover:text-rose-500 transition-colors">Forgot PIN? Reset keys</button>
          </div>
        </form>
      </div>
    );
  }

  if (!project) return (
    <div className="text-center py-20 text-text-muted">Project not found</div>
  );

  const stageBadgeColor = {
    'In Progress': 'text-blue-500',
    'Under Review': 'text-amber-500',
    'Completed': 'text-emerald-500',
  }[project.stage] || 'text-text-muted';

  return (
    <div className="flex flex-col h-[calc(100vh-120px)] bg-card border border-border-color rounded-xl overflow-hidden relative">
      
      {/* Chat Header */}
      <div className="bg-card border-b border-border-color p-4 flex justify-between items-center z-10">
        <div>
          <h2 className="font-semibold text-text-main flex items-center gap-2">
            <Lock size={14} className="text-emerald-500" />
            {project.jobs?.title || 'Project Workspace'}
          </h2>
          <div className="text-xs text-text-muted flex items-center gap-2 mt-0.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block"></span>
            Working with {otherPartyEmail}
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <div className="text-xs text-text-muted">Stage</div>
            <div className={`text-sm font-medium ${stageBadgeColor}`}>{project.stage}</div>
          </div>
          <div className="text-right hidden sm:block">
            <div className="text-xs text-text-muted">Revisions</div>
            <div className="text-sm font-medium text-text-main">{project.revision_count}</div>
          </div>
          {isClient && project.stage !== 'Completed' && (
            <div className="flex gap-2">
              <button 
                onClick={handleRequestRevision}
                className="btn-secondary flex items-center gap-1.5 text-xs py-1.5 px-3"
              >
                <RefreshCw size={12} /> Revision
              </button>
              <button 
                onClick={handleCompleteProject}
                className="btn-primary flex items-center gap-1.5 text-xs py-1.5 px-3"
              >
                <CheckCircle size={12} /> Complete
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-bg">
        {/* E2EE Notice */}
        <div className="flex justify-center mb-6">
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs px-4 py-2 rounded-lg flex flex-col items-center text-center max-w-sm">
            <Lock size={14} className="mb-1" />
            Messages in this chat are End-to-End Encrypted. Only you and {otherPartyEmail} can read them. FindVE cannot read or access your messages.
          </div>
        </div>

        {messages.map((msg, idx) => {
          const isMe = msg.sender_id === user.id;
          const isSystem = msg.is_system;
          
          if (isSystem) {
            return (
              <div key={msg.id || idx} className="flex justify-center my-4">
                <div className="bg-surface border border-border-color text-text-muted text-xs px-4 py-1.5 rounded-full flex items-center gap-1.5">
                  <AlertCircle size={12} /> {msg.content.replace('[SYSTEM] ', '')}
                </div>
              </div>
            );
          }

          return (
            <div key={msg.id || idx} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
              <div 
                className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                  isMe 
                    ? 'bg-text-main text-bg rounded-tr-sm' 
                    : 'bg-card border border-border-color text-text-main rounded-tl-sm'
                }`}
              >
                {msg.content}
              </div>
              <span className="text-[10px] text-text-muted mt-1 mx-1">
                {msg.created_at ? format(new Date(msg.created_at), 'MMM d, h:mm a') : 'Sending...'}
              </span>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Review Form */}
      {project.stage === 'Completed' && !hasReviewed && (
        <div className="bg-card border-t border-border-color p-4">
          <h3 className="font-semibold text-text-main mb-3 flex items-center gap-2 text-sm">
            <Star size={14} className="text-amber-400" /> 
            Leave a review for {otherPartyEmail}
          </h3>
          <form onSubmit={handleSubmitReview} className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map(num => (
                <button 
                  type="button" 
                  key={num} 
                  onClick={() => setReviewForm(prev => ({...prev, rating: num}))} 
                  className={`transition-colors ${reviewForm.rating >= num ? 'text-amber-400' : 'text-border-color'}`}
                >
                  <Star size={18} fill={reviewForm.rating >= num ? 'currentColor' : 'none'} />
                </button>
              ))}
            </div>
            <textarea
              placeholder="How was working together?"
              required
              className="input-field text-sm resize-none"
              rows="2"
              value={reviewForm.comment}
              onChange={(e) => setReviewForm(prev => ({...prev, comment: e.target.value}))}
            />
            <button type="submit" className="btn-primary text-sm self-start px-4 py-2">
              Submit Review
            </button>
          </form>
        </div>
      )}

      {/* Message Input */}
      <form onSubmit={handleSendMessage} className="bg-card border-t border-border-color p-3">
        <div className="flex items-center gap-2">
          <button type="button" className="p-2 text-text-muted hover:text-text-main transition-colors flex-shrink-0">
            <Paperclip size={18} />
          </button>
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder={recipientPubKey ? "Secure message..." : "Waiting for recipient to setup E2EE..."}
            disabled={!recipientPubKey}
            className="flex-1 bg-surface border border-border-color rounded-full px-4 py-2.5 text-sm text-text-main placeholder:text-text-muted focus:outline-none focus:border-text-main transition-colors disabled:opacity-50"
          />
          <button 
            type="submit" 
            disabled={!newMessage.trim() || !recipientPubKey}
            className="p-2.5 bg-text-main text-bg rounded-full disabled:opacity-40 transition-all flex-shrink-0 hover:opacity-80"
          >
            <Send size={16} />
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProjectChat;
