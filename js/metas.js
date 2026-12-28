// Metas: um joguinho em que cada passo na busca vira uma mosquinha.
// O Tagi pega a mosquinha com a língua, ganha pontos e sobe de nível

// 1. Partes da página que vamos usar
const nomeNivel = document.querySelector("#nome-nivel");
const totalPontos = document.querySelector("#total-pontos");
const barraNivel = document.querySelector("#barra-nivel");
const frasePremio = document.querySelector("#frase-premio");
const lagoa = document.querySelector("#lagoa");
const sapinhoDoJogo = document.querySelector("#sapinho-do-jogo");
const lingua = document.querySelector("#lingua");
const areaMosquinhas = document.querySelector("#mosquinhas");
const modeloMosquinha = document.querySelector("#modelo-mosquinha");
const avisoJogo = document.querySelector("#aviso-jogo");
const listaMissoes = document.querySelector("#lista-missoes");
const listaEnfeites = document.querySelector("#lista-enfeites");
const listaAjustes = document.querySelector("#lista-ajustes");
const botaoDesfazer = document.querySelector("#desfazer-passo");
const fraseMetas = document.querySelector("#frase-metas");

// 2. As regras do jogo
const MISSOES = ["Enviar candidaturas", "Treinar entrevista", "Estudar um tema"];
const ALVOS_INICIAIS = [5, 3, 2]; // quantas vezes por semana, na mesma ordem
const PONTOS_DA_MISSAO = 20;
const NIVEIS = [
  { pontos: 0, nome: "Girino curioso", enfeite: "nenhum", premio: "Nenhum" },
  { pontos: 50, nome: "Sapinho esperto", enfeite: "laco", premio: "Laço" },
  { pontos: 150, nome: "Caçador de vagas", enfeite: "oculos", premio: "Óculos" },
  { pontos: 300, nome: "Fera da entrevista", enfeite: "capelo", premio: "Capelo" },
  { pontos: 500, nome: "Lenda do brejo", enfeite: "coroa", premio: "Coroa" },
];

// Onde cada mosquinha voa: % da largura e pixels a partir do topo
const LUGARES_DE_VOO = [[5, 8], [76, 10], [14, 72], [70, 78]];

// Na primeira vez, o jogo começa sem passos.
// Cada passo guarda: missao (posição na lista), dia, pontos e bonus
if (!dados.jogo) {
  dados.jogo = { passos: [], alvos: ALVOS_INICIAIS.slice(), enfeite: "nenhum" };
}

// 3. Contas do jogo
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

function contarNaSemana(missao) {
  const comeco = comecoDaSemana(0);
  return dados.jogo.passos.filter(function (passo) {
    return passo.missao === missao && passo.dia >= comeco;
  }).length;
}

// Passo sem pontos é uma mosquinha que ainda está voando
function passosVoando() {
  return dados.jogo.passos.filter(function (passo) {
    return passo.pontos === 0;
  });
}

// 4. Cada passo na busca chama uma mosquinha. As outras telas também usam.
//    Quem completa a missão da semana ganha os pontos do bônus
function chamarMosquinha(missao) {
  const passo = { missao: missao, dia: dataDeHoje(), pontos: 0, bonus: 0 };
  dados.jogo.passos.push(passo);
  const completou = contarNaSemana(missao) === dados.jogo.alvos[missao];
  if (completou) {
    passo.bonus = PONTOS_DA_MISSAO;
  }
  avisoErro.hidden = salvarDados();
  return completou;
}

// 5. Desenha a tela toda
function mostrarMetas() {
  mostrarNivel();
  mostrarLagoa();
  mostrarMissoes();
  mostrarEnfeites();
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
    frasePremio.textContent =
      "Faltam " + (proximo.pontos - pontos) + " pontos para o próximo nível. Prêmio: " +
      proximo.premio.toLowerCase() + " para o Tagi.";
  } else {
    barraNivel.style.width = "100%";
    frasePremio.textContent = "Você chegou ao último nível. O brejo é seu!";
  }
}

// O enfeite só vale se o nível dele já foi alcançado
function enfeiteEmUso() {
  const liberados = NIVEIS.slice(0, descobrirNivel(somarPontos()) + 1);
  const escolhido = liberados.find(function (nivel) {
    return nivel.enfeite === dados.jogo.enfeite;
  });
  return escolhido ? escolhido.enfeite : "nenhum";
}

function mostrarLagoa() {
  const voando = passosVoando().length;
  sapinhoDoJogo.src = "imagens/enfeites/" + enfeiteEmUso() + ".svg";

  areaMosquinhas.replaceChildren();
  LUGARES_DE_VOO.slice(0, voando).forEach(function ([esquerda, topo], posicao) {
    // O desenho fica em um <template> no HTML, e aqui fazemos uma cópia
    const mosquinha = modeloMosquinha.content.firstElementChild.cloneNode(true);
    mosquinha.style.left = esquerda + "%";
    mosquinha.style.top = topo + "px";
    mosquinha.style.animationDelay = posicao * -0.7 + "s"; // não voam todas iguais
    mosquinha.setAttribute("aria-label", "Pegar mosquinha " + (posicao + 1));
    mosquinha.addEventListener("click", function () {
      pegarMosquinha(mosquinha);
    });
    areaMosquinhas.append(mosquinha);
  });

  if (voando === 0) {
    avisoJogo.textContent = "Faça uma missão para chamar uma mosquinha.";
  } else if (voando === 1) {
    avisoJogo.textContent = "Tem 1 mosquinha voando. Toque nela!";
  } else {
    avisoJogo.textContent = "Tem " + voando + " mosquinhas voando. Toque nelas!";
  }
}

// 6. Pegar: a língua estica até a mosquinha e volta com ela
let pegando = false;

async function pegarMosquinha(mosquinha) {
  if (pegando) {
    return; // uma de cada vez
  }
  pegando = true;

  const passo = passosVoando()[0];
  const nivelAntes = descobrirNivel(somarPontos());
  const dourada = Math.random() < 0.2; // uma em cada cinco vale o dobro
  passo.pontos = dourada ? 20 : 10;
  avisoErro.hidden = salvarDados();

  mosquinha.classList.toggle("dourada", dourada);
  await esticarLingua(mosquinha);
  mostrarMetas();
  pegando = false;

  const nivel = descobrirNivel(somarPontos());
  if (nivel > nivelAntes) {
    comemorarNivel(nivel);
  } else {
    avisoJogo.textContent = (dourada ? "Dourada! +20 pontos. " : "+10 pontos. ") + avisoJogo.textContent;
  }

  // Quem usa o teclado continua na próxima mosquinha
  const proxima = areaMosquinhas.querySelector("button");
  if (proxima) {
    proxima.focus({ preventScroll: true });
  }
}

async function esticarLingua(mosquinha) {
  // Quem pede menos movimento no aparelho não vê a língua
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  const area = lagoa.getBoundingClientRect();
  const sapo = sapinhoDoJogo.getBoundingClientRect();
  const alvo = mosquinha.getBoundingClientRect();
  const bocaX = sapo.left - area.left + sapo.width / 2;
  const bocaY = sapo.top - area.top + sapo.height * 0.56;
  const distanciaX = alvo.left - area.left + alvo.width / 2 - bocaX;
  const distanciaY = alvo.top - area.top + alvo.height / 2 - bocaY;

  // Math.hypot dá a distância em linha reta, e Math.atan2 dá o ângulo
  const giro = "rotate(" + Math.atan2(distanciaY, distanciaX) + "rad)";
  lingua.style.left = bocaX + "px";
  lingua.style.top = bocaY - 4 + "px";
  lingua.style.width = Math.hypot(distanciaX, distanciaY) + "px";
  lingua.hidden = false;

  const curta = { transform: giro + " scaleX(0)" };
  const longa = { transform: giro + " scaleX(1)" };
  await lingua.animate([curta, longa], { duration: 130, fill: "forwards" }).finished;
  mosquinha.animate(
    [{ transform: "none" }, { transform: "translate(" + -distanciaX + "px, " + -distanciaY + "px) scale(0.3)" }],
    { duration: 170, fill: "forwards" }
  );
  await lingua.animate([longa, curta], { duration: 170, fill: "forwards" }).finished;
  lingua.hidden = true;

  sapinhoDoJogo.animate(
    [
      { transform: "none" },
      { transform: "scale(1.1, 0.88)" },
      { transform: "translateY(-12px) scale(0.96, 1.06)" },
      { transform: "none" },
    ],
    { duration: 320 }
  );
}

function comemorarNivel(posicao) {
  const nivel = NIVEIS[posicao];
  dados.jogo.enfeite = nivel.enfeite; // já veste o prêmio novo
  avisoErro.hidden = salvarDados();
  mostrarMetas();
  avisoJogo.textContent =
    "Você subiu para o nível " + (posicao + 1) + ": " + nivel.nome + "! O Tagi ganhou: " +
    nivel.premio.toLowerCase() + ".";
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
  if (pegando) {
    return;
  }
  const nivelAntes = descobrirNivel(somarPontos());
  const completou = chamarMosquinha(missao);
  mostrarMetas();

  const nivel = descobrirNivel(somarPontos());
  if (nivel > nivelAntes) {
    comemorarNivel(nivel);
  } else if (completou) {
    avisoJogo.textContent = "Missão cumprida! Você ganhou " + PONTOS_DA_MISSAO + " pontos.";
  }
  // A lista foi desenhada de novo, então devolvemos o foco ao mesmo botão
  listaMissoes.querySelectorAll("button")[missao].focus({ preventScroll: true });
}

// 8. Enfeites: os que ainda não foram ganhos ficam desligados
function mostrarEnfeites() {
  const nivelAtual = descobrirNivel(somarPontos());
  const emUso = enfeiteEmUso();

  listaEnfeites.replaceChildren();
  NIVEIS.forEach(function (nivel, posicao) {
    const imagem = document.createElement("img");
    imagem.src = "imagens/enfeites/" + nivel.enfeite + ".svg";
    imagem.alt = "";

    const botao = document.createElement("button");
    botao.type = "button";
    botao.disabled = posicao > nivelAtual;
    botao.setAttribute("aria-pressed", nivel.enfeite === emUso);
    botao.append(imagem, criarElemento("span", nivel.premio));
    if (botao.disabled) {
      botao.append(criarElemento("small", "Nível " + (posicao + 1)));
    }
    botao.addEventListener("click", function () {
      if (pegando) {
        return;
      }
      dados.jogo.enfeite = nivel.enfeite;
      avisoErro.hidden = salvarDados();
      mostrarMetas();
      listaEnfeites.children[posicao].focus({ preventScroll: true });
    });
    listaEnfeites.append(botao);
  });
}

// 9. Cada pessoa escolhe o próprio ritmo, de 1 a 20 por semana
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

// 10. O quadro do Início conta quantas missões já foram cumpridas
function mostrarAtalhoMetas() {
  const cumpridas = MISSOES.filter(function (nome, missao) {
    return contarNaSemana(missao) >= dados.jogo.alvos[missao];
  }).length;
  const voando = passosVoando().length;

  if (voando > 0) {
    fraseMetas.textContent =
      voando === 1 ? "Tem 1 mosquinha esperando o Tagi." : "Tem " + voando + " mosquinhas esperando o Tagi.";
  } else {
    fraseMetas.textContent = cumpridas + " de " + MISSOES.length + " missões cumpridas nesta semana.";
  }
}

botaoDesfazer.addEventListener("click", function () {
  if (pegando) {
    return;
  }
  dados.jogo.passos.pop();
  avisoErro.hidden = salvarDados();
  mostrarMetas();
});
