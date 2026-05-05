const { buscarEnderecoPorCep } = require('../services/cepService');

/**
 * Controller de CEP.
 * Recebe a requisição HTTP, delega ao Service e retorna a resposta formatada.
 */

/**
 * GET /api/cep/:cep
 * Retorna informações de endereço para o CEP informado.
 */
async function consultarCep(req, res, next) {
  try {
    const { cep } = req.params;
    const enderecoDTO = await buscarEnderecoPorCep(cep);
    return res.status(200).json(enderecoDTO.toJSON());
  } catch (err) {
    next(err);
  }
}

module.exports = { consultarCep };
