// Caçada: 20 segundos para o Tagi pegar mosquinhas. Cada passo na busca libera uma

// 1. Partes da janela
const janelaCacada = document.querySelector("#janela-cacada");
const cenaCacada = document.querySelector("#cena-cacada");
const placarCacada = document.querySelector("#placar-cacada");
const totalCacada = document.querySelector("#total-cacada");
const seguidasCacada = document.querySelector("#seguidas-cacada");
const tempoCacada = document.querySelector("#tempo-cacada");
const painelCacada = document.querySelector("#painel-cacada");
const tituloCacada = document.querySelector("#titulo-cacada");
const fraseCacada = document.querySelector("#frase-cacada");
const listaCacada = document.querySelector("#lista-cacada");
const botaoComecar = document.querySelector("#comecar-cacada");
const botaoFecharCacada = document.querySelector("#fechar-cacada");
const botaoSairCacada = document.querySelector("#sair-cacada");

const DURACAO = 20; // segundos
const TIPOS_DO_SORTEIO = [0, 0, 0, 0, 0, 1, 1, 1, 2, 0]; // as comuns saem mais vezes
const CORES_DAS_FAISCAS = ["#58b57a", "#e86f95", "#ffd23f", "#eab13d"];

let cacada = null; // a rodada que está sendo jogada
let nivelAntesDaCacada = 0;

// 2. Antes de começar, a janela explica as regras
function abrirCacada() {
  if (cacadasLivres().length === 0) {
    return;
  }
  cacada = null;
  nivelAntesDaCacada = nivelAtual();
  montarCena(cenaCacada, "falando", nivelAntesDaCacada);
  mostrarPainel(
    "Hora da caçada",
    "Toque nas mosquinhas antes que elas fujam. Cinco seguidas, sem errar o toque, valem 2 a mais.",
    MOSQUINHAS.map(function (tipo) {
      return { forte: tipo.nome, fraco: "Vale " + tipo.valor };
    })
  );
  botaoComecar.hidden = false;
  botaoComecar.textContent = "Começar";
  botaoFecharCacada.textContent = "Agora não";
  janelaCacada.showModal();
  botaoComecar.focus();
}

function mostrarPainel(titulo, frase, linhas) {
  placarCacada.hidden = true;
  painelCacada.hidden = false;
  tituloCacada.textContent = titulo;
  fraseCacada.textContent = frase;
  listaCacada.replaceChildren();
  linhas.forEach(function ({ forte, fraco }, tipo) {
    const item = document.createElement("li");
    item.append(desenharMosquinha(tipo), criarElemento("strong", forte), criarElemento("small", fraco));
    listaCacada.append(item);
  });
}

// 3. Começa uma rodada
function comecarCacada() {
  montarCena(cenaCacada, "falando", nivelAntesDaCacada);
  cacada = {
    passo: cacadasLivres()[0],
    acabou: false,
    resta: DURACAO,
    devagar: 0, // segundos que o vaga-lume ainda segura
    proxima: 0.2, // segundos até a próxima mosquinha
    douradas: [4 + Math.random() * 4, 12 + Math.random() * 4], // quando elas aparecem
    soltas: 0,
    voando: [],
    seguidas: 0,
    total: 0,
    pegas: [0, 0, 0, 0],
    ultimoQuadro: 0,
  };
  painelCacada.hidden = true;
  placarCacada.hidden = false;
  mostrarPlacar();
  cenaCacada.focus({ preventScroll: true });
  requestAnimationFrame(desenharQuadro);
}

function mostrarPlacar() {
  totalCacada.textContent = cacada.total;
  seguidasCacada.replaceChildren();
  for (let i = 0; i < 5; i = i + 1) {
    seguidasCacada.append(criarElemento("i", "", i < cacada.seguidas ? "cheia" : ""));
  }
}

// 4. Solta uma mosquinha. Uma entra pela esquerda, a outra pela direita
function soltarMosquinha(tipo) {
  const largura = cenaCacada.clientWidth;
  const parada = querMenosMovimento(); // sem voo: ela aparece, espera e some
  const direcao = cacada.soltas % 2 === 0 ? 1 : -1;
  cacada.soltas += 1;

  const elemento = criarElemento("div", "", "mosquinha-voando");
  elemento.append(desenharMosquinha(tipo));
  cenaCacada.append(elemento);

  const altura = 108 + Math.random() * (cenaCacada.clientHeight * 0.52 - 108); // longe do botão Sair
  const comeco = direcao > 0 ? -40 : largura + 40;
  const mosquinha = {
    tipo: tipo,
    elemento: elemento,
    direcao: direcao,
    velocidade: Math.max(320, Math.min(largura, 620)) / MOSQUINHAS[tipo].segundos,
    x: parada ? largura * (0.15 + 0.7 * Math.random()) : comeco,
    y: altura,
    alturaMedia: altura,
    balanco: Math.random() * 6,
    vida: parada ? 2.8 : Infinity,
  };
  cacada.voando.push(mosquinha);
  posicionarMosquinha(mosquinha);
}

function posicionarMosquinha({ elemento, x, y, direcao, balanco }) {
  const giro = querMenosMovimento() ? 0 : direcao * 8 + Math.cos(balanco) * direcao * 12;
  elemento.style.transform = `translate(${x - 26}px, ${y - 26}px) rotate(${giro}deg)`;
}

// 5. O navegador chama esta função a cada quadro, umas 60 vezes por segundo
function desenharQuadro(agora) {
  if (!cacada || cacada.acabou) {
    return;
  }
  // Segundos desde o último quadro. Com a aba escondida, o tempo do jogo para
  const passou = cacada.ultimoQuadro ? Math.min(0.05, (agora - cacada.ultimoQuadro) / 1000) : 0;
  cacada.ultimoQuadro = agora;
  cacada.resta -= passou;
  cacada.devagar = Math.max(0, cacada.devagar - passou);

  const jogado = DURACAO - cacada.resta;
  if (jogado > cacada.douradas[0]) {
    cacada.douradas.shift();
    soltarMosquinha(DOURADA);
  }
  cacada.proxima -= passou;
  if (cacada.proxima <= 0 && cacada.voando.length < 6) {
    soltarMosquinha(TIPOS_DO_SORTEIO[Math.floor(Math.random() * TIPOS_DO_SORTEIO.length)]);
    cacada.proxima = 0.95 - (jogado / DURACAO) * 0.35; // vai ficando mais rápido
  }

  moverMosquinhas(cacada.devagar > 0 ? passou * 0.4 : passou);
  olharParaMosquinha();
  tempoCacada.style.transform = `scaleX(${Math.max(0, cacada.resta / DURACAO)})`;
  cenaCacada.classList.toggle("devagar", cacada.devagar > 0);

  if (cacada.resta <= 0) {
    acabarCacada();
  } else {
    requestAnimationFrame(desenharQuadro);
  }
}

function moverMosquinhas(tempo) {
  const largura = cenaCacada.clientWidth;
  cacada.voando = cacada.voando.filter(function (mosquinha) {
    if (querMenosMovimento()) {
      mosquinha.vida -= tempo;
    } else {
      mosquinha.x += mosquinha.direcao * mosquinha.velocidade * tempo;
      mosquinha.balanco += tempo * 4;
      mosquinha.y = mosquinha.alturaMedia + Math.sin(mosquinha.balanco) * (mosquinha.tipo === 1 ? 26 : 14);
    }
    const fugiu = mosquinha.vida <= 0 || mosquinha.x < -60 || mosquinha.x > largura + 60;
    if (fugiu) {
      mosquinha.elemento.remove();
    } else {
      posicionarMosquinha(mosquinha);
    }
    return !fugiu;
  });
}

// Devolve a mosquinha mais perto de um ponto e a distância até ela
function acharMaisPerto(x, y) {
  let perto = { mosquinha: null, distancia: Infinity };
  cacada.voando.forEach(function (mosquinha) {
    const distancia = Math.hypot(mosquinha.x - x, mosquinha.y - y);
    const naTela = mosquinha.x > 0 && mosquinha.x < cenaCacada.clientWidth;
    if (naTela && distancia < perto.distancia) {
      perto = { mosquinha: mosquinha, distancia: distancia };
    }
  });
  return perto;
}

function acharBoca() {
  const sapinho = cenaCacada.querySelector(".sapinho-do-jogo");
  return {
    x: sapinho.offsetLeft + sapinho.offsetWidth / 2,
    y: sapinho.offsetTop + sapinho.offsetHeight * 0.46,
  };
}

function olharParaMosquinha() {
  if (querMenosMovimento()) {
    return;
  }
  const boca = acharBoca();
  const { mosquinha } = acharMaisPerto(boca.x, boca.y);
  const angulo = mosquinha ? Math.atan2(mosquinha.y - boca.y, mosquinha.x - boca.x) : 0;
  cenaCacada.querySelectorAll(".pupila").forEach(function (pupila) {
    pupila.style.transform = mosquinha
      ? `translate(${Math.cos(angulo) * 6}px, ${Math.sin(angulo) * 5}px)`
      : "";
  });
}

// 6. O toque: a língua vai até o lugar e pega o que estiver perto
function lancarLingua(x, y, alcance) {
  if (!cacada || cacada.acabou) {
    return;
  }
  const { mosquinha, distancia } = acharMaisPerto(x, y);
  if (mosquinha && distancia <= alcance) {
    pegarMosquinha(mosquinha);
    animarLingua(mosquinha.x, mosquinha.y, mosquinha);
  } else {
    cacada.seguidas = 0;
    animarLingua(x, y, null);
  }
  mostrarPlacar();
}

function pegarMosquinha(mosquinha) {
  let valor = MOSQUINHAS[mosquinha.tipo].valor;
  let texto = "+" + valor;
  cacada.voando.splice(cacada.voando.indexOf(mosquinha), 1);
  cacada.pegas[mosquinha.tipo] += 1;
  cacada.seguidas += 1;

  if (mosquinha.tipo === VAGA_LUME) {
    cacada.devagar = 3;
    texto += " Devagar!";
  }
  if (cacada.seguidas === 5) {
    valor += 2;
    cacada.seguidas = 0;
    texto = "5 seguidas! +" + valor;
  }
  cacada.total += valor;
  if (navigator.vibrate) {
    navigator.vibrate(12); // um toque leve, nos celulares que têm
  }

  const etiqueta = criarElemento("div", texto, "valor-pego");
  etiqueta.classList.toggle("dourada", mosquinha.tipo === DOURADA);
  etiqueta.style.left = Math.min(cenaCacada.clientWidth - 70, Math.max(70, mosquinha.x)) + "px";
  etiqueta.style.top = Math.max(64, mosquinha.y - 30) + "px";
  cenaCacada.append(etiqueta);
  setTimeout(function () {
    etiqueta.remove();
  }, 700);
}

function animarLingua(x, y, mosquinha) {
  if (querMenosMovimento()) {
    if (mosquinha) {
      mosquinha.elemento.remove();
    }
    return;
  }

  // Math.hypot dá a distância em linha reta, e Math.atan2 dá o ângulo
  const boca = acharBoca();
  const giro = "rotate(" + Math.atan2(y - boca.y, x - boca.x) + "rad)";
  const lingua = criarElemento("div", "", "lingua");
  lingua.style.left = boca.x + "px";
  lingua.style.top = boca.y - 4 + "px";
  lingua.style.width = Math.hypot(x - boca.x, y - boca.y) + "px";
  cenaCacada.append(lingua);

  const tempo = { duration: 210, easing: "ease-out", fill: "forwards" };
  const curta = { transform: giro + " scaleX(0)" };
  lingua.animate([curta, { transform: giro + " scaleX(1)", offset: 0.4 }, curta], tempo).finished.then(function () {
    lingua.remove();
  });

  if (!mosquinha) {
    abrirAnel(cenaCacada, x, y);
    return;
  }
  const aqui = `translate(${x - 26}px, ${y - 26}px)`;
  mosquinha.elemento
    .animate(
      [{ transform: aqui }, { transform: aqui, offset: 0.4 }, { transform: `translate(${boca.x - 26}px, ${boca.y - 26}px) scale(0.3)` }],
      tempo
    )
    .finished.then(function () {
      mosquinha.elemento.remove();
    });
  soltarFaiscas(cenaCacada, x, y, CORES_DAS_FAISCAS[mosquinha.tipo]);
  pularDeAlegria(cenaCacada.querySelector(".sapinho-do-jogo"), 1);
}

cenaCacada.addEventListener("pointerdown", function (evento) {
  evento.preventDefault();
  const area = cenaCacada.getBoundingClientRect();
  lancarLingua(evento.clientX - area.left, evento.clientY - area.top, 44);
});

// No teclado, a barra de espaço pega a mosquinha mais próxima do Tagi
cenaCacada.addEventListener("keydown", function (evento) {
  if ((evento.key === " " || evento.key === "Enter") && !evento.repeat && cacada) {
    evento.preventDefault();
    const boca = acharBoca();
    lancarLingua(boca.x, boca.y, Infinity);
  }
});

// 7. Fim da rodada: guarda tudo e mostra o que foi pego
function acabarCacada() {
  const { passo, total, pegas, voando } = cacada;
  cacada.acabou = true;
  voando.forEach(function (mosquinha) {
    mosquinha.elemento.remove();
  });

  const primeira = dados.jogo.recorde === 0;
  const recorde = guardarCacada(passo, total, pegas) && !primeira; // está no metas.js
  const livres = cacadasLivres().length;
  cenaCacada.classList.remove("devagar");
  montarCena(cenaCacada, total > 0 ? "festa" : "feliz", nivelAntesDaCacada);

  mostrarPainel(
    total > 0 ? "Você ganhou " + contarMosquinhas(total) + "!" : "Elas escaparam desta vez",
    (recorde ? "Recorde novo! " : "") +
      (total > 0 ? "Use na sua lagoa. " : "") +
      "Você também ganhou " + passo.pontos + " pontos" +
      (pegas[DOURADA] > 0 ? ", o dobro, porque pegou uma dourada" : "") + ".",
    MOSQUINHAS.map(function (tipo, posicao) {
      return { forte: pegas[posicao], fraco: tipo.nome };
    })
  );
  botaoComecar.hidden = livres === 0;
  botaoComecar.textContent = "Caçar de novo (" + livres + ")";
  botaoFecharCacada.textContent = "Ver minha lagoa";
  (livres > 0 ? botaoComecar : botaoFecharCacada).focus({ preventScroll: true });

  if (total > 0) {
    pularDeAlegria(cenaCacada.querySelector(".sapinho-do-jogo"), 2);
  }
}

// 8. Sair no meio também guarda o que já foi pego
janelaCacada.addEventListener("close", function () {
  let aviso = "";
  if (cacada && !cacada.acabou) {
    cacada.acabou = true;
    guardarCacada(cacada.passo, cacada.total, cacada.pegas);
    aviso = "Caçada encerrada. Você ganhou " + contarMosquinhas(cacada.total) + ".";
  }
  cacada = null;
  mostrarMetas();
  if (!comemorarNivel(nivelAntesDaCacada) && aviso) {
    avisoJogo.textContent = aviso;
  }
  (botaoCacar.hidden ? avisoJogo : botaoCacar).focus({ preventScroll: true });
});

botaoCacar.addEventListener("click", abrirCacada);
botaoComecar.addEventListener("click", comecarCacada);
botaoSairCacada.addEventListener("click", function () {
  janelaCacada.close();
});
botaoFecharCacada.addEventListener("click", function () {
  const jogou = cacada !== null;
  const subiu = nivelAtual() > nivelAntesDaCacada;
  janelaCacada.close();
  if (jogou && !subiu) {
    verMinhaLagoa();
  }
});
