# 🎬 Mini TMDB — API + Site (projeto didático)

API REST simples de filmes/séries, feita para uma **aula de introdução a APIs REST**.
Objetivo: explorar via `curl` e Python (`requests`) os conceitos de **headers x
body**, **path params x query params**, **JSON**, **autenticação com token** e
**status codes**.

Stack: **Node.js + Express + SQLite** (arquivo local, sem instalar servidor de banco)
+ **Swagger/OpenAPI** gerado automaticamente + um **site HTML simples** pra visualizar
os filmes.

> 🎓 Vai dar aula com esse projeto? Veja o roteiro pronto em **[`AULA.md`](./AULA.md)**.
> 🖼️ Quer incluir filmes com pôster real via `cmd.exe`? Veja **[`COMANDOS-CMD.md`](./COMANDOS-CMD.md)**.

---

## 🌐 Site no ar

Não precisa instalar nada pra testar — o projeto já está publicado:

| O quê | URL |
|---|---|
| 🎞️ Site (lista de filmes) | https://api-filmes-qggs.onrender.com |
| 📘 Documentação Swagger | https://api-filmes-qggs.onrender.com/api-docs |
| 🔌 API (base) | https://api-filmes-qggs.onrender.com/api/filmes |

> ⚠️ **Plano gratuito do Render:** o serviço "dorme" depois de ~15 min sem acessos
> (o primeiro acesso depois disso demora uns 30-50s pra "acordar"), e o disco
> **não é permanente** — a cada reinício (por inatividade ou por um novo deploy) o
> banco volta pro estado original, com os 10 filmes de exemplo. Bom pra sempre
> começar a aula do zero, mas filmes criados por `POST`/`PUT` não ficam salvos
> pra sempre.

Todo o resto deste README usa `http://localhost:3000` nos exemplos (rodando
local) — **funciona do mesmo jeito trocando por `https://api-filmes-qggs.onrender.com`**,
sem mudar mais nada no comando.

### Publicar sua própria cópia

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/g-camolezi/api-filmes)

O repositório já vem com um `render.yaml` configurado. Clique no botão acima, crie
conta/faça login no [Render](https://render.com) (dá pra entrar com a conta do
GitHub), autorize o acesso ao repositório e confirme a criação do serviço — em
alguns minutos o site fica no ar num link parecido. A partir daí, **todo `git push`
na branch `main` atualiza o site sozinho** (deploy automático).

> ⚠️ Se o build falhar com um erro de compilação do `better-sqlite3` (algo como
> `has no member named 'This'` vindo do `node-gyp`), é porque o Render escolheu uma
> versão do Node muito nova, incompatível com o módulo nativo do banco. O
> `render.yaml` já fixa `NODE_VERSION: 20.18.1` pra evitar isso — se ainda assim
> acontecer, confira em Settings → Environment se essa variável está definida.

---

## 🚀 Como rodar localmente

Pré-requisito: [Node.js](https://nodejs.org/) instalado (versão 18 a 22).

```bash
npm install
npm start
```

Isso já cria e popula o banco SQLite (`db/filmes.db`) automaticamente na primeira
execução, com 10 filmes de exemplo. Depois, é só abrir:

| O quê | URL |
|---|---|
| 🎞️ Site (lista de filmes) | http://localhost:3000 |
| 📘 Documentação Swagger | http://localhost:3000/api-docs |
| 🔌 API (base) | http://localhost:3000/api/filmes |

Para parar o servidor: `Ctrl + C` no terminal.

Se quiser resetar os dados para o estado original, apague o arquivo `db/filmes.db`
(e `db/filmes.db-wal` / `db/filmes.db-shm`, se existirem) e rode `npm start` de novo.

---

## 🗂️ Modelo de dados (`filmes`)

```json
{
  "id": 1,
  "titulo": "Vingadores: Ultimato",
  "ano": 2019,
  "nota": 8.4,
  "sinopse": "Após os eventos devastadores de Guerra Infinita...",
  "generos": ["acao", "aventura", "ficcao"],
  "diretor": { "nome": "Anthony Russo", "nacionalidade": "EUA" },
  "imagem": "https://upload.wikimedia.org/wikipedia/en/0/0d/Avengers_Endgame_poster.jpg"
}
```

- `titulo` (string) e `ano` (inteiro) são **obrigatórios**.
- `nota` (número), `sinopse` (string), `generos` (lista de strings), `diretor`
  (objeto `{nome, nacionalidade}`) e `imagem` (string com uma URL) são **opcionais**.
- O campo `imagem` guarda só o **link** da imagem (texto), não o arquivo em si —
  veja a explicação completa mais abaixo.

---

## 📌 Endpoints

Base URL local: `http://localhost:3000` (ou `https://api-filmes-qggs.onrender.com`, ver acima).

### `GET /api/filmes` — lista todos os filmes

Aceita **query params** opcionais para filtrar:
- `?ano=2021` → filtra por ano exato
- `?generos=acao` → filtra por gênero (compara dentro da lista `generos`)

```bash
curl http://localhost:3000/api/filmes
curl "http://localhost:3000/api/filmes?ano=2021"
curl "http://localhost:3000/api/filmes?generos=acao"
curl "http://localhost:3000/api/filmes?ano=2021&generos=ficcao"
```
→ **200 OK**

---

### `GET /api/filmes/:id` — busca um filme pelo id (**path param**)

```bash
curl http://localhost:3000/api/filmes/1
```
→ **200 OK**

```bash
curl -i http://localhost:3000/api/filmes/999
```
→ **404 Not Found** (id que não existe)
```json
{ "erro": "Filme não encontrado", "mensagem": "Não existe filme com id 999." }
```

---

### `POST /api/filmes` — cria um filme novo (**body em JSON**, **rota protegida**)

Exige autenticação: header `Authorization: Bearer <token>` (veja seção de login
abaixo). Sem o header → `401 Unauthorized`. Com token inválido → `403 Forbidden`.

```bash
curl -X POST http://localhost:3000/api/filmes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer SEU_TOKEN_AQUI" \
  -d '{
    "titulo": "Oppenheimer",
    "ano": 2023,
    "nota": 8.9,
    "sinopse": "A história do físico J. Robert Oppenheimer.",
    "generos": ["drama", "historia"],
    "diretor": { "nome": "Christopher Nolan", "nacionalidade": "Reino Unido" },
    "imagem": "https://upload.wikimedia.org/wikipedia/en/4/4a/Oppenheimer_(film).jpg"
  }'
```
→ **201 Created**, devolve o filme criado (com `id` novo)

**Exemplo de erro proposital** — faltando campo obrigatório (`titulo`):

```bash
curl -i -X POST http://localhost:3000/api/filmes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer SEU_TOKEN_AQUI" \
  -d '{ "ano": 2023 }'
```
→ **400 Bad Request**
```json
{
  "erro": "Dados inválidos",
  "mensagem": "Corrija os campos abaixo e tente novamente.",
  "detalhes": ["O campo 'titulo' é obrigatório e deve ser um texto não vazio."],
  "exemplo": { "titulo": "Oppenheimer", "ano": 2023, "...": "..." }
}
```

---

### `PUT /api/filmes/:id` — atualiza um filme existente (**rota protegida**)

Funciona como o POST (mesmas validações — `titulo` e `ano` continuam obrigatórios,
e também exige o header `Authorization: Bearer <token>`), mas usa o `id` na URL
(**path param**) e substitui os dados do filme.

```bash
curl -X PUT http://localhost:3000/api/filmes/1 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer SEU_TOKEN_AQUI" \
  -d '{
    "titulo": "Vingadores: Ultimato",
    "ano": 2019,
    "nota": 9.0,
    "sinopse": "Nova sinopse atualizada.",
    "generos": ["acao", "aventura"],
    "diretor": { "nome": "Anthony Russo", "nacionalidade": "EUA" }
  }'
```
→ **200 OK**

```bash
curl -i -X PUT http://localhost:3000/api/filmes/999 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer SEU_TOKEN_AQUI" \
  -d '{ "titulo": "Não existe", "ano": 2020 }'
```
→ **404 Not Found**

---

### `DELETE /api/filmes/:id` — remove um filme (**rota protegida**)

Exige autenticação: header `Authorization: Bearer <token>` (veja seção de login
abaixo).

```bash
curl -i -X DELETE http://localhost:3000/api/filmes/5
```
→ **401 Unauthorized** (não mandou o header `Authorization`)
```json
{
  "erro": "Não autenticado",
  "mensagem": "Essa rota exige autenticação. Envie o header 'Authorization: Bearer <token>'. Faça login em POST /api/auth/login para obter um token."
}
```

```bash
curl -i -X DELETE http://localhost:3000/api/filmes/5 \
  -H "Authorization: Bearer token-invalido-de-mentira"
```
→ **403 Forbidden** (mandou um token, mas ele é inválido/expirado)
```json
{ "erro": "Token inválido", "mensagem": "O token fornecido é inválido ou expirou. Faça login novamente em POST /api/auth/login para obter um novo token." }
```

```bash
curl -i -X DELETE http://localhost:3000/api/filmes/5 \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```
→ **200 OK** (com um token válido, ver fluxo completo abaixo)

---

### `POST /api/auth/login` — login (credenciais fixas: `admin` / `1234`)

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{ "usuario": "admin", "senha": "1234" }'
```
→ **200 OK**
```json
{ "token": "eyJhbGciOi...", "tipo": "Bearer", "expiraEm": "1h" }
```

```bash
curl -i -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{ "usuario": "admin", "senha": "senha-errada" }'
```
→ **401 Unauthorized** (credenciais incorretas)

```bash
curl -i -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{ "usuario": "admin" }'
```
→ **400 Bad Request** (faltou o campo `senha` no body)

---

### `GET /api/erro-forcado` — força um erro 500 (só para demonstração)

```bash
curl -i http://localhost:3000/api/erro-forcado
```
→ **500 Internal Server Error**
```json
{ "erro": "Erro interno do servidor", "mensagem": "Erro forçado de propósito, só para fins de demonstração em aula!" }
```

---

## 🔐 Fluxo completo: login → pegar token → usar no POST/PUT/DELETE

`POST`, `PUT` e `DELETE` são todas **rotas protegidas** — só o `GET` é livre.

### No terminal (cmd/bash), passo a passo:

```bash
# 1) Login (guarda a resposta pra copiar o token manualmente)
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{ "usuario": "admin", "senha": "1234" }'

# Copie o valor de "token" da resposta e cole abaixo no lugar de SEU_TOKEN_AQUI

# 2) Usa o token pra criar um filme novo
curl -X POST http://localhost:3000/api/filmes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer SEU_TOKEN_AQUI" \
  -d '{ "titulo": "Oppenheimer", "ano": 2023 }'

# 3) Usa o token pra deletar o filme de id 10
curl -i -X DELETE http://localhost:3000/api/filmes/10 \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

### Em uma linha só (bash/git-bash/mac/linux, salva o token numa variável):

```bash
TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{ "usuario": "admin", "senha": "1234" }' | python3 -c "import sys,json;print(json.load(sys.stdin)['token'])")

curl -i -X DELETE http://localhost:3000/api/filmes/10 \
  -H "Authorization: Bearer $TOKEN"
```

> No `cmd.exe` (Windows) essa sintaxe não funciona — veja **[`COMANDOS-CMD.md`](./COMANDOS-CMD.md)**.

### Em Python (`requests`) — ótimo pra segunda parte da aula:

```python
import requests

BASE_URL = "http://localhost:3000"

# 1) Login
resposta_login = requests.post(
    f"{BASE_URL}/api/auth/login",
    json={"usuario": "admin", "senha": "1234"}
)
print(resposta_login.status_code, resposta_login.json())

token = resposta_login.json()["token"]
headers = {"Authorization": f"Bearer {token}"}

# 2) Usa o token no header Authorization pra criar um filme
resposta_post = requests.post(
    f"{BASE_URL}/api/filmes",
    headers=headers,
    json={"titulo": "Oppenheimer", "ano": 2023},
)
print(resposta_post.status_code, resposta_post.json())

# 3) Usa o token pra deletar um filme
resposta_delete = requests.delete(f"{BASE_URL}/api/filmes/10", headers=headers)
print(resposta_delete.status_code, resposta_delete.json())

# 4) Tentando sem token (pra comparar) -> 401
resposta_sem_token = requests.delete(f"{BASE_URL}/api/filmes/9")
print(resposta_sem_token.status_code, resposta_sem_token.json())

# 5) Tentando com token errado -> 403
headers_errado = {"Authorization": "Bearer token-invalido"}
resposta_token_errado = requests.delete(f"{BASE_URL}/api/filmes/9", headers=headers_errado)
print(resposta_token_errado.status_code, resposta_token_errado.json())
```

---

## 📋 Resumo dos status codes usados

| Código | Quando acontece |
|---|---|
| `200 OK` | GET, PUT e DELETE bem-sucedidos |
| `201 Created` | POST bem-sucedido (filme criado) |
| `400 Bad Request` | Faltou campo obrigatório, ou campo com tipo errado, ou JSON malformado |
| `401 Unauthorized` | POST/PUT/DELETE sem header `Authorization`, ou login com usuário/senha errados |
| `403 Forbidden` | POST/PUT/DELETE com token presente, porém inválido/expirado |
| `404 Not Found` | id de filme que não existe, ou rota da API que não existe |
| `500 Internal Server Error` | Erro inesperado no servidor (demonstrado em `/api/erro-forcado`) |

---

## 🗄️ Olhando o banco de dados de verdade

O site e a API são só duas formas de olhar pro mesmo banco SQLite
(`db/filmes.db`). Pra mostrar o banco cru, sem instalar nada extra (rodando
local, com o projeto já clonado):

```bash
npm run mostrar-banco
```

Isso imprime a tabela `filmes` exatamente como o SQLite guarda — os campos
`generos` e `diretor` aparecem como **texto JSON puro** (ex:
`'["acao","aventura"]'`), sem o tratamento que a API faz antes de responder (veja
`db/helpers.js`). Bom pra mostrar a diferença entre "o que o banco guarda" e "o
que a API entrega".

Prefere uma visão tipo planilha? Abra o mesmo arquivo `db/filmes.db` com o
[DB Browser for SQLite](https://sqlitebrowser.org/) (gratuito, multiplataforma).

> Esse comando só funciona **local** — o banco do site publicado no Render roda
> num servidor sem acesso via terminal.

---

## 🖼️ Como funciona o campo `imagem`

O banco **não guarda a foto em si**, só guarda um **texto com o endereço (URL)** de
onde a imagem está hospedada — exatamente como o TMDB de verdade faz com os pôsteres.
Quando o navegador (ou o Swagger) recebe esse texto num campo `<img src="...">`, ele
faz uma **segunda requisição HTTP**, separada da chamada à nossa API, só para baixar
os bytes da imagem direto do serviço que a hospeda.

Nos dados de exemplo (`db/database.js`), cada filme usa a URL do **pôster oficial
real**, hospedado no Wikimedia (mesmo serviço que hospeda as imagens da
Wikipédia), por exemplo:

```
https://upload.wikimedia.org/wikipedia/en/8/8e/Dune_(2021_film).jpg
```

Pra ver a lista completa dos pôsteres usados, ou pra incluir filmes novos com
imagem real via `cmd.exe` (Prompt de Comando do Windows), veja o guia
**[`COMANDOS-CMD.md`](./COMANDOS-CMD.md)**.

No site (`public/index.html`), cada card já vem com uma tag `<img>` apontando pra
esse campo:
```html
<img src="${urlImagem}" alt="Pôster de ${filme.titulo}" />
```

Você pode trocar por qualquer URL de imagem real (ex: de um poster hospedado em
outro site) — basta mandar essa URL no campo `imagem` ao criar/atualizar um filme:

```bash
curl -X PUT http://localhost:3000/api/filmes/1 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer SEU_TOKEN_AQUI" \
  -d '{
    "titulo": "Vingadores: Ultimato",
    "ano": 2019,
    "imagem": "https://minha-url-de-imagem.com/poster.jpg"
  }'
```

Se o campo vier vazio (`null`), o site mostra um placeholder cinza no lugar
("Sem imagem"), pra não quebrar o layout.

---

## 🗒️ Notas para quem vai dar a aula

- CORS está liberado (`cors()` sem restrições) — dá pra testar direto do navegador/console também.
- Todas as respostas de erro são **JSON estruturado** (nunca a página de erro HTML padrão do Express).
- `POST`, `PUT` e `DELETE` exigem token; só `GET` é público.
- O token é um JWT bem simples, assinado com um segredo fixo no código (`middleware/auth.js`) —
  deixado assim de propósito, só pra fins didáticos. **Não é seguro para produção.**
- O banco é um arquivo SQLite (`db/filmes.db`), populado automaticamente na primeira execução
  (veja `db/database.js`). Apague o arquivo para resetar os dados localmente — no deploy do
  Render isso acontece sozinho a cada reinício (ver seção "Site no ar" acima).
- A documentação Swagger é gerada automaticamente a partir de comentários `@openapi` nos
  arquivos de `routes/*.js` (usando `swagger-jsdoc` + `swagger-ui-express`) — em `/api-docs`
  dá pra testar os endpoints direto pelo navegador com o botão "Try it out".

## 📁 Estrutura do projeto

```
aula2/
├── db/
│   ├── database.js     # conexão SQLite + criação da tabela + seed inicial
│   ├── helpers.js       # conversão linha do banco <-> objeto JS/JSON
│   ├── mostrar-banco.js  # script pra imprimir a tabela crua no terminal
│   └── filmes.db          # criado automaticamente (não versionar)
├── middleware/
│   └── auth.js          # geração e verificação do token Bearer
├── routes/
│   ├── filmes.js         # CRUD de filmes
│   └── auth.js            # login
├── public/
│   └── index.html          # site simples de visualização
├── server.js                # ponto de entrada (Express, Swagger, CORS, etc)
├── swagger.js                 # configuração do swagger-jsdoc
├── render.yaml                  # configuração de deploy no Render
├── AULA.md                        # roteiro de aula pronto (pra quem vai ensinar)
├── COMANDOS-CMD.md                  # comandos curl adaptados pro cmd.exe (Windows)
└── package.json
```
