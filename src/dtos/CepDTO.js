/**
 * CepDTO — Objeto de Transferência de Dados para o retorno de CEP.
 * Responsável por formatar e validar os dados vindos da API ViaCEP
 * antes de enviá-los ao cliente.
 */
class CepDTO {
  /**
   * @param {Object} dados - Dados brutos retornados pela API ViaCEP
   */
  constructor(dados) {
    this.cep = dados.cep;
    this.logradouro = dados.logradouro || 'Não informado';
    this.bairro = dados.bairro || 'Não informado';
    this.cidade = dados.localidade;
    this.estado = dados.uf;
    this.ibge = dados.ibge;
    this.ddd = dados.ddd;
  }

  /**
   * Converte o DTO em um objeto JSON limpo para resposta ao cliente.
   * @returns {Object}
   */
  toJSON() {
    return {
      cep: this.cep,
      endereco: {
        logradouro: this.logradouro,
        bairro: this.bairro,
        cidade: this.cidade,
        estado: this.estado,
      },
      informacoes: {
        codigoIBGE: this.ibge,
        ddd: this.ddd,
      },
    };
  }
}

module.exports = CepDTO;
