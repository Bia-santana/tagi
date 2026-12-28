// Movimento: animações curtas para listas e números, sem mudar nenhum dado

const TEMPO_DO_MOVIMENTO = 280; // em milissegundos

// 1. A pessoa pode pedir menos movimento nas configurações do aparelho
function querMenosMovimento() {
  return matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// 2. Redesenha uma lista com calma: o item que saiu encolhe no lugar dele,
//    e os outros deslizam de onde estavam até o lugar novo.
//    A função redesenhar roda na hora. Só o desenho é que demora um pouco
function animarLista(area, idQueSaiu, redesenhar) {
  if (querMenosMovimento() || area.offsetParent === null) {
    redesenhar();
    return;
  }

  // Anota onde está tudo antes de mudar
  const itensAntes = medirItens(area);
  const gruposAntes = medirGrupos(area);
  const itemQueSaiu = itensAntes.get(idQueSaiu);
  const copia = itemQueSaiu ? copiarItem(itemQueSaiu.item, area) : null;

  redesenhar();

  // Primeiro o item some, depois os outros sobem
  const tempo = {
    duration: TEMPO_DO_MOVIMENTO,
    delay: copia ? 110 : 0,
    easing: "ease-out",
    fill: "backwards", // durante a espera, fica no lugar antigo
  };

  // Os grupos dos lembretes mudam de altura e empurram os que vêm embaixo
  medirGrupos(area).forEach(function (agora, nome) {
    const antes = gruposAntes.get(nome);
    if (antes) {
      agora.grupo.animate([{ height: antes.altura + "px" }, { height: agora.altura + "px" }], tempo);
    } else {
      agora.grupo.animate([{ opacity: 0 }, { opacity: 1 }], tempo);
    }
  });
  medirGrupos(area).forEach(function (agora, nome) {
    if (gruposAntes.has(nome)) {
      deslizar(agora.grupo, gruposAntes.get(nome), agora, tempo);
    }
  });

  medirItens(area).forEach(function (agora, id) {
    const antes = itensAntes.get(id);
    if (antes && antes.nomeDoGrupo === agora.nomeDoGrupo) {
      deslizar(agora.item, antes, agora, tempo);
    }
  });

  if (copia) {
    encolher(copia, area, itemQueSaiu.lugar);
  }
}

// O lugar de cada item é contado a partir do grupo dele
function medirItens(area) {
  const medidas = new Map();
  area.querySelectorAll("[data-id]").forEach(function (item) {
    const grupo = item.closest(".grupo") || area;
    const base = grupo.getBoundingClientRect();
    const lugar = item.getBoundingClientRect();
    medidas.set(item.dataset.id, {
      item: item,
      lugar: lugar,
      nomeDoGrupo: grupo.className,
      x: lugar.left - base.left,
      y: lugar.top - base.top,
    });
  });
  return medidas;
}

function medirGrupos(area) {
  const base = area.getBoundingClientRect();
  const medidas = new Map();
  area.querySelectorAll(".grupo:not(.saindo)").forEach(function (grupo) {
    const lugar = grupo.getBoundingClientRect();
    medidas.set(grupo.className, {
      grupo: grupo,
      altura: lugar.height,
      x: lugar.left - base.left,
      y: lugar.top - base.top,
    });
  });
  return medidas;
}

function deslizar(elemento, antes, agora, tempo) {
  const x = antes.x - agora.x;
  const y = antes.y - agora.y;
  if (x !== 0 || y !== 0) {
    elemento.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: "none" }], tempo);
  }
}

// Copia o item e as caixas em volta dele, para a cópia ficar com o mesmo visual
function copiarItem(item, area) {
  let copia = item.cloneNode(true);
  copia.removeAttribute("data-id");
  for (let caixa = item.parentElement; caixa !== area; caixa = caixa.parentElement) {
    const volta = caixa.cloneNode(false); // false: só a caixa, sem o que tem dentro
    volta.append(copia);
    copia = volta;
  }
  copia.classList.add("saindo");
  copia.inert = true; // não dá para tocar nela, e o leitor de tela não lê
  return copia;
}

function encolher(copia, area, lugar) {
  const base = area.getBoundingClientRect();
  copia.style.left = lugar.left - base.left + "px";
  copia.style.top = lugar.top - base.top + "px";
  copia.style.width = lugar.width + "px";
  area.append(copia);
  copia.animate(
    [
      { opacity: 1, transform: "none" },
      { opacity: 0, transform: "scale(0.94, 0.7)" },
    ],
    { duration: 160, easing: "ease-in", fill: "forwards" }
  ).finished.then(function () {
    copia.remove();
  });
}

// 3. Números que giram. Guarda o último valor que a pessoa viu em cada lugar
const numerosVistos = new Map();

// Escreve o número e, se ele mudou, gira os algarismos do valor antigo até o novo
function girarNumero(elemento, numero, depois = "") {
  const antes = numerosVistos.get(elemento);
  elemento.textContent = numero + depois;
  if (elemento.offsetParent === null) {
    return; // a tela está fechada: gira quando ela abrir
  }
  numerosVistos.set(elemento, numero);
  if (antes === undefined || antes === numero || querMenosMovimento()) {
    return;
  }

  // O texto certo continua na página, transparente. Por cima, giram os algarismos
  const algarismos = String(numero);
  const antigos = String(antes).padStart(algarismos.length, "0").slice(-algarismos.length);
  const texto = criarElemento("span", algarismos, "numero-girando");
  const rolos = document.createElement("span");
  rolos.className = "rolos";
  rolos.setAttribute("aria-hidden", "true");
  texto.append(rolos);

  const giros = Array.from(algarismos).map(function (algarismo, posicao) {
    const rolo = document.createElement("span");
    const sequencia = listarAlgarismos(Number(antigos[posicao]), Number(algarismo), numero > antes);
    rolo.dataset.numeros = sequencia.join("\n"); // o CSS mostra um embaixo do outro
    rolos.append(rolo);
    return { rolo: rolo, passos: sequencia.length - 1 };
  });
  elemento.replaceChildren(texto, depois);

  const animacoes = giros.map(function ({ rolo, passos }, posicao) {
    const fim = `translateY(-${(passos * 100) / (passos + 1)}%)`;
    return rolo.animate([{ transform: "none" }, { transform: fim }], {
      duration: 450 + posicao * 80,
      easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
      fill: "forwards",
    }).finished;
  });
  Promise.allSettled(animacoes).then(function () {
    if (texto.isConnected) {
      elemento.textContent = numero + depois;
    }
  });
}

// De 8 até 1, subindo: 8, 9, 0, 1. De 3 até 1, descendo: 3, 2, 1
function listarAlgarismos(de, ate, subindo) {
  const lista = [de];
  while (de !== ate) {
    de = (de + (subindo ? 1 : 9)) % 10;
    lista.push(de);
  }
  return lista;
}

// 4. Os efeitos do jogo das metas. Quem pede menos movimento não vê nenhum deles

// Cria um elemento, anima e tira da página no fim
function animarEnfeite(area, classe, x, y, cor, quadros, duracao) {
  const enfeite = criarElemento("div", "", classe);
  enfeite.setAttribute("aria-hidden", "true");
  enfeite.style.left = x + "px";
  enfeite.style.top = y + "px";
  enfeite.style.background = cor;
  area.append(enfeite);
  enfeite.animate(quadros, { duration: duracao, easing: "ease-out", fill: "forwards" }).finished.then(function () {
    enfeite.remove();
  });
}

// Pontinhos que se espalham quando o Tagi pega uma mosquinha
function soltarFaiscas(area, x, y, cor) {
  for (let i = 0; i < 7; i = i + 1) {
    const angulo = (i / 7) * 2 * Math.PI;
    const distancia = 26 + Math.random() * 18;
    const fim = `translate(${Math.cos(angulo) * distancia}px, ${Math.sin(angulo) * distancia + 10}px) scale(0.2)`;
    animarEnfeite(area, "faisca", x, y, cor, [{ transform: "none", opacity: 1 }, { transform: fim, opacity: 0 }], 420);
  }
}

// Um anel na água
function abrirAnel(area, x, y) {
  const quadros = [{ transform: "scale(0.2)", opacity: 1 }, { transform: "none", opacity: 0 }];
  animarEnfeite(area, "anel-na-agua", x, y, "none", quadros, 520);
}

function pularDeAlegria(elemento, vezes) {
  if (querMenosMovimento()) {
    return;
  }
  elemento.animate(
    [
      { transform: "none" },
      { transform: "scale(1.12, 0.86)" },
      { transform: "translateY(-24px) scale(0.95, 1.07)" },
      { transform: "scale(1.08, 0.9)" },
      { transform: "none" },
    ],
    { duration: 380, iterations: vezes, easing: "ease-out" }
  );
}

// Papéis verdes e rosas que caem quando a pessoa completa uma missão ou sobe de nível
const CORES_DO_CONFETE = ["#6cc48a", "#17452c", "#ff9dbb", "#e86f95", "#ffd36b"];

function soltarConfete(quantos) {
  if (querMenosMovimento()) {
    return;
  }
  for (let i = 0; i < quantos; i = i + 1) {
    const x = Math.random() * window.innerWidth;
    const queda = window.innerHeight * (0.7 + Math.random() * 0.4);
    const giro = Math.random() * 720 - 360;
    const quadros = [
      { transform: "none", opacity: 1 },
      { opacity: 1, offset: 0.7 },
      { transform: `translate(${Math.random() * 120 - 60}px, ${queda}px) rotate(${giro}deg)`, opacity: 0 },
    ];
    const cor = CORES_DO_CONFETE[i % CORES_DO_CONFETE.length];
    animarEnfeite(document.body, "confete", x, -20 - Math.random() * 120, cor, quadros, 1300 + Math.random() * 700);
  }
}
