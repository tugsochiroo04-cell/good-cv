"use strict";

  /* ---------- pay + unlock ---------- */
  function renderPay() {
    var unlocked = isPaid(S.ref);
    S.unlockedNow = unlocked;
    var h = [];
    h.push('<section class="screen pay">');
    h.push('<h1 class="ready">' + esc(t("payTitle")) + '</h1>');
    h.push('<p class="pay-intro">' + esc(t("payIntro")) + '</p>');

    h.push('<div class="refcard"><p class="lbl">' + esc(t("refLabel")) + '</p><p class="ref" id="refCode">' + esc(S.ref) + '</p></div>');

    h.push('<dl class="bank">');
    h.push('<div><dt>' + esc(t("amountLabel")) + '</dt><dd>' + esc(PRICE_TXT) + '</dd></div>');
    h.push('<div><dt>' + esc(t("bankLabel")) + '</dt><dd>' + esc(CFG.bankName || "—") + ' <button type="button" class="mini" data-copy="' + esc(CFG.bankName || "") + '">' + esc(t("copy")) + '</button></dd></div>');
    h.push('<div><dt>' + esc(t("accLabel")) + '</dt><dd>' + esc(CFG.accountNumber || "—") + ' <button type="button" class="mini" data-copy="' + esc(CFG.accountNumber || "") + '">' + esc(t("copy")) + '</button></dd></div>');
    h.push('<div><dt>' + esc(t("holderLabel")) + '</dt><dd>' + esc(CFG.accountHolder || "—") + '</dd></div>');
    h.push('</dl>');

    h.push('<ol class="paysteps">');
    h.push('<li>' + esc(t("payStep1", { price: PRICE_TXT })) + '</li>');
    h.push('<li>' + esc(t("payStep2", { code: S.ref })) + '</li>');
    h.push('<li>' + esc(t("payStep3")) + '</li>');
    h.push('</ol>');
    h.push('<p class="tiny pay-help">' + esc(t("payHelp")) + '</p>');

    if (unlocked) {
      h.push('<p class="ok" role="status">' + esc(t("unlockedMsg")) + '</p>');
      h.push('<p class="tiny">' + esc(t("printHint")) + '</p>');
      h.push('<div class="actions"><button type="button" class="btn primary big" id="dlBtn2">' + esc(t("downloadFree")) + '</button></div>');
    } else {
      h.push('<form id="payForm" class="payform" novalidate>');
      h.push('<label for="refIn">' + esc(t("refInputLabel")) + '</label>');
      h.push('<input id="refIn" class="field" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="' + esc(t("refPlaceholder")) + '" value="' + esc(S.payInput) + '">');
      h.push('<p class="err" id="payErr" role="alert"></p>');
      h.push('<div class="nav"><button type="submit" class="btn primary big">' + esc(t("unlock")) + '</button></div>');
      h.push('</form>');
    }

    h.push('<div class="sheet-wrap"><div id="sheet" class="sheet style-' + styleCls() + '">' + sheetHTML() + '</div></div>');
    h.push('<div class="nav"><button type="button" class="btn ghost" id="payBack">' + esc(t("back")) + '</button></div>');
    h.push('<p class="tiny">' + esc(t("manualNote")) + '</p>');
    h.push('</section>');
    app.innerHTML = h.join("");

    Array.prototype.forEach.call(app.querySelectorAll("[data-copy]"), function (b) {
      b.addEventListener("click", function () { copyText(b.getAttribute("data-copy"), b); });
    });
    document.getElementById("payBack").addEventListener("click", function () { S.screen = "result"; render(); });

    var dl2 = document.getElementById("dlBtn2");
    if (dl2) dl2.addEventListener("click", function () {
      window.print();
      S.screen = "result";
      render();
    });

    var form = document.getElementById("payForm");
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var input = document.getElementById("refIn");
        var code = norm(input.value);
        S.payInput = input.value;
        var errEl = document.getElementById("payErr");
        if (!code) { errEl.textContent = t("emptyCode"); input.focus(); return; }
        if (isPaid(code)) {
          unlock(code);
          unlock(S.ref);
          S.payInput = "";
          S.screen = "pay";
          render();
        } else {
          errEl.textContent = t("wrongCode");
          input.focus();
        }
      });
    }
  }

  function copyText(text, btn) {
    function done() {
      btn.textContent = t("copied");
      setTimeout(function () { btn.textContent = t("copy"); }, 1400);
    }
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); done(); } catch (e) {}
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else {
      fallback();
    }
  }

  /* ---------- offline line ---------- */
  function updateOfflineLine() {
    var el = document.getElementById("offLine");
    if (!el) return;
    var off = navigator.onLine === false;
    el.hidden = !off;
    el.textContent = off ? t("offlineLine") : "";
  }

  /* ---------- paint ---------- */
  function render(scroll) {
    stopIdeaLoop();
    document.documentElement.lang = S.lang;
    Array.prototype.forEach.call(document.querySelectorAll("[data-lang]"), function (b) {
      var on = b.getAttribute("data-lang") === S.lang;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    document.getElementById("footLine").textContent = t("foot");
    document.getElementById("ownerLink").textContent = t("ownerLink");
    updateOfflineLine();

    if (S.screen === "home") renderHome();
    else if (S.screen === "step") renderStep();
    else if (S.screen === "loading") renderLoading();
    else if (S.screen === "result") renderResult();
    else if (S.screen === "pay") renderPay();
    else if (S.screen === "ideas") renderIdeas();
    else if (S.screen === "examples") renderExamples();
    else if (S.screen === "interview") renderInterview();
    else if (S.screen === "phrases") renderPhrases();

    if (scroll !== false) window.scrollTo(0, 0);
  }

  /* ---------- wiring ---------- */
  Array.prototype.forEach.call(document.querySelectorAll("[data-lang]"), function (b) {
    b.addEventListener("click", function () {
      var l = byKey(b.getAttribute("data-lang"));
      if (l === S.lang) return;
      S.lang = l;
      store.set("gc_lang", l);
      render(false);
    });
  });

  /* Pause the idea loop while the visitor types in a field. */
  app.addEventListener("focusin", function (e) {
    var tag = e.target && e.target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") ideaPaused = true;
  });
  app.addEventListener("focusout", function (e) {
    var tag = e.target && e.target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") ideaPaused = false;
  });

  window.addEventListener("online", updateOfflineLine);
  window.addEventListener("offline", updateOfflineLine);

  render();
