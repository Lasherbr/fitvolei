/* =========================================================
   Fit Vôlei de Praia — interações da página
   A configuração fica em assets/js/config.js
   ========================================================= */
(function () {
  "use strict";

  var cfg = window.FIT_VOLEI || {};
  var waNumero = String(cfg.whatsapp || "").replace(/\D/g, "");

  /* ---------- WhatsApp ---------- */
  function linkWhatsApp(mensagem) {
    var base = waNumero ? "https://wa.me/" + waNumero : "https://wa.me/";
    return mensagem ? base + "?text=" + encodeURIComponent(mensagem) : base;
  }

  document.querySelectorAll("[data-wa], [data-wa-plain]").forEach(function (el) {
    el.href = linkWhatsApp(el.getAttribute("data-wa-msg"));
    el.target = "_blank";
    el.rel = "noopener";
    // Links marcados como "plain" exibem o telefone como texto (rodapé).
    if (el.hasAttribute("data-wa-plain") && !el.textContent.trim()) {
      el.textContent = cfg.telefoneExibicao || "WhatsApp";
    }
  });

  /* ---------- Instagram ---------- */
  document.querySelectorAll("[data-instagram]").forEach(function (el) {
    el.href = "https://instagram.com/" + (cfg.instagram || "");
    if (!el.textContent.trim()) el.textContent = "@" + (cfg.instagram || "");
  });

  /* ---------- Endereço ---------- */
  if (cfg.endereco) {
    document.querySelectorAll("[data-address]").forEach(function (el) {
      el.textContent = cfg.endereco;
    });
  }

  /* ---------- Google Maps ---------- */
  var busca = cfg.mapaBusca || cfg.endereco || "";
  document.querySelectorAll("[data-maps]").forEach(function (el) {
    el.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(busca);
  });

  var caixaMapa = document.querySelector("[data-map-embed]");
  if (caixaMapa) {
    var iframe = caixaMapa.querySelector("iframe");
    if (busca && iframe) {
      iframe.src = "https://www.google.com/maps?q=" + encodeURIComponent(busca) + "&output=embed";
    } else {
      caixaMapa.classList.add("map--empty");
    }
  }

  /* ---------- Ano no rodapé ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- Header sólido ao rolar ---------- */
  var header = document.getElementById("header");
  var nav = document.getElementById("nav");
  var toggle = document.getElementById("navToggle");

  function atualizarHeader() {
    var solido = window.scrollY > 40 || (nav && nav.classList.contains("is-open"));
    header.classList.toggle("header--solid", solido);
  }
  window.addEventListener("scroll", atualizarHeader, { passive: true });
  atualizarHeader();

  /* ---------- Menu mobile ---------- */
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var aberto = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(aberto));
      toggle.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
      atualizarHeader();
    });

    nav.addEventListener("click", function (e) {
      if (e.target.closest("a") && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        atualizarHeader();
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
        atualizarHeader();
      }
    });
  }

  /* ---------- Fotos ainda não enviadas viram placeholder ---------- */
  document.querySelectorAll(".photo img").forEach(function (img) {
    function marcar() { img.closest(".photo").classList.add("photo--empty"); }
    img.addEventListener("error", marcar);
    if (img.complete && img.naturalWidth === 0) marcar();
  });

  /* ---------- Animações de entrada ---------- */
  var alvos = document.querySelectorAll(".reveal");
  var semMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (semMovimento || !("IntersectionObserver" in window)) {
    alvos.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada, i) {
        if (!entrada.isIntersecting) return;
        var el = entrada.target;
        el.style.transitionDelay = Math.min(i * 70, 280) + "ms";
        el.classList.add("is-visible");
        observador.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -60px 0px" });

    alvos.forEach(function (el) { observador.observe(el); });
  }

  /* ---------- Contadores da faixa de números ---------- */
  var contadores = document.querySelectorAll("[data-count]");
  if (contadores.length && !semMovimento && "IntersectionObserver" in window) {
    var obsNum = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        if (!entrada.isIntersecting) return;
        var el = entrada.target;
        var alvo = parseInt(el.getAttribute("data-count"), 10) || 0;
        var inicio = null;
        var duracao = 1200;

        function passo(tempo) {
          if (inicio === null) inicio = tempo;
          var p = Math.min((tempo - inicio) / duracao, 1);
          // easing suave no final
          var valor = Math.round(alvo * (1 - Math.pow(1 - p, 3)));
          el.textContent = valor;
          if (p < 1) requestAnimationFrame(passo);
        }
        requestAnimationFrame(passo);
        obsNum.unobserve(el);
      });
    }, { threshold: 0.5 });

    contadores.forEach(function (el) { obsNum.observe(el); });
  }
})();
