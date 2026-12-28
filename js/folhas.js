// Desafio da semana: passar por todas as folhas. Cada folha afunda depois do pulo

// 1. Partes da página
const lagoasFeitas = document.querySelector("#lagoas-feitas");
const fraseDesafio = document.querySelector("#frase-desafio");
const botaoDesafio = document.querySelector("#jogar-desafio");
const janelaFolhas = document.querySelector("#janela-folhas");
const tituloFolhas = document.querySelector("#titulo-folhas");
const fraseFolhas = document.querySelector("#frase-folhas");
const mapaFolhas = document.querySelector("#mapa-folhas");
const acoesFolhas = document.querySelector("#acoes-folhas");
const botaoVoltarPulo = document.querySelector("#voltar-pulo");
const botaoDica = document.querySelector("#dica-folhas");
const botaoRecomecar = document.querySelector("#recomecar-folhas");
const botaoProxima = document.querySelector("#proxima-lagoa");

const LADO = 5; // o mapa tem 5 linhas e 5 colunas, e as casas vão de 0 a 24
const LAGOAS = [
  { folhas: 7, premio: 10 },
  { folhas: 10, premio: 15 },
  { folhas: 13, premio: 25 },
];

let travessia = null; // a lagoa que está sendo jogada

// 2. Um sorteio que se repete: o mesmo texto dá sempre os mesmos números.
//    Assim, a lagoa é igual a semana toda, sem precisar guardar o mapa
function criarSorteio(texto) {
  let semente = 7;
  for (const letra of texto) {
    semente = (semente * 31 + letra.charCodeAt(0)) % 2147483647;
  }
  return function (limite) {
    semente = (semente * 48271) % 2147483647;
    return semente % limite;
  };
}

// Folhas que dá para alcançar: uma ou duas casas, em linha reta
function acharAlcance(casa, folhas) {
  return folhas.filter(function (outra) {
    const colunas = Math.abs((outra % LADO) - (casa % LADO));
    const linhas = Math.abs(Math.floor(outra / LADO) - Math.floor(casa / LADO));
    return (colunas === 0 || linhas === 0) && colunas + linhas <= 2 && outra !== casa;
  });
}

function tirarFolha(folhas, casa) {
  return folhas.filter(function (outra) {
    return outra !== casa;
  });
}

// Procura um caminho por todas as folhas que restam. Se não existe, devolve null.
// A função chama ela mesma: tenta um pulo e resolve o resto do mapa
function acharCaminho(casa, folhas) {
  if (folhas.length === 0) {
    return [];
  }
  // Começar pelas folhas com menos saídas deixa a busca bem mais rápida
  const opcoes = acharAlcance(casa, folhas).sort(function (a, b) {
    return acharAlcance(a, folhas).length - acharAlcance(b, folhas).length;
  });
  for (const opcao of opcoes) {
    const resto = acharCaminho(opcao, tirarFolha(folhas, opcao));
    if (resto) {
      return [opcao, ...resto];
    }
  }
  return null;
}

// Monta a lagoa andando ao acaso. Como o próprio passeio é uma resposta, sempre tem solução
function montarLagoa(semana, numero) {
  const sortear = criarSorteio(semana + "-" + numero);
  const todas = Array.from({ length: LADO * LADO }, function (vazio, casa) {
    return casa;
  });

  while (true) {
    const passeio = [sortear(todas.length)];
    let livres = tirarFolha(todas, passeio[0]);
    while (passeio.length < LAGOAS[numero].folhas) {
      const opcoes = acharAlcance(passeio.at(-1), livres);
      if (opcoes.length === 0) {
        break; // ficou sem saída: começa outro passeio
      }
      const casa = opcoes[sortear(opcoes.length)];
      passeio.push(casa);
      livres = tirarFolha(livres, casa);
    }
    if (passeio.length === LAGOAS[numero].folhas) {
      return passeio;
    }
  }
}

// 3. O quadro na tela de Metas
function contarLagoasFeitas() {
  const { semana, feitas } = dados.jogo.folhas;
  return semana === comecoDaSemana(0) ? feitas : 0;
}

function mostrarDesafio() {
  const feitas = contarLagoasFeitas();
  const liberado = MISSOES.some(function (nome, missao) {
    return contarNaSemana(missao) > 0;
  });

  lagoasFeitas.textContent = feitas + " de " + LAGOAS.length;
  botaoDesafio.hidden = !liberado;
  if (!liberado) {
    fraseDesafio.textContent = "Faça uma missão nesta semana para liberar as três lagoas.";
  } else if (feitas === LAGOAS.length) {
    fraseDesafio.textContent = "Você atravessou as três lagoas! Segunda-feira tem mais.";
    botaoDesafio.textContent = "Jogar de novo";
  } else {
    fraseDesafio.textContent =
      "Pule de folha em folha sem deixar nenhuma para trás. A próxima lagoa vale " +
      LAGOAS[feitas].premio + " mosquinhas.";
    botaoDesafio.textContent = feitas === 0 ? "Jogar" : "Continuar";
  }
}

// 4. Abre uma lagoa
function abrirLagoa(numero) {
  const passeio = montarLagoa(comecoDaSemana(0), numero);
  travessia = {
    numero: numero,
    folhas: passeio.slice().sort(function (a, b) {
      return a - b; // em ordem, para o mapa não entregar a resposta
    }),
    pulos: [passeio[0]],
    pulando: false,
  };

  tituloFolhas.textContent = "Lagoa " + (numero + 1) + " de " + LAGOAS.length;
  acoesFolhas.hidden = false;
  botaoProxima.hidden = true;
  desenharMapa();
  if (!janelaFolhas.open) {
    janelaFolhas.showModal();
  }
  colocarSapinho();
  mostrarFolhas("Toque em uma folha com borda branca. Dá para pular uma ou duas casas, em linha reta.");
}

function desenharMapa() {
  mapaFolhas.replaceChildren();
  travessia.folhas.forEach(function (casa) {
    const linha = Math.floor(casa / LADO) + 1;
    const coluna = (casa % LADO) + 1;
    const folha = document.createElement("button");
    folha.type = "button";
    folha.dataset.casa = casa;
    folha.style.gridArea = linha + " / " + coluna;
    folha.setAttribute("aria-label", "Folha na linha " + linha + ", coluna " + coluna);
    folha.append(criarDesenho("0 0 120 60", DESENHO_DA_FOLHA, ""));
    folha.addEventListener("click", function () {
      pularPara(casa);
    });
    mapaFolhas.append(folha);
  });
  mapaFolhas.append(criarElemento("div", "", "sapinho-do-jogo"));
}

function acharFolha(casa) {
  return mapaFolhas.querySelector(`[data-casa="${casa}"]`);
}

function folhasQueFaltam() {
  return travessia.folhas.filter(function (casa) {
    return !travessia.pulos.includes(casa);
  });
}

function acharCentro(casa) {
  const folha = acharFolha(casa);
  return { x: folha.offsetLeft + folha.offsetWidth / 2, y: folha.offsetTop + folha.offsetHeight / 2 };
}

function colocarSapinho() {
  const centro = acharCentro(travessia.pulos.at(-1));
  const sapinho = mapaFolhas.querySelector(".sapinho-do-jogo");
  sapinho.style.left = centro.x - 26 + "px";
  sapinho.style.top = centro.y - 46 + "px";
}

function vestirSapinho(humor) {
  const fase = Math.max(1, nivelAtual()); // girino não pula
  mapaFolhas.querySelector(".sapinho-do-jogo").replaceChildren(desenharTagi(humor, enfeiteEmUso(), fase));
}

// Mostra para onde dá para pular
function mostrarFolhas(frase) {
  const aqui = travessia.pulos.at(-1);
  const faltam = folhasQueFaltam();
  const alcance = acharAlcance(aqui, faltam);
  const semSaida = alcance.length === 0 && faltam.length > 0;

  travessia.folhas.forEach(function (casa) {
    const folha = acharFolha(casa);
    folha.disabled = !alcance.includes(casa);
    folha.classList.remove("dica");
    folha.classList.toggle("aqui", casa === aqui);
    folha.classList.toggle("pode", alcance.includes(casa));
    folha.classList.toggle("afundou", casa !== aqui && travessia.pulos.includes(casa));
  });

  if (frase) {
    fraseFolhas.textContent = frase;
  } else if (semSaida) {
    fraseFolhas.textContent = "Daqui não tem para onde pular. Volte um pulo e tente outro caminho.";
  } else {
    fraseFolhas.textContent = faltam.length === 1 ? "Falta 1 folha." : "Faltam " + faltam.length + " folhas.";
  }
  botaoVoltarPulo.disabled = travessia.pulos.length < 2;
  botaoRecomecar.disabled = travessia.pulos.length < 2;
  vestirSapinho(semSaida ? "pensando" : "feliz");
}

// 5. O pulo
async function pularPara(casa) {
  if (travessia.pulando) {
    return;
  }
  const estaTravessia = travessia;
  const de = acharCentro(travessia.pulos.at(-1));
  const para = acharCentro(casa);
  travessia.pulando = true;
  acharFolha(travessia.pulos.at(-1)).classList.add("afundou");
  travessia.pulos.push(casa);

  if (!querMenosMovimento()) {
    const x = para.x - de.x;
    const y = para.y - de.y;
    abrirAnel(mapaFolhas, de.x, de.y);
    await mapaFolhas.querySelector(".sapinho-do-jogo").animate(
      [
        { transform: "none" },
        { transform: "scale(1.16, 0.8)", offset: 0.16 },
        { transform: `translate(${x / 2}px, ${y / 2 - 44}px) scale(0.92, 1.12)`, offset: 0.52 },
        { transform: `translate(${x}px, ${y}px) scale(1.18, 0.8)`, offset: 0.84 },
        { transform: `translate(${x}px, ${y}px)` },
      ],
      { duration: 380, easing: "ease-out" }
    ).finished;
  }
  if (travessia !== estaTravessia) {
    return; // a janela foi fechada no meio do pulo
  }

  travessia.pulando = false;
  colocarSapinho();
  mostrarFolhas();
  if (folhasQueFaltam().length === 0) {
    acabarLagoa();
  } else {
    (mapaFolhas.querySelector(".pode") || botaoVoltarPulo).focus({ preventScroll: true });
  }
}

// 6. Passou por todas: a primeira vez na semana vale o prêmio
function acabarLagoa() {
  const { numero } = travessia;
  const ultima = numero === LAGOAS.length - 1;
  let frase = ultima ? "Você atravessou as três lagoas!" : "Você passou por todas as folhas!";

  if (numero === contarLagoasFeitas()) {
    dados.jogo.folhas = { semana: comecoDaSemana(0), feitas: numero + 1 };
    dados.jogo.mosquinhas += LAGOAS[numero].premio;
    avisoErro.hidden = salvarDados();
    frase += " Ganhou " + LAGOAS[numero].premio + " mosquinhas.";
  }

  fraseFolhas.textContent = frase;
  vestirSapinho("festa");
  pularDeAlegria(mapaFolhas.querySelector(".sapinho-do-jogo"), 2);
  acoesFolhas.hidden = true;
  botaoProxima.hidden = false;
  botaoProxima.textContent = ultima ? "Ver minha lagoa" : "Próxima lagoa";
  botaoProxima.focus({ preventScroll: true });
}

// 7. Os botões
botaoDesafio.addEventListener("click", function () {
  abrirLagoa(contarLagoasFeitas() % LAGOAS.length);
});

botaoVoltarPulo.addEventListener("click", function () {
  if (!travessia.pulando) {
    travessia.pulos.pop();
    colocarSapinho();
    mostrarFolhas();
  }
});

botaoRecomecar.addEventListener("click", function () {
  if (!travessia.pulando) {
    travessia.pulos = [travessia.pulos[0]];
    colocarSapinho();
    mostrarFolhas();
  }
});

botaoDica.addEventListener("click", function () {
  if (travessia.pulando) {
    return;
  }
  const caminho = acharCaminho(travessia.pulos.at(-1), folhasQueFaltam());
  if (!caminho) {
    mostrarFolhas("Por aqui não dá mais para passar em todas. Volte um pulo.");
    return;
  }
  mostrarFolhas("Tente a folha com borda rosa.");
  acharFolha(caminho[0]).classList.add("dica");
  acharFolha(caminho[0]).focus({ preventScroll: true });
});

botaoProxima.addEventListener("click", function () {
  if (travessia.numero < LAGOAS.length - 1) {
    abrirLagoa(travessia.numero + 1);
  } else {
    janelaFolhas.close();
    verMinhaLagoa();
  }
});

document.querySelector("#sair-folhas").addEventListener("click", function () {
  janelaFolhas.close();
});

janelaFolhas.addEventListener("close", function () {
  travessia = null;
  mostrarMetas();
});

window.addEventListener("resize", function () {
  if (travessia && !travessia.pulando) {
    colocarSapinho();
  }
});
