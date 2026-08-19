// routes/filmes.js
// CRUD completo de filmes: GET (lista + por id), POST, PUT, DELETE.

const express = require("express");
const db = require("../db/database");
const { linhaParaFilme } = require("../db/helpers");
const { exigirToken } = require("../middleware/auth");

const router = express.Router();

// --- Validação -------------------------------------------------------------
// Retorna uma lista de mensagens de erro (vazia se estiver tudo certo).
function validarFilme(body) {
  const erros = [];

  if (
    body.titulo === undefined ||
    body.titulo === null ||
    typeof body.titulo !== "string" ||
    body.titulo.trim() === ""
  ) {
    erros.push("O campo 'titulo' é obrigatório e deve ser um texto não vazio.");
  }

  if (
    body.ano === undefined ||
    body.ano === null ||
    !Number.isInteger(Number(body.ano))
  ) {
    erros.push("O campo 'ano' é obrigatório e deve ser um número inteiro (ex: 2024).");
  }

  if (body.nota !== undefined && body.nota !== null && isNaN(Number(body.nota))) {
    erros.push("O campo 'nota', se enviado, deve ser um número (ex: 8.5).");
  }

  if (body.generos !== undefined && body.generos !== null && !Array.isArray(body.generos)) {
    erros.push("O campo 'generos', se enviado, deve ser uma lista de textos (ex: [\"acao\", \"ficcao\"]).");
  }

  if (
    body.diretor !== undefined &&
    body.diretor !== null &&
    (typeof body.diretor !== "object" || Array.isArray(body.diretor))
  ) {
    erros.push("O campo 'diretor', se enviado, deve ser um objeto (ex: {\"nome\": \"...\", \"nacionalidade\": \"...\"}).");
  }

  if (body.imagem !== undefined && body.imagem !== null && typeof body.imagem !== "string") {
    erros.push("O campo 'imagem', se enviado, deve ser um texto com a URL da imagem (ex: \"https://.../poster.jpg\").");
  }

  return erros;
}

/**
 * @openapi
 * /api/filmes:
 *   get:
 *     summary: Lista todos os filmes
 *     description: Retorna a lista de filmes. Pode ser filtrada por ano e/ou gênero via query params.
 *     tags: [Filmes]
 *     parameters:
 *       - in: query
 *         name: ano
 *         schema:
 *           type: integer
 *         description: Filtra filmes por ano exato.
 *         example: 2021
 *       - in: query
 *         name: generos
 *         schema:
 *           type: string
 *         description: Filtra filmes que tenham esse gênero na lista (ex. acao).
 *         example: acao
 *     responses:
 *       200:
 *         description: Lista de filmes retornada com sucesso.
 */
router.get("/", (req, res) => {
  const { ano, generos } = req.query;

  let linhas = db.prepare("SELECT * FROM filmes").all();
  let filmes = linhas.map(linhaParaFilme);

  if (ano !== undefined) {
    const anoNum = Number(ano);
    filmes = filmes.filter((f) => f.ano === anoNum);
  }

  if (generos !== undefined) {
    const generoBuscado = String(generos).toLowerCase();
    filmes = filmes.filter((f) =>
      f.generos.some((g) => g.toLowerCase() === generoBuscado)
    );
  }

  return res.status(200).json({ total: filmes.length, filmes });
});

/**
 * @openapi
 * /api/filmes/{id}:
 *   get:
 *     summary: Busca um filme pelo id
 *     tags: [Filmes]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Id do filme.
 *     responses:
 *       200:
 *         description: Filme encontrado.
 *       404:
 *         description: Filme não encontrado.
 */
router.get("/:id", (req, res) => {
  const id = Number(req.params.id);
  const linha = db.prepare("SELECT * FROM filmes WHERE id = ?").get(id);

  if (!linha) {
    return res.status(404).json({
      erro: "Filme não encontrado",
      mensagem: `Não existe filme com id ${req.params.id}.`,
    });
  }

  return res.status(200).json(linhaParaFilme(linha));
});

/**
 * @openapi
 * /api/filmes:
 *   post:
 *     summary: Cria um novo filme (rota protegida)
 *     description: >
 *       Exige autenticação. Envie o header `Authorization: Bearer <token>`
 *       obtido em POST /api/auth/login.
 *     tags: [Filmes]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [titulo, ano]
 *             properties:
 *               titulo:
 *                 type: string
 *                 example: Oppenheimer
 *               ano:
 *                 type: integer
 *                 example: 2023
 *               nota:
 *                 type: number
 *                 example: 8.9
 *               sinopse:
 *                 type: string
 *                 example: A história do físico J. Robert Oppenheimer e a criação da bomba atômica.
 *               generos:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["drama", "historia"]
 *               diretor:
 *                 type: object
 *                 properties:
 *                   nome:
 *                     type: string
 *                   nacionalidade:
 *                     type: string
 *                 example: { nome: "Christopher Nolan", nacionalidade: "Reino Unido" }
 *               imagem:
 *                 type: string
 *                 description: URL de uma imagem/pôster do filme.
 *                 example: "https://upload.wikimedia.org/wikipedia/en/4/4a/Oppenheimer_(film).jpg"
 *     responses:
 *       201:
 *         description: Filme criado com sucesso.
 *       400:
 *         description: Faltou algum campo obrigatório ou algum campo tem tipo inválido.
 *       401:
 *         description: Token não enviado.
 *       403:
 *         description: Token inválido ou expirado.
 */
router.post("/", exigirToken, (req, res) => {
  const body = req.body || {};
  const erros = validarFilme(body);

  if (erros.length > 0) {
    return res.status(400).json({
      erro: "Dados inválidos",
      mensagem: "Corrija os campos abaixo e tente novamente.",
      detalhes: erros,
      exemplo: {
        titulo: "Oppenheimer",
        ano: 2023,
        nota: 8.9,
        sinopse: "A história do físico J. Robert Oppenheimer...",
        generos: ["drama", "historia"],
        diretor: { nome: "Christopher Nolan", nacionalidade: "Reino Unido" },
        imagem: "https://placehold.co/300x450?text=Oppenheimer",
      },
    });
  }

  const resultado = db
    .prepare(
      `INSERT INTO filmes (titulo, ano, nota, sinopse, generos, diretor, imagem)
       VALUES (@titulo, @ano, @nota, @sinopse, @generos, @diretor, @imagem)`
    )
    .run({
      titulo: body.titulo,
      ano: Number(body.ano),
      nota: body.nota !== undefined && body.nota !== null ? Number(body.nota) : null,
      sinopse: body.sinopse ?? null,
      generos: JSON.stringify(body.generos ?? []),
      diretor: JSON.stringify(body.diretor ?? null),
      imagem: body.imagem ?? null,
    });

  const novoFilme = db
    .prepare("SELECT * FROM filmes WHERE id = ?")
    .get(resultado.lastInsertRowid);

  return res.status(201).json(linhaParaFilme(novoFilme));
});

/**
 * @openapi
 * /api/filmes/{id}:
 *   put:
 *     summary: Atualiza um filme existente (rota protegida)
 *     description: >
 *       Substitui os dados do filme. Envie o objeto completo (titulo e ano
 *       continuam obrigatórios). Exige autenticação: header
 *       `Authorization: Bearer <token>` obtido em POST /api/auth/login.
 *     tags: [Filmes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [titulo, ano]
 *             properties:
 *               titulo:
 *                 type: string
 *               ano:
 *                 type: integer
 *               nota:
 *                 type: number
 *               sinopse:
 *                 type: string
 *               generos:
 *                 type: array
 *                 items:
 *                   type: string
 *               diretor:
 *                 type: object
 *               imagem:
 *                 type: string
 *     responses:
 *       200:
 *         description: Filme atualizado com sucesso.
 *       400:
 *         description: Faltou algum campo obrigatório ou algum campo tem tipo inválido.
 *       401:
 *         description: Token não enviado.
 *       403:
 *         description: Token inválido ou expirado.
 *       404:
 *         description: Filme não encontrado.
 */
router.put("/:id", exigirToken, (req, res) => {
  const id = Number(req.params.id);
  const linhaExistente = db.prepare("SELECT * FROM filmes WHERE id = ?").get(id);

  if (!linhaExistente) {
    return res.status(404).json({
      erro: "Filme não encontrado",
      mensagem: `Não existe filme com id ${req.params.id}, então não é possível atualizar.`,
    });
  }

  const body = req.body || {};
  const erros = validarFilme(body);

  if (erros.length > 0) {
    return res.status(400).json({
      erro: "Dados inválidos",
      mensagem: "Corrija os campos abaixo e tente novamente.",
      detalhes: erros,
    });
  }

  db.prepare(
    `UPDATE filmes
     SET titulo = @titulo, ano = @ano, nota = @nota, sinopse = @sinopse,
         generos = @generos, diretor = @diretor, imagem = @imagem
     WHERE id = @id`
  ).run({
    id,
    titulo: body.titulo,
    ano: Number(body.ano),
    nota: body.nota !== undefined && body.nota !== null ? Number(body.nota) : null,
    sinopse: body.sinopse ?? null,
    generos: JSON.stringify(body.generos ?? []),
    diretor: JSON.stringify(body.diretor ?? null),
    imagem: body.imagem ?? null,
  });

  const linhaAtualizada = db.prepare("SELECT * FROM filmes WHERE id = ?").get(id);

  return res.status(200).json(linhaParaFilme(linhaAtualizada));
});

/**
 * @openapi
 * /api/filmes/{id}:
 *   delete:
 *     summary: Remove um filme (rota protegida)
 *     description: >
 *       Exige autenticação. Envie o header `Authorization: Bearer <token>`
 *       obtido em POST /api/auth/login. Sem o header -> 401. Com token
 *       inválido/expirado -> 403.
 *     tags: [Filmes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Filme removido com sucesso.
 *       401:
 *         description: Token não enviado.
 *       403:
 *         description: Token inválido ou expirado.
 *       404:
 *         description: Filme não encontrado.
 */
router.delete("/:id", exigirToken, (req, res) => {
  const id = Number(req.params.id);
  const linhaExistente = db.prepare("SELECT * FROM filmes WHERE id = ?").get(id);

  if (!linhaExistente) {
    return res.status(404).json({
      erro: "Filme não encontrado",
      mensagem: `Não existe filme com id ${req.params.id}, então não é possível remover.`,
    });
  }

  db.prepare("DELETE FROM filmes WHERE id = ?").run(id);

  return res.status(200).json({
    mensagem: `Filme "${linhaExistente.titulo}" (id ${id}) removido com sucesso.`,
    removidoPor: req.usuario,
  });
});

module.exports = router;
