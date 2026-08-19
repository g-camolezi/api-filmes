// routes/auth.js
// Rota de login "de mentira": usuário e senha fixos, só para demonstrar
// o fluxo login -> token -> uso do token em rota protegida.

const express = require("express");
const { gerarToken } = require("../middleware/auth");

const router = express.Router();

const USUARIO_FIXO = "admin";
const SENHA_FIXA = "1234";

/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     summary: Faz login e devolve um token Bearer
 *     description: >
 *       Endpoint didático de autenticação. Usuário e senha são fixos
 *       (admin / 1234). Em caso de sucesso, devolve um token JWT que deve
 *       ser enviado no header `Authorization: Bearer <token>` para acessar
 *       rotas protegidas, como o DELETE de filmes.
 *     tags: [Autenticação]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [usuario, senha]
 *             properties:
 *               usuario:
 *                 type: string
 *                 example: admin
 *               senha:
 *                 type: string
 *                 example: "1234"
 *     responses:
 *       200:
 *         description: Login bem-sucedido, token retornado.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 token:
 *                   type: string
 *                 tipo:
 *                   type: string
 *                   example: Bearer
 *                 expiraEm:
 *                   type: string
 *                   example: 1h
 *       400:
 *         description: Faltou usuário ou senha no corpo da requisição.
 *       401:
 *         description: Usuário ou senha incorretos.
 */
router.post("/login", (req, res) => {
  const { usuario, senha } = req.body || {};

  if (!usuario || !senha) {
    return res.status(400).json({
      erro: "Campos obrigatórios ausentes",
      mensagem:
        "Envie 'usuario' e 'senha' no corpo (body) da requisição, em JSON.",
      exemplo: { usuario: "admin", senha: "1234" },
    });
  }

  if (usuario !== USUARIO_FIXO || senha !== SENHA_FIXA) {
    return res.status(401).json({
      erro: "Credenciais inválidas",
      mensagem:
        "Usuário ou senha incorretos. Dica: para essa aula, use usuario='admin' e senha='1234'.",
    });
  }

  const token = gerarToken(usuario);

  return res.status(200).json({
    token,
    tipo: "Bearer",
    expiraEm: "1h",
    dica: "Use esse token no header: Authorization: Bearer " + token,
  });
});

module.exports = router;
