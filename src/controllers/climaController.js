const { buscarEnderecoPorCep } = require('../services/cepService');
const { buscarClimaPorCidade } = require('../services/climaService');

/**
 * Controller de Clima.
 * Gerencia os dois endpoints de consulta de clima:
 *   - por CEP (encadeia ViaCEP + Open-Meteo)
 *   - por nome de cidade (apenas Open-Meteo)
 */

/**
 * GET /api/clima/:cep
 * Fluxo completo: CEP → ViaCEP (busca cidade/estado) → Open-Meteo (busca clima) → Cliente
 */
async function consultarClimaPorCep(req, res, next) {
  try {
    const { cep } = req.params;

    // Passo 1: busca endereço para obter cidade e estado
    const enderecoDTO = await buscarEnderecoPorCep(cep);
    const { cidade, estado } = enderecoDTO;

    // Passo 2: usa a cidade para buscar o clima
    const climaDTO = await buscarClimaPorCidade(cidade, estado);

    return res.status(200).json({
      endereco: enderecoDTO.toJSON(),
      clima: climaDTO.toJSON(),
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/clima/cidade/:cidade
 * Busca clima diretamente pelo nome da cidade (sem CEP).
 */
async function consultarClimaPorCidade(req, res, next) {
  try {
    const { cidade } = req.params;

    if (!cidade || cidade.trim().length < 2) {
      const erro = new Error('Nome da cidade inválido. Informe ao menos 2 caracteres.');
      erro.statusCode = 400;
      throw erro;
    }

    const climaDTO = await buscarClimaPorCidade(cidade.trim());

    return res.status(200).json(climaDTO.toJSON());
  } catch (err) {
    next(err);
  }
}

module.exports = { consultarClimaPorCep, consultarClimaPorCidade };
