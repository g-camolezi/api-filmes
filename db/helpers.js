// db/helpers.js
// Funções auxiliares para converter entre o formato "linha do SQLite"
// (generos/diretor guardados como texto JSON) e o formato "objeto JS/JSON da API".

function linhaParaFilme(linha) {
  if (!linha) return null;
  return {
    id: linha.id,
    titulo: linha.titulo,
    ano: linha.ano,
    nota: linha.nota,
    sinopse: linha.sinopse,
    generos: linha.generos ? JSON.parse(linha.generos) : [],
    diretor: linha.diretor ? JSON.parse(linha.diretor) : null,
    imagem: linha.imagem || null,
  };
}

module.exports = { linhaParaFilme };
