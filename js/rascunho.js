// Rascunho: guarda a vaga que ainda não foi salva, para a pessoa continuar depois.
// Ele fica só neste aparelho: não vai para a conta nem para a cópia dos dados

const CHAVE_RASCUNHO = "tagi-rascunho";
const avisoRascunho = document.querySelector("#aviso-rascunho");

// 1. Guarda o que já foi escrito. Se tudo foi apagado, não sobra rascunho
function guardarRascunho() {
  if (idEmEdicao) {
    return; // só para vaga nova. A editada já está salva
  }

  const campos = Object.fromEntries(new FormData(formulario));
  const escreveu = ["vaga", "empresa", "link", "bolsa", "contatoNome", "contatoLink", "observacoes"].some(function (nome) {
    return campos[nome].trim();
  });
  if (!escreveu) {
    apagarRascunho();
    return;
  }

  if (campos.dataEnvio === dataDeHoje()) {
    delete campos.dataEnvio; // outro dia, a data volta a ser a de hoje
  }
  try {
    localStorage.setItem(CHAVE_RASCUNHO, JSON.stringify(campos));
  } catch (erro) {
    console.error("Não consegui guardar o rascunho.", erro);
  }
}

function apagarRascunho() {
  localStorage.removeItem(CHAVE_RASCUNHO);
}

// 2. Coloca o rascunho de volta no formulário. O abrirFormulario chama esta função
function trazerRascunho() {
  let campos = null;
  try {
    campos = JSON.parse(localStorage.getItem(CHAVE_RASCUNHO));
  } catch (erro) {
    apagarRascunho(); // estava estragado
  }

  Object.entries(campos || {}).forEach(function ([nome, valor]) {
    const campo = formulario.elements.namedItem(nome);
    if (campo && campo.type === "checkbox") {
      campo.checked = true; // a caixinha só entra no rascunho quando está marcada
    } else if (campo) {
      campo.value = String(valor);
    }
  });
  avisoRascunho.hidden = !campos;
}

// 3. "input" é cada letra, e "change" é cada escolha
formulario.addEventListener("input", guardarRascunho);
formulario.addEventListener("change", guardarRascunho);

document.querySelector("#descartar-rascunho").addEventListener("click", function () {
  apagarRascunho();
  abrirFormulario();
});
document.querySelector("#cancelar-form").addEventListener("click", apagarRascunho);
