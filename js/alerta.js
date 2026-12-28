// Alerta: procura em um anúncio os sinais comuns em golpes de vaga falsa.
// Ele ajuda a desconfiar, mas não consegue garantir que uma vaga é segura

const campoAnuncio = document.querySelector("#anuncio");
const resultadoAlerta = document.querySelector("#resultado-alerta");
const listaSinais = document.querySelector("#lista-sinais");

// 1. Os sinais. As pistas são procuradas no texto sem acento e em minúsculas.
//    grave: pedir dinheiro ou dados é bem mais sério do que ter pressa
const SINAIS = [
  {
    titulo: "Pede dinheiro",
    conselho: "Vaga séria não cobra para participar. A Lei do Estágio também proíbe as agências de cobrar do estudante.",
    grave: true,
    pistas: [
      /taxa de (inscricao|cadastro|matricula|reserva|adesao|material|treinamento|exame|contratacao)/,
      /(pague|pagar|pagando|comprar?|compre|adquirir) .{0,30}(taxa|curso|kit|uniforme|exame|apostila|treinamento|certificado)/,
      /(pagamento|custo|valor) (da|do|de) (uma? )?(taxa|curso|kit|uniforme|exame|apostila|treinamento|certificado)/,
      /(faca|fazer|envie|enviar|mande|mandar) (o |um )?(pix|deposito)/,
      /deposito antecipado|investimento inicial/,
    ],
  },
  {
    titulo: "Pede documentos, senha ou dados do banco",
    conselho: "Esses dados só fazem falta depois da contratação. Nunca passe senha nem código recebido por mensagem.",
    grave: true,
    pistas: [
      /(envie|enviar|mande|mandar|informe|informar|passe|passar|preencha) .{0,50}\b(cpf|rg|documentos?|comprovante|conta bancaria|cartao)\b/,
      /foto (do|da|de) .{0,15}\b(rg|cnh|cpf|documento|cartao)\b/,
      /dados bancarios|numero do cartao|codigo (de verificacao|que voce recebe)|\b(sua|a) senha\b/,
    ],
  },
  {
    titulo: "Promete ganho fácil",
    conselho: "Compare com a bolsa de vagas parecidas. Ganho alto por pouco trabalho é isca comum.",
    grave: false,
    pistas: [
      /dinheiro facil|renda extra|ganhos? ilimitados?|lucro garantido|ganhe (ate )?r?\$? ?\d/,
      /(curtir|avaliar|assistir) (videos?|produtos?|fotos?|posts?)/,
      /r\$ ?[\d.,]+ (por|ao|a cada) dia|poucas horas por dia/,
    ],
  },
  {
    titulo: "Tem pressa demais",
    conselho: "A pressa serve para você não conferir. Uma empresa séria espera você tirar dúvidas.",
    grave: false,
    pistas: [
      /ultimas vagas|vagas limitadas|so hoje|corra\b|garanta (ja )?(a )?sua vaga|(responda|chame) (hoje|agora|ja)\b/,
      /contratacao imediata sem entrevista|sem entrevista/,
    ],
  },
  {
    titulo: "O contato é por aplicativo de mensagem",
    conselho: "Muitas empresas usam, mas golpistas também. Confirme o número no site oficial da empresa.",
    grave: false,
    pistas: [/whats ?app|\bzap\b|telegram|wa\.me|\bt\.me\//],
  },
  {
    titulo: "O e-mail não é da empresa",
    conselho: "Empresas pequenas às vezes usam e-mail comum. Procure a empresa e confirme por outro canal.",
    grave: false,
    pistas: [/@(gmail|hotmail|outlook|yahoo|bol|uol|live|icloud)\./],
  },
  {
    titulo: "O link esconde o endereço",
    conselho: "Links curtos não mostram para onde vão. Procure a vaga direto no site da empresa.",
    grave: false,
    pistas: [/\b(bit\.ly|tinyurl\.com|cutt\.ly|encurtador\.com\.br|is\.gd|goo\.gl|abre\.ai)\b/],
  },
];

// 2. "Não cobramos taxa" é o contrário de um sinal. Olhamos o começo da mesma
//    parte da frase, até a vírgula, para ver se existe uma negação
function temNegacao(antes) {
  const parte = antes.split(",").pop();
  return /\b(nao|nunca|jamais|nenhuma?|sem)\b/.test(parte);
}

// Devolve a frase em que o sinal apareceu, ou undefined
function acharFrase(sinal, frases) {
  return frases.find(function (frase) {
    const texto = simplificar(frase); // está no retorno.js
    // some: basta uma das pistas aparecer
    return sinal.pistas.some(function (pista) {
      const achado = texto.match(pista);
      return achado && !(sinal.grave && temNegacao(texto.slice(0, achado.index)));
    });
  });
}

// 3. Separa o anúncio em frases e procura cada sinal
function procurarSinais(anuncio) {
  // O ponto só termina a frase se vier um espaço, para não cortar "bit.ly"
  const frases = anuncio.split(/\n+|(?<=[.!?])\s+/);
  const achados = [];
  SINAIS.forEach(function (sinal) {
    const frase = acharFrase(sinal, frases);
    if (frase) {
      achados.push({ sinal: sinal, frase: frase.trim() });
    }
  });
  return achados;
}

// 4. Mostra o resultado assim que o texto muda
function mostrarSinais() {
  const achados = procurarSinais(campoAnuncio.value);
  const temGrave = achados.some(function (achado) {
    return achado.sinal.grave;
  });

  resultadoAlerta.classList.toggle("alerta-grave", temGrave);
  resultadoAlerta.textContent = escreverResultado(achados.length, temGrave);

  listaSinais.replaceChildren();
  achados.forEach(function ({ sinal, frase }) {
    const item = document.createElement("li");
    if (sinal.grave) {
      item.className = "grave";
    }
    item.append(
      criarElemento("strong", sinal.titulo),
      criarElemento("q", frase.length > 140 ? frase.slice(0, 140) + "..." : frase),
      criarElemento("p", sinal.conselho)
    );
    listaSinais.append(item);
  });
}

function escreverResultado(total, temGrave) {
  if (campoAnuncio.value.trim() === "") {
    return "";
  }
  if (total === 0) {
    return "Não achei os sinais que eu conheço. Isso não garante que a vaga é segura.";
  }
  const quantos = total === 1 ? "Achei 1 sinal de alerta." : "Achei " + total + " sinais de alerta.";
  return temGrave
    ? quantos + " Não pague nem mande dados antes de confirmar com a empresa."
    : quantos + " Pode ser uma vaga real, mas confira antes de seguir.";
}

campoAnuncio.addEventListener("input", mostrarSinais);
document.querySelector("#limpar-anuncio").addEventListener("click", function () {
  campoAnuncio.value = "";
  mostrarSinais();
  campoAnuncio.focus();
});
