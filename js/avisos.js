// Avisos dos formulários: quando falta algo, o recado aparece embaixo do campo,
// no lugar do balão do navegador

function textoDoAviso(campo) {
  if (campo.validity.valueMissing) {
    return "Preencha este campo.";
  }
  if (campo.validity.typeMismatch && campo.type === "url") {
    return "Cole o link inteiro, começando com https://";
  }
  if (campo.validity.patternMismatch && campo.title) {
    return campo.title + "."; // o title do campo explica o formato
  }
  return campo.validationMessage; // os outros casos, com o texto do navegador
}

function tirarAviso(campo) {
  const aviso = document.getElementById("aviso-" + campo.id);
  if (aviso) {
    aviso.remove();
    campo.removeAttribute("aria-invalid");
    campo.removeAttribute("aria-describedby");
  }
}

// O navegador avisa com o evento "invalid", que não sobe pela página. Por isso o true no fim
document.addEventListener("invalid", function (evento) {
  const campo = evento.target;
  evento.preventDefault(); // não mostra o balão
  tirarAviso(campo);

  const aviso = criarElemento("p", textoDoAviso(campo), "aviso-campo");
  aviso.id = "aviso-" + campo.id;
  campo.setAttribute("aria-invalid", "true");
  campo.setAttribute("aria-describedby", aviso.id);
  (campo.closest(".escolha, .campo-tempo") || campo).after(aviso);

  // Leva para o primeiro campo com problema
  if (campo === campo.form.querySelector("input:invalid, select:invalid, textarea:invalid")) {
    focarNoCampo(campo);
  }
}, true);

// O campo pode estar em uma parte fechada. Ela abre com uma animação de 0,25 s,
// e o campo só aceita o foco depois dela
function focarNoCampo(campo) {
  const parte = campo.closest("details");
  const espera = parte && !parte.open ? 300 : 0;
  if (parte) {
    parte.open = true;
  }
  setTimeout(function () {
    campo.focus({ preventScroll: true });
    campo.scrollIntoView({ block: "center" });
  }, espera);
}

document.addEventListener("input", function (evento) {
  tirarAviso(evento.target);
});

// Ao abrir o formulário de novo, os avisos antigos somem
document.addEventListener("reset", function (evento) {
  Array.from(evento.target.elements).forEach(tirarAviso);
});
