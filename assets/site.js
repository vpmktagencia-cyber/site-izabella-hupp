/* Dra. Izabella Hupp · comportamento do site: menu, entradas, recado para o WhatsApp, horário e botão fixo */
(function () {
  var doc = document.documentElement;
  doc.classList.add("js");
  var calmo = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var WA = "https://wa.me/5527996916397?text=";

  /* menu no celular */
  var bt = document.querySelector(".menu-bt"), nav = document.querySelector(".topo nav");
  if (bt && nav) {
    var fecha = function () {
      nav.classList.remove("aberto"); document.body.classList.remove("menu-aberto");
      bt.setAttribute("aria-expanded", "false"); bt.textContent = "Menu"; document.body.style.overflow = "";
    };
    bt.addEventListener("click", function () {
      var aberto = nav.classList.toggle("aberto");
      document.body.classList.toggle("menu-aberto", aberto);
      bt.setAttribute("aria-expanded", aberto ? "true" : "false");
      bt.textContent = aberto ? "Fechar" : "Menu";
      document.body.style.overflow = aberto ? "hidden" : "";
    });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) fecha(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("aberto")) { fecha(); bt.focus(); } });
  }

  /* entradas: título, texto e figura de cada seção, em sequência, uma vez (a primeira tela tem a sua própria entrada no CSS) */
  var itens = document.querySelectorAll("main section:not(.abre) [data-r]");
  if ("IntersectionObserver" in window && !calmo) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    var dobra = window.innerHeight;
    itens.forEach(function (el) { if (el.getBoundingClientRect().top > dobra * 0.9) { el.classList.add("vem"); io.observe(el); } });
  }

  /* recado: o tutor marca o que mudou e a mensagem do WhatsApp sai pronta */
  document.querySelectorAll("[data-recado]").forEach(function (f) {
    var saida = f.querySelector("[data-texto]"), oculto = f.querySelector("input[name=text]"), onde = f.querySelector("[data-onde]");
    function lista(a) { return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " e " + a[a.length - 1]; }
    function monta() {
      var esp = (f.querySelector("[data-esp]:checked") || {}).value || "cão";
      var mud = Array.prototype.map.call(f.querySelectorAll("[data-mudou]:checked"), function (c) { return c.value.charAt(0).toLowerCase() + c.value.slice(1); });
      var lugar = (onde && onde.value || "").trim();
      var t = "Olá, Dra. Izabella. Vim pelo site e gostaria de agendar um atendimento em domicílio para o meu " + esp + ".";
      if (mud.length) t += " O que eu percebi: " + lista(mud) + ".";
      if (lugar) t += " Estamos em " + lugar + ".";
      return t;
    }
    function atualiza() {
      var t = monta();
      saida.textContent = t; oculto.value = t;
      if (!calmo) { saida.classList.add("mexeu"); setTimeout(function () { saida.classList.remove("mexeu"); }, 220); }
    }
    f.addEventListener("change", atualiza);
    if (onde) onde.addEventListener("input", atualiza);
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      window.open(WA + encodeURIComponent(monta()), "_blank", "noopener");
    });
  });

  /* horário: segunda a sexta, das 9h às 18h, no fuso de Brasília */
  function agora() {
    try {
      var p = new Intl.DateTimeFormat("en-US", { timeZone: "America/Sao_Paulo", weekday: "short", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
      var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
      return { d: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(o.weekday), h: (parseInt(o.hour, 10) % 24) + parseInt(o.minute, 10) / 60 };
    } catch (e) { var n = new Date(); return { d: n.getDay(), h: n.getHours() + n.getMinutes() / 60 }; }
  }
  var a = agora(), util = a.d >= 1 && a.d <= 5, txt;
  if (util && a.h >= 9 && a.h < 18) txt = "Agora estou em horário de atendimento, até as 18h.";
  else if (util && a.h < 9) txt = "O atendimento começa hoje às 9h. Pode deixar a sua mensagem.";
  else txt = "O atendimento volta " + (a.d === 5 || a.d === 6 ? "na segunda" : "amanhã") + " às 9h. Pode deixar a sua mensagem.";
  document.querySelectorAll("[data-agora]").forEach(function (el) { el.textContent = txt; });

  /* botão fixo do WhatsApp: some enquanto o botão principal da primeira tela está à vista */
  var fixo = document.querySelector(".wa-fixo"), principal = document.querySelector(".abre .bt");
  if (fixo && principal && "IntersectionObserver" in window) {
    new IntersectionObserver(function (es) { fixo.classList.toggle("some", es[0].isIntersecting); }).observe(principal);
  }
})();
