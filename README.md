# Weather & CEP API — Backend Intermediador

Este projeto é uma aplicação backend desenvolvida em **Node.js com Express** para a disciplina de Engenharia de Software (5º Período - FANS). O objetivo principal é consumir APIs externas públicas, processar os dados e disponibilizá-los através de endpoints próprios, seguindo uma arquitetura organizada em camadas.

---

## 🌐 Sobre as APIs Utilizadas

Uma dúvida comum é: *"Como as APIs são reais se eu não criei nenhuma chave ou conta?"*

Existem diferentes tipos de APIs na internet. Muitas APIs comerciais (como Google Maps ou OpenAI) exigem uma **API Key** (chave) para identificar quem está usando e cobrar pelo uso. No entanto, este projeto utiliza **APIs Públicas e Abertas**:

1.  **[ViaCEP](https://viacep.com.br/):** É um serviço gratuito e aberto para consulta de CEPs do Brasil. Eles não exigem cadastro nem chaves porque o objetivo deles é fornecer utilidade pública.
2.  **[Open-Meteo](https://open-meteo.com/):** É uma API de meteorologia que utiliza dados de modelos científicos abertos. Eles oferecem acesso gratuito para uso não comercial e educacional sem a necessidade de chaves de API, o que facilita muito o desenvolvimento de estudos como este.

**Sim, os dados são reais e atualizados em tempo real!** Quando você consulta um CEP, o servidor vai até o ViaCEP buscar o endereço. Quando pede o clima, ele vai até o Open-Meteo buscar a temperatura exata daquela latitude/longitude naquele momento.

---

## 🚀 Funcionalidades

-   **Busca de Endereço:** Consulta dados completos de um logradouro a partir do CEP.
-   **Clima por CEP:** Um fluxo completo que busca a cidade pelo CEP e, em seguida, consulta as condições climáticas atuais dessa cidade.
-   **Clima por Cidade:** Consulta direta do clima informando apenas o nome da cidade.
-   **Tratamento de Dados (DTO):** Os dados brutos das APIs externas são filtrados e formatados (ex: códigos numéricos de clima são convertidos para textos como "Céu Limpo" ou "Chuva Leve").
-   **Tratamento de Erros:** Mensagens amigáveis para CEPs inválidos, cidades não encontradas ou falhas de conexão.

---

## 🛠️ Tecnologias

-   **Runtime:** Node.js
-   **Framework:** Express
-   **Cliente HTTP:** Axios (para chamadas externas)
-   **Variáveis de Ambiente:** Dotenv
-   **Padronização:** Camadas (Routes, Controllers, Services, DTOs)

---

## 📂 Estrutura do Projeto

```text
src/
├── controllers/   # Lógica de recebimento de requisições e resposta
├── services/      # Lógica de negócio e integração com APIs externas
├── dtos/          # Objetos de Transferência de Dados (formatação e filtro)
├── routes/        # Definição dos caminhos (endpoints) da API
└── middlewares/   # Tratamento centralizado de erros
```

---

## 🏃 Como Rodar o Projeto

1.  **Instale as dependências:**
    ```bash
    npm install
    ```

2.  **Configure o ambiente:**
    Certifique-se de que o arquivo `.env` existe na raiz com as URLs das APIs (veja o `.env.example`).

3.  **Inicie o servidor:**
    ```bash
    npm start
    ```
    Ou para desenvolvimento com reinício automático:
    ```bash
    npm run dev
    ```

O servidor estará rodando em: `http://localhost:3000`

---

## 📖 Endpoints Principais

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `GET` | `/api/cep/:cep` | Retorna o endereço do CEP informado. |
| `GET` | `/api/clima/:cep` | Retorna endereço + clima atual baseado no CEP. |
| `GET` | `/api/clima/cidade/:cidade` | Retorna o clima pelo nome da cidade. |
| `GET` | `/health` | Verifica a saúde do sistema. |

---
**Desenvolvido para fins acadêmicos - Engenharia de Software FANS.**
