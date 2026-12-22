const path = require('path');
const express = require('express');
const cors = require('cors');
const fs = require('fs');
require('dotenv').config();

const authRoutes = require('./routes/auth.cjs');
const tableRoutes = require('./routes/tables.cjs');
const pageRoutes = require('./routes/pages.cjs');
const { requireAuth } = require('./middleware/auth.cjs');

const app = express();
const PORT = process.env.PORT || process.env.SERVER_PORT || 5000;
const HOST = process.env.HOST || '0.0.0.0';

app.use(cors());
app.use(express.json());

// Protection globale au niveau du serveur :
// Toute requête sur /api (sauf /api/auth/login) requiert obligatoirement un token d'identification valide
app.use('/api', (req, res, next) => {
  if (req.path === '/auth/login') {
    return next();
  }
  return requireAuth(req, res, next);
});

app.use('/api/auth', authRoutes);
app.use('/api/tables', tableRoutes);
app.use('/api/pages', pageRoutes);

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'BlocNum API',
    timestamp: new Date(),
    user: { id: req.user.id, username: req.user.username, role: req.user.role }
  });
});

const distPath = path.join(__dirname, 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.use((req, res, next) => {
    if (!req.path.startsWith('/api') && req.method === 'GET') {
      return res.sendFile(path.join(distPath, 'index.html'));
    }
    next();
  });
}

const server = app.listen(PORT, HOST, () => {
  console.log(`BlocNum server running on http://${HOST}:${PORT}`);
});

module.exports = { app, server };

