const Utils = require('../utils/Utils');
const areasData = require('../data/areas.json');

const AREAS_POR_JORNADA = 4;

class Rota {
  static gerar(concluidas = []) {
    const finais = Object.values(areasData).filter(a => a.final).map(a => a.id);
    const restantes = Object.values(areasData)
      .filter(a => !a.final && !concluidas.includes(a.id))
      .map(a => a.id);

    const feitas = concluidas.filter(id => !finais.includes(id));
    const vagas = Math.max(AREAS_POR_JORNADA - feitas.length, 0);
    const sorteadas = Utils.embaralhar(restantes).slice(0, vagas);

    return [...feitas, ...sorteadas, ...finais];
  }

  static proxima(estadoJogo) {
    return estadoJogo.rota.find(id => !estadoJogo.areas_concluidas.includes(id)) || null;
  }
}

module.exports = Rota;
