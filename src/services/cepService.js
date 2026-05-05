const axios = require('axios');
const CepDTO = require('../dtos/CepDTO');

const VIACEP_BASE_URL = process.env.VIACEP_BASE_URL || 'https://viacep.com.br/ws';

/**
 * Valida o formato do CEP informado.
 * Aceita CEPs com ou sem hífen: "01001000" ou "01001-000".
 *
 * @param {string} cep
 * @returns {boolean}
 */
function validarCep(cep) {
  return /^\d{5}-?\d{3}$/.test(cep);
}

/**
 * Remove caracteres não numéricos do CEP.
 * @param {string} cep
 * @returns {string}
 */
function sanitizarCep(cep) {
  return cep.replace(/\D/g, '');
}

/**
 * Busca informações de endereço a partir de um CEP.
 *
 * @param {string} cep - CEP no formato "01001000" ou "01001-000"
 * @returns {Promise<CepDTO>}
 * @throws {Error} Quando o CEP é inválido, não encontrado ou há falha de conexão
 */
async function buscarEnderecoPorCep(cep) {
  if (!validarCep(cep)) {
    const erro = new Error('CEP inválido. Informe 8 dígitos numéricos (ex: 01001-000).');
    erro.statusCode = 400;
    throw erro;
  }

  const cepLimpo = sanitizarCep(cep);

  try {
    const { data } = await axios.get(`${VIACEP_BASE_URL}/${cepLimpo}/json/`, {
      timeout: 8000,
    });

    // A API ViaCEP retorna { erro: true } quando o CEP não é encontrado
    if (data.erro) {
      const erro = new Error(`CEP "${cep}" não encontrado.`);
      erro.statusCode = 404;
      throw erro;
    }

    return new CepDTO(data);
  } catch (err) {
    // Re-lança erros já tratados
    if (err.statusCode) throw err;

    // Trata falhas de rede/timeout
    if (err.code === 'ECONNABORTED' || err.code === 'ETIMEDOUT') {
      const erro = new Error('Tempo limite excedido ao consultar a API ViaCEP.');
      erro.statusCode = 504;
      throw erro;
    }

    const erro = new Error('Falha ao se comunicar com a API ViaCEP. Tente novamente mais tarde.');
    erro.statusCode = 502;
    throw erro;
  }
}

module.exports = { buscarEnderecoPorCep };
