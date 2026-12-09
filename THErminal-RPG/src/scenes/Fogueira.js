const Utils = require('../utils/Utils');

const SIGLAS = {
  vigor: 'VIG', mente: 'MEN', vitalidade: 'VIT', forca: 'FOR',
  destreza: 'DES', inteligencia: 'INT', fe: 'FE', arcano: 'ARC'
};

function executar(personagem, recuperacao = 0.4) {
  let descansou = false;

  while (true) {
    Utils.limparTela();
    Utils.cabecalho('FOGUEIRA');
    console.log('  Vida: ' + personagem.vidaAtual + '/' + personagem.vidaMax +
                '  |  Mana: ' + personagem.manaAtual + '/' + personagem.manaMax);
    Utils.separador('─');

    const pct = Math.round(recuperacao * 100);
    const opcoes = [
      descansou
        ? 'Descansar  [voce ja descansou aqui]'
        : 'Descansar  (recupera ' + pct + '% da vida e da mana)',
      'Usar item',
      'Trocar arma',
      'Ver status completo',
      'Seguir em frente'
    ];

    const escolha = Utils.menu('As chamas crepitam. O que voce faz?', opcoes);

    if (escolha === 1) {
      if (descansou) {
        console.log('\n  As brasas ja estao fracas demais para outro descanso.');
      } else {
        const vida = Math.min(Math.round(personagem.vidaMax * recuperacao), personagem.vidaMax - personagem.vidaAtual);
        const mana = Math.min(Math.round(personagem.manaMax * recuperacao), personagem.manaMax - personagem.manaAtual);
        personagem.vidaAtual += vida;
        personagem.manaAtual += mana;
        descansou = true;
        console.log('\n  Voce descansou junto ao fogo. +' + vida + ' de vida, +' + mana + ' de mana.');
      }
      Utils.enter();
    } else if (escolha === 2) {
      usarItens(personagem);
    } else if (escolha === 3) {
      trocarArma(personagem);
    } else if (escolha === 4) {
      console.log(personagem.status());
      Utils.enter();
    } else {
      return;
    }
  }
}

function usarItens(personagem) {
  while (true) {
    Utils.limparTela();
    Utils.cabecalho('USAR ITEM');
    console.log('  Vida: ' + personagem.vidaAtual + '/' + personagem.vidaMax +
                '  |  Mana: ' + personagem.manaAtual + '/' + personagem.manaMax);
    Utils.separador('─');

    const consumiveis = personagem.inventario.filter(i => i.tipo === 'consumivel');
    if (consumiveis.length === 0) {
      console.log('\n  Voce nao tem itens para usar.');
      Utils.enter();
      return;
    }

    const labels = consumiveis.map(i => i.nome + '  —  ' + i.descricao);
    labels.push('<- Voltar');

    const escolha = Utils.menu('Seus itens:', labels) - 1;
    if (escolha === consumiveis.length) return;

    const item = consumiveis[escolha];
    personagem.usarItem(item.id);
    console.log('\n  Voce usou ' + item.nome + '.');
    console.log('  Vida: ' + personagem.vidaAtual + '/' + personagem.vidaMax +
                '  |  Mana: ' + personagem.manaAtual + '/' + personagem.manaMax);
    Utils.enter();
  }
}

function trocarArma(personagem) {
  while (true) {
    Utils.limparTela();
    Utils.cabecalho('TROCAR ARMA');
    const atual = personagem.armaEquipada;
    console.log('  Equipada: ' + (atual ? atual.nome + ' [' + personagem.calcularAtaque() + ' dano]' : 'Nenhuma'));
    Utils.separador('─');

    const armas = personagem.inventario.filter(i => i.tipo !== 'consumivel');
    const labels = armas.map(arma => {
      const situacao = atual && atual.id === arma.id
        ? '  [EQUIPADA]'
        : personagem.atendeRequisitos(arma) ? '' : '  [REQUISITOS NAO ATENDIDOS]';
      return arma.nome + '  —  ataque ' + personagem.calcularAtaque(arma) +
             ', escala ' + SIGLAS[arma.scaling] + situacao;
    });
    labels.push('<- Voltar');

    const escolha = Utils.menu('Suas armas:', labels) - 1;
    if (escolha === armas.length) return;

    const arma = armas[escolha];
    if (atual && atual.id === arma.id) {
      console.log('\n  ' + arma.nome + ' ja esta equipada.');
    } else if (!personagem.atendeRequisitos(arma)) {
      console.log('\n  Voce ainda nao tem atributos para empunhar ' + arma.nome + '.');
    } else {
      personagem.equiparArma(arma);
      console.log('\n  ' + arma.nome + ' equipada! Ataque atual: ' + personagem.calcularAtaque());
    }
    Utils.enter();
  }
}

module.exports = { executar, usarItens, trocarArma, SIGLAS };
