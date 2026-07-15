const express = require('express');
const { verifyToken } = require('../middleware/auth');
const supabase = require('../config/supabase');

const router = express.Router();

// ─── Save User E2EE Keys ──────────────────────────────────────────────────
router.post('/', verifyToken, async (req, res) => {
  try {
    const { public_key, encrypted_private_key, e2ee_salt, e2ee_iv } = req.body;

    if (!public_key || !encrypted_private_key) {
      return res.status(400).json({ error: 'Public and encrypted private keys are required' });
    }

    const { data, error } = await supabase
      .from('users')
      .update({
        public_key,
        encrypted_private_key,
        e2ee_salt,
        e2ee_iv
      })
      .eq('id', req.user.id)
      .select('public_key')
      .single();

    if (error) throw error;
    res.json({ message: 'E2EE keys saved successfully' });
  } catch (error) {
    console.error('[E2EE Keys Save]', error.message);
    res.status(500).json({ error: 'Failed to save E2EE keys' });
  }
});

// ─── Fetch My E2EE Keys ───────────────────────────────────────────────────
router.get('/me', verifyToken, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('public_key, encrypted_private_key, e2ee_salt, e2ee_iv')
      .eq('id', req.user.id)
      .single();

    if (error || !data) return res.status(404).json({ error: 'Keys not found' });
    res.json(data);
  } catch (error) {
    console.error('[E2EE Keys Get]', error.message);
    res.status(500).json({ error: 'Failed to fetch E2EE keys' });
  }
});

// ─── Fetch Another User's Public Key ──────────────────────────────────────
router.get('/:userId', verifyToken, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('public_key')
      .eq('id', req.params.userId)
      .single();

    if (error || !data) return res.status(404).json({ error: 'User public key not found' });
    
    res.json({ public_key: data.public_key });
  } catch (error) {
    console.error('[E2EE Public Key Get]', error.message);
    res.status(500).json({ error: 'Failed to fetch public key' });
  }
});

module.exports = router;
