/* ==========================================================================
   dados.js — conteúdo padrão, configuração e acesso ao armazenamento
   Compartilhado por index.html e admin.html. Expõe window.Dados.
   ========================================================================== */
(function (global) {
  "use strict";

  /* Configuração geral do site --------------------------------------------
     senhaHash: SHA-256 da senha do painel. A senha em si não fica guardada.
     Para trocar a senha, gere o hash da nova e substitua aqui.
     No terminal:  echo -n "NovaSenha" | shasum -a 256
  ------------------------------------------------------------------------ */
  var CONFIG = {
    whatsapp: "+55 86 9 9826-6328",
    whatsappRecuperacao: "+55 86 98163-2178",
    dicaSenha: "Cantora, Carnaval, 2019",
    senhaHash: "f0d334264d1ab433ac34171b0a32940494deb5b0358b853f14140e6222baacf6"
  };

  var CHAVE = "ester.catalogo.v2";

  /* Conteúdo inicial do site --------------------------------------------- */
  function padrao() {
    return {
      textos: {
        heroSelo: "Tarot · Astrologia · Runas",
        heroTitulo: "Clareza para suas escolhas, guiada pela sabedoria das cartas",
        heroSub: "Leituras individuais e acolhedoras. Você traz a pergunta; as cartas ajudam a enxergar o caminho.",
        heroBtn1: "Falar no WhatsApp",
        heroBtn2: "Ver as leituras",
        sobreRotulo: "Sobre",
        sobreTitulo: "Escuta, intuição e cartas na mesa.",
        sobreTexto: "Dedicada à leitura de tarot e ao autoconhecimento, Ester Straatmann já orientou várias pessoas em momentos de dúvida, transição e decisão. Seu trabalho une intuição, escuta atenta e uma abordagem acolhedora. Apenas clareza para você enxergar seus próprios caminhos.",
        stat1n: "",
        stat1t: "",
        stat2t: "tipos de leitura",
        stat3n: "100%",
        stat3t: "atendimento online",
        servicosRotulo: "Serviços",
        servicosTitulo: "Leituras",
        servicosTexto: "Agendamento direto pelo WhatsApp. Escolha a leitura e eu confirmo o horário com você.",
        produtosRotulo: "Produtos digitais",
        produtosTitulo: "E-books",
        produtosTexto: "Compra pelo WhatsApp. Envio do arquivo após a confirmação.",
        contatoRotulo: "Contato",
        contatoTitulo: "Sua pergunta já é o começo da leitura",
        contatoTexto: "Me chame no WhatsApp para tirar dúvidas ou marcar um horário. Respondo pessoalmente.",
        contatoBtn: "Falar no WhatsApp",
        telefone: "+55 86 9 9826-6328",
        rodapeCopy: "© 2026 Ester Straatmann · Tarot e autoconhecimento",
        rodapeAviso: "As leituras têm caráter reflexivo."
      },
      servicos: [
        { nome: "Tarot Clássico", preco: 0, duracao: "", descricao: "Leitura completa sobre um tema específico.", mensagem: "" },
        { nome: "Baralho das Bruxas", preco: 0, duracao: "", descricao: "Orientação ancestral para seus dilemas.", mensagem: "" },
        { nome: "Baralho de Rosa Caveira", preco: 0, duracao: "", descricao: "Esclarecimentos guiados pela pombagira Rosa Caveira.", mensagem: "" },
        { nome: "Trabalhos espirituais", preco: 0, duracao: "", descricao: "Trabalhos espirituais de acordo com uma necessidade específica.", mensagem: "" }
      ],
      produtos: [
        { nome: "Rider Waite", preco: 0, icone: "✦", capa: "", descricao: "E-book para te guiar no aprendizado do tarot de Waite.", mensagem: "" },
        { nome: "O livro completo de bruxaria de Raymond Buckland", preco: 0, icone: "☽", capa: "", descricao: "Tradição, rituais, crenças, história e prática.", mensagem: "" },
        { nome: "Bíblia do Tarot", preco: 0, icone: "◯", capa: "", descricao: "Aprenda tarot de forma profunda.", mensagem: "" }
      ]
    };
  }

  function copia(d) { return JSON.parse(JSON.stringify(d)); }

  /* Lê o conteúdo salvo neste navegador; sem nada salvo, devolve o padrão */
  function ler() {
    var base = padrao();
    try {
      var cru = localStorage.getItem(CHAVE);
      if (cru) {
        var d = JSON.parse(cru);
        if (d && Array.isArray(d.servicos) && Array.isArray(d.produtos)) {
          return {
            textos: Object.assign({}, base.textos, d.textos || {}),
            servicos: d.servicos,
            produtos: d.produtos
          };
        }
      }
    } catch (e) {}
    return base;
  }

  function salvar(dados) {
    try { localStorage.setItem(CHAVE, JSON.stringify(dados)); } catch (e) {}
  }

  function limpar() {
    try { localStorage.removeItem(CHAVE); } catch (e) {}
  }

  /* Auxiliares de preço e WhatsApp --------------------------------------- */
  function temPreco(v) { return Number(v) > 0; }

  function formatarPreco(v) {
    return "R$ " + (Number(v) || 0).toLocaleString("pt-BR");
  }

  function rotuloPreco(v) { return temPreco(v) ? formatarPreco(v) : ""; }

  function linkWhatsApp(mensagem, numero) {
    var n = String(numero || CONFIG.whatsapp).replace(/\D/g, "");
    return "https://wa.me/" + n + "?text=" + encodeURIComponent(mensagem);
  }

  /* Mensagem do item: a personalizada, ou a automática com nome e preço */
  function linkItem(item, tipo) {
    var personalizada = (item.mensagem || "").trim();
    if (personalizada) return linkWhatsApp(personalizada);
    var preco = temPreco(item.preco) ? " (" + formatarPreco(item.preco) + ")" : "";
    var automatica = tipo === "servico"
      ? "Olá, Ester! Gostaria de agendar uma leitura de " + item.nome + preco + "."
      : 'Olá, Ester! Quero comprar o e-book "' + item.nome + '"' + preco + ".";
    return linkWhatsApp(automatica);
  }

  /* Confere a senha digitada contra o hash guardado em CONFIG */
  function conferirSenha(digitada) {
    var texto = String(digitada || "").trim();
    if (!texto || !global.crypto || !global.crypto.subtle) return Promise.resolve(false);
    var bytes = new TextEncoder().encode(texto);
    return global.crypto.subtle.digest("SHA-256", bytes).then(function (buf) {
      var hex = Array.prototype.map
        .call(new Uint8Array(buf), function (b) { return b.toString(16).padStart(2, "0"); })
        .join("");
      return hex === String(CONFIG.senhaHash).toLowerCase();
    }).catch(function () { return false; });
  }

  global.Dados = {
    CONFIG: CONFIG,
    CHAVE: CHAVE,
    padrao: padrao,
    copia: copia,
    ler: ler,
    salvar: salvar,
    limpar: limpar,
    temPreco: temPreco,
    formatarPreco: formatarPreco,
    rotuloPreco: rotuloPreco,
    linkWhatsApp: linkWhatsApp,
    linkItem: linkItem,
    conferirSenha: conferirSenha
  };
})(window);
