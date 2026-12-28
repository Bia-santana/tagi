// Currículo: monta a folha enquanto a pessoa digita.
// Para virar PDF, usamos a impressão do próprio navegador

const formCurriculo = document.querySelector("#form-curriculo");
const folha = document.querySelector("#folha");
const avisoCurriculo = document.querySelector("#aviso-curriculo");

// 1. Estes campos são os mesmos do perfil, então valem para os textos também.
//    Os outros ficam em dados.curriculo
const CAMPOS_DO_PERFIL = ["nome", "cidade", "link", "curso", "habilidades"];

// 2. Coloca no formulário o que já está salvo
function mostrarCurriculo() {
  // Na primeira vez, os projetos começam com o que está no perfil
  const salvos = { projetos: dados.perfil.projeto, ...dados.curriculo, ...dados.perfil };
  Array.from(formCurriculo.elements).forEach(function (campo) {
    campo.value = salvos[campo.name] || "";
  });
  avisoCurriculo.textContent = "";
  desenharFolha();
}

// 3. Guarda a cada letra e desenha a folha de novo
function guardarCurriculo() {
  new FormData(formCurriculo).forEach(function (valor, nome) {
    const lugar = CAMPOS_DO_PERFIL.includes(nome) ? dados.perfil : dados.curriculo;
    lugar[nome] = valor;
  });
  avisoErro.hidden = salvarDados();
  mostrarPerfil(); // o formulário do perfil, em Textos, acompanha
  avisoCurriculo.textContent = "";
  desenharFolha();
}

// 4. Cada linha escrita vira um item. Linhas vazias são ignoradas
function separarLinhas(texto) {
  return texto
    .split("\n")
    .map(function (linha) {
      return linha.trim();
    })
    .filter(function (linha) {
      return linha;
    });
}

// Junta só o que foi preenchido, como "Recife | ana@exemplo.com"
function juntarPreenchidos(valores, separador) {
  return valores
    .map(function (valor) {
      return valor.trim();
    })
    .filter(function (valor) {
      return valor;
    })
    .join(separador);
}

// 5. Uma parte da folha. Sem nenhuma linha, ela não aparece
function criarParte(titulo, linhas) {
  if (linhas.length === 0) {
    return;
  }
  const parte = document.createElement("section");
  parte.append(criarElemento("h3", titulo));

  if (linhas.length === 1) {
    parte.append(criarElemento("p", linhas[0]));
  } else {
    const lista = document.createElement("ul");
    linhas.forEach(function (linha) {
      lista.append(criarElemento("li", linha));
    });
    parte.append(lista);
  }
  folha.append(parte);
}

function desenharFolha() {
  // Troca cada campo pelo texto dele, para ficar curto de usar
  const cv = Object.fromEntries(new FormData(formCurriculo));

  folha.replaceChildren(
    criarElemento("h2", cv.nome.trim() || "Seu nome"),
    criarElemento("p", juntarPreenchidos([cv.cidade, cv.telefone, cv.email, cv.link], " | "))
  );
  criarParte("Objetivo", separarLinhas(cv.objetivo));
  criarParte("Formação", separarLinhas(juntarPreenchidos([cv.curso, cv.faculdade, cv.formatura], ", ")));
  criarParte("Experiências", separarLinhas(cv.experiencias));
  criarParte("Projetos", separarLinhas(cv.projetos));
  criarParte("Habilidades", separarLinhas(cv.habilidades));
  criarParte("Cursos e certificados", separarLinhas(cv.cursos));
  criarParte("Idiomas", separarLinhas(cv.idiomas));
}

// 6. O nome do arquivo PDF vem do título da página, então trocamos só na hora
function baixarCurriculo() {
  const nome = formCurriculo.elements.nome.value.trim();
  if (!nome) {
    avisoCurriculo.textContent = "Escreva pelo menos o seu nome antes de salvar.";
    formCurriculo.elements.nome.focus();
    return;
  }
  avisoCurriculo.textContent = "";
  document.title = "Currículo " + nome;
  window.print();
}

window.addEventListener("afterprint", function () {
  document.title = "Tagi";
});

formCurriculo.addEventListener("input", guardarCurriculo);
formCurriculo.addEventListener("submit", function (evento) {
  evento.preventDefault(); // já está salvo
});
document.querySelector("#baixar-curriculo").addEventListener("click", baixarCurriculo);

mostrarCurriculo();
