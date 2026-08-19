// db/database.js
// Cria (se não existir) o arquivo SQLite local e popula com dados de exemplo.
// Usamos better-sqlite3: síncrono e simples, ótimo para fins didáticos.

const path = require("path");
const Database = require("better-sqlite3");

const DB_PATH = path.join(__dirname, "filmes.db");
const db = new Database(DB_PATH);

db.pragma("journal_mode = WAL");

// --- Criação da tabela ---------------------------------------------------
db.exec(`
  CREATE TABLE IF NOT EXISTS filmes (
    id       INTEGER PRIMARY KEY AUTOINCREMENT,
    titulo   TEXT NOT NULL,
    ano      INTEGER NOT NULL,
    nota     REAL,
    sinopse  TEXT,
    generos  TEXT,   -- guardado como JSON: ["acao","ficcao"]
    diretor  TEXT,   -- guardado como JSON: {"nome": "...", "nacionalidade": "..."}
    imagem   TEXT    -- URL de uma imagem/pôster do filme
  )
`);

// Migração simples: se o banco já existia de uma versão anterior sem a
// coluna "imagem", adiciona ela agora (sem perder os dados existentes).
const colunas = db.prepare("PRAGMA table_info(filmes)").all();
if (!colunas.some((c) => c.name === "imagem")) {
  db.exec("ALTER TABLE filmes ADD COLUMN imagem TEXT");
}

// --- Seed (só roda se a tabela estiver vazia) -----------------------------
const { count } = db.prepare("SELECT COUNT(*) AS count FROM filmes").get();

if (count === 0) {
  const filmesExemplo = [
    {
      titulo: "Vingadores: Ultimato",
      ano: 2019,
      nota: 8.4,
      sinopse:
        "Após os eventos devastadores de Guerra Infinita, os Vingadores remanescentes se unem para reverter as ações de Thanos.",
      generos: ["acao", "aventura", "ficcao"],
      diretor: { nome: "Anthony Russo", nacionalidade: "EUA" },
      imagem: "https://upload.wikimedia.org/wikipedia/en/0/0d/Avengers_Endgame_poster.jpg",
    },
    {
      titulo: "Duna",
      ano: 2021,
      nota: 8.0,
      sinopse:
        "Paul Atreides une-se aos Fremen do planeta deserto Arrakis para evitar um futuro sombrio que só ele consegue prever.",
      generos: ["ficcao", "aventura", "drama"],
      diretor: { nome: "Denis Villeneuve", nacionalidade: "Canadá" },
      imagem: "https://upload.wikimedia.org/wikipedia/en/8/8e/Dune_%282021_film%29.jpg",
    },
    {
      titulo: "Duna: Parte Dois",
      ano: 2024,
      nota: 8.5,
      sinopse:
        "Paul Atreides se une a Chani e aos Fremen enquanto busca vingança contra os conspiradores que destruíram sua família.",
      generos: ["ficcao", "aventura", "drama"],
      diretor: { nome: "Denis Villeneuve", nacionalidade: "Canadá" },
      imagem: "https://upload.wikimedia.org/wikipedia/en/5/52/Dune_Part_Two_poster.jpeg",
    },
    {
      titulo: "Homem-Aranha: Sem Volta Para Casa",
      ano: 2021,
      nota: 8.2,
      sinopse:
        "Peter Parker pede ajuda ao Doutor Estranho para que o mundo esqueça que ele é o Homem-Aranha, mas o feitiço dá errado.",
      generos: ["acao", "aventura", "ficcao"],
      diretor: { nome: "Jon Watts", nacionalidade: "EUA" },
      imagem: "https://upload.wikimedia.org/wikipedia/en/0/00/Spider-Man_No_Way_Home_poster.jpg",
    },
    {
      titulo: "Interestelar",
      ano: 2014,
      nota: 8.6,
      sinopse:
        "Uma equipe de exploradores viaja através de um buraco de minhoca no espaço na tentativa de garantir a sobrevivência da humanidade.",
      generos: ["ficcao", "drama", "aventura"],
      diretor: { nome: "Christopher Nolan", nacionalidade: "Reino Unido" },
      imagem: "https://upload.wikimedia.org/wikipedia/en/b/bc/Interstellar_film_poster.jpg",
    },
    {
      titulo: "O Poderoso Chefão",
      ano: 1972,
      nota: 9.2,
      sinopse:
        "O patriarca envelhecido de uma dinastia do crime organizado transfere o controle de seu império clandestino para seu filho relutante.",
      generos: ["drama", "crime"],
      diretor: { nome: "Francis Ford Coppola", nacionalidade: "EUA" },
      imagem: "https://upload.wikimedia.org/wikipedia/en/1/1c/Godfather_ver1.jpg",
    },
    {
      titulo: "Toy Story",
      ano: 1995,
      nota: 8.3,
      sinopse:
        "Um cowboy de brinquedo teme perder seu lugar no coração do dono quando um boneco espacial se torna o novo brinquedo favorito.",
      generos: ["animacao", "aventura", "comedia"],
      diretor: { nome: "John Lasseter", nacionalidade: "EUA" },
      imagem: "https://upload.wikimedia.org/wikipedia/en/1/13/Toy_Story.jpg",
    },
    {
      titulo: "Matrix",
      ano: 1999,
      nota: 8.7,
      sinopse:
        "Um hacker descobre que a realidade como ele a conhece é uma simulação controlada por máquinas, e se junta à resistência humana.",
      generos: ["ficcao", "acao"],
      diretor: { nome: "Lana Wachowski", nacionalidade: "EUA" },
      imagem: "https://upload.wikimedia.org/wikipedia/en/d/db/The_Matrix.png",
    },
    {
      titulo: "Pantera Negra",
      ano: 2018,
      nota: 7.9,
      sinopse:
        "T'Challa retorna à nação isolada de Wakanda para assumir o trono, mas precisa enfrentar um rival que ameaça o destino do país.",
      generos: ["acao", "aventura", "ficcao"],
      diretor: { nome: "Ryan Coogler", nacionalidade: "EUA" },
      imagem: "https://upload.wikimedia.org/wikipedia/en/d/d6/Black_Panther_%28film%29_poster.jpg",
    },
    {
      titulo: "Coringa",
      ano: 2019,
      nota: 8.4,
      sinopse:
        "Em Gotham City, o comediante fracassado Arthur Fleck embarca em uma espiral que o transforma no icônico vilão.",
      generos: ["drama", "crime"],
      diretor: { nome: "Todd Phillips", nacionalidade: "EUA" },
      imagem: "https://upload.wikimedia.org/wikipedia/en/e/e1/Joker_%282019_film%29_poster.jpg",
    },
  ];

  const inserir = db.prepare(`
    INSERT INTO filmes (titulo, ano, nota, sinopse, generos, diretor, imagem)
    VALUES (@titulo, @ano, @nota, @sinopse, @generos, @diretor, @imagem)
  `);

  const inserirTodos = db.transaction((filmes) => {
    for (const filme of filmes) {
      inserir.run({
        titulo: filme.titulo,
        ano: filme.ano,
        nota: filme.nota,
        sinopse: filme.sinopse,
        generos: JSON.stringify(filme.generos),
        diretor: JSON.stringify(filme.diretor),
        imagem: filme.imagem,
      });
    }
  });

  inserirTodos(filmesExemplo);
  console.log(`Banco populado com ${filmesExemplo.length} filmes de exemplo.`);
}

module.exports = db;
