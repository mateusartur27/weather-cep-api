const { Router } = require('express');
const { consultarCep } = require('../controllers/cepController');

const router = Router();

/**
 * GET /api/cep/:cep
 * Retorna endereço formatado para o CEP informado.
 *
 * Exemplo: GET /api/cep/01001-000
 */
router.get('/:cep', consultarCep);

module.exports = router;
