# Relatório de Atividade Prática
## Consumo de API Externa no Back End — Node.js + Express

**Disciplina:** 5º Período — Engenharia de Software — FANS  
**Data:** Abril / 2026

---

## 1. Tecnologia Escolhida

**Node.js com Express**

**Justificativa:**  
O Node.js foi escolhido por sua natureza assíncrona e não-bloqueante, ideal para aplicações que atuam como intermediadoras entre clientes e APIs externas. O modelo orientado a eventos do Node.js permite lidar com múltiplas requisições simultâneas com baixo consumo de recursos. O framework Express foi utilizado por oferecer uma estrutura minimalista e flexível para criação de APIs REST, com suporte nativo a middlewares, facilitando a organização em camadas e o tratamento centralizado de erros.

---

## 2. APIs Externas Utilizadas

### 2.1 ViaCEP
- **URL base:** `https://viacep.com.br/ws`
- **Tipo:** Pública e gratuita, sem necessidade de chave de API
- **Finalidade:** Busca de endereço completo (logradouro, bairro, cidade, estado, IBGE, DDD) a partir de um CEP brasileiro
- **Exemplo de chamada:** `GET https://viacep.com.br/ws/01001000/json/`

### 2.2 Open-Meteo (Geocoding + Forecast)
- **URL de geocoding:** `https://geocoding-api.open-meteo.com/v1/search`
- **URL de previsão:** `https://api.open-meteo.com/v1/forecast`
- **Tipo:** Pública e gratuita, sem necessidade de chave de API
- **Finalidade:** (1) Converter nome de cidade em coordenadas geográficas; (2) Buscar dados climáticos atuais para essas coordenadas
- **Dados retornados:** temperatura, sensação térmica, umidade, velocidade do vento, precipitação e condição climática

---

## 3. Estrutura do Projeto

```
weather-cep-api/
├── server.js                        # Ponto de entrada — inicializa o servidor HTTP
├── app.js                           # Configuração do Express, middlewares e rotas
├── .env                             # Variáveis de ambiente (URLs base das APIs)
├── .env.example                     # Modelo de variáveis de ambiente
├── package.json
└── src/
    ├── controllers/
    │   ├── cepController.js         # Recebe requisição e delega ao cepService
    │   └── climaController.js       # Recebe requisição e delega ao climaService
    ├── services/
    │   ├── cepService.js            # Lógica de negócio: valida CEP, chama ViaCEP
    │   └── climaService.js          # Lógica: geocoding + forecast via Open-Meteo
    ├── dtos/
    │   ├── CepDTO.js                # Formata e filtra dados de endereço
    │   └── ClimaDTO.js              # Formata dados de clima com descrições em PT-BR
    ├── routes/
    │   ├── cepRoutes.js             # Define rotas do recurso /api/cep
    │   └── climaRoutes.js           # Define rotas do recurso /api/clima
    └── middlewares/
        └── errorHandler.js          # Tratamento centralizado de erros HTTP
```

---

## 4. Descrição do Funcionamento

### 4.1 Endpoints Disponíveis

| Método | Endpoint                    | Descrição                                         |
|--------|-----------------------------|---------------------------------------------------|
| GET    | `/health`                   | Status do servidor (uptime e timestamp)           |
| GET    | `/api/cep/:cep`             | Retorna endereço formatado para o CEP informado   |
| GET    | `/api/clima/:cep`           | Fluxo completo: endereço + clima pelo CEP         |
| GET    | `/api/clima/cidade/:cidade` | Retorna clima atual para o nome da cidade         |

---

### 4.2 Fluxo Principal — `GET /api/clima/:cep`

Este é o fluxo mais completo da aplicação, encadeando duas APIs externas:

```
Cliente
  │
  │  GET /api/clima/01001-000
  ▼
[climaController] → valida parâmetros
  │
  ▼
[cepService] → valida formato do CEP
  │  GET https://viacep.com.br/ws/01001000/json/
  ▼
[ViaCEP API] → retorna { localidade: "São Paulo", uf: "SP", ... }
  │
  ▼
[CepDTO] → formata e filtra os dados de endereço
  │
  ▼
[climaService] → usa a cidade para geocoding
  │  GET https://geocoding-api.open-meteo.com/v1/search?name=São Paulo
  ▼
[Open-Meteo Geocoding] → retorna { latitude: -23.5475, longitude: -46.6361 }
  │
  ▼
[climaService] → usa coordenadas para buscar clima
  │  GET https://api.open-meteo.com/v1/forecast?latitude=...&longitude=...
  ▼
[Open-Meteo Forecast] → retorna dados climáticos atuais
  │
  ▼
[ClimaDTO] → formata com unidades e descrições em português
  │
  ▼
Cliente ← { endereco: {...}, clima: { condicao, temperatura, umidade, ... } }
```

---

### 4.3 Tratamento de Dados (DTO)

**CepDTO** — filtra apenas os campos relevantes da resposta bruta do ViaCEP, organizando-os em grupos semânticos (`endereco`, `informacoes`).

**ClimaDTO** — converte os códigos WMO (Weather Interpretation Codes) em descrições legíveis em português (ex.: código `61` → `"Chuva leve"`), e adiciona unidades às grandezas numéricas (ex.: `"23°C"`, `"77%"`, `"10.6 km/h"`).

---

### 4.4 Validações Implementadas

- **Formato do CEP:** aceita `01001000` ou `01001-000`; rejeita com status `400` se o formato for inválido
- **CEP inexistente:** a API ViaCEP retorna `{ erro: true }` para CEPs não cadastrados; o backend trata isso com status `404`
- **Cidade não encontrada:** se a geocoding API não retornar resultados, responde com status `404`
- **Nome de cidade muito curto:** validação mínima de 2 caracteres no controller
- **Timeouts de rede:** erros `ECONNABORTED` / `ETIMEDOUT` retornam status `504`
- **Falhas de gateway:** demais erros de comunicação com APIs externas retornam status `502`

---

### 4.5 Variáveis de Ambiente

Todas as URLs das APIs externas são configuradas via arquivo `.env`, seguindo boas práticas de segurança e portabilidade:

```env
PORT=3000
VIACEP_BASE_URL=https://viacep.com.br/ws
OPENMETEO_GEO_URL=https://geocoding-api.open-meteo.com/v1
OPENMETEO_FORECAST_URL=https://api.open-meteo.com/v1
```

---

## 5. Como Executar

```bash
# 1. Entrar na pasta do projeto
cd weather-cep-api

# 2. Instalar dependências
npm install

# 3. Iniciar o servidor
node server.js

# Ou com reload automático (requer nodemon):
npm run dev
```

O servidor estará disponível em: **http://localhost:3000**

---

## 6. Exemplos de Requisição e Resposta

### Exemplo 1 — Consultar endereço por CEP

**Requisição:**
```
GET http://localhost:3000/api/cep/01001-000
```

**Resposta (200 OK):**
```json
{
  "cep": "01001-000",
  "endereco": {
    "logradouro": "Praça da Sé",
    "bairro": "Sé",
    "cidade": "São Paulo",
    "estado": "SP"
  },
  "informacoes": {
    "codigoIBGE": "3550308",
    "ddd": "11"
  }
}
```

---

### Exemplo 2 — Clima completo pelo CEP

**Requisição:**
```
GET http://localhost:3000/api/clima/01001-000
```

**Resposta (200 OK):**
```json
{
  "endereco": {
    "cep": "01001-000",
    "endereco": {
      "logradouro": "Praça da Sé",
      "bairro": "Sé",
      "cidade": "São Paulo",
      "estado": "SP"
    },
    "informacoes": { "codigoIBGE": "3550308", "ddd": "11" }
  },
  "clima": {
    "local": "São Paulo - SP",
    "coordenadas": { "latitude": -23.5475, "longitude": -46.63611 },
    "clima": {
      "condicao": "Chuva leve",
      "temperatura": "23°C",
      "sensacaoTermica": "24.8°C",
      "umidade": "77%",
      "velocidadeVento": "10.6 km/h",
      "precipitacao": "0.6 mm"
    },
    "atualizadoEm": "2026-04-29T15:45"
  }
}
```

---

### Exemplo 3 — Clima por nome de cidade

**Requisição:**
```
GET http://localhost:3000/api/clima/cidade/Belo%20Horizonte
```

**Resposta (200 OK):**
```json
{
  "local": "Belo Horizonte",
  "coordenadas": { "latitude": -19.92083, "longitude": -43.93778 },
  "clima": {
    "condicao": "Encoberto",
    "temperatura": "26.5°C",
    "sensacaoTermica": "25.5°C",
    "umidade": "40%",
    "velocidadeVento": "10.7 km/h",
    "precipitacao": "0 mm"
  },
  "atualizadoEm": "2026-04-29T15:45"
}
```

---

### Exemplo 4 — Erro: CEP não encontrado

**Requisição:**
```
GET http://localhost:3000/api/cep/00000-000
```

**Resposta (404 Not Found):**
```json
{
  "erro": "Não Encontrado",
  "mensagem": "CEP \"00000-000\" não encontrado.",
  "statusCode": 404
}
```

---

## 7. Dependências Utilizadas

| Pacote   | Versão  | Finalidade                                        |
|----------|---------|---------------------------------------------------|
| express  | ^4.19.2 | Framework HTTP para criação da API REST           |
| axios    | ^1.7.2  | Cliente HTTP para consumo das APIs externas       |
| dotenv   | ^16.4.5 | Carregamento de variáveis de ambiente do `.env`   |
| nodemon  | ^3.1.4  | Reinício automático do servidor em desenvolvimento|
