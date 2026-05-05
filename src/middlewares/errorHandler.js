/**
 * Middleware centralizado de tratamento de erros.
 * Captura todos os erros lançados pelos controllers/services e
 * retorna uma resposta JSON padronizada ao cliente.
 *
 * Deve ser registrado APÓS todas as rotas no app.js.
 *
 * @param {Error} err
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  const statusCode = err.statusCode || 500;

  // Log interno do erro (não expõe stack ao cliente)
  console.error(`[ERRO ${statusCode}] ${req.method} ${req.url} → ${err.message}`);

  return res.status(statusCode).json({
    erro: obterTituloErro(statusCode),
    mensagem: err.message || 'Erro interno no servidor.',
    statusCode,
  });
}

/**
 * Retorna um título amigável para o status HTTP.
 * @param {number} status
 * @returns {string}
 */
function obterTituloErro(status) {
  const titulos = {
    400: 'Requisição Inválida',
    404: 'Não Encontrado',
    500: 'Erro Interno do Servidor',
    502: 'Erro de Gateway (API Externa)',
    504: 'Tempo Limite Excedido',
  };
  return titulos[status] || 'Erro';
}

module.exports = errorHandler;
