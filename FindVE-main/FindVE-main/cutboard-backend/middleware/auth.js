const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'findve_secure_fallback_secret_2026';

const verifyToken = (req, res, next) => {
  const token = req.headers['authorization'];
  if (!token) return res.status(401).json({ error: 'Access Denied. No token provided.' });

  try {
    const bearerToken = token.split(' ')[1];
    const verified = jwt.verify(bearerToken, JWT_SECRET);
    req.user = verified;
    next();
  } catch (err) {
    res.status(400).json({ error: 'Invalid Token' });
  }
};

const verifyRole = (roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden. You do not have permission.' });
    }
    next();
  };
};

module.exports = { verifyToken, verifyRole };
