// Buscar: monta o endereço da busca de estágio em cada site.
// O app só abre o site. Ele não lê as vagas que estão lá

const formBuscar = document.querySelector("#form-buscar");
const listaSites = document.querySelector("#lista-sites");
const tituloBusca = document.querySelector("#titulo-busca");

// 1. Os sites. Cada função recebe a área e a cidade e devolve o endereço.
//    O encodeURIComponent deixa acentos e espaços prontos para um link
const SITES = [
  {
    nome: "LinkedIn",
    endereco: function (area, cidade, remoto) {
      const lugar = cidade ? cidade + ", Brasil" : "Brasil";
      return (
        "https://www.linkedin.com/jobs/search/?keywords=" +
        encodeURIComponent("estágio " + area) +
        "&location=" +
        encodeURIComponent(lugar) +
        (remoto ? "&f_WT=2" : "")
      );
    },
  },
  {
    nome: "Google Vagas",
    endereco: function (area, cidade, remoto) {
      const busca = "vagas de estágio " + area + " " + (remoto ? "remoto" : cidade);
      return "https://www.google.com/search?q=" + encodeURIComponent(busca.trim()) + "&udm=8";
    },
  },
  {
    nome: "Indeed",
    endereco: function (area, cidade, remoto) {
      const busca = "estágio " + area + (remoto ? " remoto" : "");
      return (
        "https://br.indeed.com/jobs?q=" +
        encodeURIComponent(busca) +
        "&l=" +
        encodeURIComponent(cidade)
      );
    },
  },
  {
    nome: "Vagas.com",
    endereco: function (area, cidade, remoto) {
      let fim = "";
      if (remoto) {
        fim = "-remoto";
      } else if (cidade) {
        fim = "-em-" + juntarComTraco(cidade);
      }
      return "https://www.vagas.com.br/vagas-de-estagio-" + juntarComTraco(area) + fim;
    },
  },
  {
    nome: "Gupy",
    semCidade: true,
    endereco: function (area) {
      return "https://portal.gupy.io/job-search/term=" + encodeURIComponent("estágio " + area);
    },
  },
  {
    nome: "InfoJobs",
    semCidade: true,
    endereco: function (area) {
      const palavras = juntarComTraco(area).replaceAll("-", "+");
      return "https://www.infojobs.com.br/vagas-de-emprego-estagio+" + palavras + ".aspx";
    },
  },
];

// Transforma "Suporte de TI" em "suporte-de-ti"
function juntarComTraco(texto) {
  return simplificar(texto).trim().replace(/[^a-z0-9]+/g, "-"); // simplificar está no retorno.js
}

// 2. Lê as escolhas e desenha um link para cada site
function mostrarSites() {
  const campos = formBuscar.elements;
  const area = campos.outraArea.value.trim() || campos.area.value;
  const remoto = campos.lugar.value === "Remoto";
  const cidade = remoto ? "" : campos.lugar.value;

  tituloBusca.textContent =
    "Estágio em " + area + (campos.lugar.value ? ", " + campos.lugar.value : "");

  listaSites.replaceChildren();
  SITES.forEach(function (site) {
    const link = criarElemento("a", site.nome);
    link.href = site.endereco(area, cidade, remoto);
    link.target = "_blank"; // abre em outra aba, e o Tagi continua aberto
    link.rel = "noopener noreferrer";
    if (site.semCidade && campos.lugar.value) {
      link.append(criarElemento("small", "Escolha o lugar no site"));
    }

    const item = document.createElement("li");
    item.append(link);
    listaSites.append(item);
  });
}

// 3. Os links mudam na hora, a cada escolha
formBuscar.addEventListener("input", mostrarSites);
formBuscar.addEventListener("submit", function (evento) {
  evento.preventDefault();
});

// Achou uma vaga: volta para a tela Vagas com o formulário aberto
document.querySelector("#achei-vaga").addEventListener("click", function () {
  mostrarTela("candidaturas");
  abrirFormulario();
});

mostrarSites();
