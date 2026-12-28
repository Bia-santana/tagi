// Histórico: faz o botão voltar do celular (e do navegador) ir para a tela anterior.
// Sem isto, voltar fecharia o app, porque todas as telas ficam na mesma página

let telaAberta = "inicio";
let voltando = false; // true enquanto o app atende o botão voltar

history.scrollRestoration = "manual"; // o app cuida da posição da rolagem
history.replaceState({ tela: telaAberta, rolagem: 0 }, "");

// 1. O app.js chama esta função toda vez que uma tela abre
function anotarNoHistorico(idDaTela) {
  if (voltando || idDaTela === telaAberta) {
    telaAberta = idDaTela;
    return;
  }

  // No tutorial, os passos trocam de tela sozinhos e não contam como visita
  if (guia.hidden) {
    // Antes de sair, guarda até onde a pessoa tinha rolado
    history.replaceState({ tela: telaAberta, rolagem: window.scrollY }, "");
    history.pushState({ tela: idDaTela, rolagem: 0 }, "");
  } else {
    history.replaceState({ tela: idDaTela, rolagem: 0 }, "");
  }
  telaAberta = idDaTela;
}

// 2. O navegador avisa com "popstate" quando a pessoa volta ou avança
window.addEventListener("popstate", function (evento) {
  const janelaAberta = document.querySelector("dialog[open]");

  // Com uma janela ou o tutorial aberto, voltar só fecha o que está por cima.
  // O pushState devolve o passo que o navegador acabou de voltar
  if (janelaAberta || !guia.hidden) {
    history.pushState({ tela: telaAberta, rolagem: window.scrollY }, "");
    if (janelaAberta) {
      janelaAberta.close();
    } else {
      fecharGuia(false);
    }
    return;
  }

  const { tela, rolagem } = evento.state || { tela: "inicio", rolagem: 0 };
  voltando = true;
  mostrarTela(tela);
  voltando = false;
  window.scrollTo(0, rolagem);
});
