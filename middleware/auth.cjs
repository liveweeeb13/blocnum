const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'low_code_secret_super_key_2026';

function extractToken(req) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.split(' ')[1].trim();
  }
  if (req.headers['x-id-token']) {
    return String(req.headers['x-id-token']).trim();
  }
  if (req.headers['x-token']) {
    return String(req.headers['x-token']).trim();
  }
  if (req.query && req.query.token) {
    return String(req.query.token).trim();
  }
  if (req.query && req.query.id_token) {
    return String(req.query.id_token).trim();
  }
  return null;
}

function requireAuth(req, res, next) {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({ error: 'Accès non autorisé : Token d\'identification requis' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Session expirée ou Token d\'identification invalide' });
  }
}

// Optional Auth: populates req.user if valid token present, but doesn't reject if missing
function optionalAuth(req, res, next) {
  const token = extractToken(req);
  if (token) {
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = decoded;
    } catch (err) {
      // Ignore invalid token
    }
  }
  next();
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Action réservée aux administrateurs' });
  }
  next();
}

function requireDataAccess(req, res, next) {
  if (!req.user || (req.user.role !== 'admin' && req.user.username !== 'admin2')) {
    return res.status(403).json({ error: 'Acces aux donnees reserve aux administrateurs et a admin2' });
  }
  next();
}

module.exports = {
  JWT_SECRET,
  requireAuth,
  optionalAuth,
  requireAdmin,
  requireDataAccess
};
