const { Router } = require('express');
const { consultarClimaPorCep, consultarClimaPorCidade } = require('../controllers/climaController');

const router = Router();

/**
 * GET /api/clima/cidade/:cidade
 * Retorna clima atual para o nome da cidade informado.
 * IMPORTANTE: esta rota deve vir ANTES de /:cep para evitar conflito de parâmetros.
 *
 * Exemplo: GET /api/clima/cidade/São Paulo
 */
router.get('/cidade/:cidade', consultarClimaPorCidade);

/**
 * GET /api/clima/:cep
 * Fluxo completo: consulta endereço pelo CEP e depois busca o clima da cidade.
 *
 * Exemplo: GET /api/clima/01001-000
 */
router.get('/:cep', consultarClimaPorCep);

module.exports = router;
