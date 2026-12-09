const Utils = require('./src/utils/Utils');
const SalvarJogo = require('./src/services/SalvarJogo');
const { criarPersonagem, carregarPersonagem } = require('./src/services/PersonagemFactory');
const Rota = require('./src/services/Rota');
const historia = require('./src/data/historia.json');
const areasData = require('./src/data/areas.json');

const Intro  = require('./src/scenes/Intro');
const Aldeia = require('./src/scenes/Aldeia');
const Area   = require('./src/scenes/Area');

function iniciarJogo() {
  let personagem, estadoJogo;

  if (SalvarJogo.existeSave()) {
    Utils.limparTela();
    Utils.separador('═');
    console.log('  Save encontrado.');
    Utils.separador('─');
    const carregar = Utils.confirmar('Deseja continuar de onde parou?');
    if (carregar) {
      const dados = SalvarJogo.carregar();
      if (dados) {
        personagem = carregarPersonagem(dados.personagemDados);
        estadoJogo = {
          dia: dados.dia,
          area_atual: dados.area_atual,
          areas_concluidas: dados.areas_concluidas,
          rota: dados.rota || Rota.gerar(dados.areas_concluidas),
          flags: dados.flags
        };
        console.log('\nBem-vindo de volta, ' + personagem.nome + '!');
        Utils.sleep(600);
      } else {
        SalvarJogo.deletar();
        const resultado = _criarNovoPersonagem();
        personagem = resultado.personagem;
        estadoJogo = resultado.estadoJogo;
      }
    } else {
      SalvarJogo.deletar();
      const resultado = _criarNovoPersonagem();
      personagem = resultado.personagem;
      estadoJogo = resultado.estadoJogo;
    }
  } else {
    const resultado = _criarNovoPersonagem();
    personagem = resultado.personagem;
    estadoJogo = resultado.estadoJogo;
  }

  return { personagem, estadoJogo };
}

function _criarNovoPersonagem() {
  const personagem = Intro.executar();
  const estadoJogo = {
    dia: 1,
    area_atual: 'aldeia',
    areas_concluidas: [],
    rota: Rota.gerar(),
    flags: {}
  };
  return { personagem, estadoJogo };
}

function loopPrincipal(personagem, estadoJogo) {
  while (true) {
    if (!personagem.estaVivo()) {
      _gameOver(personagem, estadoJogo);
      break;
    }

    const destino = Aldeia.executar(personagem, estadoJogo);

    if (destino === 'fim') {
      _creditos();
      break;
    }

    estadoJogo.area_atual = destino;
    const resultado = Area.executar(destino, personagem, estadoJogo);
    if (resultado !== 'vitoria') {
      _gameOver(personagem, estadoJogo);
      break;
    }

    estadoJogo.areas_concluidas.push(destino);
    if (areasData[destino].final) {
      _creditos();
      break;
    }
    estadoJogo.area_atual = 'aldeia';
    estadoJogo.dia++;
  }
}

function _gameOver(personagem, estadoJogo) {
  Utils.limparTela();
  Utils.cabecalho('FIM DE JOGO');

  const area = areasData[estadoJogo.area_atual];
  if (area && area.final) {
    Utils.digitar(historia.game_over_torre);
  } else {
    Utils.digitar(historia.game_over);
  }

  Utils.separador('─');
  console.log('  Dias sobrevividos: ' + estadoJogo.dia);
  console.log('  Nivel alcancado:   ' + personagem.nivel);
  const conquistadas = estadoJogo.areas_concluidas.map(id => areasData[id].nome);
  console.log('  Areas conquistadas: ' + (conquistadas.join(', ') || 'nenhuma'));
  Utils.separador('─');

  SalvarJogo.deletar();

  if (Utils.confirmar('\nTentar novamente?')) {
    Utils.limparTela();
    const { personagem: novoPersonagem, estadoJogo: novoEstado } = iniciarJogo();
    loopPrincipal(novoPersonagem, novoEstado);
  } else {
    console.log('\nAte a proxima. Que sua proxima jornada seja mais longa.\n');
  }
}

function _creditos() {
  Utils.limparTela();
  Utils.sleep(400);
  console.log(historia.creditos);
  Utils.separador('─');
  console.log('  Obrigado por jogar THErminal RPG!');
  Utils.separador('─');
  Utils.enter('\n[Enter para sair]');
}

const { personagem, estadoJogo } = iniciarJogo();
loopPrincipal(personagem, estadoJogo);
