# THErminal RPG

```
████████╗██╗  ██╗███████╗██████╗ ███╗   ███╗██╗███╗   ██╗ █████╗ ██╗
╚══██╔══╝██║  ██║██╔════╝██╔══██╗████╗ ████║██║████╗  ██║██╔══██╗██║
   ██║   ███████║█████╗  ██████╔╝██╔████╔██║██║██╔██╗ ██║███████║██║
   ██║   ██╔══██║██╔══╝  ██╔══██╗██║╚██╔╝██║██║██║╚██╗██║██╔══██║██║
   ██║   ██║  ██║███████╗██║  ██║██║ ╚═╝ ██║██║██║ ╚████║██║  ██║███████╗
   ╚═╝   ╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝╚═╝     ╚═╝╚═╝╚═╝  ╚═══╝╚═╝  ╚═╝╚══════╝
```

> RPG de terminal desenvolvido em JavaScript com orientação a objetos.  
> Você acorda no seu quarto. Há um vampiro encostado na parede. A jornada começa agora.

---

## Sobre o projeto

THErminal RPG é um jogo de RPG rodando inteiramente no terminal, desenvolvido como projeto acadêmico aplicando conceitos de **Programação Orientada a Objetos** em JavaScript.

A proposta é simular a experiência de jogos como Elden Ring dentro de um terminal: classes com atributos, sistema de scaling de armas, combate por turnos, progressão por nível, inimigos com habilidades especiais e uma narrativa linear com escolhas que afetam o final.

O projeto foi construído com uma arquitetura de **eventos genéricos baseados em templates de variáveis**, pensado para futura integração com uma IA generativa (Groq) que substituirá a narração fixa por textos gerados dinamicamente a partir do contexto da partida.

---

## Como jogar

### Pré-requisitos

- [Node.js](https://nodejs.org/) v16 ou superior

### Instalação

```bash
git clone https://github.com/kkjkeiso/THErminal-RPG.git
cd THErminal-RPG
npm install
```

### Executar

```bash
npm start
# ou
node main.js
```

---

## Funcionalidades

- **9 classes jogáveis** com atributos, armas e habilidades únicas (dano, crítico, cura e roubo de vida)
- **Sistema de scaling de atributos** — o dano da arma escala com o atributo correto da classe
- **Habilidade especial** por classe com custo de mana
- **Combate por turnos** com opções de atacar, usar habilidade, defender, usar item e fugir
- **Golpes variados dos inimigos** — golpes pesados anunciados um turno antes (hora de defender!), cura, aumento de defesa e roubo de vida
- **Efeitos de status** — veneno, queimadura, sangramento, afogamento e congelamento (perde o turno)
- **Charadas** contra a Reitora Afogada: você escolhe a dificuldade, e quanto mais difícil, maior o dano ao acertar ou errar
- **Crítico** — Bola de Fogo do Mago tem 30% de chance de causar 1,5× de dano
- **Level up** com escolha manual de atributo para aumentar
- **Inventário e loja** na aldeia hub, com poções e armas (a loja confere os requisitos de atributo)
- **7 áreas** — a cada jogatina, 4 delas são sorteadas em ordem aleatória antes da Torre do Sangue
- **Dificuldade justa por etapa** — os inimigos escalam pela posição da área na rota, não pelo mapa
- **Encontros variáveis** — quantidade, inimigos, inimigos de Elite e eventos especiais mudam a cada partida
- **Fogueiras** nos mapas para descansar, usar itens e trocar de arma (sempre há uma antes do chefe)
- **Eventos com narrativa em template** prontos para integração futura com IA
- **Sistema de save/load** em arquivo JSON local
- **2 finais** diferentes dependendo de escolhas feitas durante a jornada
- **Sem fuga possível** contra os chefes

---

## Classes

| Classe    | VIG | FOR | DES | INT | FÉ  | ARC | Arma Inicial       | Habilidade          |
|-----------|-----|-----|-----|-----|-----|-----|--------------------|---------------------|
| Guerreiro | 14  | 16  | 10  | 7   | 8   | 7   | Espada de Ferro    | Golpe Devastador    |
| Mago      | 9   | 8   | 12  | 16  | 7   | 9   | Cajado Comum       | Bola de Fogo        |
| Vagabundo | 10  | 11  | 13  | 10  | 10  | 12  | Faca Enferrujada   | Sorte do Mendigo    |
| Cavaleiro | 15  | 13  | 11  | 8   | 9   | 7   | Espada Longa       | Investida Blindada  |
| Ronin     | 12  | 11  | 16  | 9   | 8   | 8   | Katana             | Corte Relâmpago     |
| Clérigo   | 11  | 10  | 9   | 8   | 16  | 7   | Maça Sagrada       | Prece de Cura       |
| Ladino    | 10  | 9   | 15  | 10  | 8   | 13  | Punhal de Ladrão   | Golpe nas Costas    |
| Bárbaro   | 14  | 17  | 10  | 6   | 7   | 8   | Clava Pesada       | Fúria Selvagem      |
| Ocultista | 10  | 8   | 11  | 11  | 7   | 16  | Foice Ritual       | Ritual de Sangue    |

---

## Estrutura do projeto

```
THErminal-RPG/
├── main.js                        # Ponto de entrada e loop principal do jogo
│
├── src/
│   ├── data/                      # Dados do jogo em JSON (configuração pura)
│   │   ├── classes.json           # Atributos, arma inicial e habilidade de cada classe
│   │   ├── armas.json             # Todas as armas com dano base e atributo de scaling
│   │   ├── inimigos.json          # Bestiário completo com drops, EXP e golpes de cada inimigo
│   │   ├── itens.json             # Itens consumíveis (poções) com efeitos e preços
│   │   ├── areas.json             # Mapas: textos, inimigos e chefe de cada área
│   │   ├── eventos.json           # Eventos especiais (fogueira, mercador, baú, altar...) com templates
│   │   ├── encontros.json         # Narrativas genéricas de combate, usadas por qualquer inimigo
│   │   ├── charadas.json          # Charadas da Reitora Afogada (fácil, média e difícil)
│   │   └── historia.json          # Textos de abertura, aldeia, game over e créditos
│   │
│   ├── models/                    # Classes de domínio (POO)
│   │   ├── Personagem.js          # Jogador: atributos, combate, habilidade, inventário, level up
│   │   └── Inimigo.js             # Inimigo: IA de combate, drops, habilidades de boss
│   │
│   ├── services/                  # Lógica de negócio
│   │   ├── PersonagemFactory.js   # Cria e reconstrói personagens (incluindo carregamento de save)
│   │   ├── Combate.js             # Combate por turnos: ações, golpes, efeitos de status e charadas
│   │   ├── EventoEngine.js        # Sorteia eventos, preenche templates e executa consequências
│   │   ├── Rota.js                # Sorteia a ordem das áreas de cada jogatina
│   │   └── SalvarJogo.js          # Serialização e deserialização do estado em save.json
│   │
│   ├── scenes/                    # Cenas do jogo
│   │   ├── Intro.js               # Tela de título, narrativa de abertura e seleção de classe
│   │   ├── Aldeia.js              # Hub: descanso, loja, status, salvar e escolha de área
│   │   ├── Area.js                # Roda qualquer área de areas.json: encontros, fogueira e chefe
│   │   └── Fogueira.js            # Descansar, usar itens e trocar arma
│   │
│   └── utils/
│       └── Utils.js               # Input, sleep síncrono, typewriter, barras de progresso, menus
│
├── package.json
└── save.json                      # Gerado automaticamente ao salvar (não versionado)
```

---

## Sistema de Eventos (preparado para IA)

Os eventos do jogo usam **templates com variáveis** entre chaves:

```json
{
  "template_narrativo": "O caminho {da_area} se estreitou. No fim dele, {artigo_inimigo} {inimigo_nome} esperava por {nome}, erguendo {artigo_arma} {arma_inimigo_nome}."
}
```

O `EventoEngine` substitui as variáveis pelo contexto atual da partida (nome do personagem, classe, área, dia, inimigo sorteado, arma do inimigo etc.).

Quando a integração com IA for implementada, basta substituir o método `EventoEngine.preencher()` por uma chamada à API do Groq passando o template + contexto. **O resto do jogo não muda nada.**

---

## Licença

Distribuído sob a licença MIT. Veja [LICENSE](LICENSE) para mais detalhes.
