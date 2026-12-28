"use strict";

  /* ---------- state ---------- */
  var S = {
    lang: store.get("gc_lang", "mn") === "en" ? "en" : "mn",
    screen: "home",
    kind: null,
    step: 0,
    data: {},
    result: null,
    notice: null,
    ref: store.get("gc_ref", null),
    payInput: "",
    busy: false,
    tipIdx: Math.floor(Math.random() * TIPS[store.get("gc_lang", "mn") === "en" ? "en" : "mn"].tips.length)
  };

  var app = document.getElementById("app");

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function t(key, vars) {
    var s = T[S.lang][key] || key;
    if (vars) Object.keys(vars).forEach(function (k) { s = s.replace("{" + k + "}", vars[k]); });
    return s;
  }
  function norm(s) { return String(s == null ? "" : s).trim().toUpperCase(); }
  function byKey(k) { return k === "en" ? "en" : "mn"; }
  function pick(o) { return typeof o === "string" ? o : (o && o[S.lang]) || ""; }
  function lines(s) {
    return String(s || "").split(/\n+/).map(function (x) { return x.trim().replace(/^[-•*]\s*/, ""); }).filter(Boolean);
  }
  function list(s) {
    return String(s || "").split(/[\n,;]+/).map(function (x) { return x.trim(); }).filter(Boolean);
  }

  /* ---------- paid codes ---------- */
  function paidList() {
    return (CFG.paidCodes || []).map(norm).filter(Boolean);
  }
  function unlockedList() {
    try { return JSON.parse(store.get("gc_unlocked", "[]")) || []; } catch (e) { return []; }
  }
  function isPaid(code) {
    var c = norm(code);
    if (!c) return false;
    return paidList().indexOf(c) !== -1 || unlockedList().indexOf(c) !== -1;
  }
  function unlock(code) {
    var c = norm(code);
    if (!c) return;
    var listArr = unlockedList();
    if (listArr.indexOf(c) === -1) listArr.push(c);
    store.set("gc_unlocked", JSON.stringify(listArr));
  }

  /* ---------- idea loop: one CV tip at a time, plain text swap ---------- */
  var ideaTimer = null, ideaPaused = false;

  function tipAt(i) {
    var arr = TIPS[S.lang].tips;
    return arr[((i % arr.length) + arr.length) % arr.length];
  }
  function tipLbl(it) {
    return t("tipLabel") + " · " + (TIPS[S.lang].cats[it.c] || "");
  }
  function ideaCardHTML(idx) {
    var it = tipAt(idx);
    return '<aside class="idea" aria-label="' + esc(t("tipLabel")) + '">' +
      '<p class="idea-lbl" id="ideaLbl">' + esc(tipLbl(it)) + '</p>' +
      '<p class="idea-text" id="ideaText">' + esc(it.t) + '</p>' +
      '</aside>';
  }
  function setTipEls(idx) {
    var it = tipAt(idx);
    S.tipIdx = idx;
    var el = document.getElementById("ideaText");
    var lb = document.getElementById("ideaLbl");
    if (el) el.textContent = it.t;
    if (lb) lb.textContent = tipLbl(it);
  }
  function nextTipIdx() {
    var n = TIPS[S.lang].tips.length;
    var i = Math.floor(Math.random() * n);
    if (i === S.tipIdx) i = (i + 1) % n;
    return i;
  }
  function stopIdeaLoop() {
    if (ideaTimer) { clearInterval(ideaTimer); ideaTimer = null; }
  }
  function startIdeaLoop() {
    stopIdeaLoop();
    ideaTimer = setInterval(function () {
      if (ideaPaused || document.hidden || S.screen !== "home") return;
      var el = document.getElementById("ideaText");
      if (!el) return;
      var next = nextTipIdx();
      var soft = !window.matchMedia || !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!soft) { setTipEls(next); return; }
      var lb = document.getElementById("ideaLbl");
      el.classList.add("fade");
      if (lb) lb.classList.add("fade");
      setTimeout(function () {
        var el2 = document.getElementById("ideaText");
        if (!el2) return;
        setTipEls(next);
        el2.classList.remove("fade");
        var lb2 = document.getElementById("ideaLbl");
        if (lb2) lb2.classList.remove("fade");
      }, 320);
    }, 4500);
  }
  function makeAnother() {
    stopIdeaLoop();
    S.kind = null;
    S.step = 0;
    S.data = {};
    S.result = null;
    S.notice = null;
    S.payInput = "";
    S.ref = null;
    store.set("gc_ref", "");
    S.tipIdx = nextTipIdx();
    S.screen = "home";
    render();
  }

  /* ---------- home ---------- */
  function renderHome() {
    var h = [];
    h.push('<section class="screen home">');
    h.push('<p class="kicker">Good CV</p>');
    h.push('<h1 class="hero">' + esc(t("tagline")) + '</h1>');
    h.push('<p class="home-note">' + esc(t("freeNote")) + '</p>');
    h.push('<div class="choices">');
    h.push('<button type="button" class="choice" data-kind="cv"><span class="choice-ico" aria-hidden="true">📄</span><span class="choice-txt"><b>' + esc(t("cv")) + '</b><small>' + esc(t("cvDesc")) + '</small></span><span class="choice-go" aria-hidden="true">→</span></button>');
    h.push('<button type="button" class="choice" data-kind="letter"><span class="choice-ico" aria-hidden="true">✉️</span><span class="choice-txt"><b>' + esc(t("letter")) + '</b><small>' + esc(t("letterDesc")) + '</small></span><span class="choice-go" aria-hidden="true">→</span></button>');
    h.push('</div>');
    h.push('<ul class="points">');
    T[S.lang].points.forEach(function (p) { h.push('<li>' + esc(p) + '</li>'); });
    h.push('</ul>');
    h.push(ideaCardHTML(S.tipIdx));
    h.push('<div class="nav ideas-nav"><button type="button" class="btn ghost" id="ideasBtn">' + esc(t("ideasBtn", { n: TIPS[S.lang].tips.length })) + '</button></div>');
    h.push('</section>');
    app.innerHTML = h.join("");
    startIdeaLoop();

    Array.prototype.forEach.call(app.querySelectorAll(".choice"), function (b) {
      b.addEventListener("click", function () {
        S.kind = b.getAttribute("data-kind");
        S.step = 0;
        S.screen = "step";
        render();
      });
    });
    document.getElementById("ideasBtn").addEventListener("click", function () {
      S.screen = "ideas";
      render();
    });
  }

  /* ---------- all ideas, one clean page ---------- */
  function renderIdeas() {
    var tips = TIPS[S.lang].tips;
    var cats = TIPS[S.lang].cats;
    var order = ["cv", "letter", "interview", "search", "conf"];
    var h = [];
    h.push('<section class="screen ideas">');
    h.push('<h1 class="ready">' + esc(t("ideasTitle")) + '</h1>');
    h.push('<p class="ideas-intro">' + esc(t("ideasIntro")) + '</p>');
    h.push('<div class="nav"><button type="button" class="btn ghost" id="ideasBack">' + esc(t("back")) + '</button></div>');
    order.forEach(function (c) {
      var items = tips.filter(function (it) { return it.c === c; });
      if (!items.length) return;
      h.push('<h2 class="ideas-cat">' + esc(cats[c] || c) + '</h2>');
      h.push('<ol class="ideas-list">');
      items.forEach(function (it) { h.push('<li>' + esc(it.t) + '</li>'); });
      h.push('</ol>');
    });
    h.push('<div class="nav"><button type="button" class="btn ghost" id="ideasBack2">' + esc(t("back")) + '</button></div>');
    h.push('</section>');
    app.innerHTML = h.join("");
    document.getElementById("ideasBack").addEventListener("click", function () { S.screen = "home"; render(); });
    document.getElementById("ideasBack2").addEventListener("click", function () { S.screen = "home"; render(); });
  }
