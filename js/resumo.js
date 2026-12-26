// Resumo: mostra quantas vagas chegaram a cada etapa e a porcentagem de entrevistas

const areaResumo = document.querySelector("#resumo");
const barras = document.querySelector("#barras");
const fraseEntrevistas = document.querySelector("#frase-entrevistas");

// As etapas em ordem. A posição na lista mostra qual vem antes e qual vem depois
const ORDEM_DAS_ETAPAS = ["Enviada", "Teste", "Entrevista", "Aprovada"];

// Uma vaga em Entrevista já passou por Enviada, então conta nas duas.
// Nas que não avançaram, usamos a última etapa antes do "não"
function contarQueChegaram(etapa) {
  const posicao = ORDEM_DAS_ETAPAS.indexOf(etapa);
  let total = 0;

  dados.candidaturas.forEach(function (vaga) {
    const ultima = vaga.ultimaEtapa || vaga.etapa;
    // Quando a etapa não está na lista, consideramos só o envio (posição 0)
    const posicaoDaVaga = Math.max(0, ORDEM_DAS_ETAPAS.indexOf(ultima));
    if (posicaoDaVaga >= posicao) {
      total = total + 1;
    }
  });

  return total;
}

// Exemplo: 1 de 4 vagas dá 25
function calcularPorcentagem(parte, total) {
  return total === 0 ? 0 : Math.round((parte / total) * 100);
}

function mostrarResumo() {
  const total = dados.candidaturas.length;
  areaResumo.hidden = total === 0;

  barras.replaceChildren(); // limpa antes de desenhar de novo
  ORDEM_DAS_ETAPAS.forEach(function (etapa) {
    const quantas = contarQueChegaram(etapa);

    const numero = document.createElement("strong");
    numero.textContent = quantas;

    // A barra verde ocupa a mesma porcentagem que calculamos
    const barra = document.createElement("span");
    barra.className = "barra";
    const cheia = document.createElement("span");
    cheia.style.width = calcularPorcentagem(quantas, total) + "%";
    barra.append(cheia);

    const item = document.createElement("li");
    item.append(numero, barra, etapa);
    barras.append(item);
  });

  const porcentagem = calcularPorcentagem(contarQueChegaram("Entrevista"), total);
  fraseEntrevistas.textContent =
    porcentagem + "% das candidaturas chegaram à entrevista";
}
