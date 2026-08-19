// db/mostrar-banco.js
// Script só pra aula: imprime a tabela "filmes" exatamente como ela está
// guardada no SQLite (generos/diretor ainda em JSON puro, sem o "tratamento"
// que a API faz antes de responder). Rode com: npm run mostrar-banco

const db = require("./database");

const linhas = db.prepare("SELECT * FROM filmes").all();

console.log(`\nTabela "filmes" — ${linhas.length} linha(s) — arquivo db/filmes.db\n`);
console.table(linhas);
