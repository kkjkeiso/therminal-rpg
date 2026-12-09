const Utils = require('../utils/Utils');
const EventoEngine = require('../services/EventoEngine');
const Combate = require('../services/Combate');
const Inimigo = require('../models/Inimigo');
const Fogueira = require('./Fogueira');
const areasData = require('../data/areas.json');
const inimigosData = require('../data/inimigos.json');

const CHANCE_EVENTO = 0.3;
const CHANCE_ELITE_POR_ETAPA = 0.05;

function executar(areaId, personagem, estadoJogo) {
  const area = areasData[areaId];
  const etapa = estadoJogo.areas_concluidas.length;

  Utils.limparTela();
  Utils.cabecalho(area.nome.toUpperCase());
  Utils.digitar(area.intro);
  Utils.enter();

  const totalEncontros = area.final ? Utils.aleatorio(2, 3) : Utils.aleatorio(3, 5);
  const eventosVistos = [];
  let ultimoInimigo = null;

  for (let i = 0; i < totalEncontros; i++) {
    estadoJogo.dia++;
    Utils.limparTela();
    Utils.cabecalho(area.nome.toUpperCase() + '  —  ' + (i + 1) + '/' + totalEncontros);

    const evento = Math.random() < CHANCE_EVENTO
      ? EventoEngine.sortearEvento(areaId, eventosVistos)
      : null;

    if (evento) {
      eventosVistos.push(evento.id);
      EventoEngine.executar(evento, personagem, estadoJogo, area);
    } else {
      const opcoes = area.inimigos.filter(id => id !== ultimoInimigo);
      ultimoInimigo = Utils.sortear(opcoes);
      const elite = Math.random() < CHANCE_ELITE_POR_ETAPA * etapa;
      const inimigo = Inimigo.criar(inimigosData[ultimoInimigo], etapa, elite);
      const resultado = EventoEngine.combate(inimigo, personagem, estadoJogo, area);
      if (resultado.resultado === 'derrota') return 'derrota';
    }

    if (!personagem.estaVivo()) return 'derrota';
    Utils.enter();
  }

  Utils.limparTela();
  Utils.cabecalho('ANTES DO CHEFE');
  Utils.digitar('Uma fogueira solitaria queima diante de uma passagem escura.\nAlgo poderoso espera do outro lado.');
  Utils.enter();
  Fogueira.executar(personagem, 0.6);

  Utils.limparTela();
  Utils.cabecalho(area.titulo_chefe);
  Utils.digitar(area.texto_chefe);
  Utils.enter();

  const chefe = Inimigo.criar(inimigosData[area.chefe], etapa);
  const resultado = Combate.iniciar(personagem, chefe, { semFuga: true });
  if (resultado.resultado === 'derrota') return 'derrota';

  const flagVitoria = Object.keys(area.vitoria_por_flag || {}).find(flag => estadoJogo.flags[flag]);
  Utils.separador('═');
  Utils.digitar(flagVitoria ? area.vitoria_por_flag[flagVitoria] : area.vitoria);
  Utils.separador('═');
  Utils.enter();

  return 'vitoria';
}

module.exports = { executar };
