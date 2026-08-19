// swagger.js
// Gera a especificação OpenAPI automaticamente a partir dos comentários
// JSDoc (@openapi) espalhados pelos arquivos de rotas.

const swaggerJsdoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Mini TMDB - API de Filmes (didática)",
      version: "1.0.0",
      description:
        "API REST simples de filmes/séries, feita para uma aula de introdução a APIs. " +
        "Explore os endpoints abaixo, teste direto aqui no Swagger (botão 'Try it out') " +
        "ou via curl / Python requests.",
    },
    servers: [
      {
        url: "/",
        description: "Servidor atual (funciona tanto local quanto no deploy)",
      },
    ],
    tags: [
      { name: "Filmes", description: "CRUD de filmes" },
      { name: "Autenticação", description: "Login e obtenção de token" },
      { name: "Demonstração", description: "Rotas para demonstrar códigos de status" },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          description:
            "Token obtido em POST /api/auth/login. Envie como 'Authorization: Bearer <token>'.",
        },
      },
    },
  },
  apis: ["./routes/*.js", "./server.js"],
};

module.exports = swaggerJsdoc(options);
