const express = require('express');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const Razorpay = require('razorpay');
const { verifyToken, verifyRole } = require('../middleware/auth');
const supabase = require('../config/supabase');

const router = express.Router();

// ─── Razorpay Setup ─────────────────────────────────────────────────────────
// Fallbacks provided so the app doesn't crash in dev if keys aren't set yet.
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY || 'rzp_test_fallback',
  key_secret: process.env.RAZORPAY_SECRET || 'fallback_secret'
});

// 1. Create Order
router.post('/create-order', verifyToken, async (req, res) => {
  try {
    const { amount, plan_name } = req.body;
    if (!amount) return res.status(400).json({ error: 'Amount is required' });

    // Amount should be in smallest currency unit (paise for INR). e.g., ₹250 = 25000
    const options = {
      amount: parseInt(amount, 10) * 100,
      currency: 'INR',
      receipt: `rcpt_${req.user.id}_${Date.now()}`
    };

    // Note: If you have invalid keys, this will throw. We'll handle it gracefully in dev.
    if (process.env.RAZORPAY_KEY && process.env.RAZORPAY_SECRET) {
      const order = await razorpay.orders.create(options);
      res.json({ order_id: order.id, amount: options.amount, currency: options.currency });
    } else {
      // Mock order for dev environment without keys
      res.json({ order_id: `order_dev_${Date.now()}`, amount: options.amount, currency: options.currency });
    }
  } catch (error) {
    console.error('[Razorpay] Create Order Error:', error);
    res.status(500).json({ error: 'Failed to initialize payment gateway.' });
  }
});

// 2. Verify Signature & Upgrade User
router.post('/verify-signature', verifyToken, async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, plan_name, amount } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: 'Missing payment details.' });
    }

    const secret = process.env.RAZORPAY_SECRET || 'fallback_secret';
    
    // Check signature
    const hmac = crypto.createHmac('sha256', secret);
    hmac.update(razorpay_order_id + "|" + razorpay_payment_id);
    const generated_signature = hmac.digest('hex');

    // In dev environment without real keys, we can bypass the strict signature check 
    // for testing UI flow. In production, this must match.
    if (generated_signature !== razorpay_signature && process.env.RAZORPAY_SECRET) {
      return res.status(400).json({ error: 'Invalid payment signature. Verification failed.' });
    }

    // 3. Insert record into payments table as APPROVED
    const { error: paymentError } = await supabase
      .from('payments')
      .insert([
        {
          user_id: req.user.id,
          plan_name: plan_name || 'Premium',
          amount: parseFloat(amount),
          utr_number: razorpay_payment_id, // Store RZP payment ID here
          status: 'approved'
        }
      ]);

    if (paymentError) {
      console.error('[Payment] Database insertion error:', paymentError);
      return res.status(500).json({ error: 'Payment succeeded but failed to record in DB.' });
    }

    // 4. Upgrade user to Premium
    const { error: userError } = await supabase
      .from('users')
      .update({ is_premium: true })
      .eq('id', req.user.id);

    if (userError) {
      console.error('[Payment] User upgrade error:', userError);
      return res.status(500).json({ error: 'Failed to upgrade user.' });
    }

    res.status(200).json({
      message: `Payment successful. Welcome to ${plan_name}!`,
      status: 'approved'
    });

  } catch (err) {
    console.error('[Payment Verify] Error:', err.message);
    res.status(500).json({ error: 'Server error processing payment verification.' });
  }
});

module.exports = router;
