const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const rateLimit = require('express-rate-limit');
const compression = require('compression');
const helmet = require('helmet');

dotenv.config();

const app = express();

// ── Security & perf middleware ─────────────────────────────────────────────────
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "https://*"],
      connectSrc: ["'self'", "https://*.supabase.co"],
    }
  }
})); // properly configured security headers
app.use(compression());                             // gzip all responses
app.use(express.json({ limit: '10mb' }));
app.use(cors({
  origin: [
    process.env.FRONTEND_URL || 'http://localhost:5173',
    'http://localhost:5173',
    'http://localhost:5174',
    'http://localhost:5175',
  ],
  credentials: true,
}));

// ── Rate limiting ─────────────────────────────────────────────────────────────
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // bumped from 100 since legit users hit this in dev
  standardHeaders: true,
  legacyHeaders: false,
});
const strictLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10,             // strict for auth routes
  message: { error: 'Too many requests. Please wait a moment.' },
});
app.use('/api', limiter);

// ── Routes ────────────────────────────────────────────────────────────────────
const authRoutes     = require('./routes/auth');
const jobsRoutes     = require('./routes/jobs');
const profilesRoutes = require('./routes/profiles');
const bidsRoutes     = require('./routes/bids');
const projectsRoutes = require('./routes/projects');
const reviewsRoutes  = require('./routes/reviews');
const contactRoutes  = require('./routes/contact');
const paymentsRoutes = require('./routes/payments');
const keysRoutes     = require('./routes/keys');
const aiRoutes       = require('./routes/ai');

app.use('/api/auth',     strictLimiter, authRoutes);
app.use('/api/jobs',     jobsRoutes);
app.use('/api/profiles', profilesRoutes);
app.use('/api/bids',     bidsRoutes);
app.use('/api/projects', projectsRoutes);
app.use('/api/reviews',  reviewsRoutes);
app.use('/api/contact',  contactRoutes);
app.use('/api/payments', paymentsRoutes);
app.use('/api/keys',     keysRoutes);
app.use('/api/ai',       aiRoutes);

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/', (_req, res) => res.send('FindVE API ✓'));

// ── Global error handler ──────────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error('[Server Error]', err.message);
  res.status(500).json({ error: 'An unexpected error occurred.' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`[FindVE API] Running on port ${PORT}`);
});
