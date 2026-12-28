// Backup é uma cópia de segurança: baixa os dados em um arquivo e recupera depois.
// Na tela, usamos a palavra "cópia", que é mais fácil de entender

// 1. Partes da página que vamos usar
const avisoBackup = document.querySelector("#aviso-backup");
const arquivoBackup = document.querySelector("#arquivo-backup");
const janelaBackup = document.querySelector("#confirmar-backup");
const resumoBackup = document.querySelector("#resumo-backup");

// Os dados do arquivo ficam aqui até a pessoa confirmar
let dadosDoArquivo = null;

// Uma cópia do Tagi é só texto e fica bem abaixo disso. Um arquivo enorme travaria a página
const TAMANHO_DO_ARQUIVO = 2 * 1024 * 1024; // 2 MB

function arquivoGrande(arquivo) {
  return arquivo.size > TAMANHO_DO_ARQUIVO;
}

const AVISO_ARQUIVO_GRANDE = "Este arquivo é grande demais para ser uma cópia do Tagi. Procure o que começa com tagi-copia.";

// 2. Baixa um arquivo com tudo o que está salvo
function baixarBackup() {
  const texto = JSON.stringify(dados, null, 2); // o 2 deixa o arquivo fácil de ler
  const arquivo = new Blob([texto], { type: "application/json" });

  // O navegador só baixa a partir de um link, então criamos um e clicamos nele
  const link = document.createElement("a");
  link.href = URL.createObjectURL(arquivo);
  link.download = "tagi-copia-" + dataDeHoje() + ".json";
  link.click();
  URL.revokeObjectURL(link.href);

  avisoBackup.textContent = "Pronto! O arquivo " + link.download + " foi para os downloads. Guarde em um lugar só seu.";
}

// 3. Confere se cada item da lista tem os textos de que o app precisa.
//    Sem isso, um arquivo estragado poderia travar as telas
function listaCerta(lista, campos) {
  return Array.isArray(lista) && lista.every(function (item) {
    return item && campos.every(function (campo) {
      return typeof item[campo] === "string";
    });
  });
}

function dataCerta(data) {
  return /^\d{4}-\d{2}-\d{2}$/.test(data);
}

// O jogo só aceita números. O que não for número vira o valor inicial
function lerJogo(jogo) {
  const lido = jogo || {};
  const passos = Array.isArray(lido.passos) ? lido.passos : [];
  const alvos = Array.isArray(lido.alvos) ? lido.alvos : [];
  return {
    passos: passos.filter(Boolean).map(function (passo) {
      return {
        missao: Number(passo.missao) || 0,
        dia: String(passo.dia || ""),
        pontos: Number(passo.pontos) || 0,
        bonus: Number(passo.bonus) || 0,
      };
    }),
    alvos: ALVOS_INICIAIS.map(function (inicial, missao) {
      return Number(alvos[missao]) || inicial;
    }),
    enfeite: String(lido.enfeite || "nenhum"),
  };
}

// Transforma o texto do arquivo em dados, ou devolve null se não for um backup do Tagi
function lerBackup(texto) {
  let lido;
  try {
    lido = JSON.parse(texto);
  } catch (erro) {
    return null;
  }
  if (!lido || !lido.candidaturas) {
    return null;
  }

  // Um backup antigo pode não ter as partes mais novas, que ficam vazias
  const novos = {
    candidaturas: lido.candidaturas,
    lembretes: lido.lembretes || [],
    apresentacoes: lido.apresentacoes || [],
    perguntas: lido.perguntas || [],
    historias: lido.historias || [],
    perfil: {},
    curriculo: {},
    ia: String(lido.ia || ""),
    jogo: lerJogo(lido.jogo),
  };

  const tudoCerto =
    listaCerta(novos.candidaturas, ["id", "vaga", "empresa", "etapa", "dataEnvio"]) &&
    listaCerta(novos.lembretes, ["id", "titulo", "data"]) &&
    listaCerta(novos.apresentacoes, ["id", "titulo", "texto"]) &&
    listaCerta(novos.perguntas, ["id", "texto"]) &&
    listaCerta(novos.historias, ["id", "titulo", "aconteceu", "fiz", "terminou"]) &&
    novos.candidaturas.every(function (vaga) {
      return dataCerta(vaga.dataEnvio);
    }) &&
    novos.lembretes.every(function (lembrete) {
      return dataCerta(lembrete.data);
    });
  if (!tudoCerto) {
    return null;
  }

  // Os links passam pela mesma limpeza do cadastro, e a bolsa volta a ser número
  novos.candidaturas = novos.candidaturas.map(function (vaga) {
    return {
      ...vaga,
      link: limparLink(String(vaga.link || "")),
      bolsa: Number(vaga.bolsa) || 0,
      contatoNome: String(vaga.contatoNome || ""),
      contatoLink: limparContato(String(vaga.contatoLink || "")),
      novidadeEm: dataCerta(vaga.novidadeEm) ? vaga.novidadeEm : "",
      mensagemEm: dataCerta(vaga.mensagemEm) ? vaga.mensagemEm : "",
    };
  });
  novos.lembretes = novos.lembretes.map(function (lembrete) {
    return { ...lembrete, hora: String(lembrete.hora || ""), concluido: lembrete.concluido === true };
  });
  novos.perguntas = novos.perguntas.map(function (pergunta) {
    return { ...pergunta, resposta: String(pergunta.resposta || "") };
  });
  Object.entries(lido.perfil || {}).forEach(function ([campo, valor]) {
    novos.perfil[campo] = String(valor);
  });
  Object.entries(lido.curriculo || {}).forEach(function ([campo, valor]) {
    novos.curriculo[campo] = String(valor);
  });
  return novos;
}

// 4. A pessoa escolheu um arquivo: lê, confere e pede a confirmação
async function abrirBackup() {
  const arquivo = arquivoBackup.files[0];
  if (!arquivo) {
    return;
  }

  if (arquivoGrande(arquivo)) {
    arquivoBackup.value = "";
    avisoBackup.textContent = AVISO_ARQUIVO_GRANDE;
    return;
  }

  dadosDoArquivo = lerBackup(await arquivo.text());
  arquivoBackup.value = ""; // permite escolher o mesmo arquivo de novo

  if (!dadosDoArquivo) {
    avisoBackup.textContent = "Este arquivo não é uma cópia do Tagi. Nada mudou. O nome dele costuma começar com tagi-copia.";
    return;
  }

  avisoBackup.textContent = "";
  resumoBackup.textContent =
    "No arquivo: " + contarItens(dadosDoArquivo) + ". Neste navegador: " + contarItens(dados) + ".";
  janelaBackup.showModal();
}

function contarItens(origem) {
  const vagas = origem.candidaturas.length;
  const lembretes = origem.lembretes.length;
  return (
    vagas + (vagas === 1 ? " vaga" : " vagas") + " e " +
    lembretes + (lembretes === 1 ? " lembrete" : " lembretes")
  );
}

// 5. Troca os dados e recarrega a página, para todas as telas lerem de novo
function recuperarBackup() {
  janelaBackup.close();
  Object.assign(dados, dadosDoArquivo);
  if (salvarDados()) {
    location.reload();
  } else {
    avisoErro.hidden = false;
  }
}

// 6. Liga cada botão à sua função
document.querySelector("#baixar-backup").addEventListener("click", baixarBackup);
document.querySelector("#escolher-backup").addEventListener("click", function () {
  arquivoBackup.click();
});
arquivoBackup.addEventListener("change", abrirBackup);
document.querySelector("#sim-backup").addEventListener("click", recuperarBackup);
document.querySelector("#nao-backup").addEventListener("click", function () {
  janelaBackup.close();
});
