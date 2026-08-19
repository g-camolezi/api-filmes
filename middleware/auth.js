// middleware/auth.js
// Middleware de autenticação BEM simples, só para fins didáticos.
// Não use esse esquema de segredo fixo em produção de verdade!

const jwt = require("jsonwebtoken");

const SEGREDO_JWT = "segredo-super-simples-so-para-aula";

function gerarToken(usuario) {
  return jwt.sign({ usuario }, SEGREDO_JWT, { expiresIn: "1h" });
}

function exigirToken(req, res, next) {
  const authHeader = req.headers["authorization"];

  // Sem header Authorization nenhum -> 401 (não autenticado)
  if (!authHeader) {
    return res.status(401).json({
      erro: "Não autenticado",
      mensagem:
        "Essa rota exige autenticação. Envie o header 'Authorization: Bearer <token>'. " +
        "Faça login em POST /api/auth/login para obter um token.",
    });
  }

  const partes = authHeader.split(" ");
  const formatoValido = partes.length === 2 && partes[0] === "Bearer";

  if (!formatoValido) {
    return res.status(401).json({
      erro: "Formato de token inválido",
      mensagem:
        "O header Authorization deve estar no formato: 'Bearer <token>'. Exemplo: 'Authorization: Bearer abc123...'",
    });
  }

  const token = partes[1];

  try {
    const payload = jwt.verify(token, SEGREDO_JWT);
    req.usuario = payload.usuario;
    next();
  } catch (err) {
    // Token veio, mas é inválido/expirado/adulterado -> 403 (autenticado, mas não autorizado)
    return res.status(403).json({
      erro: "Token inválido",
      mensagem:
        "O token fornecido é inválido ou expirou. Faça login novamente em POST /api/auth/login para obter um novo token.",
    });
  }
}

module.exports = { gerarToken, exigirToken, SEGREDO_JWT };
