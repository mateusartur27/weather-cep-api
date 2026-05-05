require('dotenv').config();
const app = require('./app');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`\n🚀 Servidor rodando em http://localhost:${PORT}`);
  console.log(`📄 Endpoints disponíveis:`);
  console.log(`   GET /api/cep/:cep              → Busca endereço pelo CEP`);
  console.log(`   GET /api/clima/:cep            → Busca clima atual pelo CEP`);
  console.log(`   GET /api/clima/cidade/:cidade  → Busca clima atual por nome da cidade`);
  console.log(`   GET /health                    → Status do servidor\n`);
});
