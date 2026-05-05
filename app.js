require('dotenv').config();
const express = require('express');

const cepRoutes = require('./src/routes/cepRoutes');
const climaRoutes = require('./src/routes/climaRoutes');
const errorHandler = require('./src/middlewares/errorHandler');

const app = express();

// Middlewares globais
app.use(express.json());

// Log de requisições (simples, sem dependência extra)
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Servir arquivos estáticos (Frontend)
const path = require('path');
app.use(express.static(path.join(__dirname, 'public')));

// Rota de health check
app.get('/health', (_req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: `${Math.floor(process.uptime())}s`,
  });
});

// Rotas da aplicação
app.use('/api/cep', cepRoutes);
app.use('/api/clima', climaRoutes);

// Rota não encontrada (404)
app.use((_req, res) => {
  res.status(404).json({
    erro: 'Rota não encontrada',
    mensagem: 'Verifique a URL e tente novamente.',
  });
});

// Middleware centralizado de tratamento de erros (deve ser o último)
app.use(errorHandler);

module.exports = app;
