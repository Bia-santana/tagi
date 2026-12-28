// Conta: entrar com Google e levar os dados para outros aparelhos.
// Entrar é opcional. Os dados continuam no navegador, e a conta guarda uma cópia sempre atual

// 1. Partes da página
const areaConta = document.querySelector("#area-conta");
const textoConta = document.querySelector("#texto-conta");
const avisoConta = document.querySelector("#aviso-conta");
const botaoEntrar = document.querySelector("#entrar-conta");
const botaoSair = document.querySelector("#sair-conta");
const botaoEntrarNaEntrada = document.querySelector("#entrar-na-entrada");
const janelaSair = document.querySelector("#confirmar-sair");

// 2. O que este aparelho sabe sobre a conta:
//    versao é a última cópia que ele viu, e pendente diz se há algo que ainda não subiu
const CHAVE_CONTA = "tagi-conta";
const SEM_INTERNET = "Sem internet. Eu guardo na conta quando ela voltar.";
const LIMITE_DE_ESPERA = 15000; // depois disso, o app para de esperar e tenta outra vez
const ESPERAS_PARA_TENTAR = [5000, 20000, 60000]; // cada nova tentativa espera mais
const TAMANHO_DA_CONTA = 900000; // em letras. É o mesmo limite das regras do banco
const ESPERA_PARA_SUBIR = 1500; // em milissegundos, para juntar várias mudanças em um envio só

function lerConta() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE_CONTA));
  } catch (erro) {
    return null;
  }
}

function guardarConta() {
  localStorage.setItem(CHAVE_CONTA, JSON.stringify(conta));
}

let conta = CONFIG_FIREBASE ? lerConta() : null;
let nuvem = null; // a conexão com o Firebase, criada só quando for preciso
let mudancas = 0; // conta as mudanças, para notar se algo mudou durante um envio
let subindo = false;
let esperaParaSubir = null;
let tentativas = 0;

// 3. Carrega a biblioteca e conecta. Quem não entra não conversa com o Firebase
function carregarBiblioteca() {
  return new Promise(function (resolver, rejeitar) {
    if (window.firebaseTagi) {
      resolver();
      return;
    }
    const script = document.createElement("script");
    script.src = "js/bibliotecas/firebase.js";
    script.onload = resolver;
    script.onerror = function () {
      script.remove();
      rejeitar(new Error("A biblioteca não carregou"));
    };
    document.head.append(script);
  });
}

async function conectar() {
  await carregarBiblioteca();
  if (!nuvem) {
    const app = firebaseTagi.initializeApp(CONFIG_FIREBASE);
    nuvem = { login: firebaseTagi.getAuth(app), banco: firebaseTagi.getFirestore(app) };
  }
  await nuvem.login.authStateReady(); // espera saber se a pessoa já tinha entrado
}

// 4. Mostra na tela a situação da conta
function mostrarConta(aviso) {
  const entrou = conta !== null;
  textoConta.textContent = entrou
    ? "Você entrou como " + conta.email + ". Suas vagas aparecem em todo aparelho em que você entrar."
    : "Entre para ver suas vagas em qualquer aparelho. Sem entrar, elas ficam só neste navegador.";
  botaoEntrar.hidden = entrou;
  botaoSair.hidden = !entrou;
  avisoConta.textContent = aviso || "";
}

function explicarErro(erro) {
  const recados = {
    "auth/popup-closed-by-user": "Você fechou a janela do Google antes de terminar.",
    "auth/cancelled-popup-request": "",
    "auth/popup-blocked": "O navegador bloqueou a janela do Google. Toque em Entrar de novo.",
    "auth/network-request-failed": "Sem internet. Tente de novo quando ela voltar.",
    "tagi/demorou": "A internet está lenta. Suas mudanças estão salvas neste aparelho, e eu tento de novo.",
    "tagi/grande": "Seus dados ficaram grandes demais para a conta. Eles continuam salvos neste aparelho.",
  };
  const recado = recados[erro.code];
  if (recado === undefined) {
    console.error("Problema com a conta.", erro);
    return "Não consegui falar com a sua conta agora. Tente de novo daqui a pouco.";
  }
  return recado;
}

function criarErro(codigo) {
  const erro = new Error(codigo);
  erro.code = codigo;
  return erro;
}

// Espera uma tarefa só até o limite. Vale o que acontecer primeiro: a tarefa terminar ou o tempo acabar
function comLimite(tarefa) {
  let relogio;
  const tempo = new Promise(function (resolver, rejeitar) {
    relogio = setTimeout(function () {
      rejeitar(criarErro("tagi/demorou"));
    }, LIMITE_DE_ESPERA);
  });
  return Promise.race([tarefa, tempo]).finally(function () {
    clearTimeout(relogio);
  });
}

// 5. Junta dois conjuntos de dados. No que for igual nos dois, vale o principal
function juntarListas(principal, extra, campo) {
  const jaTem = principal.map(function (item) {
    return item[campo];
  });
  return principal.concat(
    extra.filter(function (item) {
      return !jaTem.includes(item[campo]);
    })
  );
}

function juntarCampos(principal, extra) {
  const junto = { ...extra };
  Object.entries(principal).forEach(function ([campo, valor]) {
    if (valor) {
      junto[campo] = valor;
    }
  });
  return junto;
}

function juntarDados(principal, extra) {
  const jogoComMais =
    (extra.jogo?.passos.length || 0) > (principal.jogo?.passos.length || 0) ? extra.jogo : principal.jogo;
  return {
    candidaturas: juntarListas(principal.candidaturas, extra.candidaturas, "id"),
    lembretes: juntarListas(principal.lembretes, extra.lembretes, "id"),
    apresentacoes: juntarListas(principal.apresentacoes, extra.apresentacoes, "id"),
    historias: juntarListas(principal.historias, extra.historias, "id"),
    // As perguntas prontas têm um id diferente em cada aparelho, então comparamos o texto
    perguntas: juntarListas(principal.perguntas, extra.perguntas, "texto"),
    perfil: juntarCampos(principal.perfil, extra.perfil),
    curriculo: juntarCampos(principal.curriculo, extra.curriculo),
    ia: principal.ia || extra.ia || "",
    jogo: jogoComMais,
  };
}

// 6. Compara este aparelho com a conta e deixa os dois iguais.
//    A transação garante que dois aparelhos não gravem um por cima do outro
function estaOcupado() {
  const digitando = document.activeElement?.matches("input, textarea");
  return Boolean(document.querySelector("dialog[open]")) || digitando || !guia.hidden;
}

async function compararComConta() {
  const documento = firebaseTagi.doc(nuvem.banco, "usuarios", conta.id);
  return firebaseTagi.runTransaction(nuvem.banco, async function (transacao) {
    const copia = await transacao.get(documento);
    const versaoDaConta = copia.exists() ? copia.data().versao : 0;
    const temNovidade = versaoDaConta > conta.versao;
    let novos = null;

    if (temNovidade) {
      const daConta = lerBackup(copia.data().dados);
      if (!daConta) {
        throw new Error("A cópia da conta não pôde ser lida"); // nada é gravado por cima dela
      }
      if (!conta.pendente) {
        return { versao: versaoDaConta, novos: daConta };
      }
      // Na primeira vez, vale o que já está na conta. Depois, vale o que a pessoa acabou de mudar
      novos = conta.versao === 0 ? juntarDados(daConta, dados) : juntarDados(dados, daConta);
    } else if (!conta.pendente && copia.exists()) {
      return { versao: versaoDaConta, novos: null };
    }

    const texto = JSON.stringify(novos || dados);
    if (texto.length >= TAMANHO_DA_CONTA) {
      throw criarErro("tagi/grande");
    }
    transacao.set(documento, {
      dados: texto,
      versao: versaoDaConta + 1,
      atualizadoEm: firebaseTagi.serverTimestamp(),
    });
    return { versao: versaoDaConta + 1, novos: novos };
  });
}

async function sincronizar() {
  if (!conta || subindo) {
    return;
  }
  if (!navigator.onLine) {
    mostrarConta(SEM_INTERNET); // o evento "online", no fim do arquivo, chama de novo
    return;
  }
  if (estaOcupado()) {
    subirDaquiAPouco(); // trocar os dados agora atrapalharia quem está preenchendo algo
    return;
  }

  subindo = true;
  const mudancasNoComeco = mudancas;
  try {
    await comLimite(conectar());
    if (nuvem.login.currentUser?.uid !== conta.id) {
      mostrarConta("Sua entrada venceu. Saia e entre de novo para continuar guardando.");
      return;
    }
    const resultado = await comLimite(compararComConta());
    tentativas = 0;
    const mudouNoMeio = mudancas !== mudancasNoComeco;

    if (resultado.novos && (mudouNoMeio || estaOcupado())) {
      conta.pendente = true; // tenta de novo daqui a pouco, sem perder a mudança
      guardarConta();
      subirDaquiAPouco();
      return;
    }

    conta.versao = resultado.versao;
    conta.pendente = mudouNoMeio;
    guardarConta();
    if (resultado.novos) {
      Object.assign(dados, resultado.novos);
      localStorage.setItem(CHAVE, JSON.stringify(dados));
      location.reload(); // todas as telas leem de novo
      return;
    }
    mostrarConta("Tudo guardado na sua conta.");
    if (mudouNoMeio) {
      subirDaquiAPouco();
    }
  } catch (erro) {
    mostrarConta(navigator.onLine ? explicarErro(erro) : SEM_INTERNET);
    if (erro.code !== "tagi/grande" && tentativas < ESPERAS_PARA_TENTAR.length) {
      subirDaquiAPouco(ESPERAS_PARA_TENTAR[tentativas]);
      tentativas += 1;
    }
  } finally {
    subindo = false;
  }
}

function subirDaquiAPouco(espera = ESPERA_PARA_SUBIR) {
  clearTimeout(esperaParaSubir);
  esperaParaSubir = setTimeout(sincronizar, espera);
}

// 7. Entrar
async function entrar(ondeAvisar) {
  ondeAvisar.textContent = "";
  try {
    await conectar();
    const resposta = await firebaseTagi.signInWithPopup(nuvem.login, new firebaseTagi.GoogleAuthProvider());
    const pessoa = resposta.user;
    conta = { id: pessoa.uid, email: pessoa.email, versao: 0, pendente: true };
    guardarConta();
    if (!dados.perfil.nome && pessoa.displayName) {
      dados.perfil.nome = pessoa.displayName.split(" ")[0];
    }
    salvarDados();
    document.activeElement?.blur();
    location.reload(); // o app abre já com a conta e busca o que está nela
  } catch (erro) {
    ondeAvisar.textContent = explicarErro(erro);
  }
}

// 8. Sair: guarda o que falta e tira os dados deste aparelho, que pode ser de outra pessoa
async function sair() {
  janelaSair.close();
  clearTimeout(esperaParaSubir);
  document.activeElement?.blur();
  if (conta.pendente) {
    await sincronizar();
  }
  if (conta.pendente) {
    mostrarConta("Ainda há mudanças que não foram para a conta. Confira a internet e tente sair de novo.");
    return;
  }
  try {
    await conectar();
    await firebaseTagi.signOut(nuvem.login);
    conta = null;
    localStorage.removeItem(CHAVE_CONTA);
    localStorage.removeItem(CHAVE);
    apagarRascunho();
    location.reload();
  } catch (erro) {
    mostrarConta(explicarErro(erro));
  }
}

// 9. Apaga a cópia da conta e a própria conta no Tagi. A conta Google da pessoa não muda
async function apagarConta() {
  await conectar();
  const pessoa = nuvem.login.currentUser;
  if (!pessoa) {
    throw new Error("A pessoa precisa entrar de novo");
  }
  clearTimeout(esperaParaSubir);
  await firebaseTagi.deleteDoc(firebaseTagi.doc(nuvem.banco, "usuarios", pessoa.uid));
  try {
    await firebaseTagi.deleteUser(pessoa);
  } catch (erro) {
    if (erro.code !== "auth/requires-recent-login") {
      throw erro;
    }
    // Por segurança, o Google pede para confirmar quem é antes de apagar
    await firebaseTagi.reauthenticateWithPopup(pessoa, new firebaseTagi.GoogleAuthProvider());
    await firebaseTagi.deleteUser(pessoa);
  }
  conta = null;
  localStorage.removeItem(CHAVE_CONTA);
}

// 10. Liga tudo, só se o Firebase já estiver configurado
if (CONFIG_FIREBASE) {
  areaConta.hidden = false;
  botaoEntrarNaEntrada.hidden = temDadosSalvos;
  document.querySelectorAll("[data-com-conta]").forEach(function (parte) {
    parte.hidden = false;
  });
  document.querySelectorAll("[data-sem-conta]").forEach(function (parte) {
    parte.hidden = true;
  });
  buscarAssunto("dados").passos.unshift({
    tela: "inicio",
    alvo: "#area-conta",
    texto: "Entre com Google para ver suas vagas no celular e no computador. Se preferir, use sem conta.",
  });

  botaoEntrar.addEventListener("click", function () {
    entrar(avisoConta);
  });
  botaoEntrarNaEntrada.addEventListener("click", function () {
    entrar(erroDaEntrada);
  });
  botaoSair.addEventListener("click", function () {
    janelaSair.showModal();
  });
  document.querySelector("#nao-sair").addEventListener("click", function () {
    janelaSair.close();
  });
  document.querySelector("#sim-sair").addEventListener("click", sair);

  // salvarDados avisa toda vez que algo muda
  document.addEventListener("dados-salvos", function () {
    mudancas += 1;
    tentativas = 0;
    if (conta) {
      conta.pendente = true;
      guardarConta();
      mostrarConta("Guardando na sua conta...");
      subirDaquiAPouco();
    }
  });
  window.addEventListener("online", sincronizar);
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) {
      sincronizar(); // a pessoa voltou: talvez tenha mudado algo em outro aparelho
    }
  });

  mostrarConta();
  if (conta) {
    sincronizar();
  } else {
    // Deixa a biblioteca pronta, para a janela do Google abrir sem demora
    window.addEventListener("load", function () {
      carregarBiblioteca().catch(function () {});
    });
  }
}
