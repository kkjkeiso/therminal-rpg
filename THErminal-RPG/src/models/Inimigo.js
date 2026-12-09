class Inimigo {
  constructor(dados) {
    this.id = dados.id;
    this.nome = dados.nome;
    this.artigo = dados.artigo;
    this.vidaMax = dados.vida;
    this.vidaAtual = dados.vida;
    this.defesa = dados.defesa;
    this.dano_base = dados.dano_base;
    this.arma_nome = dados.arma_nome;
    this.artigo_arma = dados.artigo_arma;
    this.exp = dados.exp;
    this.moedas_min = dados.moedas_min;
    this.moedas_max = dados.moedas_max;
    this.drop_item = dados.drop_item || null;
    this.drop_item_tipo = dados.drop_item_tipo || 'consumivel';
    this.drop_chance = dados.drop_chance || 0;
    this.habilidade_especial = dados.habilidade_especial || null;
    this.dano_drenar = dados.dano_drenar || 0;
    this.cura_drenar = dados.cura_drenar || 0;
    this.e_boss = dados.e_boss || false;
    this.golpes = dados.golpes || Inimigo._golpesPadrao(dados);
    this.preparando = null;
    this.bonusDefesa = 0;
    this.turnosFortalecido = 0;
  }

  static _golpesPadrao(dados) {
    const golpes = [{ tipo: 'ataque', peso: 2, multiplicador: 1 }];
    if (dados.habilidade_especial) golpes.push({ tipo: 'drenar', nome: 'Drenar Vida', peso: 1 });
    return golpes;
  }

  static criar(dados, etapa = 0, elite = false) {
    const d = Object.assign({}, dados);

    if (!d.nivel_fixo && etapa > 0) {
      d.vida = Math.round(d.vida * (1 + 0.2 * etapa));
      d.dano_base = Math.round(d.dano_base * (1 + 0.12 * etapa));
      d.dano_drenar = Math.round((d.dano_drenar || 0) * (1 + 0.12 * etapa));
      d.cura_drenar = Math.round((d.cura_drenar || 0) * (1 + 0.12 * etapa));
      d.defesa += Math.floor(etapa / 2);
      d.exp = Math.round(d.exp * (1 + 0.5 * etapa));
      d.moedas_min = Math.round(d.moedas_min * (1 + 0.4 * etapa));
      d.moedas_max = Math.round(d.moedas_max * (1 + 0.4 * etapa));
      if (d.golpes) {
        d.golpes = d.golpes.map(g => g.dano_efeito
          ? Object.assign({}, g, { dano_efeito: Math.round(g.dano_efeito * (1 + 0.12 * etapa)) })
          : g);
      }
    }

    if (elite) {
      d.nome += ' de Elite';
      d.vida = Math.round(d.vida * 1.4);
      d.dano_base = Math.round(d.dano_base * 1.2);
      d.exp = Math.round(d.exp * 1.6);
      d.moedas_min = Math.round(d.moedas_min * 1.6);
      d.moedas_max = Math.round(d.moedas_max * 1.6);
      if (d.drop_item) d.drop_chance = Math.min(d.drop_chance + 25, 100);
    }

    const inimigo = new Inimigo(d);
    inimigo.elite = elite;
    return inimigo;
  }

  estaVivo() {
    return this.vidaAtual > 0;
  }

  receberDano(dano) {
    this.vidaAtual = Math.max(this.vidaAtual - dano, 0);
  }

  calcularDano() {
    const variacao = Math.floor(Math.random() * 5) - 2;
    return Math.max(this.dano_base + variacao, 1);
  }

  escolherGolpe(turno) {
    const fixo = this.golpes.find(g => g.a_cada && turno % g.a_cada === 0);
    if (fixo) return fixo;

    const sorteaveis = this.golpes.filter(g => !g.a_cada);
    const total = sorteaveis.reduce((soma, g) => soma + (g.peso || 1), 0);
    let rand = Math.random() * total;
    for (const golpe of sorteaveis) {
      rand -= (golpe.peso || 1);
      if (rand <= 0) return golpe;
    }
    return sorteaveis[sorteaveis.length - 1];
  }

  fortalecer(bonus, turnos) {
    this.defesa += bonus - this.bonusDefesa;
    this.bonusDefesa = bonus;
    this.turnosFortalecido = turnos;
  }

  fimDoTurno() {
    if (this.turnosFortalecido === 0) return;
    this.turnosFortalecido--;
    if (this.turnosFortalecido === 0) {
      this.defesa -= this.bonusDefesa;
      this.bonusDefesa = 0;
    }
  }

  gerarMoedas() {
    const intervalo = this.moedas_max - this.moedas_min;
    return this.moedas_min + Math.floor(Math.random() * (intervalo + 1));
  }

  tentarDrop() {
    if (!this.drop_item) return null;
    return Math.random() * 100 < this.drop_chance ? this.drop_item : null;
  }

  barraVida(largura = 18) {
    const pct = Math.max(0, Math.min(1, this.vidaAtual / this.vidaMax));
    const cheias = Math.round(pct * largura);
    return '[' + '█'.repeat(cheias) + '░'.repeat(largura - cheias) + '] ' + this.vidaAtual + '/' + this.vidaMax;
  }
}

module.exports = Inimigo;
