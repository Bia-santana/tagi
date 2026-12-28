// Combina: compara o que o anúncio pede com o que está no perfil e no currículo.
// Usa o mesmo texto colado em Checar anúncio, que continua sem ser salvo

const areaCombina = document.querySelector("#area-combina");
const fraseCombina = document.querySelector("#frase-combina");
const parteTenho = document.querySelector("#parte-tenho");
const listaTenho = document.querySelector("#lista-tenho");
const parteFalta = document.querySelector("#parte-falta");
const listaFalta = document.querySelector("#lista-falta");
const avisoCombina = document.querySelector("#aviso-combina");

// 1. Os conhecimentos que o app reconhece e como eles aparecem escritos.
//    As pistas são sem acento e em minúsculas
const CONHECIMENTOS = [
  { nome: "Inglês", pistas: ["ingles"] },
  { nome: "Espanhol", pistas: ["espanhol"] },
  { nome: "Pacote Office", pistas: ["pacote office", "microsoft office", "ms office"] },
  { nome: "Excel", pistas: ["excel"] },
  { nome: "Word", pistas: ["word"] },
  { nome: "PowerPoint", pistas: ["power ?point"] },
  { nome: "Power BI", pistas: ["power ?bi"] },
  { nome: "Atendimento", pistas: ["atendimento", "atender (os )?(clientes|usuarios)"] },
  { nome: "Comunicação", pistas: ["comunicacao(?! social)", "comunicativ[oa]"] },
  { nome: "Organização", pistas: ["organizacao pessoal", "ser organizad[oa]", "boa organizacao"] },
  { nome: "Trabalho em equipe", pistas: ["trabalh(o|ar) em (equipe|grupo|time)"] },
  { nome: "Suporte técnico", pistas: ["suporte tecnico", "suporte (ao|a) usuarios?", "suporte de ti", "help ?desk", "service desk"] },
  { nome: "Windows", pistas: ["windows"] },
  { nome: "Linux", pistas: ["linux"] },
  { nome: "Active Directory", pistas: ["active directory"] },
  { nome: "Redes de computadores", pistas: ["redes de computadores", "infraestrutura de redes?", "tcp/ip"] },
  { nome: "HTML", pistas: ["html5?"] },
  { nome: "CSS", pistas: ["css3?"] },
  { nome: "JavaScript", pistas: ["java ?script"] },
  { nome: "TypeScript", pistas: ["type ?script"] },
  { nome: "React", pistas: ["react(\\.?js)?"] },
  { nome: "Node.js", pistas: ["node(\\.?js)?"] },
  { nome: "Java", pistas: ["java(?! ?script)"] },
  { nome: "Python", pistas: ["python"] },
  { nome: "PHP", pistas: ["php"] },
  { nome: "C#", pistas: ["c#"] },
  { nome: "SQL", pistas: ["sql", "mysql", "postgresql", "sql server"] },
  { nome: "Git", pistas: ["git", "github"] },
  { nome: "Testes de software", pistas: ["testes? de software", "\\bqa"] },
  { nome: "Canva", pistas: ["canva"] },
  { nome: "Photoshop", pistas: ["photoshop"] },
  { nome: "Illustrator", pistas: ["illustrator"] },
  { nome: "Figma", pistas: ["figma"] },
  { nome: "Redes sociais", pistas: ["redes sociais", "midias sociais", "social media"] },
  { nome: "Marketing digital", pistas: ["marketing digital"] },
];

// 2. Procura a palavra inteira: "git" não pode ser achado dentro de "digital".
//    (?<!...) olha o que vem antes e (?!...) olha o que vem depois
function temConhecimento(texto, conhecimento) {
  return conhecimento.pistas.some(function (pista) {
    return new RegExp("(?<![a-z0-9])(?:" + pista + ")(?![a-z0-9])").test(texto);
  });
}

// 3. Junta o que a pessoa contou no perfil e no currículo.
//    O objetivo fica de fora: querer uma área não é o mesmo que já saber
function juntarOQueSei() {
  const { habilidades, projeto, curso } = dados.perfil;
  const { experiencias, projetos, cursos, idiomas } = dados.curriculo;
  const partes = [habilidades, projeto, curso, experiencias, projetos, cursos, idiomas];
  return simplificar(partes.filter(Boolean).join("\n"));
}

// 4. Separa o que o anúncio pede em duas listas: tenho e falta
function comparar(anuncio) {
  const texto = simplificar(anuncio);
  const sei = juntarOQueSei();
  const pedidos = CONHECIMENTOS.filter(function (conhecimento) {
    return temConhecimento(texto, conhecimento);
  });
  return {
    tenho: pedidos.filter(function (conhecimento) {
      return temConhecimento(sei, conhecimento);
    }),
    falta: pedidos.filter(function (conhecimento) {
      return !temConhecimento(sei, conhecimento);
    }),
  };
}

// 5. Mostra o resultado embaixo do alerta
function mostrarCombina() {
  const anuncio = campoAnuncio.value; // o campo está no alerta.js
  areaCombina.hidden = anuncio.trim() === "";
  avisoCombina.textContent = "";

  const { tenho, falta } = comparar(anuncio);
  fraseCombina.textContent = escreverCombina(tenho.length, tenho.length + falta.length);

  parteTenho.hidden = tenho.length === 0;
  listaTenho.replaceChildren();
  tenho.forEach(function (conhecimento) {
    listaTenho.append(criarElemento("li", conhecimento.nome));
  });

  parteFalta.hidden = falta.length === 0;
  listaFalta.replaceChildren();
  falta.forEach(function (conhecimento) {
    listaFalta.append(criarLinhaFalta(conhecimento.nome));
  });
}

function escreverCombina(quantosTenho, total) {
  if (total === 0) {
    return "Não reconheci nenhum conhecimento. Cole também a parte dos requisitos.";
  }
  if (quantosTenho === total) {
    return "Tudo o que reconheci já está no seu perfil. Cite isso na candidatura.";
  }
  return "Você já tem " + quantosTenho + " de " + total + ". Não precisa ter tudo para se candidatar a um estágio.";
}

function criarLinhaFalta(nome) {
  const botoesDaLinha = document.createElement("div");
  botoesDaLinha.append(
    criarBotao("Já sei", nome, function () {
      anotarQueSei(nome);
    }),
    criarBotao("Estudar", nome, function () {
      lembrarDeEstudar(nome);
    })
  );
  const linha = document.createElement("li");
  linha.append(criarElemento("span", nome), botoesDaLinha);
  return linha;
}

// 6. "Já sei" escreve no perfil, então vale para os textos e o currículo
function anotarQueSei(nome) {
  // Tira a vírgula ou o ponto que tiver sobrado no fim
  const antes = (dados.perfil.habilidades || "").trim().replace(/[,.;]+$/, "");
  dados.perfil.habilidades = antes ? antes + ", " + nome : nome;
  avisoErro.hidden = salvarDados();
  mostrarPerfil();
  mostrarCombina();
  avisoCombina.textContent = nome + " entrou nas habilidades do seu perfil.";
}

// 7. "Estudar" cria um lembrete para amanhã, sem repetir
function lembrarDeEstudar(nome) {
  const titulo = "Estudar " + nome;
  const jaTem = dados.lembretes.some(function (lembrete) {
    return lembrete.titulo === titulo && !lembrete.concluido;
  });
  if (jaTem) {
    avisoCombina.textContent = "Você já tem um lembrete para estudar " + nome + ".";
    return;
  }
  criarLembrete({ titulo: titulo, data: dataDaquiA(1), hora: "", candidaturaId: "" });
  avisoCombina.textContent = "Lembrete criado para amanhã: estudar " + nome + ".";
}

campoAnuncio.addEventListener("input", mostrarCombina);
document.querySelector("#limpar-anuncio").addEventListener("click", mostrarCombina);
