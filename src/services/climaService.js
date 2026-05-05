const axios = require('axios');
const ClimaDTO = require('../dtos/ClimaDTO');

const GEO_URL = process.env.OPENMETEO_GEO_URL || 'https://geocoding-api.open-meteo.com/v1';
const FORECAST_URL = process.env.OPENMETEO_FORECAST_URL || 'https://api.open-meteo.com/v1';

// Variáveis climáticas que serão solicitadas à API Open-Meteo
const VARIAVEIS_CLIMA = [
  'temperature_2m',
  'apparent_temperature',
  'relative_humidity_2m',
  'precipitation',
  'weather_code',
  'wind_speed_10m',
].join(',');

/**
 * Busca as coordenadas geográficas (lat/long) de uma cidade via Open-Meteo Geocoding API.
 *
 * @param {string} nomeCidade
 * @returns {Promise<{nome: string, latitude: number, longitude: number, pais: string}>}
 */
async function buscarCoordenadas(nomeCidade) {
  try {
    const { data } = await axios.get(`${GEO_URL}/search`, {
      params: {
        name: nomeCidade,
        count: 1,
        language: 'pt',
        format: 'json',
      },
      timeout: 8000,
    });

    if (!data.results || data.results.length === 0) {
      const erro = new Error(`Cidade "${nomeCidade}" não encontrada.`);
      erro.statusCode = 404;
      throw erro;
    }

    const resultado = data.results[0];
    return {
      nome: resultado.name,
      latitude: resultado.latitude,
      longitude: resultado.longitude,
      pais: resultado.country,
    };
  } catch (err) {
    if (err.statusCode) throw err;

    if (err.code === 'ECONNABORTED' || err.code === 'ETIMEDOUT') {
      const erro = new Error('Tempo limite excedido ao buscar coordenadas da cidade.');
      erro.statusCode = 504;
      throw erro;
    }

    const erro = new Error('Falha ao consultar coordenadas geográficas.');
    erro.statusCode = 502;
    throw erro;
  }
}

/**
 * Busca dados climáticos atuais para uma cidade pelo nome.
 *
 * @param {string} nomeCidade
 * @param {string|null} estado - UF do estado (opcional, para exibição)
 * @returns {Promise<ClimaDTO>}
 */
async function buscarClimaPorCidade(nomeCidade, estado = null) {
  const coordenadas = await buscarCoordenadas(nomeCidade);

  try {
    const { data } = await axios.get(`${FORECAST_URL}/forecast`, {
      params: {
        latitude: coordenadas.latitude,
        longitude: coordenadas.longitude,
        current: VARIAVEIS_CLIMA,
        timezone: 'America/Sao_Paulo',
        wind_speed_unit: 'kmh',
      },
      timeout: 8000,
    });

    if (!data.current) {
      const erro = new Error('Dados climáticos não disponíveis para esta localidade.');
      erro.statusCode = 502;
      throw erro;
    }

    return new ClimaDTO({
      cidade: coordenadas.nome,
      estado,
      latitude: coordenadas.latitude,
      longitude: coordenadas.longitude,
      current: data.current,
    });
  } catch (err) {
    if (err.statusCode) throw err;

    if (err.code === 'ECONNABORTED' || err.code === 'ETIMEDOUT') {
      const erro = new Error('Tempo limite excedido ao consultar dados climáticos.');
      erro.statusCode = 504;
      throw erro;
    }

    const erro = new Error('Falha ao consultar a API de clima Open-Meteo.');
    erro.statusCode = 502;
    throw erro;
  }
}

module.exports = { buscarClimaPorCidade };
