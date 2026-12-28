// Desenhos do jogo das metas. São todos em SVG, escritos aqui como texto

// 1. Transforma o texto de um SVG em um elemento da página
function criarDesenho(caixa, miolo, classe) {
  const texto =
    // xMidYMax deixa o desenho encostado embaixo quando a área é mais alta que ele
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${caixa}" preserveAspectRatio="xMidYMax" class="${classe}" aria-hidden="true">` +
    miolo +
    "</svg>";
  const lido = new DOMParser().parseFromString(texto, "image/svg+xml");
  return document.importNode(lido.documentElement, true);
}

// 2. As mosquinhas. "valor" é quantas mosquinhas cada uma rende para a lagoa
const MOSQUINHAS = [
  { nome: "Comum", valor: 1, dica: "A mais fácil de achar", cor: "#17452c", segundos: 4.6 },
  { nome: "Ligeirinha", valor: 2, dica: "Voa bem rápido", cor: "#d9527f", segundos: 2.5 },
  { nome: "Vaga-lume", valor: 2, dica: "Deixa tudo mais lento", cor: "#4d5a8c", segundos: 4.4 },
  { nome: "Dourada", valor: 5, dica: "Rara, uma ou duas por caçada", cor: "#eab13d", segundos: 3.3 },
];
const VAGA_LUME = 2; // a posição dela na lista
const DOURADA = 3;

function desenharMosquinha(tipo) {
  const luz = tipo === VAGA_LUME ? '<circle cx="22" cy="31" r="12" fill="#ffe680"/>' : "";
  const barriga = tipo === VAGA_LUME ? '<path d="M14.5 28q7.5 10 15 0z" fill="#ffd23f"/>' : "";
  const estrela =
    tipo === DOURADA ? '<path d="M34 6l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z" fill="#eab13d"/>' : "";
  return criarDesenho(
    "0 0 44 44",
    `${luz}<g class="asas" fill="#fff" stroke="#9cc4ae" stroke-width="1.5">
      <ellipse cx="15" cy="15" rx="9" ry="6" transform="rotate(35 15 15)"/>
      <ellipse cx="29" cy="15" rx="9" ry="6" transform="rotate(-35 29 15)"/>
    </g>
    <ellipse cx="22" cy="25" rx="8" ry="9" fill="${MOSQUINHAS[tipo].cor}"/>${barriga}${estrela}
    <circle cx="18.5" cy="21" r="2.6" fill="#fff"/><circle cx="25.5" cy="21" r="2.6" fill="#fff"/>`,
    "desenho-mosquinha"
  );
}

// 3. Os itens da lagoa, do fundo para a frente. "caixa" é o pedaço que aparece no botão
const ITENS_DA_LAGOA = [
  {
    id: "arco", nome: "Arco-íris", preco: 220, caixa: "10 14 300 150",
    desenho: `<g fill="none" stroke-width="9">
      <path d="M22 152a138 124 0 0 1 276 0" stroke="#ffc2d1"/>
      <path d="M31 152a129 115 0 0 1 258 0" stroke="#ffe3a3"/>
      <path d="M40 152a120 106 0 0 1 240 0" stroke="#bfe6f2"/></g>`,
  },
  {
    id: "ponte", nome: "Ponte", preco: 170, caixa: "214 98 100 56",
    desenho: `<g fill="none" stroke="#a8674f" stroke-linecap="round">
      <path d="M222 146q42-32 84 0" stroke-width="8"/>
      <path d="M222 126q42-32 84 0" stroke-width="4"/>
      <path d="M226 143v-19M245 134v-20M264 130v-20M283 134v-20M302 143v-19" stroke-width="4"/></g>`,
  },
  {
    id: "luzes", nome: "Lanternas", preco: 60, caixa: "30 6 90 50",
    desenho: `<path d="M-6 12Q75 46 160 20T326 12" fill="none" stroke="#7c9a88" stroke-width="2"/>
      <g stroke="#17352a" stroke-width="1.5">
      <g fill="#ffd36b">
      <rect x="38" y="25" width="15" height="19" rx="6"/>
      <rect x="200" y="14" width="15" height="19" rx="6"/></g>
      <g fill="#ff9dbb">
      <rect x="98" y="31" width="15" height="19" rx="6"/>
      <rect x="262" y="15" width="15" height="19" rx="6"/></g></g>`,
  },
  {
    id: "barco", nome: "Barquinho", preco: 80, caixa: "60 108 56 64",
    desenho: `<g stroke-linejoin="round">
      <path d="M66 150h44l-9 15H75z" fill="#e86f95"/>
      <path d="M86 147v-32l20 30z" fill="#fff" stroke="#9cc4ae" stroke-width="2"/>
      <path d="M83 147v-24l-13 22z" fill="#ffe3ea" stroke="#9cc4ae" stroke-width="2"/></g>`,
  },
  {
    id: "peixe", nome: "Peixinho", preco: 100, caixa: "122 171 58 36",
    desenho: `<g transform="translate(46 11)">
      <path d="M96 178l-15-9v18z" fill="#eda04b"/>
      <ellipse cx="111" cy="178" rx="18" ry="11" fill="#ffbd6e"/>
      <circle cx="119" cy="175" r="2.4" fill="#17352a"/>
      <path d="M106 172q6 6 0 12" fill="none" stroke="#eda04b" stroke-width="2.5"/></g>`,
  },
  {
    id: "flor", nome: "Lótus", preco: 15, caixa: "36 160 60 42",
    desenho: `<ellipse cx="66" cy="190" rx="26" ry="8" fill="#6cc48a"/>
      <g fill="#ff9dbb">
      <ellipse cx="66" cy="177" rx="6" ry="12"/>
      <ellipse cx="55" cy="180" rx="6" ry="11" transform="rotate(-35 55 180)"/>
      <ellipse cx="77" cy="180" rx="6" ry="11" transform="rotate(35 77 180)"/></g>
      <circle cx="66" cy="185" r="4.5" fill="#ffd36b"/>`,
  },
  {
    id: "pedra", nome: "Pedras", preco: 30, caixa: "252 168 78 40",
    desenho: `<ellipse cx="300" cy="189" rx="25" ry="14" fill="#a9bbb1"/>
      <ellipse cx="272" cy="194" rx="15" ry="9" fill="#c0cec6"/>
      <path d="M281 181q17-14 36 0-18 6-36 0z" fill="#6cc48a"/>`,
  },
  {
    id: "cogu", nome: "Cogumelo", preco: 45, caixa: "-10 150 54 48",
    desenho: `<rect x="10" y="172" width="13" height="22" rx="5" fill="#fff3e6"/>
      <path d="M-6 175q22-36 45 0z" fill="#e86f95"/>
      <g fill="#fff">
      <circle cx="9" cy="168" r="3"/>
      <circle cx="21" cy="164" r="3.4"/>
      <circle cx="28" cy="171" r="2.4"/></g>`,
  },
  {
    id: "pato", nome: "Patinho", preco: 130, caixa: "208 148 68 46",
    desenho: `<ellipse cx="238" cy="178" rx="21" ry="12" fill="#ffd36b"/>
      <path d="M221 174l-9-9 3 15z" fill="#ffd36b"/>
      <circle cx="253" cy="163" r="10" fill="#ffd36b"/>
      <path d="M262 162l11 3-11 4z" fill="#ef8f4a"/>
      <circle cx="256" cy="160" r="2" fill="#17352a"/>
      <path d="M229 176q9 9 18 0" fill="none" stroke="#dba23c" stroke-width="2.5" stroke-linecap="round"/>`,
  },
];

// 4. O fundo da lagoa: a água, as ondas e as taboas
function desenharTaboa(x, topo, altura) {
  return `<path d="M${x} 200V${topo}" stroke="#5fae7b" stroke-width="4" stroke-linecap="round"/>
    <rect x="${x - 6}" y="${topo - altura}" width="12" height="${altura}" rx="6" fill="#a8674f"/>`;
}

const DESENHO_DA_AGUA =
  `<path d="M-400 150Q160 118 720 150V200H-400z" fill="#c9ead7"/>
  <g class="ondas" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round">
    <path d="M42 172h30M226 186h18"/><path d="M250 166h34M120 194h20"/>
  </g>` +
  desenharTaboa(36, 112, 32) + desenharTaboa(54, 134, 26) + desenharTaboa(284, 122, 30);

const DESENHO_DA_FOLHA =
  `<ellipse cx="60" cy="35" rx="56" ry="22" fill="#4a9d68"/>
  <path d="M60 30L108 17A56 22 0 1 1 82 10z" fill="#6cc48a"/>`;

const DESENHO_DO_BAU = `<path d="M6 20q0-13 13-13h10q13 0 13 13z" fill="#bd7a60"/>`;
const DESENHO_DO_BAU_ABERTO =
  `<path d="M7 18l4-14h26l4 14z" fill="#8a5240"/>
  <circle cx="18" cy="17" r="4" fill="#ffd36b"/><circle cx="29" cy="16" r="5" fill="#ffd36b"/>`;

function desenharBau(aberto) {
  return criarDesenho(
    "0 0 48 44",
    (aberto ? DESENHO_DO_BAU_ABERTO : DESENHO_DO_BAU) +
      `<rect x="5" y="20" width="38" height="19" rx="4" fill="#a8674f"/>
      <path d="M5 24h38" stroke="#8a5240" stroke-width="3"/>
      <rect x="20" y="19" width="8" height="11" rx="2.5" fill="#ffd36b"/>`,
    "desenho-bau"
  );
}

// 5. O Tagi do jogo. No resto do app ele é sempre o mesmo; aqui ele cresce a cada nível
const FASES = ["Girino", "Sapinho", "Candidato", "Finalista", "Contratado"];

const DESENHO_DOS_ENFEITES = {
  nenhum: "",
  laco: `<g transform="translate(142 20) rotate(16)">
    <path d="M0 0L-22-13V13zM0 0L22-13V13z" fill="#e86f95" stroke="#e86f95" stroke-width="5" stroke-linejoin="round"/>
    <circle r="7" fill="#b8486b"/></g>`,
  oculos: `<g fill="none" stroke="#17452c" stroke-width="6" stroke-linecap="round">
    <circle cx="62" cy="48" r="24"/>
    <circle cx="138" cy="48" r="24"/>
    <path d="M86 46q14-9 28 0"/></g>`,
  capelo: `<path d="M70 12h60v18q-30 14-60 0z" fill="#17452c"/>
    <path d="M100-14l58 20-58 20-58-20z" fill="#24604a"/>
    <path d="M100 6l44 8v20" fill="none" stroke="#ffd36b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="144" cy="38" r="6" fill="#ffd36b"/>`,
  coroa: `<path d="M68 28l-5-34 20 13 17-23 17 23 20-13-5 34q-32 10-64 0z" fill="#ffd36b" stroke="#dba23c" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="100" cy="14" r="5" fill="#e86f95"/>`,
};

const DESENHO_DAS_BOCAS = {
  feliz: '<path d="M78 92q22 20 44 0" fill="none"/>',
  festa: '<path d="M76 88q24 6 48 0q-4 26-24 26t-24-26z" fill="#b8486b"/>',
  falando: '<path d="M82 90q18 5 36 0q-3 19-18 19t-18-19z" fill="#b8486b"/>',
  pensando: '<path d="M88 97q10-5 22 1" fill="none"/>',
};

const FITA = '<path d="M72 122l28 26 28-26" fill="none" stroke="#e86f95" stroke-width="6" stroke-linejoin="round"/>';

// Uma novidade por fase: nada, nada, crachá, gravata e crachá dourado
const DESENHO_DO_PEITO = [
  "",
  "",
  FITA +
    `<rect x="82" y="146" width="36" height="29" rx="5" fill="#fff" stroke="#e86f95" stroke-width="3"/>
    <circle cx="92" cy="158" r="4.5" fill="#86d3a0"/>
    <path d="M101 156h11M101 162h8M88 169h24" stroke="#17452c" stroke-width="2.6" stroke-linecap="round"/>`,
  `<path d="M90 121h20l-5 10h-10z" fill="#b8486b"/><path d="M95 131h10l8 30-13 12-13-12z" fill="#d9527f"/>`,
  FITA +
    `<rect x="82" y="146" width="36" height="29" rx="5" fill="#ffd36b" stroke="#dba23c" stroke-width="3"/>
    <path d="M91 161l7 7 12-14" fill="none" stroke="#17452c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
];

function desenharOlho(x, humor) {
  if (humor === "festa") {
    return `<path d="M${x - 11} 50q11-15 22 0" fill="none" stroke="#17452c" stroke-width="6" stroke-linecap="round"/>`;
  }
  return `<g class="pupila"><ellipse cx="${x}" cy="48" rx="11" ry="13" fill="#17452c"/>
    <circle cx="${x + 4}" cy="${humor === "pensando" ? 40 : 43}" r="4.5" fill="#fff"/></g>`;
}

function desenharCorpo(humor, fase) {
  // O girino tem a mesma cabeça do Tagi e uma cauda no lugar do corpo
  if (fase === 0) {
    return `<path class="cauda" d="M138 62C172 46 186 92 216 58C216 104 186 128 132 116z" fill="#5fb97f"/>
      <path d="M150 88q26 10 48-6" fill="none" stroke="#86d3a0" stroke-width="5" stroke-linecap="round"/>`;
  }
  const bracos =
    humor === "festa" ? "M56 138Q30 128 26 100M144 138q26-10 30-38" : "M56 136q-16 14-12 34M144 136q16 14 12 34";
  return `<g fill="#5fb97f"><ellipse cx="50" cy="178" rx="30" ry="13"/><ellipse cx="150" cy="178" rx="30" ry="13"/></g>
    <path d="${bracos}" fill="none" stroke="#5fb97f" stroke-width="17" stroke-linecap="round"/>
    <path d="M100 104c36 0 50 26 50 50 0 22-20 32-50 32s-50-10-50-32c0-24 14-50 50-50z" fill="#86d3a0"/>
    <ellipse cx="100" cy="158" rx="33" ry="25" fill="#eefbe9"/>`;
}

// humor: feliz, festa, falando ou pensando. fase: a posição na lista FASES
function desenharTagi(humor, enfeite, fase) {
  // O girino e o sapinho são menores
  const tamanho = ["translate(6 62) scale(0.84)", "translate(14 28) scale(0.86)"][fase] || "";
  return criarDesenho(
    "0 0 200 200",
    `<g transform="${tamanho}">
      ${desenharCorpo(humor, fase)}
      <g fill="#86d3a0"><circle cx="62" cy="46" r="26"/><circle cx="138" cy="46" r="26"/><ellipse cx="100" cy="80" rx="68" ry="46"/></g>
      <circle cx="62" cy="48" r="18" fill="#fff"/><circle cx="138" cy="48" r="18" fill="#fff"/>
      ${desenharOlho(62, humor)}${desenharOlho(138, humor)}
      <g fill="#ff9dbb"><ellipse cx="50" cy="88" rx="12" ry="8"/><ellipse cx="150" cy="88" rx="12" ry="8"/></g>
      <g fill="#17452c"><circle cx="95" cy="72" r="2.2"/><circle cx="105" cy="72" r="2.2"/></g>
      <g stroke="#17452c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${DESENHO_DAS_BOCAS[humor]}</g>
      ${DESENHO_DO_PEITO[fase]}
      ${DESENHO_DOS_ENFEITES[enfeite]}
    </g>`,
    "desenho-tagi"
  );
}
