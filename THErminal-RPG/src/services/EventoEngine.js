const Utils = require('../utils/Utils');
const Combate = require('./Combate');
const Fogueira = require('../scenes/Fogueira');
const eventosData = require('../data/eventos.json');
const encontrosData = require('../data/encontros.json');
const itensData = require('../data/itens.json');

class EventoEngine {
  static sortearEvento(area, eventosVistos = []) {
    const disponiveis = Object.values(eventosData).filter(e =>
      (e.areas.includes(area) || e.areas.includes('*')) && !eventosVistos.includes(e.id)
    );
    if (disponiveis.length === 0) return null;

    const total = disponiveis.reduce((soma, e) => soma + (e.peso || 1), 0);
    let rand = Math.random() * total;
    for (const evento of disponiveis) {
      rand -= (evento.peso || 1);
      if (rand <= 0) return evento;
    }
    return disponiveis[disponiveis.length - 1];
  }

  static preencher(template, contexto) {
    return template.replace(/\{(\w+)\}/g, (match, chave) => {
      return contexto[chave] !== undefined ? String(contexto[chave]) : match;
    });
  }

  static construirContexto(personagem, estadoJogo, area, inimigo = null) {
    const ctx = {
      nome: personagem.nome,
      classe: personagem.nomeClasse.toLowerCase(),
      area_nome: area.nome,
      na_area: area.na_area,
      da_area: area.da_area,
      dia: estadoJogo.dia
    };

    if (inimigo) {
      ctx.inimigo_nome = inimigo.nome.toLowerCase();
      ctx.inimigo_nome_cap = inimigo.nome;
      ctx.artigo_inimigo = inimigo.artigo;
      ctx.artigo_inimigo_cap = inimigo.artigo.charAt(0).toUpperCase() + inimigo.artigo.slice(1);
      ctx.arma_inimigo_nome = inimigo.arma_nome;
      ctx.artigo_arma = inimigo.artigo_arma;
      ctx.artigo_arma_cap = inimigo.artigo_arma.charAt(0).toUpperCase() + inimigo.artigo_arma.slice(1);
    }

    return ctx;
  }

  static narrar(template, contexto) {
    Utils.separador();
    Utils.digitar(EventoEngine.preencher(template, contexto));
    Utils.separador();
    Utils.enter();
  }

  static combate(inimigo, personagem, estadoJogo, area) {
    const contexto = EventoEngine.construirContexto(personagem, estadoJogo, area, inimigo);
    EventoEngine.narrar(Utils.sortear(encontrosData), contexto);
    if (inimigo.elite) {
      console.log('  !! Este inimigo parece mais forte que os outros. Cuidado.');
      Utils.enter();
    }
    return Combate.iniciar(personagem, inimigo);
  }

  static executar(evento, personagem, estadoJogo, area) {
    const contexto = EventoEngine.construirContexto(personagem, estadoJogo, area);
    EventoEngine.narrar(evento.template_narrativo, contexto);

    if (evento.tipo === 'fogueira') {
      Fogueira.executar(personagem);
    } else if (evento.tipo === 'escolha') {
      EventoEngine._executarEscolha(evento, personagem, estadoJogo);
    }

    return { resultado: 'continuar' };
  }

  static _executarEscolha(evento, personagem, estadoJogo) {
    const labels = evento.opcoes.map(o => o.texto);
    const escolha = Utils.menu('O que voce faz?', labels) - 1;
    const opcao = evento.opcoes[escolha];

    if (opcao.flag) estadoJogo.flags[opcao.flag] = true;

    switch (opcao.acao) {
      case 'continuar':
        console.log('\nVoce segue em frente.');
        break;

      case 'comprar_item': {
        if (personagem.moedas >= opcao.custo) {
          personagem.moedas -= opcao.custo;
          const item = itensData[opcao.item_id];
          personagem.adicionarItem(item);
          console.log('\nComprado: ' + item.nome + ' adicionado ao inventario.');
          console.log('Moedas restantes: ' + personagem.moedas);
        } else {
          console.log('\nMoedas insuficientes! Voce tem ' + personagem.moedas + ' moedas.');
        }
        break;
      }

      case 'curar_vida': {
        const curado = Math.min(opcao.valor, personagem.vidaMax - personagem.vidaAtual);
        personagem.vidaAtual += curado;
        console.log('\nVoce descansou e recuperou ' + curado + ' de vida.');
        console.log('Vida: ' + personagem.vidaAtual + '/' + personagem.vidaMax);
        break;
      }

      case 'ganhar_item': {
        const item = itensData[opcao.item_id];
        personagem.adicionarItem(item);
        console.log('\nVoce encontrou: ' + item.nome + '! — ' + item.descricao);
        break;
      }

      case 'arriscar': {
        if (Math.random() < opcao.chance) {
          const moedas = Utils.aleatorio(opcao.moedas_min, opcao.moedas_max);
          personagem.moedas += moedas;
          console.log('\nSorte! Voce encontrou ' + moedas + ' moedas.');
        } else {
          personagem.receberDano(opcao.dano);
          console.log('\nUma armadilha! Voce perdeu ' + opcao.dano + ' de vida.');
          console.log('Vida: ' + personagem.vidaAtual + '/' + personagem.vidaMax);
        }
        break;
      }

      case 'altar': {
        if (personagem.moedas < opcao.custo) {
          console.log('\nMoedas insuficientes! Voce tem ' + personagem.moedas + ' moedas.');
          break;
        }
        personagem.moedas -= opcao.custo;
        const atributo = Utils.sortear(Object.keys(personagem.atributos));
        personagem.aumentarAtributo(atributo);
        console.log('\nO altar brilha. ' + Fogueira.SIGLAS[atributo] + ' aumentou para ' + personagem.atributos[atributo] + '!');
        break;
      }

      default:
        console.log('\nVoce segue em frente.');
    }

    return { resultado: 'continuar' };
  }
}

module.exports = EventoEngine;
