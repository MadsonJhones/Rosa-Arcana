/* ==========================================================================
   site.js — preenche a página pública com o conteúdo salvo
   Depende de: dados.js, cenario.js
   ========================================================================== */
(function () {
  "use strict";

  var dados = Dados.ler();
  var textos = dados.textos;

  /* 1. Fundo animado e cartas arrastáveis -------------------------------- */
  Cenario.montarSite(document.querySelector(".pagina"));

  /* 2. Textos: cada elemento com data-texto="chave" recebe o texto ------- */
  document.querySelectorAll("[data-texto]").forEach(function (el) {
    var chave = el.getAttribute("data-texto");
    if (textos[chave] !== undefined) el.textContent = textos[chave];
  });

  /* 3. Links do WhatsApp gerais ------------------------------------------ */
  var linkGeral = Dados.linkWhatsApp("Olá, Ester! Vim pelo site e gostaria de saber mais sobre as leituras.");
  document.querySelectorAll("[data-wa-geral]").forEach(function (el) {
    el.setAttribute("href", linkGeral);
  });

  /* 4. Serviços ---------------------------------------------------------- */
  var listaServicos = document.querySelector("[data-lista-servicos]");
  dados.servicos.forEach(function (s) {
    var artigo = document.createElement("article");
    artigo.className = "cartao-servico";

    var topo = document.createElement("div");
    topo.className = "cartao-topo";
    var nome = document.createElement("h3");
    nome.className = "cartao-nome";
    nome.textContent = s.nome;
    var preco = document.createElement("span");
    preco.className = "cartao-preco";
    preco.textContent = Dados.rotuloPreco(s.preco);
    topo.appendChild(nome);
    topo.appendChild(preco);

    var descricao = document.createElement("p");
    descricao.className = "cartao-descricao";
    descricao.textContent = s.descricao;

    var duracao = document.createElement("div");
    duracao.className = "cartao-duracao";
    duracao.textContent = s.duracao || "";

    var botao = document.createElement("a");
    botao.className = "btn";
    botao.href = Dados.linkItem(s, "servico");
    botao.target = "_blank";
    botao.rel = "noopener";
    botao.textContent = "Agendar pelo WhatsApp";

    artigo.appendChild(topo);
    artigo.appendChild(descricao);
    artigo.appendChild(duracao);
    artigo.appendChild(botao);
    listaServicos.appendChild(artigo);
  });

  /* 5. Produtos (e-books), com capa quando houver ------------------------ */
  var listaProdutos = document.querySelector("[data-lista-produtos]");
  dados.produtos.forEach(function (p) {
    var artigo = document.createElement("article");
    artigo.className = "cartao-produto";

    var capa = document.createElement("div");
    capa.className = "capa";
    var endereco = (p.capa || "").trim();
    if (endereco) {
      var img = document.createElement("img");
      img.src = endereco;
      img.alt = p.nome;
      img.loading = "lazy";
      capa.appendChild(img);
    } else {
      var simbolo = document.createElement("span");
      simbolo.textContent = p.icone || "✦";
      capa.appendChild(simbolo);
    }

    var corpo = document.createElement("div");
    corpo.className = "corpo";
    var nome = document.createElement("h3");
    nome.textContent = p.nome;
    var descricao = document.createElement("p");
    descricao.textContent = p.descricao;
    var preco = document.createElement("div");
    preco.className = "preco";
    preco.textContent = Dados.rotuloPreco(p.preco);
    corpo.appendChild(nome);
    corpo.appendChild(descricao);
    corpo.appendChild(preco);

    var botao = document.createElement("a");
    botao.className = "btn";
    botao.href = Dados.linkItem(p, "produto");
    botao.target = "_blank";
    botao.rel = "noopener";
    botao.textContent = "Comprar pelo WhatsApp";

    artigo.appendChild(capa);
    artigo.appendChild(corpo);
    artigo.appendChild(botao);
    listaProdutos.appendChild(artigo);
  });

  /* 6. Número de tipos de leitura (calculado, não editável) -------------- */
  var contador = document.querySelector("[data-total-servicos]");
  if (contador) contador.textContent = dados.servicos.length;
})();
