// Retorno: lê o e-mail que a pessoa colou e sugere a nova etapa da vaga.
// O texto é lido só no navegador e não fica salvo

const botaoEmail = document.querySelector("#recebi-email");
const formEmail = document.querySelector("#form-email");
const camposEmail = document.querySelector("#campos-email");
const botaoConfirmar = document.querySelector("#confirmar-email");
const botaoCorrigir = document.querySelector("#corrigir-email");
const explicacao = document.querySelector("#explicacao");
const areaQuando = document.querySelector("#area-quando");
const areaMotivoEmail = document.querySelector("#area-motivo-email");

// 1. As palavras que indicam cada etapa. A ordem importa: um e-mail de recusa
//    também pode falar em "entrevista", então o "não" é procurado primeiro
const PISTAS = [
  {
    etapa: "Não avançou",
    palavras: ["infelizmente", "outros candidatos", "outro candidato", "nao foi selecionad", "nao foi possivel", "nao avanc", "nao seguir", "nao seguiremos"],
  },
  {
    etapa: "Aprovada",
    palavras: ["voce foi aprovad", "proposta de estagio", "carta proposta", "boas-vindas ao time"],
  },
  { etapa: "Entrevista", palavras: ["entrevista", "bate-papo"] },
  {
    etapa: "Teste",
    palavras: ["teste online", "teste tecnico", "teste pratico", "desafio tecnico", "avaliacao online", "prova online"],
  },
];

// Deixa tudo minúsculo e sem acento, para "Não" e "nao" ficarem iguais
function simplificar(texto) {
  return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

// 2. Procura as pistas no texto. Devolve "" quando não acha nenhuma
function descobrirEtapa(texto) {
  const achada = PISTAS.find(function (pista) {
    return pista.palavras.some(function (palavra) {
      return texto.includes(palavra);
    });
  });
  return achada ? achada.etapa : "";
}

// 3. Procura a vaga pelo nome da empresa. Se a empresa tiver mais de uma,
//    o nome da vaga também precisa aparecer no texto
function descobrirVaga(texto) {
  const daEmpresa = dados.candidaturas.filter(function (vaga) {
    return temPalavra(texto, vaga.empresa);
  });
  if (daEmpresa.length === 1) {
    return daEmpresa[0].id;
  }

  const comNome = daEmpresa.filter(function (vaga) {
    return temPalavra(texto, vaga.vaga);
  });
  return comNome.length === 1 ? comNome[0].id : "";
}

// Procura a palavra inteira, para a empresa "Sol" não aparecer em "solicitar"
function temPalavra(texto, palavra) {
  const separado = " " + texto.replace(/[^a-z0-9]+/g, " ") + " ";
  const procurada = simplificar(palavra).replace(/[^a-z0-9]+/g, " ").trim();
  return procurada !== "" && separado.includes(" " + procurada + " ");
}

// 4. Procura um dia, como 28/12 ou 28/12/2026, e devolve "2026-12-28"
function descobrirData(texto) {
  const achado = texto.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?\b/);
  if (!achado) {
    return "";
  }

  const dia = Number(achado[1]);
  const mes = Number(achado[2]);
  const agora = new Date();
  let ano = Number(achado[3]) || agora.getFullYear();
  // Em dezembro, um e-mail que fala de 10/01 está falando do ano que vem
  if (!achado[3] && agora.getMonth() + 1 - mes > 6) {
    ano = ano + 1;
  }

  // Um dia que não existe, como 31/02, vira outra data. Então ignoramos
  const data = new Date(ano, mes - 1, dia);
  if (data.getMonth() !== mes - 1 || data.getDate() !== dia) {
    return "";
  }
  return ano + "-" + String(mes).padStart(2, "0") + "-" + String(dia).padStart(2, "0");
}

// Procura uma hora, como 14h, 14h30 ou 14:30, e devolve "14:30"
function descobrirHora(texto) {
  const achado = texto.match(/\b([01]?\d|2[0-3])(?:h([0-5]\d)?|:([0-5]\d))(?!\d)/);
  if (!achado) {
    return "";
  }
  return achado[1].padStart(2, "0") + ":" + (achado[2] || achado[3] || "00");
}

// 5. Roda sozinha quando o texto é colado. Nada muda até a pessoa confirmar
function lerEmail() {
  const campos = formEmail.elements;
  const texto = simplificar(campos.email.value);
  const temTexto = texto.trim() !== "";

  preencherVagas(campos.vagaDoEmail, "Escolha a vaga");
  campos.vagaDoEmail.value = descobrirVaga(texto);
  campos.novaEtapa.value = descobrirEtapa(texto);
  campos.dataEmail.value = descobrirData(texto);
  campos.horaEmail.value = descobrirHora(texto);
  mostrarCamposDaEtapa();

  // Se achou a vaga e a etapa, basta confirmar. Se não, abrimos os campos
  const achouTudo = campos.vagaDoEmail.value !== "" && campos.novaEtapa.value !== "";
  explicacao.textContent = temTexto ? resumirEmail() : "";
  camposEmail.hidden = !temTexto || achouTudo;
  botaoConfirmar.hidden = !temTexto;
  botaoCorrigir.hidden = !achouTudo;
}

// Escreve em uma frase o que está nos campos
function resumirEmail() {
  const campos = formEmail.elements;
  const vaga = buscarVaga(campos.vagaDoEmail.value);
  const etapa = campos.novaEtapa.value;

  if (!vaga && !etapa) {
    return "Não descobri a vaga nem a etapa. Escolha abaixo.";
  }
  if (!vaga) {
    return "Entendi a etapa: " + etapa + ". Só falta escolher a vaga.";
  }
  if (!etapa) {
    return "É sobre " + vaga.vaga + ", " + vaga.empresa + ". Só falta escolher a etapa.";
  }

  let frase = vaga.vaga + ", " + vaga.empresa + ": " + etapa;
  if (!areaQuando.hidden && campos.dataEmail.value) {
    frase = frase + " em " + formatarData(campos.dataEmail.value);
    if (campos.horaEmail.value) {
      frase = frase + ", às " + campos.horaEmail.value;
    }
    frase = frase + ". Também vou criar um lembrete";
  }
  return frase + ". Está certo?";
}

// Abre os campos para a pessoa mudar o que o Tagi entendeu errado
function corrigirEmail() {
  camposEmail.hidden = false;
  botaoCorrigir.hidden = true;
  formEmail.elements.vagaDoEmail.focus();
}

// Dia e hora servem para teste e entrevista. O motivo, para quem não avançou
function mostrarCamposDaEtapa() {
  const etapa = formEmail.elements.novaEtapa.value;
  areaQuando.hidden = etapa !== "Teste" && etapa !== "Entrevista";
  areaMotivoEmail.hidden = etapa !== "Não avançou";
}

// 6. A pessoa confirmou: muda a etapa e, se houver dia, cria o lembrete
function confirmarEtapa(evento) {
  evento.preventDefault();

  const campos = formEmail.elements;
  const vaga = buscarVaga(campos.vagaDoEmail.value);
  const etapa = campos.novaEtapa.value;
  if (!vaga || !etapa) {
    return;
  }

  vaga.ultimaEtapa = descobrirUltimaEtapa(etapa, vaga);
  vaga.novidadeEm = dataDeHoje(); // a empresa respondeu, mesmo que a etapa seja a mesma
  vaga.mensagemEm = "";
  vaga.etapa = etapa;
  vaga.motivo = etapa === "Não avançou" ? campos.motivoEmail.value : "";

  let aviso = "Pronto! " + vaga.vaga + " agora está em " + etapa + ".";
  if (!areaQuando.hidden && campos.dataEmail.value) {
    criarLembrete({
      titulo: etapa === "Teste" ? "Fazer o teste da empresa" : "Entrevista",
      data: campos.dataEmail.value,
      hora: campos.horaEmail.value,
      candidaturaId: vaga.id,
    });
    aviso = aviso + " Lembrete criado para " + formatarData(campos.dataEmail.value) + ".";
  }

  guardarEMostrar();
  fecharEmail();
  abrirAba(etapa === "Não avançou");
  avisar(aviso);
}

function abrirEmail() {
  fecharFormulario();
  formEmail.reset();
  lerEmail(); // sem texto, esconde o que sobrou do e-mail anterior
  formEmail.hidden = false;
  botaoEmail.hidden = true;
  avisar("");
  formEmail.elements.email.focus();
}

function fecharEmail() {
  formEmail.reset(); // apaga o e-mail da tela
  formEmail.hidden = true;
  botaoEmail.hidden = false;
}

// 7. Liga cada botão à sua função
botaoEmail.addEventListener("click", abrirEmail);
botaoNova.addEventListener("click", fecharEmail);
formEmail.elements.email.addEventListener("input", lerEmail);
botaoCorrigir.addEventListener("click", corrigirEmail);
document.querySelector("#cancelar-email").addEventListener("click", fecharEmail);
// Ao corrigir um campo, a frase acompanha
camposEmail.addEventListener("change", function () {
  mostrarCamposDaEtapa();
  explicacao.textContent = resumirEmail();
});
formEmail.addEventListener("submit", confirmarEtapa);
