/* ==========================================================================
   cenario.js — monta o fundo cósmico (fumaças, brilhos, lua, estrelas,
   molduras, roda astrológica) e as cartas arrastáveis.
   Expõe window.Cenario. Usado pelas duas páginas.
   ========================================================================== */
(function (global) {
  "use strict";

  function criar(tag, classe, estilo) {
    var el = document.createElement(tag);
    if (classe) el.className = classe;
    if (estilo) el.setAttribute("style", estilo);
    return el;
  }

  /* Camadas de fumaça da página pública -----------------------------------
     cor: violeta | magenta   ·   filtro: quente | fria
     anim: swirl | poeira     ·   dur em segundos
  ------------------------------------------------------------------------ */
  var FUMACAS_SITE = [
    { pos: "left: -14%; top: -6%;",   tam: "width: 44%; height: 25%;", cor: "violeta", filtro: "quente", op: .55, anim: "swirl",  dur: 46 },
    { pos: "right: -14%; top: -8%;",  tam: "width: 42%; height: 25%;", cor: "magenta", filtro: "fria",   op: .42, anim: "poeira", dur: 56 },
    { pos: "left: -16%; top: 14%;",   tam: "width: 39%; height: 21%;", cor: "violeta", filtro: "fria",   op: .42, anim: "swirl",  dur: 56, reverso: true },
    { pos: "right: -16%; top: 20%;",  tam: "width: 41%; height: 23%;", cor: "magenta", filtro: "quente", op: .55, anim: "poeira", dur: 64 },
    { pos: "left: -16%; top: 36%;",   tam: "width: 37%; height: 21%;", cor: "violeta", filtro: "fria",   op: .42, anim: "swirl",  dur: 66 },
    { pos: "right: -14%; top: 44%;",  tam: "width: 39%; height: 21%;", cor: "magenta", filtro: "quente", op: .55, anim: "poeira", dur: 72 },
    { pos: "left: -14%; top: 58%;",   tam: "width: 39%; height: 21%;", cor: "violeta", filtro: "quente", op: .55, anim: "swirl",  dur: 76, reverso: true },
    { pos: "right: -16%; top: 66%;",  tam: "width: 37%; height: 21%;", cor: "magenta", filtro: "fria",   op: .42, anim: "poeira", dur: 80 },
    { pos: "left: -12%; bottom: -6%;",tam: "width: 41%; height: 23%;", cor: "violeta", filtro: "fria",   op: .42, anim: "swirl",  dur: 86 },
    { pos: "right: -12%; bottom: -8%;",tam:"width: 39%; height: 23%;", cor: "magenta", filtro: "quente", op: .55, anim: "poeira", dur: 88 }
  ];

  /* Manchas de luz coloridas (sem imagem, só gradiente) */
  var BRILHOS_SITE = [
    "left: -14%; top: 6%; width: 44%; height: 24%; background: radial-gradient(50% 50% at 50% 50%, rgba(138,42,255,.22) 0%, rgba(138,42,255,0) 72%); filter: blur(38px);",
    "right: -14%; top: 4%; width: 42%; height: 24%; background: radial-gradient(50% 50% at 50% 50%, rgba(255,42,214,.2) 0%, rgba(224,32,176,0) 72%); filter: blur(38px);",
    "left: -12%; top: 46%; width: 40%; height: 22%; background: radial-gradient(50% 50% at 50% 50%, rgba(160,60,255,.16) 0%, rgba(160,60,255,0) 74%); filter: blur(40px);",
    "right: -12%; top: 60%; width: 40%; height: 22%; background: radial-gradient(50% 50% at 50% 50%, rgba(178,255,42,.14) 0%, rgba(150,220,30,0) 74%); filter: blur(40px);",
    "left: 20%; bottom: -6%; width: 60%; height: 20%; background: radial-gradient(50% 50% at 50% 50%, rgba(160,60,255,.2) 0%, rgba(160,60,255,0) 74%); filter: blur(42px);",
    "left: -22%; top: 44%; width: 80%; height: 45%; background: radial-gradient(50% 50% at 50% 50%, rgba(160,224,32,.28) 0%, rgba(160,224,32,0) 70%); filter: blur(26px); animation: haze 26s ease-in-out infinite;",
    "right: -26%; top: 52%; width: 85%; height: 50%; background: radial-gradient(50% 50% at 50% 50%, rgba(224,32,176,.34) 0%, rgba(224,32,176,0) 70%); filter: blur(28px); animation: haze 34s ease-in-out infinite reverse;",
    "left: 50%; bottom: -14%; width: 130%; height: 46%; transform: translateX(-50%); background: radial-gradient(50% 50% at 50% 50%, rgba(123,33,232,.4) 0%, rgba(123,33,232,0) 70%); filter: blur(30px);",
    "right: -10%; bottom: 6%; width: 55%; height: 30%; background: radial-gradient(50% 50% at 50% 50%, rgba(160,224,32,.22) 0%, rgba(160,224,32,0) 70%); filter: blur(24px);",
    "left: -12%; bottom: 22%; width: 50%; height: 26%; background: radial-gradient(50% 50% at 50% 50%, rgba(224,32,176,.24) 0%, rgba(224,32,176,0) 70%); filter: blur(22px);"
  ];

  /* Naipes grandes, faíscas e pontinhos ---------------------------------- */
  var NAIPES_SOLTOS = [
    { txt: "♣", est: "left: 1.5%; top: 44%; font-size: clamp(28px, 3.6vw, 46px); color: rgba(216,183,106,.8);" },
    { txt: "♥", est: "right: 1.5%; top: 46%; font-size: clamp(26px, 3.4vw, 44px); color: rgba(255,63,190,.85); text-shadow: 0 0 20px rgba(255,63,190,.4);" },
    { txt: "♦", est: "left: 1.5%; top: 58%; font-size: clamp(20px, 2.6vw, 32px); color: rgba(216,183,106,.7);" },
    { txt: "♠", est: "right: 1.5%; top: 60%; font-size: clamp(20px, 2.6vw, 32px); color: rgba(216,183,106,.7);" }
  ];

  var FAISCAS = [
    { txt: "✦", est: "left: 12%; top: 38%; font-size: clamp(22px, 3vw, 34px); color: rgba(216,183,106,.5); animation-duration: 9s;" },
    { txt: "✧", est: "right: 13%; top: 46%; font-size: clamp(18px, 2.4vw, 28px); color: rgba(228,160,190,.55); animation-duration: 11s;" },
    { txt: "✦", est: "left: 50%; top: 64%; transform: translateX(-50%); font-size: clamp(20px, 2.6vw, 30px); color: rgba(216,183,106,.35); animation-duration: 13s;" },
    { txt: "✧", est: "left: 22%; bottom: 6%; font-size: clamp(18px, 2.4vw, 26px); color: rgba(200,230,120,.45); animation-duration: 10s;" }
  ];

  var PONTOS = [
    "left: 8%; top: 14%; width: 3px; height: 3px; box-shadow: 0 0 8px 2px rgba(246,231,188,.6); animation-duration: 5s;",
    "left: 22%; top: 7%; width: 2px; height: 2px; animation-duration: 7s;",
    "left: 79%; top: 10%; width: 2px; height: 2px; background: #FFE8F1; animation-duration: 6s;",
    "left: 91%; top: 33%; width: 3px; height: 3px; box-shadow: 0 0 8px 2px rgba(246,231,188,.45); animation-duration: 8s;",
    "left: 6%; top: 45%; width: 2px; height: 2px; animation-duration: 9s;",
    "left: 16%; top: 72%; width: 3px; height: 3px; background: #E4A0BE; box-shadow: 0 0 8px 2px rgba(228,160,190,.4); animation-duration: 7.5s;",
    "left: 87%; top: 66%; width: 2px; height: 2px; animation-duration: 6.5s;",
    "left: 70%; top: 88%; width: 3px; height: 3px; box-shadow: 0 0 8px 2px rgba(246,231,188,.4); animation-duration: 10s;",
    "left: 30%; top: 93%; width: 2px; height: 2px; animation-duration: 8.5s;"
  ];

  /* Cartas: posição, inclinação e cor do brilho -------------------------- */
  var CARTAS = [
    { id: "a", lado: "left",  rot: -15, vert: "top: 5%;",     sombra: "rgba(138,42,255,.32)" },
    { id: "b", lado: "right", rot: 13,  vert: "top: 8%;",     sombra: "rgba(255,42,214,.34)" },
    { id: "c", lado: "left",  rot: 10,  vert: "top: 26%;",    sombra: "rgba(178,255,42,.26)" },
    { id: "d", lado: "right", rot: -12, vert: "top: 33%;",    sombra: "rgba(138,42,255,.3)" },
    { id: "e", lado: "left",  rot: -18, vert: "top: 48%;",    sombra: "rgba(255,42,214,.28)" },
    { id: "f", lado: "right", rot: 16,  vert: "top: 56%;",    sombra: "rgba(178,255,42,.24)" },
    { id: "g", lado: "left",  rot: 20,  vert: "bottom: 12%;", sombra: "rgba(138,42,255,.28)" },
    { id: "h", lado: "right", rot: -16, vert: "bottom: 4%;",  sombra: "rgba(255,42,214,.28)" }
  ];

  var NAIPES = ["♣", "♥", "♦", "♠"];
  var NAIPES_INICIAIS = ["♣", "♥", "♦", "♠", "♥", "♠", "♦", "♣"];

  function corDoNaipe(n) { return (n === "♥" || n === "♦") ? "#FF3FBE" : "#E8CE8E"; }

  function fumaca(f) {
    var estilo = f.pos + " " + f.tam + " opacity: " + f.op + ";" +
      " animation: " + f.anim + " " + f.dur + "s ease-in-out infinite" + (f.reverso ? " reverse" : "") + ";";
    return criar("div", "fumaca fumaca--" + f.cor + " fumaca--" + f.filtro, estilo);
  }

  /* ----------------------------------------------------------------------
     Fundo da página pública
     ---------------------------------------------------------------------- */
  function montarSite(alvo) {
    var cenario = criar("div", "cenario");
    cenario.setAttribute("aria-hidden", "true");

    FUMACAS_SITE.forEach(function (f) { cenario.appendChild(fumaca(f)); });
    BRILHOS_SITE.forEach(function (est) { cenario.appendChild(criar("div", "brilho", est)); });

    cenario.appendChild(criar("div", "lua"));
    cenario.appendChild(criar("div", "lua-halo"));
    cenario.appendChild(criar("div", "estrelas"));
    cenario.appendChild(criar("div", "estrelas estrelas--lenta"));

    ["se", "sd", "ie", "id"].forEach(function (c) {
      cenario.appendChild(criar("div", "canto canto--" + c));
    });

    montarCartas(cenario);

    NAIPES_SOLTOS.forEach(function (n) {
      var el = criar("div", "naipe-solto", n.est);
      el.textContent = n.txt;
      cenario.appendChild(el);
    });
    FAISCAS.forEach(function (n) {
      var el = criar("div", "faisca", n.est);
      el.textContent = n.txt;
      cenario.appendChild(el);
    });
    PONTOS.forEach(function (est) { cenario.appendChild(criar("div", "ponto", est)); });

    cenario.appendChild(criar("div", "roda"));
    var centro = criar("div", "roda-centro");
    centro.appendChild(criar("div"));
    cenario.appendChild(centro);

    alvo.appendChild(cenario);
    return cenario;
  }

  /* ----------------------------------------------------------------------
     Cartas arrastáveis: arrastar move, clique vira
     ---------------------------------------------------------------------- */
  function montarCartas(cenario) {
    CARTAS.forEach(function (c, i) {
      var naipe = NAIPES_INICIAIS[i];
      var posicao = c.lado + ": clamp(-70px, calc(50% - 630px), 24px);";
      var carta = criar("div", "carta", "--r: " + c.rot + "deg; " + posicao + " " + c.vert + " transform: translate(0px, 0px);");
      carta.setAttribute("data-carta", c.id);

      var face = criar("div", "carta-face", "box-shadow: 0 0 44px " + c.sombra + ";");
      face.setAttribute("role", "button");
      face.setAttribute("tabindex", "0");
      face.setAttribute("title", "Arraste ou clique para virar");

      face.appendChild(criar("div", "carta-moldura"));
      var letra = criar("div", "carta-letra");
      letra.textContent = "A";
      face.appendChild(letra);

      var simbolo = criar("div", "carta-naipe carta-naipe--" + (c.lado === "left" ? "dir" : "esq"),
        "color: " + corDoNaipe(naipe) + ";");
      simbolo.textContent = naipe;
      face.appendChild(simbolo);

      carta.appendChild(face);
      cenario.appendChild(carta);

      var estado = { x: 0, y: 0, girando: false, naipe: naipe };

      function virar() {
        if (estado.girando) return;
        estado.girando = true;
        face.classList.remove("girando");
        void face.offsetWidth;            // reinicia a animação
        face.classList.add("girando");
        setTimeout(function () {
          var outros = NAIPES.filter(function (n) { return n !== estado.naipe; });
          estado.naipe = outros[Math.floor(Math.random() * outros.length)];
          simbolo.textContent = estado.naipe;
          simbolo.style.color = corDoNaipe(estado.naipe);
        }, 560);
        setTimeout(function () {
          estado.girando = false;
          face.classList.remove("girando");
        }, 1150);
      }

      face.addEventListener("pointerdown", function (e) {
        var inicio = { px: e.clientX, py: e.clientY, x: estado.x, y: estado.y };
        var moveu = false;
        if (face.setPointerCapture) { try { face.setPointerCapture(e.pointerId); } catch (err) {} }
        face.style.cursor = "grabbing";

        function mover(ev) {
          var dx = ev.clientX - inicio.px;
          var dy = ev.clientY - inicio.py;
          if (Math.abs(dx) > 4 || Math.abs(dy) > 4) moveu = true;
          estado.x = inicio.x + dx;
          estado.y = inicio.y + dy;
          carta.style.transform = "translate(" + estado.x + "px, " + estado.y + "px)";
        }
        function soltar() {
          window.removeEventListener("pointermove", mover);
          window.removeEventListener("pointerup", soltar);
          face.style.cursor = "grab";
          if (!moveu) virar();
        }
        window.addEventListener("pointermove", mover);
        window.addEventListener("pointerup", soltar);
      });

      face.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); virar(); }
      });
    });
  }

  /* ----------------------------------------------------------------------
     Fundo da tela de acesso (mais discreto, sem cartas)
     ---------------------------------------------------------------------- */
  function montarLogin(alvo) {
    var cenario = criar("div", "cenario");
    cenario.setAttribute("aria-hidden", "true");

    [
      { pos: "left: -16%; top: -8%;",  tam: "width: 46%; height: 34%;", cor: "violeta", filtro: "quente", op: .55, anim: "swirl",  dur: 46 },
      { pos: "right: -16%; top: -6%;", tam: "width: 44%; height: 32%;", cor: "magenta", filtro: "quente", op: .45, anim: "poeira", dur: 56 },
      { pos: "left: -18%; top: 46%;",  tam: "width: 44%; height: 32%;", cor: "violeta", filtro: "fria",   op: .42, anim: "swirl",  dur: 66, reverso: true },
      { pos: "right: -18%; top: 58%;", tam: "width: 46%; height: 34%;", cor: "magenta", filtro: "quente", op: .5,  anim: "poeira", dur: 72 }
    ].forEach(function (f) { cenario.appendChild(fumaca(f)); });

    [
      "left: -14%; top: 4%; width: 44%; height: 26%; background: radial-gradient(50% 50% at 50% 50%, rgba(138,42,255,.22) 0%, rgba(138,42,255,0) 72%); filter: blur(38px);",
      "right: -14%; top: 6%; width: 42%; height: 26%; background: radial-gradient(50% 50% at 50% 50%, rgba(255,42,214,.2) 0%, rgba(224,32,176,0) 72%); filter: blur(38px);",
      "right: -12%; bottom: 4%; width: 46%; height: 28%; background: radial-gradient(50% 50% at 50% 50%, rgba(178,255,42,.14) 0%, rgba(150,220,30,0) 74%); filter: blur(40px);",
      "left: 50%; bottom: -16%; width: 120%; height: 46%; transform: translateX(-50%); background: radial-gradient(50% 50% at 50% 50%, rgba(123,33,232,.34) 0%, rgba(123,33,232,0) 70%); filter: blur(32px);"
    ].forEach(function (est) { cenario.appendChild(criar("div", "brilho", est)); });

    cenario.appendChild(criar("div", "estrelas", "height: 100%;"));
    ["se", "sd", "ie", "id"].forEach(function (c) {
      cenario.appendChild(criar("div", "canto canto--" + c, "width: clamp(50px, 8vw, 100px);"));
    });

    alvo.appendChild(cenario);
    return cenario;
  }

  /* ----------------------------------------------------------------------
     Fundo do painel (fixo, atrás do conteúdo que rola)
     ---------------------------------------------------------------------- */
  function montarPainel(alvo) {
    var cenario = criar("div", "cenario cenario--fixo");
    cenario.setAttribute("aria-hidden", "true");

    [
      { pos: "left: -18%; top: -12%;", tam: "width: 52%; height: 40%;", cor: "violeta", filtro: "quente", op: .38, anim: "swirl",  dur: 58 },
      { pos: "right: -20%; top: 22%;", tam: "width: 52%; height: 40%;", cor: "magenta", filtro: "quente", op: .3,  anim: "poeira", dur: 72 }
    ].forEach(function (f) { cenario.appendChild(fumaca(f)); });

    [
      "left: -14%; bottom: -10%; width: 50%; height: 36%; background: radial-gradient(50% 50% at 50% 50%, rgba(160,224,32,.12) 0%, rgba(160,224,32,0) 72%); filter: blur(44px);",
      "left: 50%; top: -12%; width: 90%; height: 40%; transform: translateX(-50%); background: radial-gradient(50% 50% at 50% 50%, rgba(160,60,255,.24) 0%, rgba(160,60,255,0) 72%); filter: blur(46px);"
    ].forEach(function (est) { cenario.appendChild(criar("div", "brilho", est)); });

    cenario.appendChild(criar("div", "estrelas", "height: 100%; opacity: .55;"));

    alvo.appendChild(cenario);
    return cenario;
  }

  global.Cenario = {
    montarSite: montarSite,
    montarLogin: montarLogin,
    montarPainel: montarPainel
  };
})(window);
