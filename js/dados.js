// Dados: salva e lê tudo o que fica guardado no navegador (localStorage)

const CHAVE = "tagi";

// Lê o que está salvo. Se for a primeira vez, começa com as listas vazias
function lerDados() {
  try {
    const texto = localStorage.getItem(CHAVE);
    const salvo = JSON.parse(texto) || {};
    return {
      ...salvo,
      candidaturas: salvo.candidaturas || [],
      lembretes: salvo.lembretes || [],
      apresentacoes: salvo.apresentacoes || [],
      perfil: salvo.perfil || {},
      perguntas: salvo.perguntas || [],
      historias: salvo.historias || [],
      curriculo: salvo.curriculo || {},
    };
  } catch (erro) {
    console.error("Não consegui ler os dados salvos.", erro);
    return { candidaturas: [], lembretes: [], apresentacoes: [], perfil: {}, perguntas: [], historias: [], curriculo: {} };
  }
}

// O localStorage só guarda texto, então transformamos o objeto em JSON.
// Devolve true se salvou e false se o navegador não deixou
function salvarDados() {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(dados));
    document.dispatchEvent(new Event("dados-salvos")); // js/conta.js usa este aviso
    return true;
  } catch (erro) {
    console.error("Não consegui salvar os dados.", erro);
    return false;
  }
}

// Os outros arquivos usam esta variável para ver e mudar os dados
const dados = lerDados();
