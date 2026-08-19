// server.js
// Ponto de entrada da aplicação: monta o Express, as rotas, o Swagger e o site estático.

const path = require("path");
const express = require("express");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");

const swaggerSpec = require("./swagger");
const rotasFilmes = require("./routes/filmes");
const rotasAuth = require("./routes/auth");

const app = express();
const PORTA = process.env.PORT || 3000;

// --- Middlewares globais ----------------------------------------------------
app.use(cors()); // libera CORS pra qualquer origem (só pra fins didáticos)
app.use(express.json()); // parseia body JSON automaticamente

// Se o body enviado não for um JSON válido, express.json() lança um erro.
// Interceptamos aqui para responder com JSON claro em vez de HTML.
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      erro: "JSON inválido",
      mensagem:
        "O corpo (body) da requisição não é um JSON válido. Confira vírgulas, aspas e chaves.",
    });
  }
  next(err);
});

// --- Site estático (frontend simples) ---------------------------------------
app.use(express.static(path.join(__dirname, "public")));

// --- Documentação Swagger ----------------------------------------------------
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get("/docs", (req, res) => res.redirect("/api-docs"));
// também expõe o JSON puro da spec, útil pra quem quiser importar no Postman/Insomnia
app.get("/api-docs.json", (req, res) => res.status(200).json(swaggerSpec));

// --- Rotas da API -------------------------------------------------------------
app.use("/api/filmes", rotasFilmes);
app.use("/api/auth", rotasAuth);

/**
 * @openapi
 * /api/erro-forcado:
 *   get:
 *     summary: Força um erro 500 (só para demonstração em aula)
 *     description: Essa rota propositalmente lança uma exceção no servidor, para mostrar como fica uma resposta de erro 500 em JSON.
 *     tags: [Demonstração]
 *     responses:
 *       500:
 *         description: Erro interno forçado.
 */
app.get("/api/erro-forcado", (req, res) => {
  throw new Error("Erro forçado de propósito, só para fins de demonstração em aula!");
});

// --- 404 para rotas de API que não existem ------------------------------------
app.use("/api", (req, res) => {
  res.status(404).json({
    erro: "Rota não encontrada",
    mensagem: `Não existe a rota ${req.method} ${req.originalUrl}. Confira a lista de endpoints em /api-docs.`,
  });
});

// --- Handler de erros genérico (garante 500 em JSON, nunca HTML) -------------
app.use((err, req, res, next) => {
  console.error("Erro inesperado:", err);
  res.status(500).json({
    erro: "Erro interno do servidor",
    mensagem: err.message || "Algo deu errado no servidor.",
  });
});

app.listen(PORTA, () => {
  console.log(`\nMini TMDB API rodando em http://localhost:${PORTA}`);
  console.log(`Site:            http://localhost:${PORTA}`);
  console.log(`Swagger/OpenAPI: http://localhost:${PORTA}/api-docs`);
  console.log(`API base:        http://localhost:${PORTA}/api/filmes\n`);
});
