// Tutorial: mostra as telas de verdade e destaca uma parte por vez.
// Ele não muda nada do que a pessoa salvou

// 1. Partes da página que vamos usar
const listaAssuntos = document.querySelector("#lista-assuntos");
const botaoContinuar = document.querySelector("#continuar-tutorial");
const guia = document.querySelector("#guia");
const textoGuia = document.querySelector("#texto-guia");
const numeroGuia = document.querySelector("#numero-guia");
const botaoVoltarGuia = document.querySelector("#voltar-guia");
const botaoProximoGuia = document.querySelector("#proximo-guia");

// 2. Os assuntos. Cada passo diz qual tela abrir, o que destacar e o que explicar
const ASSUNTOS = [
  {
    id: "rapido",
    icone: "relogio",
    nome: "Tour rápido",
    passos: [
      { tela: "inicio", alvo: "#saudacao", texto: "Oi, eu sou o Tagi! Aqui no Início você vê um resumo da sua busca por estágio." },
      { tela: "buscar", alvo: "#form-buscar", texto: "Para achar vagas, escolha a área e o lugar. Os links abrem a busca pronta em cada site." },
      { tela: "candidaturas", alvo: "#nova-vaga", texto: "Enviou uma candidatura? Guarde a vaga aqui para acompanhar cada etapa." },
      { tela: "lembretes", alvo: "#novo-lembrete", texto: "Crie lembretes de testes e entrevistas. Os mais próximos aparecem primeiro." },
      { tela: "apresentacoes", alvo: ".texto-e-contador", texto: "Os textos já vêm prontos. É só escolher a vaga, conferir e copiar." },
      { tela: "treino", alvo: ".pergunta", texto: "Treine uma pergunta por vez, com 2 minutos para responder em voz alta." },
      { tela: "metas", alvo: "#lagoa", texto: "Cada vaga ou treino vira uma mosquinha. Toque nela para eu pegar e ganhar pontos!" },
      { tela: "inicio", alvo: "#area-dados", texto: "Tudo fica só neste navegador. De vez em quando, baixe uma cópia aqui para não perder suas vagas." },
    ],
  },
  {
    id: "vagas",
    icone: "maleta",
    nome: "Vagas",
    passos: [
      { tela: "candidaturas", alvo: "#nova-vaga", texto: "Toque em Adicionar vaga e preencha o que souber. Só o nome da vaga, a empresa e a data são importantes no começo." },
      { tela: "candidaturas", alvo: "#recebi-email", texto: "A empresa mandou um e-mail? Cole aqui. Eu leio e sugiro a nova etapa. Se foi por outro meio, toque em Recebi resposta no cartão da vaga." },
      { tela: "candidaturas", alvo: "#lista-vagas, #sem-vagas:not([hidden])", texto: "Se uma vaga ficar 7 dias sem novidade, eu aviso aqui e no Início. O botão Pedir retorno abre a mensagem pronta." },
      { tela: "candidaturas", alvo: "#candidaturas .abas", texto: "As vagas que não avançaram ficam em outra aba, para não se misturar com as que continuam." },
      { tela: "candidaturas", alvo: "#abrir-alerta", texto: "Desconfiou de um anúncio? Cole aqui, e eu procuro sinais de golpe. Também mostro o que a vaga pede e o que você já tem." },
    ],
  },
  {
    id: "lembretes",
    icone: "sino",
    nome: "Lembretes",
    passos: [
      { tela: "lembretes", alvo: "#novo-lembrete", texto: "No celular, os lembretes ficam no sino do topo. Dê um nome, escolha o dia e, se quiser, ligue o lembrete a uma vaga." },
      { tela: "lembretes", alvo: "#lembretes h1", texto: "Eles ficam em ordem de data. Os de hoje e os atrasados ganham destaque." },
    ],
  },
  {
    id: "textos",
    icone: "lapis",
    nome: "Textos prontos",
    passos: [
      { tela: "apresentacoes", alvo: "#area-perfil summary", texto: "Comece pelo seu perfil. Nome, curso e habilidades entram sozinhos em todos os textos." },
      { tela: "apresentacoes", alvo: "#tipos-de-texto [aria-pressed='true']", texto: "Depois, escolha o tipo de texto. Logo abaixo, escolha a vaga." },
      { tela: "apresentacoes", alvo: "#copiar-texto", texto: "Leia, confira o que falta preencher e copie." },
      { tela: "apresentacoes", alvo: "#apresentacoes details", texto: "Quer melhorar o texto? Copie o pedido e cole na IA que você já usa." },
      { tela: "apresentacoes", alvo: "#abrir-curriculo", texto: "Aqui você monta seu currículo e salva em PDF. Os dados do perfil já entram sozinhos." },
    ],
  },
  {
    id: "treino",
    icone: "microfone",
    nome: "Treino de entrevista",
    passos: [
      { tela: "treino", alvo: "#botao-tempo", texto: "Toque em Começar e responda em voz alta, como na entrevista." },
      { tela: "treino", alvo: "#notas", texto: "No fim, diga como foi. As perguntas em que você travou voltam mais uma vez." },
      { tela: "treino", alvo: "#aba-historias", texto: "Guarde histórias reais suas. Elas ajudam a responder quase todas as perguntas." },
      { tela: "treino", alvo: "#aba-recrutador", texto: "Aqui eu faço uma entrevista em voz alta, e você responde falando. No fim, a sua IA pode avaliar." },
    ],
  },
  {
    id: "metas",
    icone: "bandeira",
    nome: "Jogo das metas",
    passos: [
      { tela: "metas", alvo: "#lagoa", texto: "Cada vaga, treino ou estudo libera uma caçada de 20 segundos. Você toca nas mosquinhas, e eu pego com a língua." },
      { tela: "metas", alvo: "#lista-missoes li", texto: "Complete as missões da semana para ganhar mais pontos e abrir o baú. Se você descansar, não perde nada." },
      { tela: "metas", alvo: "#desafio", texto: "Toda semana tem três lagoas novas. Pule por todas as folhas sem deixar nenhuma para trás." },
      { tela: "metas", alvo: "#premios .abas", texto: "Troque mosquinhas por itens da lagoa. E a cada nível eu cresço: de girino a sapo contratado." },
    ],
  },
  {
    id: "dados",
    icone: "folha",
    nome: "Guardar meus dados",
    passos: [
      { tela: "inicio", alvo: "#area-dados h2", texto: "O que você salva fica só neste navegador, não na internet. Se você limpar o navegador ou trocar de aparelho, não vai junto." },
      { tela: "inicio", alvo: "#baixar-backup", texto: "Para não perder, baixe uma cópia. É um arquivo com tudo o que está no Tagi hoje. Baixe outra quando adicionar coisas novas." },
      { tela: "inicio", alvo: "#baixar-backup", texto: "O arquivo vai para os downloads e tem seus dados pessoais. Guarde em um lugar só seu, como o seu Drive." },
      { tela: "inicio", alvo: "#escolher-backup", texto: "Trocou de aparelho? Leve o arquivo para ele, abra o Tagi, toque aqui e escolha o arquivo. Tudo volta como estava na cópia." },
      { tela: "inicio", alvo: "#escolher-backup", texto: "A cópia entra no lugar do que está no app, sem juntar os dois. Eu mostro o que vai mudar e pergunto antes." },
      { tela: "privacidade", alvo: "#apagar-tudo", texto: "Se quiser, dá para apagar tudo de uma vez." },
    ],
  },
];

// 3. Guarda o que já foi visto e onde a pessoa parou
if (!dados.tutorial) {
  dados.tutorial = { vistos: [], parou: null };
}

let assuntoAberto = null;
let passoAtual = 0;

function buscarAssunto(id) {
  return ASSUNTOS.find(function (assunto) {
    return assunto.id === id;
  });
}

// 4. A lista da tela Tutorial
function mostrarAssuntos() {
  const parou = dados.tutorial.parou;
  const assuntoParado = parou && buscarAssunto(parou.assunto);
  botaoContinuar.hidden = !assuntoParado;
  if (assuntoParado) {
    botaoContinuar.textContent = "Continuar: " + assuntoParado.nome;
  }

  listaAssuntos.replaceChildren();
  ASSUNTOS.forEach(function (assunto) {
    const jaViu = dados.tutorial.vistos.includes(assunto.id);
    const botao = document.createElement("button");
    botao.type = "button";
    const texto = document.createElement("span");
    texto.append(
      criarElemento("strong", assunto.nome),
      criarElemento("small", assunto.passos.length + " passos" + (jaViu ? ", já visto" : ""))
    );
    botao.append(criarIcone(assunto.icone), texto); // está no candidaturas.js
    botao.addEventListener("click", function () {
      comecarAssunto(assunto, 0);
    });

    const item = document.createElement("li");
    item.append(botao);
    listaAssuntos.append(item);
  });
}

// 5. Abre um assunto e mostra um passo
function comecarAssunto(assunto, passo) {
  assuntoAberto = assunto;
  guia.hidden = false;
  document.body.classList.add("com-guia"); // abre espaço embaixo para o cartão
  mostrarPasso(passo);
}

function mostrarPasso(passo) {
  passoAtual = passo;
  const total = assuntoAberto.passos.length;
  const { tela, alvo, texto } = assuntoAberto.passos[passo];

  mostrarTela(tela);
  textoGuia.textContent = texto;
  numeroGuia.textContent = passo + 1 + " de " + total;
  botaoVoltarGuia.hidden = passo === 0;
  botaoProximoGuia.textContent = passo === total - 1 ? "Concluir" : "Próximo";

  const parte = document.querySelector(alvo);
  abrirMaisAcoes(Boolean(parte.closest("#mais-acoes"))); // no celular, elas ficam em "Mais"
  destacar(parte);
  textoGuia.focus({ preventScroll: true }); // o leitor de tela lê o passo novo
}

// 6. Destaca uma parte e rola a página até ela ficar acima do cartão
function tirarDestaque() {
  document.querySelectorAll(".destaque").forEach(function (parte) {
    parte.classList.remove("destaque");
  });
}

function destacar(parte) {
  tirarDestaque();
  parte.classList.add("destaque");

  const lugar = parte.getBoundingClientRect();
  const espacoLivre = guia.getBoundingClientRect().top;
  const margem = Math.max(24, (espacoLivre - lugar.height) / 2);
  window.scrollTo(0, window.scrollY + lugar.top - margem);
}

// 7. Fecha o cartão. Quem sai no meio pode continuar depois
function fecharGuia(terminou) {
  const id = assuntoAberto.id;
  if (terminou) {
    if (!dados.tutorial.vistos.includes(id)) {
      dados.tutorial.vistos.push(id);
    }
    dados.tutorial.parou = null;
  } else {
    dados.tutorial.parou = passoAtual > 0 ? { assunto: id, passo: passoAtual } : null;
  }
  avisoErro.hidden = salvarDados();

  tirarDestaque();
  mostrarTela("tutorial"); // antes de fechar o cartão, para não entrar no histórico
  guia.hidden = true;
  document.body.classList.remove("com-guia");
  document.querySelector("#ajuda").focus();
}

botaoProximoGuia.addEventListener("click", function () {
  if (passoAtual === assuntoAberto.passos.length - 1) {
    fecharGuia(true);
  } else {
    mostrarPasso(passoAtual + 1);
  }
});

botaoVoltarGuia.addEventListener("click", function () {
  mostrarPasso(passoAtual - 1);
});

document.querySelector("#sair-guia").addEventListener("click", function () {
  fecharGuia(false);
});

botaoContinuar.addEventListener("click", function () {
  const parou = dados.tutorial.parou;
  const assunto = buscarAssunto(parou.assunto);
  comecarAssunto(assunto, Math.min(parou.passo, assunto.passos.length - 1));
});

// "Como funciona?", ao lado dos botões da cópia, abre a explicação direto
document.querySelector("#como-funciona-backup").addEventListener("click", function () {
  comecarAssunto(buscarAssunto("dados"), 0);
});

// Mostra a abertura e a entrada outra vez. Os dados salvos não mudam
document.querySelector("#rever-abertura").addEventListener("click", function () {
  sessionStorage.removeItem("tagi-abriu");
  sessionStorage.setItem("tagi-rever", "sim");
  location.reload();
});
