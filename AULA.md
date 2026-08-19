# 🎓 Roteiro de aula — Introdução a APIs REST (Mini TMDB)

Roteiro pronto pra dar aula com esse projeto pra turma de jovens. Pensado pra ser
lido pelo professor/monitor enquanto a galera acompanha na tela (projetor) e depois
reproduz no próprio computador.

**Duração sugerida:** 1h45 a 2h15 (dá pra cortar o Bloco 6 e/ou o Bloco 7 se o
tempo apertar — nenhum dos dois é pré-requisito pros seguintes).
**Pré-requisito:** Node.js instalado, projeto já clonado, `npm install` já rodado
antes da aula (pra não perder tempo baixando pacotes na frente da turma) — **ou**
use o site já publicado (veja abaixo) e pule essa etapa inteira.

> 🌐 **Site já está no ar:** https://api-filmes-qggs.onrender.com — se a turma não
> tiver o ambiente configurado (ou o Wi-Fi local for ruim pra `npm install`), dá pra
> fazer a aula inteira só trocando `http://localhost:3000` por essa URL em todos os
> comandos abaixo, sem instalar nada. Único cuidado: no plano gratuito o servidor
> "dorme" com inatividade e o banco reseta a cada reinício — bom até pra sempre
> começar a aula com os mesmos 10 filmes de exemplo.

---

## 🎯 Objetivo da aula

Ao final, a turma deve conseguir explicar (com as próprias palavras):
- O que é uma API e por que os apps que eles usam (Instagram, jogos, etc.) dependem disso.
- A diferença entre **cliente** e **servidor**.
- O que é **JSON** e por que ele é usado pra "conversar" entre programas.
- A diferença entre **path params** e **query params**.
- O que é o **body** de uma requisição e quando ele é usado.
- Por que existem **status codes** (200, 400, 401, 403, 404, 500) e o que cada um significa.
- Como funciona (na prática) um **login com token**.

---

## 🍔 Bloco 1 — Abertura com analogia (10 min)

Antes de abrir o código, conte essa história:

> "Imagina um restaurante. Você (o **cliente**) não entra na cozinha pra pegar sua
> comida — você faz o pedido pro garçom, ele leva pra cozinha (o **servidor**), e
> volta com o prato pronto. A API é esse garçom: ela recebe o pedido do app (ex:
> Instagram no seu celular), leva pro servidor, e traz a resposta de volta."

Pergunte pra turma: *"quando vocês abrem um app de filme ou o Instagram e a lista
de posts aparece, de onde vêm esses dados?"* — deixa eles chutarem antes de explicar
que vem de uma API.

Aí apresente o projeto: **"hoje vocês vão ser o cliente E vão construir o garçom"**
— o Mini TMDB é uma API de filmes que a gente vai testar de várias formas.

---

## 🚀 Bloco 2 — Subindo o projeto (10 min)

No terminal, com a turma acompanhando:

```bash
npm install
npm start
```

Explique o que aparece no console — o servidor "abriu a cozinha" e está escutando
pedidos na porta 3000. Mostre as 3 URLs que aparecem:

| O quê | URL |
|---|---|
| Site (visual, pros humanos) | http://localhost:3000 |
| Documentação Swagger | http://localhost:3000/api-docs |
| API (o "garçom" de verdade) | http://localhost:3000/api/filmes |

> Se estiver usando o site já publicado em vez de rodar local, pule direto pra
> abrir essas mesmas URLs trocando `localhost:3000` por
> `api-filmes-qggs.onrender.com`.

Abra o site no navegador e mostre os cards de filme com pôster, nota e sinopse —
**esse frontend não guarda dado nenhum, ele só pergunta pra API**. Depois abra a
mesma URL da API (`/api/filmes`) direto no navegador e mostre o JSON cru. Compare:
"o site pega esse texto feio e desenha bonito pra gente".

**Bônus — mostrando o banco de dados de verdade:** o site e a API são só duas
"vitrines" pros mesmos dados. Quem quiser ver o banco por trás de tudo (o arquivo
`db/filmes.db`) sem instalar nenhum programa extra, roda no terminal (com o
servidor rodando local — não funciona contra o site publicado):

```bash
npm run mostrar-banco
```

Isso imprime a tabela `filmes` **crua**, exatamente como o SQLite guarda — repare
que os campos `generos` e `diretor` aparecem como texto JSON puro (ex:
`'["acao","aventura"]'`), sem o tratamento bonito que a API faz antes de responder.
Bom gancho pra explicar: "o banco guarda texto simples; é a API que transforma isso
em JSON estruturado pra quem está do outro lado". Quem preferir uma visão tipo
planilha, dá pra abrir o mesmo arquivo `db/filmes.db` com o
[DB Browser for SQLite](https://sqlitebrowser.org/) (gratuito).

---

## 📬 Bloco 3 — Primeira requisição: GET (15 min)

Abra um segundo terminal (deixa o servidor rodando no primeiro) e rode:

```bash
curl http://localhost:3000/api/filmes
```

Pergunte: *"o que é esse `curl`?"* — é um programinha que faz pedidos HTTP direto do
terminal, sem precisar de navegador. É assim que um app de celular "conversa" com
o servidor por trás dos panos.

Agora busque um filme específico:

```bash
curl http://localhost:3000/api/filmes/1
```

Explique: o `1` no final da URL é um **path param** — faz parte do endereço, como
o número de uma casa na rua. Mostre a diferença com **query param**:

```bash
curl "http://localhost:3000/api/filmes?ano=2021"
curl "http://localhost:3000/api/filmes?generos=acao"
```

> Path param = "qual recurso exato eu quero" (o filme de id 1).
> Query param = "filtros/opções" sobre uma lista (filmes do ano 2021).

Teste também um id que não existe:

```bash
curl -i http://localhost:3000/api/filmes/999
```

E aponte o `404 Not Found` na resposta. Introduz o conceito de **status code**:
"o servidor sempre responde com um número que diz se deu certo ou não, antes mesmo
de olhar o conteúdo".

---

## 📦 Bloco 4 — Body, JSON, POST e por que isso pede login (25 min)

Pergunte: *"pra criar um filme novo, onde eu escrevo o título, o ano, a sinopse...?
Não cabe na URL, né?"* — é aí que entra o **body** (corpo) da requisição.

Tente criar um filme sem se identificar:

```bash
curl -i -X POST http://localhost:3000/api/filmes \
  -H "Content-Type: application/json" \
  -d '{ "titulo": "Oppenheimer", "ano": 2023 }'
```

→ `401 Unauthorized`. Pergunte: *"por que eu consigo VER os filmes sem fazer login,
mas não consigo CRIAR um filme sem provar quem eu sou?"* — deixa a turma especular
(ex: "pra ninguém aleatório poder inventar/estragar os dados do site").

Explique o **login e o token**: compare com uma pulseirinha de show/festa — você
mostra na entrada uma vez (login), ganha a pulseira (token), e depois só precisa
mostrar a pulseira, sem provar sua identidade de novo a cada porta.

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{ "usuario": "admin", "senha": "1234" }'
```

Copie o **token** que voltou e refaça o POST, agora com o header `Authorization`:

```bash
curl -X POST http://localhost:3000/api/filmes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer SEU_TOKEN_AQUI" \
  -d '{
    "titulo": "Oppenheimer",
    "ano": 2023,
    "nota": 8.9,
    "sinopse": "A historia do fisico J. Robert Oppenheimer.",
    "generos": ["drama", "historia"],
    "diretor": { "nome": "Christopher Nolan", "nacionalidade": "Reino Unido" },
    "imagem": "https://upload.wikimedia.org/wikipedia/en/4/4a/Oppenheimer_(film).jpg"
  }'
```

→ `201 Created`. Agora destaque cada peça do comando:
- `-X POST` → o **verbo/método** ("eu quero criar algo", diferente do GET que só lê).
- `-H "Content-Type: application/json"` → um **header**: metadado sobre o pedido
  ("ei servidor, o que eu vou mandar é JSON").
- `-H "Authorization: Bearer ..."` → outro **header**: a "pulseirinha" provando quem
  você é.
- `-d '{...}'` → o **body**: o conteúdo em si, em formato **JSON**.

Compare com uma carta: os headers são o envelope (endereço, remetente, selo), o
body é a carta escrita dentro.

Agora provoque dois erros de propósito:

```bash
# Erro 1: token válido, mas faltou o campo obrigatório "titulo"
curl -i -X POST http://localhost:3000/api/filmes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer SEU_TOKEN_AQUI" \
  -d '{ "ano": 2023 }'
```

→ `400 Bad Request` — reforce que uma boa API **nunca deixa o cliente adivinhando**
o que deu errado.

```bash
# Erro 2: título e ano ok, mas token inventado
curl -i -X POST http://localhost:3000/api/filmes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer token-invalido-de-mentira" \
  -d '{ "titulo": "Teste", "ano": 2023 }'
```

→ `403 Forbidden`. Explique a diferença **401 x 403**: 401 é "eu não sei quem você
é" (faltou se identificar, ou não mandou token nenhum), 403 é "eu sei quem você diz
ser, mas essa identificação não é válida/não te dá permissão".

---

## 🔐 Bloco 5 — DELETE também protegido (15 min)

Reaproveite o mesmo token do Bloco 4 (se já tiver passado de 1h, faça login de
novo). Tente apagar um filme sem token:

```bash
curl -i -X DELETE http://localhost:3000/api/filmes/5
```

→ `401 Unauthorized` — mesma regra do POST. Agora com o token:

```bash
curl -i -X DELETE http://localhost:3000/api/filmes/5 \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

→ `200 OK`. Peça pra turma tentar apagar o **mesmo filme de novo** — o que
acontece? (Resposta: `404`, porque agora ele não existe mais.)

---

## 📘 Bloco 6 — Explorando pelo Swagger (10 min, opcional)

Abra `http://localhost:3000/api-docs` no navegador. Mostre que é a **mesma API**,
só que com uma interface visual pra testar sem decorar comando de terminal — bom
pra quem também vai trabalhar com APIs feitas por outras pessoas no futuro (toda
API profissional tem uma documentação parecida com essa).

Deixe a turma clicar em "Try it out" em algum endpoint e rodar sem usar terminal.

---

## 🐍 Bloco 7 — Testando em Python (15 min)

Mostre que a mesma API responde igual, não importa a ferramenta — curl, Swagger ou
código. Se a turma tiver Python instalado (`pip install requests`), roda isso num
arquivo `.py` ou no terminal interativo do Python:

```python
import requests

BASE_URL = "https://api-filmes-qggs.onrender.com"

# GET simples — lista todos os filmes
resposta = requests.get(f"{BASE_URL}/api/filmes")
print(resposta.status_code, resposta.json())

# GET com path param — busca um filme específico
resposta = requests.get(f"{BASE_URL}/api/filmes/1")
print(resposta.status_code, resposta.json())

# GET com query param — filtra por ano
resposta = requests.get(f"{BASE_URL}/api/filmes", params={"ano": 2021})
print(resposta.status_code, resposta.json())

# Login — pega o token
resposta = requests.post(
    f"{BASE_URL}/api/auth/login",
    json={"usuario": "admin", "senha": "1234"},
)
token = resposta.json()["token"]
headers = {"Authorization": f"Bearer {token}"}

# POST — cria um filme (rota protegida, precisa do token)
novo_filme = {
    "titulo": "Oppenheimer",
    "ano": 2023,
    "nota": 8.9,
    "generos": ["drama", "historia"],
    "diretor": {"nome": "Christopher Nolan", "nacionalidade": "Reino Unido"},
    "imagem": "https://upload.wikimedia.org/wikipedia/en/4/4a/Oppenheimer_(film).jpg",
}
resposta = requests.post(f"{BASE_URL}/api/filmes", headers=headers, json=novo_filme)
print(resposta.status_code, resposta.json())
filme_id = resposta.json()["id"]

# DELETE — apaga o filme que acabou de criar (também precisa do token)
resposta = requests.delete(f"{BASE_URL}/api/filmes/{filme_id}", headers=headers)
print(resposta.status_code, resposta.json())
```

Destaque as diferenças pra quem já viu `curl`/Swagger:
- `requests.get(url, params={...})` monta o `?ano=2021` sozinho — você passa um
  dicionário Python em vez de escrever a URL na mão.
- `json={...}` faz duas coisas de uma vez: transforma o dicionário Python em JSON
  **e** já manda o header `Content-Type: application/json` sozinho — no `curl` você
  tinha que escrever esse header manualmente.
- O token continua sendo um **header comum** (`headers = {"Authorization": ...}`) —
  mesma ideia de sempre, só que guardado numa variável Python em vez de colado no
  comando.

---

## 🏆 Bloco 8 — Desafio final (15–20 min)

Passe esses desafios pra turma resolver sozinha (em duplas, se a turma for grande):

1. Criar um filme novo, com uma imagem de pôster real (veja o arquivo
   `COMANDOS-CMD.md` pra copiar o formato do comando).
2. Atualizar (`PUT`) esse filme mudando a nota.
3. Fazer login, pegar o token e apagar o filme criado.
4. Tentar apagar o mesmo filme de novo — o que acontece? (Discutir: por que agora
   dá `404` em vez de `200`?)
5. **Bônus:** filtrar a lista de filmes por gênero e por ano ao mesmo tempo.

---

## 💬 Perguntas de fixação pro fim da aula

- Qual a diferença entre GET e POST?
- Por que o POST/PUT/DELETE precisam de token e o GET não?
- O que significa um `400` vs um `404` vs um `500`?
- Onde fica o "endereço" de um recurso (path) e onde ficam os "filtros" (query)?
- Por que a imagem do filme não fica guardada dentro do banco de dados?

## 🛠️ Dicas pro professor

- Se alguém esquecer o `Content-Type: application/json`, o Express ainda tenta
  interpretar o body — vale mostrar o que acontece tirando esse header de propósito.
- Erro comum: aspas erradas no JSON do `-d`. Deixe alguém errar e use o erro `400`
  pra reforçar "a API sempre te avisa o que está errado".
- Se a turma usa **Windows/cmd.exe** (e não Git Bash), os comandos com `\` no final
  da linha e aspas simples `'...'` **não funcionam igual** — use o guia
  `COMANDOS-CMD.md`, que tem a sintaxe correta pro Prompt de Comando.
- Se for usar o site publicado no Render em vez de rodar local, avise a turma antes
  de começar que o primeiro acesso pode demorar uns 30-50s (o servidor "acorda").
