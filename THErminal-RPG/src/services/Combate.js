const Utils = require('../utils/Utils');
const armasData = require('../data/armas.json');
const itensData = require('../data/itens.json');
const charadasData = require('../data/charadas.json');

const EFEITOS = {
  veneno:      'Envenenado',
  queimadura:  'Queimando',
  sangramento: 'Sangrando',
  afogando:    'Afogando',
  congelado:   'Congelado'
};

const CHARADAS = {
  facil:   { nome: 'Facil',   acerto: 0.10, erro: 0.12 },
  medio:   { nome: 'Media',   acerto: 0.18, erro: 0.18 },
  dificil: { nome: 'Dificil', acerto: 0.30, erro: 0.25 }
};

const REDUCAO_DEFESA = 0.4;
const MANA_AO_DEFENDER = 5;

class Combate {
  static iniciar(personagem, inimigo, opts = {}) {
    const semFuga = opts.semFuga || false;
    const estado = { turno: 1, efeitos: {}, defendendo: false, charadasVistas: [] };

    Utils.cabecalho('COMBATE  —  ' + personagem.nome + ' vs ' + inimigo.nome);
    Utils.sleep(500);

    while (personagem.estaVivo() && inimigo.estaVivo()) {
      console.log('\n[Turno ' + estado.turno + ']');

      const congelado = Combate._aplicarEfeitos(personagem, estado);
      if (!personagem.estaVivo()) break;

      Combate._mostrarStatus(personagem, inimigo, estado);
      estado.defendendo = false;

      if (congelado) {
        console.log('  >> Voce esta congelado e nao consegue agir!');
      } else {
        const acao = Combate._turnoJogador(personagem, inimigo, estado, semFuga);
        if (acao === 'fugiu') return { resultado: 'fuga' };
      }

      Utils.sleep(600);
      if (!inimigo.estaVivo()) break;

      console.log('\n  -- ' + inimigo.nome + ' age...');
      Utils.sleep(500);
      Combate._turnoInimigo(personagem, inimigo, estado);
      inimigo.fimDoTurno();

      Utils.sleep(400);
      estado.turno++;
    }

    return Combate._encerrar(personagem, inimigo);
  }

  static _aplicarEfeitos(personagem, estado) {
    let congelado = false;

    for (const [id, efeito] of Object.entries(estado.efeitos)) {
      if (id === 'congelado') {
        congelado = true;
      } else {
        personagem.receberDano(efeito.dano);
        console.log('  ** ' + EFEITOS[id] + ': voce perdeu ' + efeito.dano + ' de vida.');
      }
      efeito.turnos--;
      if (efeito.turnos <= 0) delete estado.efeitos[id];
    }

    return congelado;
  }

  static _turnoJogador(personagem, inimigo, estado, semFuga) {
    while (true) {
      const acao = Combate._menuAcao(personagem, semFuga);
      console.log('');

      if (acao === 'atacar') {
        const dano = personagem.atacar(inimigo);
        console.log('  >> Voce atacou ' + inimigo.nome + ' com ' + personagem.armaEquipada.nome + '!');
        console.log('     Causou ' + dano + ' de dano!');
        return acao;
      }

      if (acao === 'habilidade') {
        Combate._usarHabilidade(personagem, inimigo);
        return acao;
      }

      if (acao === 'defender') {
        estado.defendendo = true;
        const mana = Math.min(MANA_AO_DEFENDER, personagem.manaMax - personagem.manaAtual);
        personagem.manaAtual += mana;
        console.log('  >> Voce se prepara para o proximo golpe. (+' + mana + ' mana)');
        return acao;
      }

      if (acao === 'item') {
        if (Combate._usarItem(personagem)) return acao;
        continue;
      }

      if (acao === 'fugir') {
        if (Math.random() < 0.6) {
          console.log('  >> Voce conseguiu fugir!');
          return 'fugiu';
        }
        console.log('  >> Voce nao conseguiu escapar!');
        return acao;
      }
    }
  }

  static _usarHabilidade(personagem, inimigo) {
    const resultado = personagem.usarHabilidade(inimigo);
    const nome = personagem.habilidade.nome;

    if (!resultado.sucesso) {
      console.log('  >> Mana insuficiente! Atacando normalmente...');
      const dano = personagem.atacar(inimigo);
      console.log('     Ataque normal: ' + dano + ' de dano!');
      return;
    }

    console.log('  >> ' + (resultado.critico ? 'CRITICO! ' : '') + nome + '!');
    if (resultado.dano) console.log('     Causou ' + resultado.dano + ' de dano!');
    if (resultado.cura) console.log('     Recuperou ' + resultado.cura + ' de vida!');
  }

  static _usarItem(personagem) {
    const consumiveis = personagem.inventario.filter(i => i.tipo === 'consumivel');
    if (consumiveis.length === 0) {
      console.log('  Sem itens para usar!');
      return false;
    }

    const labels = consumiveis.map(i => i.nome + '  — ' + i.descricao);
    labels.push('<- Voltar');
    const escolha = Utils.menu('Qual item usar?', labels);
    if (escolha === labels.length) return false;

    const item = consumiveis[escolha - 1];
    personagem.usarItem(item.id);
    console.log('\n  Voce usou ' + item.nome + '!');
    console.log('  Vida: ' + personagem.vidaAtual + '/' + personagem.vidaMax +
                '  |  Mana: ' + personagem.manaAtual + '/' + personagem.manaMax);
    return true;
  }

  static _turnoInimigo(personagem, inimigo, estado) {
    if (inimigo.preparando) {
      const golpe = inimigo.preparando;
      inimigo.preparando = null;
      Combate._executarGolpe(golpe, personagem, inimigo, estado);
      return;
    }

    const golpe = inimigo.escolherGolpe(estado.turno);
    if (golpe.tipo === 'pesado') {
      inimigo.preparando = golpe;
      console.log('  !! ' + inimigo.nome + ' ' + golpe.aviso);
      console.log('     Proximo turno: ' + golpe.nome + '. Talvez seja hora de defender.');
      return;
    }

    Combate._executarGolpe(golpe, personagem, inimigo, estado);
  }

  static _executarGolpe(golpe, personagem, inimigo, estado) {
    const titulo = golpe.nome
      ? '  << ' + inimigo.nome + ' usa ' + golpe.nome + '!'
      : '  << ' + inimigo.nome + ' atacou com ' + inimigo.arma_nome + '!';

    switch (golpe.tipo) {
      case 'ataque':
      case 'pesado':
      case 'efeito': {
        console.log(titulo);
        const dano = Combate._danoNoJogador(personagem, inimigo, golpe.multiplicador || 1, estado);
        console.log('     Voce perdeu ' + dano + ' de vida!' + (estado.defendendo ? ' (defendido)' : ''));
        if (golpe.tipo === 'efeito') {
          estado.efeitos[golpe.efeito] = { turnos: golpe.turnos, dano: golpe.dano_efeito };
          console.log('     Voce esta ' + EFEITOS[golpe.efeito].toLowerCase() + '! (' + golpe.turnos + ' turno(s))');
        }
        break;
      }

      case 'drenar': {
        console.log(titulo);
        const dano = estado.defendendo
          ? Math.max(Math.round(inimigo.dano_drenar * REDUCAO_DEFESA), 1)
          : inimigo.dano_drenar;
        personagem.receberDano(dano);
        const cura = Math.min(inimigo.cura_drenar, inimigo.vidaMax - inimigo.vidaAtual);
        inimigo.vidaAtual += cura;
        console.log('     Voce perdeu ' + dano + ' de vida. ' + inimigo.nome + ' recuperou ' + cura + '!');
        break;
      }

      case 'cura': {
        console.log(titulo);
        const cura = Math.min(Math.round(inimigo.vidaMax * golpe.percentual), inimigo.vidaMax - inimigo.vidaAtual);
        inimigo.vidaAtual += cura;
        console.log('     ' + inimigo.nome + ' recuperou ' + cura + ' de vida!');
        break;
      }

      case 'fortalecer': {
        console.log(titulo);
        inimigo.fortalecer(golpe.defesa, golpe.turnos);
        console.log('     A defesa de ' + inimigo.nome + ' aumentou em ' + golpe.defesa + ' por ' + golpe.turnos + ' turnos!');
        break;
      }

      case 'charada':
        Combate._charada(golpe, personagem, inimigo, estado);
        break;
    }
  }

  static _danoNoJogador(personagem, inimigo, multiplicador, estado) {
    const defesaJogador = Math.floor((personagem.atributos.vitalidade || 0) * 0.3);
    const danoBase = Math.round(inimigo.calcularDano() * multiplicador);
    let dano = Math.max(danoBase - defesaJogador, 1);
    if (estado.defendendo) dano = Math.max(Math.round(dano * REDUCAO_DEFESA), 1);
    personagem.receberDano(dano);
    return dano;
  }

  static _charada(golpe, personagem, inimigo, estado) {
    console.log('  << ' + inimigo.nome + ' ' + golpe.fala);

    const niveis = Object.keys(CHARADAS);
    const labels = niveis.map(id => {
      const regra = CHARADAS[id];
      return regra.nome.padEnd(8) + '  acertar: ' + Math.round(regra.acerto * 100) + '% da vida dela' +
             '  |  errar: ' + Math.round(regra.erro * 100) + '% da sua';
    });
    const nivel = niveis[Utils.menu('Escolha a dificuldade da charada:', labels) - 1];
    const regra = CHARADAS[nivel];

    const naoVistas = charadasData[nivel].filter(c => !estado.charadasVistas.includes(c.pergunta));
    const charada = Utils.sortear(naoVistas.length > 0 ? naoVistas : charadasData[nivel]);
    estado.charadasVistas.push(charada.pergunta);

    const correta = charada.opcoes[0];
    const opcoes = Utils.embaralhar(charada.opcoes);
    console.log('');
    Utils.digitar('  "' + charada.pergunta + '"');
    const resposta = opcoes[Utils.menu('Sua resposta:', opcoes) - 1];

    if (resposta === correta) {
      const dano = Math.max(Math.round(inimigo.vidaMax * regra.acerto), 1);
      inimigo.receberDano(dano);
      console.log('\n  >> Correto! O livro de ' + inimigo.nome + ' se desfaz em suas maos.');
      console.log('     ' + inimigo.nome + ' perdeu ' + dano + ' de vida!');
    } else {
      const dano = Math.max(Math.round(personagem.vidaMax * regra.erro), 1);
      personagem.receberDano(dano);
      console.log('\n  << Errado! A resposta era: ' + correta + '.');
      console.log('     A agua invade seus pulmoes. Voce perdeu ' + dano + ' de vida!');
    }
  }

  static _encerrar(personagem, inimigo) {
    if (personagem.estaVivo()) {
      Utils.separador('═');
      console.log('  VITORIA!  ' + inimigo.nome + ' foi derrotado!');
      Utils.separador('═');

      const moedas = inimigo.gerarMoedas();
      personagem.moedas += moedas;
      console.log('  EXP: +' + inimigo.exp + '   |   Moedas: +' + moedas);

      Combate._processarExp(personagem, inimigo.exp);

      const dropId = inimigo.tentarDrop();
      if (dropId) Combate._processarDrop(personagem, dropId, inimigo.drop_item_tipo);

      Utils.sleep(400);
      return { resultado: 'vitoria', exp: inimigo.exp, moedas };
    } else {
      Utils.separador('═');
      console.log('  VOCE FOI DERROTADO...');
      Utils.separador('═');
      return { resultado: 'derrota' };
    }
  }

  static _processarExp(personagem, quantidade) {
    const subiu = personagem.ganharExp(quantidade);
    if (!subiu) return;

    personagem.levelUp();
    Utils.separador('═');
    console.log('  LEVEL UP!  Voce alcancou o nivel ' + personagem.nivel + '!');
    console.log('  Vida maxima: ' + personagem.vidaMax + '  |  Mana maxima: ' + personagem.manaMax);
    Utils.separador('─');

    const nomes = Object.keys(personagem.atributos);
    const labels = nomes.map(a => a.charAt(0).toUpperCase() + a.slice(1) + ' [atual: ' + personagem.atributos[a] + ']');
    const escolha = Utils.menu('Escolha um atributo para aumentar em 2 pontos:', labels) - 1;
    const atrib = nomes[escolha];
    personagem.aumentarAtributo(atrib);
    console.log('  ' + atrib + ' aumentou para ' + personagem.atributos[atrib] + '!');
    Utils.separador('═');
  }

  static _processarDrop(personagem, dropId, tipo) {
    if (tipo === 'arma') {
      const arma = armasData[dropId];
      if (!arma) return;
      console.log('\n  Item encontrado: ' + arma.nome + '!');
      console.log('  ' + arma.descricao);
      if (personagem.armaEquipada) {
        console.log('  Arma atual: ' + personagem.armaEquipada.nome + ' [' + personagem.calcularAtaque() + ' dano]');
      }
      if (Utils.confirmar('  Deseja equipar ' + arma.nome + '?')) {
        personagem.equiparArma(arma);
        console.log('  ' + arma.nome + ' equipado!');
      } else {
        personagem.adicionarItem(arma);
        console.log('  ' + arma.nome + ' guardado no inventario.');
      }
    } else {
      const item = itensData[dropId];
      if (!item) return;
      console.log('\n  Item encontrado: ' + item.nome + '!');
      personagem.adicionarItem(item);
    }
  }

  static _mostrarStatus(personagem, inimigo, estado) {
    Utils.separador('─');
    console.log('  ' + personagem.nome + '  [Lv.' + personagem.nivel + ' ' + personagem.nomeClasse + ']');
    console.log('  Vida  ' + Utils.barraProgresso(personagem.vidaAtual, personagem.vidaMax));
    console.log('  Mana  ' + Utils.barraProgresso(personagem.manaAtual, personagem.manaMax));
    const efeitos = Object.entries(estado.efeitos).map(([id, e]) => EFEITOS[id] + ' (' + e.turnos + ')');
    if (efeitos.length > 0) console.log('  Efeitos: ' + efeitos.join(', '));
    Utils.separador('─');
    console.log('  ' + inimigo.nome);
    console.log('  Vida  ' + inimigo.barraVida());
    if (inimigo.turnosFortalecido > 0) console.log('  Defesa aumentada (+' + inimigo.bonusDefesa + ')');
    if (inimigo.preparando) console.log('  !! Preparando: ' + inimigo.preparando.nome);
    Utils.separador('─');
  }

  static _menuAcao(personagem, semFuga) {
    const hab = personagem.habilidade;
    const consumiveis = personagem.inventario.filter(i => i.tipo === 'consumivel');

    const opcoes = [
      'Atacar           [dano: ~' + personagem.calcularAtaque() + ']',
      hab.nome + '  [mana: ' + hab.custo_mana + ' | voce tem: ' + personagem.manaAtual + ']',
      'Defender         [reduz 60% do proximo dano, +' + MANA_AO_DEFENDER + ' mana]',
      'Usar Item        [' + consumiveis.length + ' disponivel(is)]'
    ];
    const acoes = ['atacar', 'habilidade', 'defender', 'item'];
    if (!semFuga) {
      opcoes.push('Fugir            [60% de chance]');
      acoes.push('fugir');
    }

    return acoes[Utils.menu('--- SUA ACAO ---', opcoes) - 1];
  }
}

module.exports = Combate;
