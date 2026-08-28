/* ==========================================================================
   admin.js — acesso por senha (hash) e edição do conteúdo
   Depende de: dados.js, cenario.js
   ==========================================================================
   Como funciona a edição:
   - "rascunho" guarda o que está sendo editado
   - nada aparece no site até clicar em "Salvar alterações"
   ========================================================================== */
(function () {
  "use strict";

  var telaLogin = document.getElementById("tela-login");
  var telaPainel = document.getElementById("tela-painel");

  Cenario.montarLogin(telaLogin.querySelector(".login"));
  Cenario.montarPainel(telaPainel);

  /* ======================= 1. Acesso ==================================== */
  var campoSenha = document.getElementById("senha");
  var erroSenha = document.getElementById("erro-senha");

  function entrar() {
    Dados.conferirSenha(campoSenha.value).then(function (ok) {
      if (!ok) { erroSenha.classList.remove("oculto"); return; }
      erroSenha.classList.add("oculto");
      campoSenha.value = "";
      telaLogin.classList.add("oculto");
      telaPainel.classList.remove("oculto");
      montarPainel();
    });
  }

  document.getElementById("botao-entrar").addEventListener("click", entrar);
  campoSenha.addEventListener("keydown", function (e) {
    if (e.key === "Enter") entrar();
  });

  /* Dica de senha: mostra a dica cadastrada, sem enviar nada */
  var caixaRecuperacao = document.getElementById("caixa-recuperacao");
  document.getElementById("botao-esqueci").addEventListener("click", function () {
    caixaRecuperacao.classList.toggle("oculto");
  });
  document.getElementById("aviso-recuperacao").textContent = Dados.CONFIG.dicaSenha;

  /* ======================= 2. Estado da edição ========================== */
  var salvos = Dados.ler();
  var rascunho = Dados.copia(salvos);
  var relogioAviso = null;

  var CAMPOS_TEXTO = [
    { titulo: "Página inicial", campos: [
      ["heroSelo", "Linha superior"],
      ["heroTitulo", "Título principal", true],
      ["heroSub", "Parágrafo", true],
      ["heroBtn1", "Botão principal"],
      ["heroBtn2", "Botão secundário"]
    ] },
    { titulo: "Sobre", campos: [
      ["sobreRotulo", "Rótulo da seção"],
      ["sobreTitulo", "Título", true],
      ["sobreTexto", "Texto", true],
      ["stat1n", "Número 1"],
      ["stat1t", "Legenda 1"],
      ["stat2t", "Legenda 2 (número automático)"],
      ["stat3n", "Número 3"],
      ["stat3t", "Legenda 3"]
    ] },
    { titulo: "Seção de serviços", campos: [
      ["servicosRotulo", "Rótulo"],
      ["servicosTitulo", "Título"],
      ["servicosTexto", "Texto", true]
    ] },
    { titulo: "Seção de produtos", campos: [
      ["produtosRotulo", "Rótulo"],
      ["produtosTitulo", "Título"],
      ["produtosTexto", "Texto", true]
    ] },
    { titulo: "Contato", campos: [
      ["contatoRotulo", "Rótulo"],
      ["contatoTitulo", "Título", true],
      ["contatoTexto", "Texto", true],
      ["contatoBtn", "Botão"],
      ["telefone", "Telefone exibido"]
    ] },
    { titulo: "Rodapé", campos: [
      ["rodapeCopy", "Assinatura"],
      ["rodapeAviso", "Aviso", true]
    ] }
  ];

  function pendente() {
    return JSON.stringify(rascunho) !== JSON.stringify(salvos);
  }

  function avisar(texto, tempo) {
    var status = document.getElementById("status");
    status.textContent = texto;
    status.classList.remove("pendente");
    clearTimeout(relogioAviso);
    relogioAviso = setTimeout(atualizarStatus, tempo || 2400);
  }

  function atualizarStatus() {
    var status = document.getElementById("status");
    var barra = document.getElementById("barra-pendente");
    if (pendente()) {
      status.textContent = "Alterações não salvas";
      status.classList.add("pendente");
      barra.classList.remove("oculto");
    } else {
      status.textContent = "";
      status.classList.remove("pendente");
      barra.classList.add("oculto");
    }
  }

  /* ======================= 3. Montagem das abas ========================= */
  function rotuloCampo(rotulo, valor, multi, aoMudar) {
    var label = document.createElement("label");
    label.className = "rotulo";
    var span = document.createElement("span");
    span.textContent = rotulo;
    var entrada = document.createElement(multi ? "textarea" : "input");
    entrada.className = "campo";
    if (multi) entrada.rows = 3;
    entrada.value = valor || "";
    entrada.addEventListener("input", function () {
      aoMudar(entrada.value);
      atualizarStatus();
    });
    label.appendChild(span);
    label.appendChild(entrada);
    return label;
  }

  function montarTextos() {
    var alvo = document.getElementById("grupos-texto");
    alvo.innerHTML = "";
    alvo.style.display = "grid";
    alvo.style.gap = "16px";

    CAMPOS_TEXTO.forEach(function (grupo) {
      var ficha = document.createElement("div");
      ficha.className = "ficha";
      var titulo = document.createElement("div");
      titulo.className = "ficha-titulo";
      titulo.textContent = grupo.titulo;
      ficha.appendChild(titulo);

      grupo.campos.forEach(function (c) {
        var chave = c[0];
        ficha.appendChild(rotuloCampo(c[1], rascunho.textos[chave], c[2], function (v) {
          rascunho.textos[chave] = v;
        }));
      });
      alvo.appendChild(ficha);
    });
  }

  function montarItens(tipo) {
    var alvo = document.getElementById("lista-" + tipo);
    alvo.innerHTML = "";
    alvo.style.display = "grid";
    alvo.style.gap = "16px";

    rascunho[tipo].forEach(function (item, i) {
      var ficha = document.createElement("div");
      ficha.className = "ficha";

      /* Linha com nome, preço e (duração ou símbolo) */
      var linha = document.createElement("div");
      linha.className = "linha";
      linha.appendChild(rotuloCampo("Nome", item.nome, false, function (v) { item.nome = v; }));
      linha.appendChild(rotuloCampo("Preço (R$)", Number(item.preco) > 0 ? item.preco : "", false, function (v) {
        item.preco = Number(v) || 0;
      }));
      if (tipo === "servicos") {
        linha.appendChild(rotuloCampo("Duração", item.duracao, false, function (v) { item.duracao = v; }));
      } else {
        linha.appendChild(rotuloCampo("Símbolo", item.icone, false, function (v) {
          item.icone = v;
          atualizarPrevia();
        }));
      }
      ficha.appendChild(linha);

      /* Capa: só para produtos */
      var previa, imagemPrevia;
      function atualizarPrevia() {
        if (!previa) return;
        previa.innerHTML = "";
        var endereco = (item.capa || "").trim();
        if (endereco) {
          imagemPrevia = document.createElement("img");
          imagemPrevia.src = endereco;
          imagemPrevia.alt = "";
          previa.appendChild(imagemPrevia);
        } else {
          var span = document.createElement("span");
          span.textContent = item.icone || "✦";
          previa.appendChild(span);
        }
      }

      if (tipo === "produtos") {
        var editorCapa = document.createElement("div");
        editorCapa.className = "capa-editor";

        previa = document.createElement("div");
        previa.className = "capa-previa";
        atualizarPrevia();

        var label = rotuloCampo("Capa (endereço da imagem)", item.capa, false, function (v) {
          item.capa = v.trim();
          atualizarPrevia();
        });
        label.querySelector(".campo").placeholder = "capas/nome-do-ebook.jpg";
        var ajuda = document.createElement("span");
        ajuda.className = "dica-campo";
        ajuda.textContent = "Cole o link da imagem ou o caminho do arquivo enviado junto com o site. Vazio mantém o símbolo.";
        label.appendChild(ajuda);

        editorCapa.appendChild(previa);
        editorCapa.appendChild(label);
        ficha.appendChild(editorCapa);
      }

      ficha.appendChild(rotuloCampo("Descrição", item.descricao, true, function (v) { item.descricao = v; }));

      var mensagem = rotuloCampo("Mensagem do WhatsApp", item.mensagem, true, function (v) { item.mensagem = v; });
      mensagem.querySelector(".campo").placeholder = "Deixe vazio para usar a mensagem automática";
      ficha.appendChild(mensagem);

      /* Pé da ficha: ordem e remover */
      var pe = document.createElement("div");
      pe.className = "ficha-pe";

      var ordem = document.createElement("div");
      ordem.className = "ordem";
      var contador = document.createElement("span");
      contador.textContent = (i + 1) + " de " + rascunho[tipo].length;
      var subir = document.createElement("button");
      subir.className = "botao-ordem";
      subir.textContent = "↑";
      subir.title = "Mover para cima";
      subir.disabled = i === 0;
      var descer = document.createElement("button");
      descer.className = "botao-ordem";
      descer.textContent = "↓";
      descer.title = "Mover para baixo";
      descer.disabled = i === rascunho[tipo].length - 1;

      subir.addEventListener("click", function () { mover(tipo, i, -1); });
      descer.addEventListener("click", function () { mover(tipo, i, 1); });

      ordem.appendChild(contador);
      ordem.appendChild(subir);
      ordem.appendChild(descer);

      var remover = document.createElement("button");
      remover.className = "btn btn--pequeno btn--perigo";
      remover.textContent = "Remover";
      remover.addEventListener("click", function () {
        rascunho[tipo].splice(i, 1);
        montarItens(tipo);
        atualizarContagens();
        atualizarStatus();
      });

      pe.appendChild(ordem);
      pe.appendChild(remover);
      ficha.appendChild(pe);

      alvo.appendChild(ficha);
    });
  }

  function mover(tipo, i, delta) {
    var lista = rascunho[tipo];
    var j = i + delta;
    if (j < 0 || j >= lista.length) return;
    var guardado = lista[i];
    lista[i] = lista[j];
    lista[j] = guardado;
    montarItens(tipo);
    atualizarStatus();
  }

  function atualizarContagens() {
    document.getElementById("conta-servicos").textContent = rascunho.servicos.length;
    document.getElementById("conta-produtos").textContent = rascunho.produtos.length;
  }

  function montarPainel() {
    montarTextos();
    montarItens("servicos");
    montarItens("produtos");
    atualizarContagens();
    atualizarStatus();
  }

  /* ======================= 4. Abas ====================================== */
  document.querySelectorAll(".aba").forEach(function (botao) {
    botao.addEventListener("click", function () {
      var aba = botao.getAttribute("data-aba");
      document.querySelectorAll(".aba").forEach(function (b) { b.classList.remove("ativa"); });
      botao.classList.add("ativa");
      ["textos", "servicos", "produtos"].forEach(function (nome) {
        document.getElementById("painel-" + nome).classList.toggle("oculto", nome !== aba);
      });
    });
  });

  /* ======================= 5. Adicionar, salvar, descartar ============== */
  document.querySelectorAll("[data-adicionar]").forEach(function (botao) {
    botao.addEventListener("click", function () {
      var tipo = botao.getAttribute("data-adicionar");
      rascunho[tipo].push(tipo === "servicos"
        ? { nome: "Nova leitura", preco: 0, duracao: "30 min", descricao: "", mensagem: "" }
        : { nome: "Novo e-book", preco: 0, icone: "✦", capa: "", descricao: "", mensagem: "" });
      montarItens(tipo);
      atualizarContagens();
      atualizarStatus();
    });
  });

  function salvar() {
    salvos = Dados.copia(rascunho);
    Dados.salvar(salvos);
    avisar("Salvo");
    document.getElementById("barra-pendente").classList.add("oculto");
  }

  function descartar() {
    rascunho = Dados.copia(salvos);
    montarPainel();
  }

  document.getElementById("botao-salvar").addEventListener("click", salvar);
  document.getElementById("botao-descartar").addEventListener("click", descartar);
  document.querySelector("[data-salvar]").addEventListener("click", salvar);
  document.querySelector("[data-descartar]").addEventListener("click", descartar);

  document.getElementById("botao-restaurar").addEventListener("click", function () {
    if (!confirm("Restaurar todo o conteúdo original? As edições salvas serão perdidas.")) return;
    Dados.limpar();
    salvos = Dados.padrao();
    rascunho = Dados.copia(salvos);
    Dados.salvar(salvos);
    montarPainel();
    avisar("Conteúdo original restaurado");
  });

  /* ======================= 6. Backup =================================== */
  document.getElementById("botao-exportar").addEventListener("click", function () {
    var blob = new Blob([JSON.stringify(salvos, null, 2)], { type: "application/json" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "ester-straatmann-conteudo.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    avisar("Backup baixado");
  });

  document.getElementById("arquivo-backup").addEventListener("change", function (e) {
    var arquivo = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!arquivo) return;
    var leitor = new FileReader();
    leitor.onload = function () {
      try {
        var d = JSON.parse(String(leitor.result));
        var base = Dados.padrao();
        rascunho = {
          textos: Object.assign({}, base.textos, d.textos || {}),
          servicos: Array.isArray(d.servicos) ? d.servicos : base.servicos,
          produtos: Array.isArray(d.produtos) ? d.produtos : base.produtos
        };
        montarPainel();
        avisar("Backup carregado · revise e salve", 3600);
      } catch (err) {
        avisar("Arquivo inválido");
      }
    };
    leitor.readAsText(arquivo);
  });
})();
