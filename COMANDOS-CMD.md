# 💻 Comandos via cmd.exe — incluir filmes com imagens reais

Os exemplos do `README.md` usam sintaxe de **bash/Git Bash** (`\` no fim da linha,
aspas simples `'...'`). Isso **não funciona no Prompt de Comando do Windows**
(`cmd.exe`). Este guia traz os mesmos comandos adaptados pro `cmd.exe`, já usando
**imagens reais de pôster** (hospedadas no Wikimedia, o mesmo serviço que hospeda
as imagens da Wikipédia) em vez dos placeholders cinza.

> Pré-requisito: o servidor precisa estar rodando (`npm start`) em outra janela do
> cmd, ou os comandos abaixo não vão ter ninguém pra responder.
>
> **Alternativa sem instalar nada:** o site já está no ar em
> **https://api-filmes-qggs.onrender.com** — nesse caso troque
> `http://localhost:3000` por essa URL em todos os comandos abaixo (não precisa
> rodar `npm start`). Único detalhe: no plano gratuito o banco reseta quando o
> servidor reinicia por inatividade, então filmes criados não ficam salvos pra
> sempre.

> 🔐 **`POST` e `PUT` agora são rotas protegidas** (só o `GET` é público). Antes de
> criar ou atualizar um filme você precisa fazer login e usar o token — veja o
> passo "Login" logo abaixo antes de tentar os exemplos de `POST`/`PUT`.

---

## ⚠️ Duas diferenças importantes entre bash e cmd.exe

1. **Continuar comando em várias linhas:** no bash usa-se `\`, no `cmd.exe` usa-se
   `^` (e não pode ter espaço depois do `^`). O mais simples pra evitar erro é
   escrever **tudo em uma linha só**, como nos exemplos abaixo.
2. **Aspas dentro do JSON:** o `cmd.exe` não entende aspas simples `'...'` como
   "string". Por isso o JSON precisa ir entre aspas duplas `"..."`, e as aspas
   duplas *internas* do JSON precisam ser escapadas com `\"`.

Isso deixa o comando meio "poluído" — se quiser fugir disso, use a **Opção B**
(arquivo `.json`) mostrada mais abaixo, que é bem mais fácil de editar.

---

## 🔑 Passo 0 — Login (obrigatório antes de POST/PUT/DELETE)

O `cmd.exe` puro não tem uma forma fácil de "guardar" o token numa variável a partir
da resposta do `curl` (isso é fácil no bash, mas não no cmd). O jeito mais simples
pra aula é fazer login e **copiar manualmente** o valor de `"token"` que aparecer:

```cmd
curl -X POST http://localhost:3000/api/auth/login -H "Content-Type: application/json" -d "{\"usuario\": \"admin\", \"senha\": \"1234\"}"
```

Copie o texto grande do `"token"` — você vai colar ele no lugar de `SEU_TOKEN_AQUI`
em todos os comandos abaixo. O token expira em 1h; se der `403`, é só logar de novo.

---

## 🖼️ Opção A — tudo na linha de comando (aspas escapadas)

### Criar um filme novo (`POST`) com pôster real

```cmd
curl -X POST http://localhost:3000/api/filmes -H "Content-Type: application/json" -H "Authorization: Bearer SEU_TOKEN_AQUI" -d "{\"titulo\": \"Oppenheimer\", \"ano\": 2023, \"nota\": 8.9, \"sinopse\": \"A historia do fisico J. Robert Oppenheimer.\", \"generos\": [\"drama\", \"historia\"], \"diretor\": {\"nome\": \"Christopher Nolan\", \"nacionalidade\": \"Reino Unido\"}, \"imagem\": \"https://upload.wikimedia.org/wikipedia/en/4/4a/Oppenheimer_(film).jpg\"}"
```

→ `201 Created`, devolve o filme criado com um `id` novo. Sem o header
`Authorization`, essa mesma chamada devolve `401 Unauthorized`.

### Atualizar a imagem de um filme existente (`PUT`)

Exemplo trocando a imagem do filme de id `2` (Duna) por um pôster real:

```cmd
curl -X PUT http://localhost:3000/api/filmes/2 -H "Content-Type: application/json" -H "Authorization: Bearer SEU_TOKEN_AQUI" -d "{\"titulo\": \"Duna\", \"ano\": 2021, \"nota\": 8.0, \"imagem\": \"https://upload.wikimedia.org/wikipedia/en/8/8e/Dune_(2021_film).jpg\"}"
```

Lembrando: no `PUT`, `titulo` e `ano` continuam **obrigatórios** mesmo que você só
queira mudar a imagem — porque o `PUT` substitui o filme inteiro.

---

## 📄 Opção B — usando um arquivo `.json` (recomendado, mais fácil de digitar)

Em vez de escapar aspas, salve o corpo da requisição num arquivo e mande o `curl`
ler esse arquivo com `-d @arquivo.json`.

**1) Crie o arquivo** `filme.json` na pasta do projeto (pode usar o Bloco de Notas
ou o editor de código) com este conteúdo:

```json
{
  "titulo": "Oppenheimer",
  "ano": 2023,
  "nota": 8.9,
  "sinopse": "A historia do fisico J. Robert Oppenheimer.",
  "generos": ["drama", "historia"],
  "diretor": { "nome": "Christopher Nolan", "nacionalidade": "Reino Unido" },
  "imagem": "https://upload.wikimedia.org/wikipedia/en/4/4a/Oppenheimer_(film).jpg"
}
```

**2) Rode no cmd.exe** (troque `SEU_TOKEN_AQUI` pelo token do login):

```cmd
curl -X POST http://localhost:3000/api/filmes -H "Content-Type: application/json" -H "Authorization: Bearer SEU_TOKEN_AQUI" -d @filme.json
```

Pra atualizar (`PUT`), é a mesma ideia — só troca o conteúdo do `.json` e usa:

```cmd
curl -X PUT http://localhost:3000/api/filmes/2 -H "Content-Type: application/json" -H "Authorization: Bearer SEU_TOKEN_AQUI" -d @filme.json
```

---

## 🗑️ DELETE, também com token

```cmd
curl -i -X DELETE http://localhost:3000/api/filmes/2 -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

---

## 🎞️ Tabela com os pôsteres reais já usados no projeto

Esses são os links reais (Wikimedia) que já estão no seed do banco
(`db/database.js`) — úteis se você quiser reaproveitar em outros filmes de teste:

| Filme | URL da imagem |
|---|---|
| Vingadores: Ultimato | `https://upload.wikimedia.org/wikipedia/en/0/0d/Avengers_Endgame_poster.jpg` |
| Duna | `https://upload.wikimedia.org/wikipedia/en/8/8e/Dune_(2021_film).jpg` |
| Duna: Parte Dois | `https://upload.wikimedia.org/wikipedia/en/5/52/Dune_Part_Two_poster.jpeg` |
| Homem-Aranha: Sem Volta Para Casa | `https://upload.wikimedia.org/wikipedia/en/0/00/Spider-Man_No_Way_Home_poster.jpg` |
| Interestelar | `https://upload.wikimedia.org/wikipedia/en/b/bc/Interstellar_film_poster.jpg` |
| O Poderoso Chefão | `https://upload.wikimedia.org/wikipedia/en/1/1c/Godfather_ver1.jpg` |
| Toy Story | `https://upload.wikimedia.org/wikipedia/en/1/13/Toy_Story.jpg` |
| Matrix | `https://upload.wikimedia.org/wikipedia/en/d/db/The_Matrix.png` |
| Pantera Negra | `https://upload.wikimedia.org/wikipedia/en/d/d6/Black_Panther_(film)_poster.jpg` |
| Coringa | `https://upload.wikimedia.org/wikipedia/en/e/e1/Joker_(2019_film)_poster.jpg` |
| Oppenheimer | `https://upload.wikimedia.org/wikipedia/en/4/4a/Oppenheimer_(film).jpg` |

Essas imagens são pôsteres oficiais hospedados nas páginas da Wikipédia em inglês
(uso educacional/didático). Pra um filme que não está nessa lista, busque a página
do filme em `en.wikipedia.org` e use a imagem do card do filme (pôster oficial).
