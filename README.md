<h1 align="center">MovieFlix API</h1>

<p align="center">
  API REST para gerenciar um catálogo de filmes e gêneros, com documentação interativa em Swagger.
</p>

<p align="center">
  <a href="#-endpoints">Endpoints</a> •
  <a href="#-instalação">Instalação</a> •
  <a href="#-contato">Contato</a>
</p>

<p align="center">
  <img src="docs/swagger.png" alt="Documentação Swagger da MovieFlix API" width="800">
</p>


> **Status:** em desenvolvimento. Os próximos passos estão no fim deste README.

## 📖 Sobre

Back-end de um catálogo de filmes: permite cadastrar, listar, atualizar e remover filmes e gêneros, filtrar filmes por gênero e consultar estatísticas básicas do catálogo.

Foi desenvolvido durante a trilha Full Stack da DevQuest, com o objetivo de praticar a construção de uma API REST com Node.js, Express, Prisma e PostgreSQL, incluindo validação de dados, tratamento de erros e documentação dos endpoints.

## ✨ Funcionalidades

- 🎬 Cadastro, listagem, atualização e remoção de filmes
- 🏷️ Cadastro, listagem, atualização e remoção de gêneros, com validação dos dados
- 🔎 Filtro de filmes pelo nome do gênero, sem diferenciar maiúsculas de minúsculas
- 📊 Listagem de filmes ordenada por título, com gênero e idioma relacionados, total de filmes e duração média
- 🚫 Bloqueio de duplicidade: títulos de filmes e nomes de gêneros repetidos retornam `409`
- ✅ Respostas com códigos HTTP adequados (`201`, `400`, `404`, `409` e `500`)
- 📚 Documentação interativa com Swagger em `/docs`
- 🐳 Ambiente configurado com Docker e Docker Compose

## 🛠️ Tecnologias

- **Back-end:** Node.js, Express, TypeScript
- **Banco de dados:** PostgreSQL, Prisma ORM
- **Documentação:** Swagger (swagger-ui-express)
- **Outros:** Docker, Docker Compose, dotenv

## 📡 Endpoints

| Método   | Rota                 | Descrição                                                                       |
| -------- | -------------------- | ------------------------------------------------------------------------------- |
| `GET`    | `/movies`            | Lista os filmes ordenados por título, com gênero, idioma, total e duração média |
| `GET`    | `/movies/:genreName` | Filtra os filmes pelo nome do gênero                                            |
| `POST`   | `/movies`            | Cadastra um filme                                                               |
| `PUT`    | `/movies/:id`        | Atualiza um filme                                                               |
| `DELETE` | `/movies/:id`        | Remove um filme                                                                 |
| `GET`    | `/genres`            | Lista os gêneros em ordem alfabética                                            |
| `POST`   | `/genres`            | Cadastra um gênero                                                              |
| `PUT`    | `/genres/:id`        | Atualiza o nome de um gênero                                                    |
| `DELETE` | `/genres/:id`        | Remove um gênero                                                                |
| `GET`    | `/docs`              | Documentação interativa (Swagger UI)                                            |

**Exemplo de corpo para `POST /movies`:**

```json
{
    "title": "John Wick",
    "genre_id": 1,
    "language_id": 1,
    "oscar_count": 0,
    "release_date": "2014-10-24"
}
```

**Formato da resposta de `GET /movies`:**

```json
{
    "movies": [],
    "totalMovies": 0,
    "averageDuration": null
}
```

## 🧠 Decisões técnicas

- **Busca sem diferenciar maiúsculas de minúsculas:** o filtro por gênero e a checagem de duplicidade usam `mode: 'insensitive'` do Prisma, então "John Wick" e "john wick" são tratados como o mesmo título.
- **Validação antes de gravar:** as rotas verificam se o registro existe antes de atualizar ou remover (retornando `404`), e as rotas de gêneros validam o ID e o nome recebidos (retornando `400`).
- **Duplicidade na edição:** ao renomear um gênero, a checagem ignora o próprio registro (`id: { not: id }`), evitando conflito do gênero com ele mesmo.
- **Média de duração tolerante a dados ausentes:** o cálculo considera apenas filmes que têm duração informada e retorna `null` quando nenhum tem.
- **Prisma ORM:** as relações entre filmes, gêneros e idiomas são declaradas no schema e consultadas com `include`, em vez de SQL manual.

## 🚀 Instalação

**Pré-requisitos:** Node.js 20+, Git e Docker

<!-- CONFERIR antes de publicar: usuário, senha e nome do banco definidos no docker-compose.yml (para o DATABASE_URL), portas do PostgreSQL e do pgAdmin, e se a API também sobe via Docker. Teste tudo clonando o repositório em uma pasta nova. -->

```bash
# Clone o repositório
git clone https://github.com/alanborgesdev/movieflix-api.git
cd movieflix-api

# Instale as dependências
npm install

# Suba os containers definidos no docker-compose.yml (PostgreSQL e pgAdmin)
docker compose up -d
```

Crie um arquivo `.env` na raiz com a URL de conexão do banco:

```env
DATABASE_URL="postgresql://USUARIO:SENHA@localhost:5432/NOME_DO_BANCO"
```

```bash
# Gere o client do Prisma
npx prisma generate

# Aplique as migrations para criar as tabelas
npx prisma migrate deploy

# Rode em modo de desenvolvimento
npm run dev
```

A API fica disponível em `http://localhost:3000` e a documentação em `http://localhost:3000/docs`.

Para gerar o build e rodar a versão compilada:

```bash
npm run build
npm start
```

> **Importante:** a API ainda não possui endpoint para idiomas. Para cadastrar filmes com `POST /movies`, é preciso ter ao menos um gênero (`POST /genres`) e um idioma já existente no banco. Para criar um idioma, rode `npx prisma studio`, abra o modelo de idiomas e adicione um registro. O `id` dele é o `language_id` usado no exemplo acima.

## 🗺️ Próximos passos

- [ ] Criar endpoints para idiomas
- [ ] Adicionar paginação na listagem de filmes
- [ ] Adicionar autenticação
- [ ] Criar testes automatizados
- [ ] Publicar a API online

## 📬 Contato

**Alan Augusto Melo Borges**

[LinkedIn](https://linkedin.com/in/alanborgesdev) • [GitHub](https://github.com/alanborgesdev) • [Portfólio](https://alanborgesdev.com.br) • alanborgesdev0@gmail.com
