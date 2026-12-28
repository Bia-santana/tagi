<p align="center">
  <img src="imagens/capa.svg" alt="Tagi, um sapinho verde com crachá rosa, ao lado da frase: sua busca por estágio, num lugar só" width="100%">
</p>

O **Tagi** é um app web para quem está procurando estágio. A ideia é juntar em um só lugar as candidaturas, os prazos, os textos de apresentação e o treino para entrevistas.

> 🌱 **Em construção:** a parte de candidaturas já funciona, e as outras funções vão chegar uma etapa por vez.

## 💡 Por que criei

Eu me candidatei a várias vagas em sites diferentes, e ficou difícil acompanhar as etapas, os prazos e o que responder em cada uma. O Tagi nasceu para resolver isso, e para eu praticar programação com um projeto de verdade.

O nome vem de "es**tági**o" 🐸

## ✨ O que já funciona

- Cadastro de vagas: adicionar, editar, mudar a etapa no cartão e excluir, com a opção de desfazer
- Vagas salvas no navegador, mesmo depois de fechar a página
- Filtro por etapa
- Aba separada para as vagas que não avançaram, com o motivo
- Contato de quem cuida da vaga, com link ou e-mail
- Aviso das vagas paradas há 7 dias ou mais, com a mensagem pronta para pedir retorno
- Resumo com quantas vagas chegaram a cada etapa e a porcentagem de entrevistas
- Lembretes em ordem de data, com destaque para hoje e atrasados, ligados ou não a uma vaga
- Lembretes na agenda do celular, pelo Google Agenda ou por um arquivo que serve para as outras
- Checagem de anúncio: mostra sinais comuns em golpes de vaga falsa, sem prometer que a vaga é segura
- Comparação do anúncio com o perfil: o que a pessoa já tem, o que falta e um lembrete para estudar
- Currículo com prévia na hora, para salvar em PDF, e um aviso do que ainda falta
- Rascunho da vaga: quem sai no meio do cadastro continua de onde parou
- Leitura do e-mail da empresa, que sugere a nova etapa e só muda com a sua confirmação
- Textos prontos com os dados do perfil e da vaga, contador de caracteres e botão de copiar
- Pedidos prontos para usar a sua própria IA (ChatGPT, Gemini ou Claude) nos textos e no treino, sem enviar nada sozinho
- Busca de estágio em seis sites de vagas, com a área e o lugar já preenchidos
- Treino de entrevista com cronômetro de 2 minutos, anotações e perguntas próprias
- Entrevista por voz: o Tagi lê a pergunta, a pessoa responde falando e o texto aparece para conferir. Onde o navegador não entende fala, dá para escrever
- Banco de histórias reais para usar nas respostas
- Início com o próximo lembrete, as vagas por semana e por etapa e o atalho para o treino
- Cópia de segurança (backup) em um arquivo, para não perder os dados ou levar para outro aparelho
- Página de privacidade, com botão para apagar tudo, e aviso antes de levar dados para uma IA
- Metas da semana em forma de jogo: cada vaga ou treino libera uma caçada às mosquinhas, com uma lagoa para decorar, um desafio por semana e um Tagi que cresce de girino a contratado
- Tutorial no botão "?", com um tour rápido e seis assuntos, que dá para parar e continuar
- Abertura animada, em que o sapinho vira a letra "a", com versão mais calma para quem pede menos movimento
- Navegação entre as telas pelo menu
- Visual pensado primeiro para o celular
- No computador, o menu vai para o topo

## 🗺️ O que vem por aí

| Etapa | O que entra | Situação |
| :---: | --- | --- |
| 1 | Base do app: telas, menu e cores | 🟢 Pronta |
| 2 | Vagas: cadastrar, editar, excluir e filtrar | 🟢 Pronta |
| 3 | Lembretes, com destaque para os atrasados | 🟢 Pronta |
| 4 | Textos de apresentação prontos para copiar e busca em sites de vagas | 🟢 Pronta |
| 5 | Treino de entrevista com perguntas sorteadas e cronômetro | 🟢 Pronta |
| 6 | Resumo na tela inicial e backup dos dados | 🟢 Pronta |
| 7 | Testes no celular e publicação do site | ⚪ A fazer |

## 🛠️ Feito com

- **HTML**, para a estrutura das telas
- **CSS**, para as cores e a adaptação a cada tamanho de tela
- **JavaScript puro**, sem framework, para a troca de telas e o cadastro de vagas

Os dados ficam salvos no próprio navegador, com `localStorage`. O app não envia nada sozinho para outros sites, e até a fonte [Nunito](https://github.com/googlefonts/nunito) fica junto com ele (licença em `fontes/`).

## 🚀 Como abrir

1. Clique em **Code** e depois em **Download ZIP**.
2. Extraia a pasta no computador.
3. Abra o arquivo `index.html` no navegador.

Não precisa instalar nada.

### Login (em construção)

O login com Google é opcional e só aparece quando `js/configuracao.js` tem o projeto do Firebase. As regras de `firebase/firestore.rules` deixam cada pessoa ler e mudar apenas os próprios dados.

Para gerar a biblioteca de novo, em uma pasta com `npm install firebase esbuild`:

```
npx esbuild entrada-da-biblioteca.js --bundle --minify --format=iife --global-name=firebaseTagi --legal-comments=eof --target=es2020 --outfile=firebase.js
```

## 📁 Arquivos

```
tagi/
├── index.html    as telas e o menu
├── style.css     as cores e o visual
├── js/
│   ├── dados.js         salva e lê os dados do navegador
│   ├── resumo.js        as barras e a porcentagem
│   ├── abertura.js      a animação de quando o app abre
│   ├── entrada.js       a primeira tela de quem ainda não usou o app
│   ├── cadastro.js      o sapinho que acompanha o formulário da vaga
│   ├── movimento.js     as animações das listas, dos números e do jogo
│   ├── desfazer.js      volta atrás depois de excluir
│   ├── etapa.js         muda a etapa direto no cartão
│   ├── historico.js     o botão voltar vai para a tela anterior
│   ├── semresposta.js   avisa quais vagas estão paradas
│   ├── candidaturas.js  o cadastro de vagas
│   ├── rascunho.js      guarda a vaga que ainda não foi salva
│   ├── lembretes.js     os lembretes, em ordem de data
│   ├── agenda.js        leva o lembrete para a agenda do celular
│   ├── retorno.js       lê o e-mail colado e sugere a etapa
│   ├── alerta.js        procura sinais de golpe em um anúncio
│   ├── combina.js       compara o anúncio com o perfil
│   ├── textos.js        preenche, conta e copia os textos
│   ├── curriculo.js     monta a folha do currículo
│   ├── buscar.js        monta os links dos sites de vagas
│   ├── ia.js            abre a IA que a pessoa já usa
│   ├── treino.js        as perguntas, o cronômetro e as histórias
│   ├── voz.js           a entrevista por voz
│   ├── metas.js         as missões, os pontos e os prêmios do jogo
│   ├── cacada.js        a caçada às mosquinhas, com 20 segundos
│   ├── folhas.js        o desafio de pular de folha em folha
│   ├── desenhos.js      os desenhos do jogo
│   ├── escolha.js       a janela com as opções dos campos de escolha
│   ├── calendario.js    o calendário e o relógio
│   ├── avisos.js        os recados embaixo dos campos
│   ├── backup.js        baixa e recupera os dados
│   ├── privacidade.js   apaga todos os dados
│   ├── tagi.js          o pulo do sapinho
│   ├── tutorial.js      os assuntos e os passos do tutorial
│   ├── app.js           a troca de telas
│   ├── inicio.js        os quadros da tela inicial
│   ├── configuracao.js  o endereço do projeto no Firebase
│   ├── conta.js         o login opcional e a cópia na conta
│   └── bibliotecas/     o Firebase (licença Apache 2.0), só com as partes usadas
├── firebase/     as regras do banco e o que entra na biblioteca
├── fontes/       a fonte Nunito e a licença dela
└── imagens/
    ├── capa.svg   a capa deste README
    └── tagi.svg   o mascote
```

## 📚 O que aprendi

Até aqui, aprendi a criar um repositório no GitHub e entendi que um commit é uma foto do código, com uma mensagem dizendo o que mudou. Também aprendi que o README é a porta de entrada do projeto. Vou atualizar esta parte a cada etapa.

## 🤖 Uso de IA

Usei o Claude, da Anthropic, como apoio para planejar o projeto, criar o mascote e escrever a base do código e este README. O combinado é que, em cada etapa, eu programe uma parte e saiba explicar o que cada arquivo faz.

---

<p align="center">
  Feito com 💚 por <a href="https://github.com/Bia-santana">Bia Santana</a>
</p>
