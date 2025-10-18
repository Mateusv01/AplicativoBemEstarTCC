// backend/src/server.js
const express = require('express');
const cors = require('cors');
const path = require('path');

// ✅ Carrega .env de backend/.env
const envPath = path.join(__dirname, '..', '.env');
require('dotenv').config({ path: envPath });

// Guard rails de erros não tratados (não obrigatório, mas ajuda no debug)
process.on('unhandledRejection', (r) => console.error('[BOOT] UnhandledRejection:', r));
process.on('uncaughtException', (e) => console.error('[BOOT] UncaughtException:', e));

// 🔥 Firebase ANTES das rotas (mantido do código do seu colega)
const { initializeFirebase } = require('./config/firebase');
initializeFirebase();

// Middlewares e rotas existentes
const { errorHandler } = require('./middleware/error');
const authRoutes = require('./routes/auth');
const moodRoutes = require('./routes/mood');
const config = require('./config');
const packageInfo = require('../package.json');

// 💬 Importa nosso responder por palavras-chave
const { generateReply } = require('./services/keywordResponder');

const app = express();

// Porta: .env → config.PORT → 3000
const PORT = Number(process.env.PORT || config.PORT || 3000);

// Middlewares básicos
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

// ===== ROTA DE STATUS =====
app.get('/', (req, res) => {
  res.json({
    message: 'API Bem-Estar funcionando!',
    version: packageInfo.version,
    timestamp: new Date().toISOString(),
    endpoints: {
      auth: '/api/auth',
      mood: '/api/mood',
      chat: '/chat',
    },
  });
});

// ===== TIPOS DE HUMOR (mantido) =====
app.get('/api/mood-types', (req, res) => {
  const moodTypes = [
    { level: 1, name: 'Triste', icon: 'emoticon-sad-outline', color: '#E74C3C' },
    { level: 2, name: 'Ansioso', icon: 'emoticon-confused-outline', color: '#F39C12' },
    { level: 3, name: 'Neutro', icon: 'emoticon-neutral-outline', color: '#F1C40F' },
    { level: 4, name: 'Feliz', icon: 'emoticon-happy-outline', color: '#2ECC71' },
    { level: 5, name: 'Motivado', icon: 'emoticon-excited-outline', color: '#9B59B6' },
  ];
  res.json(moodTypes);
});

// ===== 💬 ROTA DO CHAT (novo) =====
app.post('/chat', (req, res) => {
  try {
    const { messages } = req.body || {};
    const lastUser = Array.isArray(messages)
      ? [...messages].reverse().find(m => m.role === 'user')?.content ?? ''
      : '';

    const { reply, matched } = generateReply(lastUser);
    return res.json({ reply, intent: matched });
  } catch (err) {
    console.error('[chat] error:', err);
    return res.status(500).json({ error: 'internal_error' });
  }
});

// ===== Rotas existentes =====
app.use('/api/auth', authRoutes);
app.use('/api/mood', moodRoutes);

// ===== 404 =====
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Endpoint não encontrado',
    path: req.originalUrl,
    available_endpoints: [
      'GET /',
      'GET /api/mood-types',
      'POST /api/auth/register',
      'POST /api/auth/login',
      'POST /api/auth/google-login',
      'GET /api/auth/me',
      'PUT /api/auth/me',
      'POST /api/auth/logout',
      'GET /api/mood',
      'POST /api/mood',
      'PUT /api/mood/:id',
      'DELETE /api/mood/:id',
      'GET /api/mood/stats',
      'POST /chat'
    ]
  });
});

// ===== Handler de erros (último) =====
app.use(errorHandler);

// ===== Start =====
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
  console.log(`📡 API disponível em: http://localhost:${PORT}`);
  console.log(`📋 Endpoints principais:`);
  console.log(`   🔐 Autenticação: http://localhost:${PORT}/api/auth`);
  console.log(`   😊 Humor: http://localhost:${PORT}/api/mood`);
  console.log(`   💬 Chat: http://localhost:${PORT}/chat`);
});

module.exports = app;
