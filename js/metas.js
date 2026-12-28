// Metas: um jogo em que cada passo na busca libera uma caçada às mosquinhas.
// A caçada está no cacada.js, o desafio das folhas no folhas.js e os desenhos no desenhos.js

// 1. Partes da página que vamos usar
const nomeNivel = document.querySelector("#nome-nivel");
const totalPontos = document.querySelector("#total-pontos");
const barraNivel = document.querySelector("#barra-nivel");
const frasePremio = document.querySelector("#frase-premio");
const lagoa = document.querySelector("#lagoa");
const avisoJogo = document.querySelector("#aviso-jogo");
const botaoCacar = document.querySelector("#cacar");
const botaoSemJogar = document.querySelector("#sem-jogar");
const listaMissoes = document.querySelector("#lista-missoes");
const avisoMissoes = document.querySelector("#aviso-missoes");
const areaBau = document.querySelector("#bau");
const areaPremios = document.querySelector("#premios");
const saldoMosquinhas = document.querySelector("#saldo");
const frasePremios = document.querySelector("#frase-premios");
const listaItens = document.querySelector("#lista-itens");
const listaFases = document.querySelector("#lista-fases");
const listaEnfeites = document.querySelector("#lista-enfeites");
const listaColecao = document.querySelector("#lista-colecao");
const listaAjustes = document.querySelector("#lista-ajustes");
const botaoDesfazer = document.querySelector("#desfazer-passo");
const fraseMetas = document.querySelector("#frase-metas");
const abasPremios = [
  { botao: document.querySelector("#aba-lagoa"), partes: [listaItens] },
  { botao: document.querySelector("#aba-tagi"), partes: [listaFases, listaEnfeites] },
  { botao: document.querySelector("#aba-colecao"), partes: [listaColecao] },
];

// 2. As regras do jogo
const MISSOES = ["Enviar candidaturas", "Treinar entrevista", "Estudar um tema"];
const ALVOS_INICIAIS = [5, 3, 2]; // quantas vezes por semana, na mesma ordem
const PONTOS_DA_MISSAO = 20;
const MOSQUINHAS_DO_BAU = 50;
const MOSQUINHAS_SEM_JOGAR = 15;
const CABEM_NA_LAGOA = 5; // para a cena não ficar amontoada
const NIVEIS = [
  { pontos: 0, nome: "Girino curioso", enfeite: "nenhum", premio: "Nenhum" },
  { pontos: 50, nome: "Sapinho esperto", enfeite: "laco", premio: "Laço" },
  { pontos: 150, nome: "Caçador de vagas", enfeite: "oculos", premio: "Óculos" },
  { pontos: 300, nome: "Fera da entrevista", enfeite: "capelo", premio: "Capelo" },
  { pontos: 500, nome: "Sapo contratado", enfeite: "coroa", premio: "Coroa" },
];

// Onde as mosquinhas esperam: % da largura e pixels a partir do topo
const LUGARES_DE_ESPERA = [[5, 8], [76, 10], [14, 66], [72, 62]];

// 3. O que o jogo guarda. Tudo é conferido aqui, venha do navegador, de uma cópia ou da conta.
//    Quem jogava a versão antiga mantém os pontos, e as partes novas começam vazias
function lerNumero(valor) {
  const numero = Math.floor(Number(valor)) || 0;
  return Math.min(99999, Math.max(0, numero));
}

function lerJogo(jogo) {
  const lido = jogo || {};
  const passos = Array.isArray(lido.passos) ? lido.passos : [];
  const alvos = Array.isArray(lido.alvos) ? lido.alvos : [];
  const itens = Array.isArray(lido.itens) ? lido.itens : [];
  const colecao = Array.isArray(lido.colecao) ? lido.colecao : [];
  const folhas = lido.folhas || {};

  return {
    // Cada passo guarda: missao (posição na lista), dia, pontos e bonus
    passos: passos.filter(Boolean).map(function (passo) {
      return {
        missao: Number(passo.missao) || 0,
        dia: String(passo.dia || ""),
        pontos: Number(passo.pontos) || 0,
        bonus: Number(passo.bonus) || 0,
      };
    }),
    alvos: ALVOS_INICIAIS.map(function (inicial, missao) {
      return Math.min(20, lerNumero(alvos[missao])) || inicial;
    }),
    enfeite: String(lido.enfeite || "nenhum"),
    mosquinhas: lerNumero(lido.mosquinhas), // o que dá para trocar por itens
    itens: lerItens(itens),
    colecao: MOSQUINHAS.map(function (tipo, posicao) {
      return lerNumero(colecao[posicao]); // quantas de cada tipo já pegou
    }),
    recorde: lerNumero(lido.recorde),
    bau: String(lido.bau || ""), // a segunda-feira da semana em que foi aberto
    folhas: { semana: String(folhas.semana || ""), feitas: Math.min(3, lerNumero(folhas.feitas)) },
  };
}

// Só entram itens que existem, uma vez cada. Os mais novos ficam no fim da lista
function lerItens(itens) {
  const certos = [];
  itens.forEach(function (item) {
    const existe = ITENS_DA_LAGOA.some(function (outro) {
      return outro.id === item?.id;
    });
    const repetido = certos.some(function (outro) {
      return outro.id === item?.id;
    });
    if (existe && !repetido) {
      certos.push({ id: item.id, naLagoa: item.naLagoa === true });
    }
  });
  return certos;
}

dados.jogo = lerJogo(dados.jogo);

// 4. Contas do jogo
function somarPontos() {
  return dados.jogo.passos.reduce(function (soma, passo) {
    return soma + passo.pontos + passo.bonus;
  }, 0);
}

// Devolve a posição do último nível que os pontos já alcançaram
function descobrirNivel(pontos) {
  return NIVEIS.findLastIndex(function (nivel) {
    return pontos >= nivel.pontos;
  });
}

function nivelAtual() {
  return descobrirNivel(somarPontos());
}

function contarNaSemana(missao) {
  const comeco = comecoDaSemana(0);
  return dados.jogo.passos.filter(function (passo) {
    return passo.missao === missao && passo.dia >= comeco;
  }).length;
}

function missoesCumpridas() {
  return MISSOES.filter(function (nome, missao) {
    return contarNaSemana(missao) >= dados.jogo.alvos[missao];
  }).length;
}

// Passo sem pontos é uma caçada que ainda não foi jogada
function cacadasLivres() {
  return dados.jogo.passos.filter(function (passo) {
    return passo.pontos === 0;
  });
}

function contarMosquinhas(numero) {
  return numero + (numero === 1 ? " mosquinha" : " mosquinhas");
}

// 5. Cada passo na busca libera uma caçada. As outras telas também usam.
//    Quem completa a missão da semana ganha os pontos do bônus
function liberarCacada(missao) {
  const passo = { missao: missao, dia: dataDeHoje(), pontos: 0, bonus: 0 };
  dados.jogo.passos.push(passo);
  const completou = contarNaSemana(missao) === dados.jogo.alvos[missao];
  if (completou) {
    passo.bonus = PONTOS_DA_MISSAO;
  }
  avisoErro.hidden = salvarDados();
  return completou;
}

// Os pontos vêm do passo de verdade: 10, ou 20 com uma dourada.
// Jogar bem rende mais mosquinhas para a lagoa, e não mais pontos
function guardarCacada(passo, total, pegas) {
  const jogo = dados.jogo;
  const recorde = total > jogo.recorde;
  passo.pontos = pegas[DOURADA] > 0 ? 20 : 10;
  jogo.mosquinhas += total;
  jogo.recorde = Math.max(jogo.recorde, total);
  pegas.forEach(function (quantas, tipo) {
    jogo.colecao[tipo] += quantas;
  });
  avisoErro.hidden = salvarDados();
  return recorde;
}

// 6. Desenha a tela toda
function mostrarMetas() {
  mostrarNivel();
  mostrarLagoa();
  mostrarMissoes();
  mostrarBau();
  mostrarDesafio(); // está no folhas.js
  mostrarPremios();
  mostrarAjustes();
  botaoDesfazer.disabled = dados.jogo.passos.length === 0;
}

function mostrarNivel() {
  const pontos = somarPontos();
  const posicao = descobrirNivel(pontos);
  const nivel = NIVEIS[posicao];
  const proximo = NIVEIS[posicao + 1];

  nomeNivel.textContent = "Nível " + (posicao + 1) + ": " + nivel.nome;
  girarNumero(totalPontos, pontos, pontos === 1 ? " ponto" : " pontos"); // está no movimento.js

  if (proximo) {
    const andou = calcularPorcentagem(pontos - nivel.pontos, proximo.pontos - nivel.pontos);
    barraNivel.style.width = andou + "%";
    frasePremio.textContent = "Faltam " + (proximo.pontos - pontos) + " pontos para o Tagi evoluir.";
  } else {
    barraNivel.style.width = "100%";
    frasePremio.textContent = "Você chegou ao último nível. O brejo é seu!";
  }
}

// O enfeite só vale se o nível dele já foi alcançado
function enfeiteEmUso() {
  const liberados = NIVEIS.slice(0, nivelAtual() + 1);
  const escolhido = liberados.find(function (nivel) {
    return nivel.enfeite === dados.jogo.enfeite;
  });
  return escolhido ? escolhido.enfeite : "nenhum";
}

// Monta a água, os itens e o Tagi. A caçada usa a mesma cena, só que maior
function montarCena(area, humor, nivel) {
  const itens = ITENS_DA_LAGOA.filter(function (item) {
    return dados.jogo.itens.some(function (meu) {
      return meu.id === item.id && meu.naLagoa;
    });
  }).map(function (item) {
    return `<g class="item-vivo" data-item="${item.id}">${item.desenho}</g>`;
  });

  // O girino fica na água, e o sapinho em cima da folha
  const apoio = nivel === 0 ? criarElemento("div", "", "poca-do-jogo") : criarDesenho("0 0 120 60", DESENHO_DA_FOLHA, "folha-do-jogo");
  const sapinho = criarElemento("div", "", "sapinho-do-jogo");
  sapinho.append(desenharTagi(humor, enfeiteEmUso(), nivel));

  area.replaceChildren(
    criarDesenho("0 0 320 200", DESENHO_DA_AGUA, "brejo"),
    criarDesenho("0 0 320 200", itens.join(""), "brejo"),
    apoio,
    sapinho
  );
}

function mostrarLagoa() {
  const livres = cacadasLivres().length;
  montarCena(lagoa, missoesCumpridas() === MISSOES.length ? "festa" : "feliz", nivelAtual());

  LUGARES_DE_ESPERA.slice(0, livres).forEach(function ([esquerda, topo], posicao) {
    const mosquinha = criarElemento("div", "", "mosquinha");
    mosquinha.style.left = esquerda + "%";
    mosquinha.style.top = topo + "px";
    mosquinha.style.animationDelay = posicao * -0.7 + "s"; // não voam todas iguais
    mosquinha.append(desenharMosquinha(0));
    lagoa.append(mosquinha);
  });

  avisoJogo.textContent = livres === 0 ? "Faça uma missão para ganhar uma caçada." : "";
  botaoCacar.hidden = livres === 0;
  botaoSemJogar.hidden = livres === 0;
  botaoCacar.textContent = "Caçar mosquinhas (" + livres + ")";
}

// Para quem não pode ou não quer jogar: o Tagi caça sozinho
botaoSemJogar.addEventListener("click", function () {
  const nivelAntes = nivelAtual();
  guardarCacada(cacadasLivres()[0], MOSQUINHAS_SEM_JOGAR, [MOSQUINHAS_SEM_JOGAR, 0, 0, 0]);
  mostrarMetas();
  if (!comemorarNivel(nivelAntes)) {
    avisoJogo.textContent = "O Tagi caçou sozinho: " + MOSQUINHAS_SEM_JOGAR + " mosquinhas e 10 pontos.";
  }
  if (botaoSemJogar.hidden) {
    avisoJogo.focus({ preventScroll: true }); // o botão sumiu, então o foco vai para o aviso
  }
});

// Devolve true se a pessoa subiu de nível desde nivelAntes
function comemorarNivel(nivelAntes) {
  const posicao = nivelAtual();
  if (posicao <= nivelAntes) {
    return false;
  }
  const nivel = NIVEIS[posicao];
  dados.jogo.enfeite = nivel.enfeite; // já veste o prêmio novo
  avisoErro.hidden = salvarDados();
  mostrarMetas();
  montarCena(lagoa, "festa", posicao);
  avisoJogo.textContent =
    "O Tagi evoluiu para o nível " + (posicao + 1) + ": " + nivel.nome + "! Ele ganhou: " +
    nivel.premio.toLowerCase() + ".";
  lagoa.scrollIntoView({ block: "center" });
  soltarConfete(70); // está no movimento.js
  pularDeAlegria(lagoa.querySelector(".sapinho-do-jogo"), 2);
  return true;
}

// 7. Missões da semana, com o botão para marcar o que foi feito fora do app
function mostrarMissoes() {
  listaMissoes.replaceChildren();
  MISSOES.forEach(function (nome, missao) {
    const feitas = contarNaSemana(missao);
    const alvo = dados.jogo.alvos[missao];
    const faltam = alvo - feitas;

    const texto = document.createElement("div");
    texto.append(
      criarElemento("strong", nome),
      criarElemento(
        "small",
        faltam <= 0
          ? "Missão cumprida!"
          : (faltam === 1 ? "Falta 1" : "Faltam " + faltam) + " para ganhar " + PONTOS_DA_MISSAO + " pontos"
      )
    );

    const barra = document.createElement("div");
    barra.className = "barra";
    const cheia = document.createElement("span");
    cheia.style.width = Math.min(100, calcularPorcentagem(feitas, alvo)) + "%";
    barra.append(cheia);

    const item = document.createElement("li");
    item.append(
      texto,
      criarElemento("span", feitas + "/" + alvo),
      criarBotao("Fiz", nome, function () {
        marcarMissao(missao);
      }),
      barra
    );
    listaMissoes.append(item);
  });
}

function marcarMissao(missao) {
  const nivelAntes = nivelAtual();
  const completou = liberarCacada(missao);
  mostrarMetas();

  if (!completou) {
    avisoMissoes.textContent = "Boa! Você ganhou uma caçada.";
  } else if (missoesCumpridas() === MISSOES.length) {
    avisoMissoes.textContent = "Semana completa! O baú já pode ser aberto.";
  } else {
    avisoMissoes.textContent = "Missão cumprida! Você ganhou " + PONTOS_DA_MISSAO + " pontos.";
  }
  // A lista foi desenhada de novo, então devolvemos o foco ao mesmo botão
  listaMissoes.querySelectorAll("button")[missao].focus({ preventScroll: true });
  if (!comemorarNivel(nivelAntes) && completou) {
    soltarConfete(40);
  }
}

// 8. O baú abre uma vez por semana, para quem cumpre as três missões
function mostrarBau() {
  const aberto = dados.jogo.bau === comecoDaSemana(0);
  const podeAbrir = !aberto && missoesCumpridas() === MISSOES.length;

  let frase = "Cumpra as três missões para ganhar " + MOSQUINHAS_DO_BAU + " mosquinhas.";
  if (aberto) {
    frase = "Aberto! Segunda-feira tem outro.";
  } else if (podeAbrir) {
    frase = "Você cumpriu as três missões!";
  }

  const texto = document.createElement("div");
  texto.append(criarElemento("strong", "Baú da semana"), criarElemento("small", frase));
  areaBau.replaceChildren(desenharBau(aberto), texto);
  if (podeAbrir) {
    const botao = criarBotao("Abrir", "baú da semana", abrirBau);
    botao.classList.add("principal");
    areaBau.append(botao);
  }
}

function abrirBau() {
  dados.jogo.bau = comecoDaSemana(0);
  dados.jogo.mosquinhas += MOSQUINHAS_DO_BAU;
  avisoErro.hidden = salvarDados();
  mostrarMetas();
  avisoMissoes.textContent = "Baú aberto! Você ganhou " + MOSQUINHAS_DO_BAU + " mosquinhas. Use nos prêmios.";
  avisoMissoes.focus({ preventScroll: true });
  soltarConfete(70);
}

// 9. Prêmios, em três abas: os itens da lagoa, o Tagi e a coleção
let premioAberto = 0;

function mostrarPremios() {
  saldoMosquinhas.textContent = contarMosquinhas(dados.jogo.mosquinhas);
  abasPremios.forEach(function (aba, posicao) {
    aba.botao.setAttribute("aria-pressed", posicao === premioAberto);
    aba.partes.forEach(function (parte) {
      parte.hidden = posicao !== premioAberto;
    });
  });

  const tem = dados.jogo.itens.length;
  frasePremios.textContent = [
    tem === ITENS_DA_LAGOA.length
      ? "Você tem todos os itens! Cabem 5 na lagoa: toque para guardar ou mostrar."
      : "Troque mosquinhas por itens. Você tem " + tem + " de " + ITENS_DA_LAGOA.length + ", e cabem 5 na lagoa.",
    "A cada nível, o Tagi evolui e ganha um enfeite. Seus pontos nunca somem.",
    "Tudo o que o Tagi já pegou nas caçadas. Seu recorde é " + contarMosquinhas(dados.jogo.recorde) + ".",
  ][premioAberto];

  mostrarItens();
  mostrarFases();
  mostrarEnfeites();
  mostrarColecao();
}

abasPremios.forEach(function (aba, posicao) {
  aba.botao.addEventListener("click", function () {
    premioAberto = posicao;
    mostrarPremios();
  });
});

function verMinhaLagoa() {
  premioAberto = 0;
  mostrarPremios();
  areaPremios.scrollIntoView();
}

// Um botão com desenho, nome e uma frase curta embaixo
function criarBotaoDePremio(desenho, nome, frase, aoClicar) {
  const botao = document.createElement("button");
  botao.type = "button";
  botao.append(desenho, criarElemento("span", nome));
  if (frase) {
    botao.append(criarElemento("small", frase));
  }
  botao.addEventListener("click", aoClicar);
  return botao;
}

function mostrarItens() {
  const doMaisBarato = ITENS_DA_LAGOA.slice().sort(function (a, b) {
    return a.preco - b.preco;
  });

  listaItens.replaceChildren();
  doMaisBarato.forEach(function (item, posicao) {
    const meu = dados.jogo.itens.find(function (outro) {
      return outro.id === item.id;
    });
    const falta = item.preco - dados.jogo.mosquinhas;

    let frase = falta > 0 ? "Faltam " + falta : "Trocar por " + item.preco;
    if (meu) {
      frase = meu.naLagoa ? "Na lagoa" : "Guardado";
    }

    const botao = criarBotaoDePremio(criarDesenho(item.caixa, item.desenho, ""), item.nome, frase, function () {
      escolherItem(item);
      listaItens.children[posicao].focus({ preventScroll: true });
    });
    botao.disabled = !meu && falta > 0;
    if (meu) {
      botao.setAttribute("aria-pressed", meu.naLagoa);
    }
    listaItens.append(botao);
  });
}

// Troca, mostra ou guarda um item
function escolherItem(item) {
  const jogo = dados.jogo;
  const meu = jogo.itens.find(function (outro) {
    return outro.id === item.id;
  });

  let aviso = item.nome + ": guardado.";
  if (meu && meu.naLagoa) {
    meu.naLagoa = false;
  } else {
    if (!meu) {
      jogo.mosquinhas -= item.preco;
    }
    // Vai para o fim da lista, porque é o mais novo na lagoa
    jogo.itens = jogo.itens.filter(function (outro) {
      return outro !== meu;
    });
    jogo.itens.push({ id: item.id, naLagoa: true });
    aviso = item.nome + " na lagoa!" + abrirEspaco();
  }

  avisoErro.hidden = salvarDados();
  mostrarMetas();
  frasePremios.textContent = aviso;
}

// Se passou do limite, guarda o que está na lagoa há mais tempo
function abrirEspaco() {
  const naLagoa = dados.jogo.itens.filter(function (item) {
    return item.naLagoa;
  });
  if (naLagoa.length <= CABEM_NA_LAGOA) {
    return "";
  }
  naLagoa[0].naLagoa = false;
  const guardado = ITENS_DA_LAGOA.find(function (item) {
    return item.id === naLagoa[0].id;
  });
  return " Guardei: " + guardado.nome + ".";
}

function mostrarFases() {
  const nivel = nivelAtual();
  listaFases.replaceChildren();
  FASES.forEach(function (nome, posicao) {
    let frase = "Já passou";
    if (posicao === nivel) {
      frase = "Agora";
    } else if (posicao > nivel) {
      frase = NIVEIS[posicao].pontos + " pontos";
    }

    const item = document.createElement("li");
    item.append(desenharTagi("feliz", "nenhum", posicao), criarElemento("strong", nome), criarElemento("small", frase));
    item.classList.toggle("falta", posicao > nivel);
    if (posicao === nivel) {
      item.setAttribute("aria-current", "true");
    }
    listaFases.append(item);
  });
}

// Os enfeites que ainda não foram ganhos ficam desligados
function mostrarEnfeites() {
  const nivelDaPessoa = nivelAtual();
  const emUso = enfeiteEmUso();

  listaEnfeites.replaceChildren();
  NIVEIS.forEach(function (nivel, posicao) {
    const falta = posicao > nivelDaPessoa;
    const desenho = desenharTagi("feliz", nivel.enfeite, Math.max(1, nivelDaPessoa));
    const botao = criarBotaoDePremio(desenho, nivel.premio, falta ? "Nível " + (posicao + 1) : "", function () {
      dados.jogo.enfeite = nivel.enfeite;
      avisoErro.hidden = salvarDados();
      mostrarMetas();
      listaEnfeites.children[posicao].focus({ preventScroll: true });
    });
    botao.disabled = falta;
    botao.setAttribute("aria-pressed", nivel.enfeite === emUso);
    listaEnfeites.append(botao);
  });
}

function mostrarColecao() {
  listaColecao.replaceChildren();
  MOSQUINHAS.forEach(function (tipo, posicao) {
    const quantas = dados.jogo.colecao[posicao];
    const texto = document.createElement("div");
    texto.append(criarElemento("strong", tipo.nome), criarElemento("small", tipo.dica + ". Vale " + tipo.valor + "."));

    const item = document.createElement("li");
    item.classList.toggle("falta", quantas === 0);
    item.append(desenharMosquinha(posicao), texto, criarElemento("strong", quantas));
    listaColecao.append(item);
  });
}

// 10. Cada pessoa escolhe o próprio ritmo, de 1 a 20 por semana
function mostrarAjustes() {
  listaAjustes.replaceChildren();
  MISSOES.forEach(function (nome, missao) {
    const campo = document.createElement("input");
    campo.type = "number";
    campo.min = 1;
    campo.max = 20;
    campo.value = dados.jogo.alvos[missao];
    campo.id = "alvo-" + missao;
    campo.addEventListener("change", function () {
      const numero = Math.round(Number(campo.value)) || 1;
      dados.jogo.alvos[missao] = Math.min(20, Math.max(1, numero));
      avisoErro.hidden = salvarDados();
      mostrarMetas();
    });

    const rotulo = criarElemento("label", nome);
    rotulo.htmlFor = campo.id;
    const linha = document.createElement("div");
    linha.append(rotulo, campo);
    listaAjustes.append(linha);
  });
}

botaoDesfazer.addEventListener("click", function () {
  dados.jogo.passos.pop();
  avisoErro.hidden = salvarDados();
  mostrarMetas();
});

// 11. O quadro do Início conta as caçadas ou as missões cumpridas
function mostrarAtalhoMetas() {
  const livres = cacadasLivres().length;
  if (livres > 0) {
    fraseMetas.textContent = livres === 1 ? "Você tem 1 caçada para jogar." : "Você tem " + livres + " caçadas para jogar.";
  } else {
    fraseMetas.textContent = missoesCumpridas() + " de " + MISSOES.length + " missões cumpridas nesta semana.";
  }
}
