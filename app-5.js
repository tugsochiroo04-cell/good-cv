"use strict";

/* Good CV — extra screens: example CVs, interview practice, useful phrases, CV check.
   Loaded after app-4.js and before app.js. */

function goHome() { S.screen = "home"; render(); }

function ensureRef() {
  if (!S.ref) {
    S.ref = "GC-" + (1000 + Math.floor(Math.random() * 9000));
    store.set("gc_ref", S.ref);
  }
}

function styleCls() {
  return S.kind === "cv" && S.style ? S.style : "classic";
}

/* CV check: simple rules only, no AI. */
function cvChecksHTML() {
  var d = S.data || {};
  var digits = String(d.phone || "").replace(/\D/g, "");
  var work = lines(d.work).length, study = lines(d.study).length;
  var skills = list(d.skills).length, langs = lines(d.languages).length;
  var rows = [
    [digits.length >= 8, t("chkPhoneOk"), t("chkPhoneTip")],
    [!!String(d.job || "").trim(), t("chkJobOk"), t("chkJobTip")],
    [work + study > 0, t("chkExpOk"), t("chkExpTip")],
    [skills > 0, t("chkSkillsOk"), t("chkSkillsTip")],
    [work + study + skills + langs > 0 && work + study + skills + langs <= 12, t("chkLenOk"), t("chkLenTip")]
  ];
  var h = ['<section class="check"><h2>' + esc(t("checkTitle")) + '</h2><ul>'];
  rows.forEach(function (r) {
    h.push(r[0] ? '<li class="cok">' + esc(r[1]) + '</li>' : '<li class="ctip">' + esc(r[2]) + '</li>');
  });
  h.push('</ul></section>');
  return h.join("");
}

/* A small CV sheet built from an answer set (for the example cards). */
function cvHTMLFrom(lang, d) {
  var r = localDraft("cv", lang, d);
  var contact = [d.phone, d.email, d.city].filter(Boolean).map(esc).join(" · ");
  var h = [];
  h.push('<header class="sheet-head">');
  h.push('<h1>' + esc(d.name) + '</h1>');
  h.push('<p class="sheet-job">' + esc(r.title || d.job) + '</p>');
  if (contact) h.push('<p class="sheet-contact">' + contact + '</p>');
  h.push('</header>');
  if (r.summary) h.push('<p class="sheet-summary">' + esc(r.summary) + '</p>');
  (r.sections || []).forEach(function (sec) {
    var items = (sec.items || []).map(function (x) { return String(x).trim(); }).filter(Boolean);
    if (!sec.heading && !items.length) return;
    h.push('<section>');
    if (sec.heading) h.push('<h2>' + esc(sec.heading) + '</h2>');
    if (items.length) h.push('<ul>' + items.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join("") + '</ul>');
    h.push('</section>');
  });
  return h.join("");
}

/* ---------- example CVs ---------- */
function renderExamples() {
  var samples = (window.GOOD_CV_EXAMPLES || {})[S.lang] || [];
  var h = [];
  h.push('<section class="screen learn">');
  h.push('<h1 class="ready">' + esc(t("exTitle")) + '</h1>');
  h.push('<p class="learn-intro">' + esc(t("exIntro")) + '</p>');
  h.push('<div class="nav"><button type="button" class="btn ghost" id="goBackTop">' + esc(t("back")) + '</button></div>');
  samples.forEach(function (ex, i) {
    h.push('<article class="ex">');
    h.push('<h2 class="ex-title">' + esc(ex.title) + '</h2>');
    h.push('<div class="sheet ex-sheet">' + cvHTMLFrom(S.lang, ex.data) + '</div>');
    h.push('<button type="button" class="btn primary big ex-use" data-ex="' + i + '">' + esc(t("exUse")) + '</button>');
    h.push('</article>');
  });
  h.push('<div class="nav"><button type="button" class="btn ghost" id="goBack">' + esc(t("back")) + '</button></div>');
  h.push('</section>');
  app.innerHTML = h.join("");
  document.getElementById("goBackTop").addEventListener("click", goHome);
  document.getElementById("goBack").addEventListener("click", goHome);
  Array.prototype.forEach.call(app.querySelectorAll("[data-ex]"), function (b) {
    b.addEventListener("click", function () {
      var ex = samples[Number(b.getAttribute("data-ex"))];
      if (!ex) return;
      S.kind = "cv";
      S.data = JSON.parse(JSON.stringify(ex.data));
      S.result = localDraft("cv", S.lang, S.data);
      S.notice = null;
      S.style = "classic";
      S.step = 0;
      ensureRef();
      saveDraft();
      S.screen = "result";
      render();
    });
  });
}

/* ---------- interview practice ---------- */
function renderInterview() {
  var data = (window.GOOD_CV_INTERVIEW || {})[S.lang] || [];
  if (!data.length) { goHome(); return; }
  if (typeof S.ivIdx !== "number" || S.ivIdx < 0 || S.ivIdx >= data.length) S.ivIdx = 0;
  var i = S.ivIdx, item = data[i], last = i === data.length - 1;
  var h = [];
  h.push('<section class="screen learn">');
  h.push('<h1 class="ready">' + esc(t("ivTitle")) + '</h1>');
  h.push('<p class="learn-intro">' + esc(t("ivIntro")) + '</p>');
  h.push('<p class="learn-count">' + esc(t("stepOf", { i: i + 1, n: data.length })) + '</p>');
  h.push('<div class="qa">');
  h.push('<p class="qa-lbl">' + esc(t("qLabel")) + '</p>');
  h.push('<p class="qa-q">' + esc(item.q) + '</p>');
  h.push('<p class="qa-lbl">' + esc(t("aLabel")) + '</p>');
  h.push('<p class="qa-a">' + esc(item.a) + '</p>');
  h.push('</div>');
  h.push('<div class="nav">');
  h.push('<button type="button" class="btn ghost" id="ivPrev"' + (i === 0 ? ' disabled' : '') + '>' + esc(t("prev")) + '</button>');
  h.push('<button type="button" class="btn primary" id="ivNext">' + esc(last ? t("finish") : t("next")) + '</button>');
  h.push('</div>');
  h.push('<div class="nav"><button type="button" class="btn ghost" id="goBack">' + esc(t("back")) + '</button></div>');
  h.push('</section>');
  app.innerHTML = h.join("");
  document.getElementById("ivPrev").addEventListener("click", function () {
    if (S.ivIdx > 0) { S.ivIdx--; render(); }
  });
  document.getElementById("ivNext").addEventListener("click", function () {
    if (last) { S.ivIdx = 0; S.screen = "home"; }
    else S.ivIdx++;
    render();
  });
  document.getElementById("goBack").addEventListener("click", function () { S.ivIdx = 0; goHome(); });
}

/* ---------- useful phrases ---------- */
function renderPhrases() {
  var listArr = window.GOOD_CV_PHRASES || [];
  var h = [];
  h.push('<section class="screen learn">');
  h.push('<h1 class="ready">' + esc(t("phTitle")) + '</h1>');
  h.push('<p class="learn-intro">' + esc(t("phIntro")) + '</p>');
  h.push('<div class="nav"><button type="button" class="btn ghost" id="goBackTop">' + esc(t("back")) + '</button></div>');
  h.push('<ul class="phrases">');
  listArr.forEach(function (p) {
    var main = S.lang === "en" ? p.en : p.mn;
    var other = S.lang === "en" ? p.mn : p.en;
    h.push('<li class="phrase"><p class="phrase-main">' + esc(main) + '</p><p class="phrase-other">' + esc(other) + '</p><button type="button" class="mini phrase-copy" data-copy="' + esc(main) + '">' + esc(t("copy")) + '</button></li>');
  });
  h.push('</ul>');
  h.push('<div class="nav"><button type="button" class="btn ghost" id="goBack">' + esc(t("back")) + '</button></div>');
  h.push('</section>');
  app.innerHTML = h.join("");
  document.getElementById("goBackTop").addEventListener("click", goHome);
  document.getElementById("goBack").addEventListener("click", goHome);
  Array.prototype.forEach.call(app.querySelectorAll("[data-copy]"), function (b) {
    b.addEventListener("click", function () { copyText(b.getAttribute("data-copy"), b); });
  });
}
