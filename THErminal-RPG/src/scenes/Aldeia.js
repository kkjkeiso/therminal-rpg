const Utils = require('../utils/Utils');
const SalvarJogo = require('../services/SalvarJogo');
const historia = require('../data/historia.json');
const itensData = require('../data/itens.json');
const armasData = require('../data/armas.json');
const areasData = require('../data/areas.json');
const Rota = require('../services/Rota');
const Fogueira = require('./Fogueira');

const { SIGLAS } = Fogueira;

const ITENS_LOJA = [
  { id: 'pocao_vida',       preco: 15 },
  { id: 'pocao_mana',       preco: 12 },
  { id: 'pocao_vida_maior', preco: 30 }
];

function executar(personagem, estadoJogo) {
  if (!estadoJogo.flags.visitou_aldeia) {
    Utils.limparTela();
    Utils.cabecalho('CRESTMOOR — A Aldeia das Sombras');
    Utils.digitar(historia.crestmoor_primeiro_dia);
    Utils.enter();
    estadoJogo.flags.visitou_aldeia = true;
  }

  while (true) {
    Utils.limparTela();
    Utils.cabecalho('CRESTMOOR  —  Dia ' + estadoJogo.dia);
    console.log('  ' + personagem.nome + '  [Lv.' + personagem.nivel + ' ' + personagem.nomeClasse + ']');
    console.log('  Vida: ' + personagem.vidaAtual + '/' + personagem.vidaMax +
                '  |  Mana: ' + personagem.manaAtual + '/' + personagem.manaMax +
                '  |  Moedas: ' + personagem.moedas);
    Utils.separador('─');

    const opcoes = [];
    const acoes  = [];

    const proxima = Rota.proxima(estadoJogo);
    if (proxima) {
      const area = areasData[proxima];
      const etapa = estadoJogo.areas_concluidas.length + 1;
      const marcador = area.final ? 'MISSAO FINAL' : 'etapa ' + etapa + '/' + (estadoJogo.rota.length - 1);
      opcoes.push('Explorar  ->  ' + area.nome + '  [' + marcador + ']');
      acoes.push(proxima);
    } else {
      opcoes.push('[A aventura chegou ao fim]');
      acoes.push('fim');
    }

    opcoes.push('Descansar  (recupera toda vida e mana, passa um dia)');
    acoes.push('descansar');
    opcoes.push('Loja do Mercador Velho');
    acoes.push('loja');
    opcoes.push('Trocar arma');
    acoes.push('trocar_arma');
    opcoes.push('Ver status completo do personagem');
    acoes.push('status');
    opcoes.push('Salvar jogo');
    acoes.push('salvar');

    const escolha = Utils.menu('O que voce faz em Crestmoor?', opcoes) - 1;
    const acao = acoes[escolha];

    if (acao === 'descansar') {
      personagem.vidaAtual = personagem.vidaMax;
      personagem.manaAtual = personagem.manaMax;
      estadoJogo.dia++;
      console.log('\nVoce descansou. Vida e mana restauradas. Um dia passou...');
      Utils.enter();

    } else if (acao === 'loja') {
      _executarLoja(personagem);

    } else if (acao === 'trocar_arma') {
      Fogueira.trocarArma(personagem);

    } else if (acao === 'status') {
      console.log(personagem.status());
      Utils.enter();

    } else if (acao === 'salvar') {
      SalvarJogo.salvar(personagem, estadoJogo);
      Utils.enter();

    } else {
      return acao;
    }
  }
}

function _executarLoja(personagem) {
  while (true) {
    Utils.limparTela();
    Utils.cabecalho('LOJA DO MERCADOR VELHO');
    console.log('  Suas moedas: ' + personagem.moedas);
    Utils.separador('─');

    const escolha = Utils.menu('O que deseja ver?', ['Consumiveis', 'Armas', 'Sair da loja']);
    if (escolha === 1) _lojaConsumiveis(personagem);
    else if (escolha === 2) _lojaArmas(personagem);
    else break;
  }
}

function _lojaConsumiveis(personagem) {
  while (true) {
    Utils.limparTela();
    Utils.cabecalho('LOJA  —  CONSUMIVEIS');
    console.log('  Suas moedas: ' + personagem.moedas);
    Utils.separador('─');

    const labels = ITENS_LOJA.map(entrada => {
      const item = itensData[entrada.id];
      return item.nome + '  (' + entrada.preco + ' moedas)  —  ' + item.descricao;
    });
    labels.push('<- Voltar');

    const escolha = Utils.menu('Itens disponiveis:', labels) - 1;
    if (escolha === ITENS_LOJA.length) break;

    const entrada = ITENS_LOJA[escolha];
    const item = itensData[entrada.id];

    if (personagem.moedas >= entrada.preco) {
      personagem.moedas -= entrada.preco;
      personagem.adicionarItem(item);
      console.log('\nComprado: ' + item.nome + '! Moedas restantes: ' + personagem.moedas);
    } else {
      console.log('\nMoedas insuficientes. Voce tem ' + personagem.moedas + ' moedas.');
    }
    Utils.enter();
  }
}

function _lojaArmas(personagem) {
  const armasLoja = Object.values(armasData)
    .filter(arma => arma.preco)
    .sort((a, b) => a.preco - b.preco);

  while (true) {
    Utils.limparTela();
    Utils.cabecalho('LOJA  —  ARMAS');
    console.log('  Suas moedas: ' + personagem.moedas);
    Utils.separador('─');

    const labels = armasLoja.map(arma => {
      const requisitos = Object.entries(arma.requisitos)
        .map(([atributo, minimo]) => SIGLAS[atributo] + ' ' + minimo)
        .join(', ');
      const situacao = personagem.possuiArma(arma.id)
        ? '  [JA POSSUI]'
        : personagem.atendeRequisitos(arma) ? '' : '  [REQUISITOS NAO ATENDIDOS]';
      return arma.nome + '  (' + arma.preco + ' moedas)  —  dano ' + arma.dano +
             ', escala ' + SIGLAS[arma.scaling] + ', req. ' + requisitos + situacao;
    });
    labels.push('<- Voltar');

    const escolha = Utils.menu('Armas disponiveis:', labels) - 1;
    if (escolha === armasLoja.length) break;

    _comprarArma(personagem, armasLoja[escolha]);
    Utils.enter();
  }
}

function _comprarArma(personagem, arma) {
  console.log('\n  ' + arma.descricao);

  if (personagem.possuiArma(arma.id)) {
    console.log('  Voce ja possui ' + arma.nome + '.');
    return;
  }
  if (!personagem.atendeRequisitos(arma)) {
    console.log('  Voce ainda nao tem atributos para empunhar ' + arma.nome + '.');
    return;
  }
  if (personagem.moedas < arma.preco) {
    console.log('  Moedas insuficientes. Voce tem ' + personagem.moedas + ' moedas.');
    return;
  }

  personagem.moedas -= arma.preco;
  console.log('  Comprado: ' + arma.nome + '! Moedas restantes: ' + personagem.moedas);

  if (personagem.armaEquipada) {
    console.log('  Arma atual: ' + personagem.armaEquipada.nome + ' [' + personagem.calcularAtaque() + ' dano]');
  }
  if (Utils.confirmar('  Deseja equipar ' + arma.nome + '?')) {
    personagem.equiparArma(Object.assign({}, arma));
    console.log('  ' + arma.nome + ' equipado! Ataque atual: ' + personagem.calcularAtaque());
  } else {
    personagem.adicionarItem(arma);
    console.log('  ' + arma.nome + ' guardado no inventario.');
  }
}

module.exports = { executar };
