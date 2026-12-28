// IA: cada pessoa usa a IA que já tem. O app não se conecta a nenhuma:
// ele monta o pedido, copia e abre o site para a pessoa colar

// 1. Os sites que o app sabe abrir
const IAS = [
  { nome: "ChatGPT", link: "https://chatgpt.com/" },
  { nome: "Gemini", link: "https://gemini.google.com/app" },
  { nome: "Claude", link: "https://claude.ai/new" },
];

// 2. A escolha aparece em Textos e em Treino, então pegamos todas de uma vez
const escolhasDeIA = document.querySelectorAll(".escolher-ia");
const linksDeIA = document.querySelectorAll(".abrir-ia");

// 3. Mostra a mesma IA nas duas telas
function mostrarIA() {
  // Sem nada salvo, vale a primeira da lista
  const escolhida = IAS.find(function (ia) {
    return ia.nome === dados.ia;
  }) || IAS[0];

  escolhasDeIA.forEach(function (select) {
    select.value = escolhida.nome;
  });
  linksDeIA.forEach(function (link) {
    link.href = escolhida.link;
    link.textContent = "Abrir o " + escolhida.nome;
  });
}

// 4. Preenche as opções e guarda a escolha para a próxima vez
escolhasDeIA.forEach(function (select) {
  IAS.forEach(function (ia) {
    select.append(new Option(ia.nome));
  });
  select.addEventListener("change", function () {
    dados.ia = select.value;
    avisoErro.hidden = salvarDados();
    mostrarIA();
  });
});

mostrarIA();

// 5. Antes do primeiro pedido, avisa que os dados vão para outro site.
//    aoContinuar é a função que roda se a pessoa concordar
const janelaIA = document.querySelector("#aviso-ia");
let aoContinuarComIA = null;

function avisarAntesDaIA(aoContinuar) {
  if (dados.avisoIA) {
    aoContinuar();
    return;
  }
  aoContinuarComIA = aoContinuar;
  janelaIA.showModal();
}

document.querySelector("#nao-ia").addEventListener("click", function () {
  janelaIA.close();
});
document.querySelector("#sim-ia").addEventListener("click", function () {
  dados.avisoIA = true; // já entendeu, então não perguntamos de novo
  avisoErro.hidden = salvarDados();
  janelaIA.close();
  aoContinuarComIA();
});
