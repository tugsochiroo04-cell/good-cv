"use strict";

  /* ---------- one question per step ---------- */
  function renderStep() {
    var st = STEPS[S.step];
    var last = S.step === STEPS.length - 1;
    var val = S.data[st.key] || "";
    var bars = "";
    for (var i = 0; i < STEPS.length; i++) bars += '<i class="' + (i <= S.step ? "on" : "") + '"></i>';

    var field;
    if (st.type === "textarea") {
      field = '<textarea id="field" class="field" rows="5" placeholder="' + esc(pick(st.ph)) + '">' + esc(val) + '</textarea>';
    } else {
      field = '<input id="field" class="field" type="' + esc(st.type) + '" ' +
        (st.auto ? 'autocomplete="' + esc(st.auto) + '" ' : 'autocomplete="off" ') +
        (st.im ? 'inputmode="' + esc(st.im) + '" ' : '') +
        'placeholder="' + esc(pick(st.ph)) + '" value="' + esc(val) + '">';
    }

    var h = [];
    h.push('<section class="screen step">');
    h.push('<div class="progress" aria-hidden="true">' + bars + '</div>');
    h.push('<p class="stepcount">' + esc(t("stepOf", { i: S.step + 1, n: STEPS.length })) + '</p>');
    h.push('<form id="stepForm" novalidate>');
    h.push('<label class="q" for="field">' + esc(pick(st.q)) + '</label>');
    h.push('<p class="hint">' + esc(pick(st.h)) + '</p>');
    h.push(field);
    h.push('<p class="err" id="err" role="alert"></p>');
    h.push('<div class="nav">');
    h.push('<button type="button" class="btn ghost" id="backBtn">' + esc(t("back")) + '</button>');
    h.push('<button type="submit" class="btn primary" id="nextBtn">' + esc(last ? (S.kind === "cv" ? t("makeCv") : t("makeLetter")) : t("next")) + '</button>');
    h.push('</div>');
    if (!st.req) h.push('<button type="button" class="linkbtn" id="skipBtn">' + esc(t("skip")) + '</button>');
    h.push('</form></section>');
    app.innerHTML = h.join("");

    var fieldEl = document.getElementById("field");
    if (fieldEl && !("ontouchstart" in window) && window.innerWidth > 760) {
      fieldEl.focus({ preventScroll: true });
    }

    function goNext(skip) {
      var v = skip ? "" : fieldEl.value.replace(/^\s+|\s+$/g, "");
      if (!skip) {
        if (st.req && !v) {
          document.getElementById("err").textContent = t("requiredMsg");
          fieldEl.focus();
          return;
        }
        if (st.key === "phone" && v.replace(/\D/g, "").length < 8) {
          document.getElementById("err").textContent = t("errPhone");
          fieldEl.focus();
          return;
        }
        if (st.key === "email" && v && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) {
          document.getElementById("err").textContent = t("errEmail");
          fieldEl.focus();
          return;
        }
      }
      S.data[st.key] = v;
      saveDraft();
      if (S.step < STEPS.length - 1) { S.step++; render(); }
      else startGenerate();
    }

    document.getElementById("stepForm").addEventListener("submit", function (e) { e.preventDefault(); goNext(false); });
    document.getElementById("backBtn").addEventListener("click", function () {
      if (S.step > 0) { S.step--; } else { S.screen = "home"; S.kind = null; }
      saveDraft();
      render();
    });
    var skipBtn = document.getElementById("skipBtn");
    if (skipBtn) skipBtn.addEventListener("click", function () { goNext(true); });
  }

  /* ---------- loading ---------- */
  function renderLoading() {
    app.innerHTML =
      '<section class="screen loading" aria-live="polite">' +
      '<div class="spinner" aria-hidden="true"></div>' +
      '<h1>' + esc(S.kind === "cv" ? t("loadingCv") : t("loadingLetter")) + '</h1>' +
      '<p>' + esc(t("loadingSub")) + '</p>' +
      '</section>';
  }

  function startGenerate() {
    if (S.busy) return;
    S.busy = true;
    S.notice = null;
    S.result = null;
    S.screen = "loading";
    render();
    askAI();
  }

  /* ---------- ask the free AI, with a simple draft as backup ---------- */
  function askAI() {
    var kind = S.kind, lang = S.lang;
    var done = function (parsed, notice) {
      var r = parsed || localDraft(kind, lang, S.data);
      S.result = r;
      S.notice = parsed ? null : notice;
      if (!S.ref) {
        S.ref = "GC-" + (1000 + Math.floor(Math.random() * 9000));
        store.set("gc_ref", S.ref);
      }
      S.screen = "result";
      S.payInput = "";
      S.busy = false;
      render();
    };

    var req;
    try {
      req = fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: kind, lang: lang, data: S.data })
      });
    } catch (e) {
      done(null, t("aiBusy"));
      return;
    }

    req.then(function (res) {
      return res.text().then(function (txt) {
        var body = null;
        try { body = JSON.parse(txt); } catch (e) {}
        if (res.ok && body && body.ok && body.text) {
          var parsed = parseModel(body.text, kind);
          if (parsed) { done(parsed, null); return; }
        }
        var err = body && body.error;
        done(null, t(aiErrKey(err)));
      });
    }).catch(function () {
      done(null, t(aiErrKey(null)));
    });
  }

  /* One short plain line for each AI failure. */
  function aiErrKey(err) {
    if (err === "rate_limited") return "limitMsg";
    if (err === "no_key") return "noKeyMsg";
    if (navigator.onLine === false) return "offlineMsg";
    return "aiBusy";
  }

  function parseModel(text, kind) {
    try {
      var tx = String(text || "").replace(/```json/gi, "").replace(/```/g, "").trim();
      var a = tx.indexOf("{"), b = tx.lastIndexOf("}");
      if (a < 0 || b <= a) return null;
      var o = JSON.parse(tx.slice(a, b + 1));
      if (kind === "cv" && o && Array.isArray(o.sections)) return o;
      if (kind === "letter" && o && Array.isArray(o.paragraphs)) return o;
    } catch (e) {}
    return null;
  }
