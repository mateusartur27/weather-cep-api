/**
 * ClimaDTO — Objeto de Transferência de Dados para o retorno de clima.
 * Responsável por formatar e enriquecer os dados brutos da API Open-Meteo
 * com descrições legíveis e unidades amigáveis ao usuário.
 */

// Mapa de WMO Weather Interpretation Codes para descrições em português
const CONDICAO_CLIMA = {
  0: 'Céu limpo',
  1: 'Predominantemente limpo',
  2: 'Parcialmente nublado',
  3: 'Encoberto',
  45: 'Névoa',
  48: 'Névoa com geada',
  51: 'Chuvisco leve',
  53: 'Chuvisco moderado',
  55: 'Chuvisco intenso',
  61: 'Chuva leve',
  63: 'Chuva moderada',
  65: 'Chuva intensa',
  71: 'Neve leve',
  73: 'Neve moderada',
  75: 'Neve intensa',
  80: 'Pancadas de chuva leves',
  81: 'Pancadas de chuva moderadas',
  82: 'Pancadas de chuva violentas',
  95: 'Tempestade com trovões',
  99: 'Tempestade com granizo',
};

class ClimaDTO {
  /**
   * @param {Object} params
   * @param {string} params.cidade       - Nome da cidade
   * @param {string} params.estado       - UF do estado (opcional)
   * @param {number} params.latitude
   * @param {number} params.longitude
   * @param {Object} params.current      - Dados atuais da API Open-Meteo
   */
  constructor({ cidade, estado, latitude, longitude, current }) {
    this.cidade = cidade;
    this.estado = estado || null;
    this.latitude = latitude;
    this.longitude = longitude;
    this.temperatura = current.temperature_2m;
    this.sensacaoTermica = current.apparent_temperature;
    this.umidade = current.relative_humidity_2m;
    this.velocidadeVento = current.wind_speed_10m;
    this.precipitacao = current.precipitation;
    this.codigoClima = current.weather_code;
    this.condicao = CONDICAO_CLIMA[current.weather_code] ?? 'Condição desconhecida';
    this.horario = current.time;
  }

  toJSON() {
    const local = this.estado
      ? `${this.cidade} - ${this.estado}`
      : this.cidade;

    return {
      local,
      coordenadas: {
        latitude: this.latitude,
        longitude: this.longitude,
      },
      clima: {
        condicao: this.condicao,
        temperatura: `${this.temperatura}°C`,
        sensacaoTermica: `${this.sensacaoTermica}°C`,
        umidade: `${this.umidade}%`,
        velocidadeVento: `${this.velocidadeVento} km/h`,
        precipitacao: `${this.precipitacao} mm`,
      },
      atualizadoEm: this.horario,
    };
  }
}

module.exports = ClimaDTO;
