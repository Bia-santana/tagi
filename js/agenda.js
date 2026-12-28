// Agenda: leva um lembrete para a agenda do celular ou do computador.
// Há dois caminhos: um link do Google Agenda e um arquivo .ics,
// que é o formato que quase todas as agendas entendem

const janelaAgenda = document.querySelector("#janela-agenda");
const nomeAgenda = document.querySelector("#nome-agenda");
const linkGoogle = document.querySelector("#link-google");

let lembreteDaAgenda = null;

// 1. As agendas usam datas sem traços: "2026-12-30" vira "20261230",
//    e com hora fica "20261230T143000"
function juntarData(data, hora) {
  const dia = data.replaceAll("-", "");
  return hora ? dia + "T" + hora.replace(":", "") + "00" : dia;
}

// O fim do compromisso: uma hora depois, ou o dia seguinte quando não há hora
function calcularFim(data, hora) {
  const [ano, mes, dia] = data.split("-").map(Number);
  const [horas, minutos] = (hora || "00:00").split(":").map(Number);
  // O Date acerta sozinho a virada do dia, do mês e do ano
  const fim = hora
    ? new Date(ano, mes - 1, dia, horas + 1, minutos)
    : new Date(ano, mes - 1, dia + 1);

  const doisDigitos = function (numero) {
    return String(numero).padStart(2, "0");
  };
  const dataFim = fim.getFullYear() + "-" + doisDigitos(fim.getMonth() + 1) + "-" + doisDigitos(fim.getDate());
  const horaFim = doisDigitos(fim.getHours()) + ":" + doisDigitos(fim.getMinutes());
  return juntarData(dataFim, hora ? horaFim : "");
}

function descreverVaga(lembrete) {
  const vaga = buscarVaga(lembrete.candidaturaId);
  return vaga ? vaga.vaga + ", " + vaga.empresa : "";
}

// 2. O link que abre o Google Agenda já preenchido
function montarLinkGoogle(lembrete) {
  const inicio = juntarData(lembrete.data, lembrete.hora);
  const fim = calcularFim(lembrete.data, lembrete.hora);
  return (
    "https://calendar.google.com/calendar/render?action=TEMPLATE" +
    "&text=" + encodeURIComponent(lembrete.titulo) +
    "&dates=" + inicio + "/" + fim +
    "&details=" + encodeURIComponent(descreverVaga(lembrete))
  );
}

// 3. O arquivo .ics. Vírgula, ponto e vírgula e barra precisam de uma \\ antes
function protegerTexto(texto) {
  return texto.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");
}

function montarArquivoAgenda(lembrete) {
  const { data, hora } = lembrete;
  // Sem hora, o compromisso vale o dia todo
  const tipo = hora ? "" : ";VALUE=DATE";
  // "20261228T152300Z": o momento em que o arquivo foi criado
  const agora = new Date().toISOString().replace(/[-:]|\.\d+/g, "");

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Tagi//Lembretes//PT",
    "BEGIN:VEVENT",
    "UID:" + lembrete.id + "@tagi",
    "DTSTAMP:" + agora,
    "DTSTART" + tipo + ":" + juntarData(data, hora),
    "DTEND" + tipo + ":" + calcularFim(data, hora),
    "SUMMARY:" + protegerTexto(lembrete.titulo),
    "DESCRIPTION:" + protegerTexto(descreverVaga(lembrete)),
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "DESCRIPTION:" + protegerTexto(lembrete.titulo),
    // Avisa uma hora antes, ou às 9h do dia quando não há hora
    "TRIGGER:" + (hora ? "-PT1H" : "PT9H"),
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}

function baixarAgenda() {
  const arquivo = new Blob([montarArquivoAgenda(lembreteDaAgenda)], { type: "text/calendar" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(arquivo);
  link.download = "lembrete-" + lembreteDaAgenda.data + ".ics";
  link.click();
  URL.revokeObjectURL(link.href);
  janelaAgenda.close();
}

// 4. O botão "Agenda" de cada lembrete chama esta função
function abrirAgenda(lembrete) {
  lembreteDaAgenda = lembrete;
  nomeAgenda.textContent =
    lembrete.titulo + ", " + formatarData(lembrete.data) + (lembrete.hora ? ", às " + lembrete.hora : "");
  linkGoogle.href = montarLinkGoogle(lembrete);
  janelaAgenda.showModal();
}

document.querySelector("#baixar-agenda").addEventListener("click", baixarAgenda);
linkGoogle.addEventListener("click", function () {
  janelaAgenda.close();
});
document.querySelector("#fechar-agenda").addEventListener("click", function () {
  janelaAgenda.close();
});
