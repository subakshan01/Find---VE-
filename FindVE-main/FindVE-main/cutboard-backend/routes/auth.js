const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const supabase = require('../config/supabase');
const rateLimit = require('express-rate-limit');

const router = express.Router();

// Strict rate limiting for OTP generation to prevent email/SMS bombing
const otpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 OTP requests per windowMs
  message: { error: 'Too many OTP requests from this IP, please try again after 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Standard rate limiting for login attempts
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  message: { error: 'Too many login attempts from this IP, please try again after 15 minutes.' },
});

// ─── Shared Nodemailer transporter ───────────────────────────────────────────
// Created once at startup instead of on every request.
// Uses Gmail with an App Password (less-secure-app-access is deprecated; use App Passwords).
const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false, // STARTTLS
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  tls: {
    rejectUnauthorized: process.env.NODE_ENV === 'production' ? true : false,
  },
});

// Verify transport config at startup so we catch bad credentials early
transporter.verify((error) => {
  if (error) {
    console.error('[Email] Transporter verification failed:', error.message);
  } else {
    console.log('[Email] Transporter ready — connected to Gmail SMTP');
  }
});

// ─── Helper: send email with retry ───────────────────────────────────────────
async function sendEmail({ to, subject, html }) {
  try {
    const info = await transporter.sendMail({
      from: `"FindVE" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    });
    console.log(`[Email] Sent to ${to} — MessageId: ${info.messageId}`);
    return { success: true };
  } catch (err) {
    console.error(`[Email] Failed to send to ${to}:`, err.message);
    return { success: false, error: err.message };
  }
}

// ─── Allowed email domains ────────────────────────────────────────────────────
const ALLOWED_DOMAINS = ['gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com', 'icloud.com', 'live.com', 'me.com'];

// ─── Register ─────────────────────────────────────────────────────────────────
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, mobile_number } = req.body;

    if (!name || !email || !password || !role || !mobile_number) {
      return res.status(400).json({ error: 'All fields are required.' });
    }

    // Password Complexity Rules: Min 8 chars, 1 uppercase, 1 lowercase, 1 digit, 1 special char
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/;
    if (!passwordRegex.test(password)) {
      return res.status(400).json({ 
        error: 'Password must be at least 8 characters and contain at least one uppercase letter, one lowercase letter, one number, and one special character.' 
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const domain = normalizedEmail.split('@')[1];
    if (!ALLOWED_DOMAINS.includes(domain)) {
      return res.status(400).json({ error: 'Please use a valid email provider (Gmail, Yahoo, Outlook, etc.).' });
    }

    const cleanMobile = mobile_number.trim().replace(/[^\d+]/g, '');
    if (cleanMobile.length < 8) {
      return res.status(400).json({ error: 'Please enter a valid mobile number.' });
    }

    const salt = await bcrypt.genSalt(12);
    const password_hash = await bcrypt.hash(password, salt);

    const { data: user, error } = await supabase
      .from('users')
      .insert([{ email: normalizedEmail, password_hash, role, is_verified: false, mobile_number: cleanMobile }])
      .select()
      .single();

    if (error) {
      if (error.code === '23505') {
        if (error.detail?.includes('mobile_number')) {
          return res.status(400).json({ error: 'An account with this mobile number already exists.' });
        }
        return res.status(400).json({ error: 'An account with this email already exists.' });
      }
      console.error('[Register] Supabase error:', error);
      throw error;
    }

    // Create a profile for the user
    const { error: profileError } = await supabase
      .from('profiles')
      .insert([{ user_id: user.id, name }]);

    if (profileError) {
      console.error('[Register] Failed to create profile:', profileError);
    }

    res.status(201).json({ message: 'Account created. Please verify your email or mobile.', userId: user.id });
  } catch (error) {
    console.error('[Register] Error:', error.message);
    res.status(500).json({ error: 'Server error during registration.' });
  }
});

// ─── Send OTP ─────────────────────────────────────────────────────────────────
router.post('/send-otp', otpLimiter, async (req, res) => {
  try {
    const { email } = req.body; // Can accept email or mobile_number
    if (!email) return res.status(400).json({ error: 'Email or Mobile Number is required.' });

    const identifier = email.toLowerCase().trim();
    const isEmail = identifier.includes('@');

    const query = supabase.from('users').select('id, email, mobile_number');
    if (isEmail) {
      query.eq('email', identifier);
    } else {
      query.eq('mobile_number', identifier);
    }

    const { data: user, error: userError } = await query.single();
    if (userError || !user) return res.status(404).json({ error: 'No account found with this credential.' });

    const code = crypto.randomInt(100000, 999999).toString();
    const expires_at = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

    const { error: otpError } = await supabase
      .from('otp_tokens')
      .insert([{ user_id: user.id, code, expires_at, attempts: 0 }]);

    if (otpError) {
      console.error('[OTP] Failed to save OTP:', otpError);
      throw otpError;
    }

    // Send via email if user has an email
    const result = await sendEmail({
      to: user.email,
      subject: 'Your FindVE Verification Code',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px; background: #fafafa; border-radius: 12px;">
          <h2 style="font-size: 20px; color: #111; margin-bottom: 8px;">Verify your account</h2>
          <p style="color: #666; margin-bottom: 24px;">Enter this code to verify your FindVE account:</p>
          <div style="background: #fff; border: 1px solid #e5e7eb; border-radius: 8px; padding: 24px; text-align: center;">
            <span style="font-size: 36px; font-weight: 700; letter-spacing: 8px; color: #111;">${code}</span>
          </div>
          <p style="color: #999; font-size: 13px; margin-top: 20px;">This code expires in 10 minutes. If you didn't request this, ignore this email.</p>
        </div>
      `,
    });

    // SMS dispatch (Twilio integration ready)
    if (user.mobile_number) {
      if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
        try {
          const client = require('twilio')(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
          await client.messages.create({
            body: `Your FindVE Verification Code is: ${code}`,
            from: process.env.TWILIO_PHONE_NUMBER,
            to: `+${user.mobile_number}`
          });
          console.log(`[Twilio] Sent verification code to +${user.mobile_number}`);
        } catch (err) {
          console.error('[Twilio] Failed to send SMS:', err.message);
        }
      } else {
        console.log(`[SMS Gateway Mock] Sent verification code [${code}] to +${user.mobile_number}`);
      }
    }

    if (!result.success) {
      return res.status(500).json({ error: 'Failed to send verification code. Please check your credentials.' });
    }

    res.status(200).json({ message: 'Verification code sent.' });
  } catch (error) {
    console.error('[SendOTP] Error:', error.message);
    res.status(500).json({ error: 'Server error sending verification code.' });
  }
});

// ─── Verify OTP ───────────────────────────────────────────────────────────────
router.post('/verify-otp', async (req, res) => {
  try {
    const { email, code } = req.body; // Can be email or mobile_number
    const identifier = email.toLowerCase().trim();
    const isEmail = identifier.includes('@');

    const query = supabase.from('users').select('id, role, email, mobile_number, is_premium');
    if (isEmail) {
      query.eq('email', identifier);
    } else {
      query.eq('mobile_number', identifier);
    }

    const { data: user, error: userError } = await query.single();
    if (userError || !user) return res.status(404).json({ error: 'User not found.' });

    const { data: otpRecords, error: otpError } = await supabase
      .from('otp_tokens')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1);

    if (otpError || !otpRecords || otpRecords.length === 0) {
      return res.status(400).json({ error: 'No verification code found. Please request a new one.' });
    }

    const otp = otpRecords[0];

    if (new Date() > new Date(otp.expires_at)) {
      return res.status(400).json({ error: 'Code expired. Please request a new one.' });
    }

    if (otp.attempts >= 3) {
      return res.status(400).json({ error: 'Too many attempts. Please request a new code.' });
    }

    if (otp.code !== code) {
      await supabase.from('otp_tokens').update({ attempts: otp.attempts + 1 }).eq('id', otp.id);
      return res.status(400).json({ error: 'Incorrect code. Please try again.' });
    }

    // Refresh user state after updating verification
    const { data: verifiedUser } = await supabase
      .from('users')
      .update({ is_verified: true })
      .eq('id', user.id)
      .select()
      .single();

    const actualUser = verifiedUser || user;

    const token = jwt.sign(
      { id: actualUser.id, role: actualUser.role, is_premium: actualUser.is_premium },
      process.env.JWT_SECRET || 'findve_secure_fallback_secret_2026',
      { expiresIn: '7d' }
    );

    res.status(200).json({ 
      message: 'Account verified!', 
      token, 
      user: { 
        id: actualUser.id, 
        email: actualUser.email, 
        role: actualUser.role, 
        is_premium: actualUser.is_premium 
      } 
    });
  } catch (error) {
    console.error('[VerifyOTP] Error:', error.message);
    res.status(500).json({ error: 'Server error during verification.' });
  }
});

// ─── Login ────────────────────────────────────────────────────────────────────
router.post('/login', loginLimiter, async (req, res) => {
  try {
    const { email, password } = req.body; // email accepts email OR mobile_number
    if (!email || !password) {
      return res.status(400).json({ error: 'All fields are required.' });
    }

    const identifier = email.toLowerCase().trim();
    const isEmail = identifier.includes('@');

    const query = supabase.from('users').select('*');
    if (isEmail) {
      query.eq('email', identifier);
    } else {
      query.eq('mobile_number', identifier);
    }

    const { data: user, error } = await query.single();
    if (error || !user) return res.status(400).json({ error: 'Invalid credentials.' });
    if (!user.is_verified) return res.status(403).json({ error: 'Please verify your email before logging in.' });

    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) return res.status(400).json({ error: 'Invalid email or password.' });

    const token = jwt.sign(
      { id: user.id, role: user.role, is_premium: user.is_premium },
      process.env.JWT_SECRET || 'findve_secure_fallback_secret_2026',
      { expiresIn: '7d' }
    );

    // Fetch profile details
    const { data: profile } = await supabase
      .from('profiles')
      .select('name, avatar_url')
      .eq('user_id', user.id)
      .single();

    res.status(200).json({
      message: 'Login successful',
      token,
      user: { id: user.id, email: user.email, role: user.role, is_premium: user.is_premium, name: profile?.name || user.email, avatar_url: profile?.avatar_url || null }
    });
  } catch (error) {
    console.error('[Login] Error:', error.message);
    res.status(500).json({ error: 'Server error during login.' });
  }
});

// ─── Forgot Password ──────────────────────────────────────────────────────────
router.post('/forgot-password', otpLimiter, async (req, res) => {
  try {
    const { email } = req.body; // email accepts email OR mobile_number
    if (!email) return res.status(400).json({ error: 'Email or Mobile Number is required.' });

    const identifier = email.toLowerCase().trim();
    const isEmail = identifier.includes('@');

    const query = supabase.from('users').select('id, email, mobile_number');
    if (isEmail) {
      query.eq('email', identifier);
    } else {
      query.eq('mobile_number', identifier);
    }

    const { data: user, error: userError } = await query.single();

    // Security: don't reveal whether the email exists
    if (userError || !user) {
      return res.status(200).json({ message: 'If an account exists with this email, a reset code has been sent.' });
    }

    const code = crypto.randomInt(100000, 999999).toString();
    const expires_at = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

    // Remove any old OTPs for this user first to keep the table clean
    await supabase.from('otp_tokens').delete().eq('user_id', user.id);

    const { error: otpError } = await supabase
      .from('otp_tokens')
      .insert([{ user_id: user.id, code, expires_at, attempts: 0 }]);

    if (otpError) {
      console.error('[ForgotPassword] Failed to save OTP:', otpError);
      throw otpError;
    }

    const result = await sendEmail({
      to: user.email,
      subject: 'Reset your FindVE password',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px; background: #fafafa; border-radius: 12px;">
          <h2 style="font-size: 20px; color: #111; margin-bottom: 8px;">Reset your password</h2>
          <p style="color: #666; margin-bottom: 24px;">You requested a password reset for your FindVE account. Enter this code on the reset page:</p>
          <div style="background: #fff; border: 1px solid #e5e7eb; border-radius: 8px; padding: 24px; text-align: center;">
            <span style="font-size: 36px; font-weight: 700; letter-spacing: 8px; color: #111;">${code}</span>
          </div>
          <p style="color: #999; font-size: 13px; margin-top: 20px;">This code expires in 10 minutes. If you didn't request a password reset, you can safely ignore this email — your password won't change.</p>
        </div>
      `,
    });

    // SMS dispatch
    if (user.mobile_number) {
      if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
        try {
          const client = require('twilio')(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
          await client.messages.create({
            body: `Your FindVE Password Reset Code is: ${code}`,
            from: process.env.TWILIO_PHONE_NUMBER,
            to: `+${user.mobile_number}`
          });
          console.log(`[Twilio] Sent reset code to +${user.mobile_number}`);
        } catch (err) {
          console.error('[Twilio] Failed to send SMS:', err.message);
        }
      } else {
        console.log(`[SMS Gateway Mock] Sent reset code [${code}] to +${user.mobile_number}`);
      }
    }

    if (!result.success) {
      console.error('[ForgotPassword] Email send failed:', result.error);
      return res.status(500).json({ error: 'Failed to send reset code.' });
    }

    res.status(200).json({ message: 'Reset code sent.' });
  } catch (error) {
    console.error('[ForgotPassword] Error:', error.message);
    res.status(500).json({ error: 'Server error. Please try again.' });
  }
});

// ─── Reset Password ───────────────────────────────────────────────────────────
router.post('/reset-password', async (req, res) => {
  try {
    const { email, code, newPassword } = req.body; // Accepts email OR mobile_number
    const identifier = email.toLowerCase().trim();
    const isEmail = identifier.includes('@');

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/;
    if (!passwordRegex.test(newPassword)) {
      return res.status(400).json({ 
        error: 'Password must be at least 8 characters and contain at least one uppercase letter, one lowercase letter, one number, and one special character.' 
      });
    }

    const query = supabase.from('users').select('id');
    if (isEmail) {
      query.eq('email', identifier);
    } else {
      query.eq('mobile_number', identifier);
    }

    const { data: user, error: userError } = await query.single();

    if (userError || !user) return res.status(404).json({ error: 'User not found.' });

    const { data: otpRecords, error: otpError } = await supabase
      .from('otp_tokens')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1);

    if (otpError || !otpRecords || otpRecords.length === 0) {
      return res.status(400).json({ error: 'No reset code found. Please request a new one.' });
    }

    const otp = otpRecords[0];

    if (new Date() > new Date(otp.expires_at)) {
      return res.status(400).json({ error: 'Reset code expired. Please request a new one.' });
    }

    if (otp.attempts >= 3) {
      return res.status(400).json({ error: 'Too many incorrect attempts. Please request a new code.' });
    }

    if (otp.code !== code) {
      await supabase.from('otp_tokens').update({ attempts: otp.attempts + 1 }).eq('id', otp.id);
      return res.status(400).json({ error: 'Incorrect reset code.' });
    }

    const salt = await bcrypt.genSalt(12);
    const password_hash = await bcrypt.hash(newPassword, salt);

    await supabase.from('users').update({ password_hash }).eq('id', user.id);
    await supabase.from('otp_tokens').delete().eq('user_id', user.id);

    res.status(200).json({ message: 'Password reset successfully. You can now log in.' });
  } catch (error) {
    console.error('[ResetPassword] Error:', error.message);
    res.status(500).json({ error: 'Server error resetting password.' });
  }
});



module.exports = router;
