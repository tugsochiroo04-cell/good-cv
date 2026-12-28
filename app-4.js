"use strict";

  /* ---------- simple draft made from the answers alone (no AI needed) ---------- */
  function localDraft(kind, lang, d) {
    var name = d.name || "";
    var job = d.job || "";
    var city = d.city || "";
    var work = lines(d.work), study = lines(d.study), skills = list(d.skills), langs = lines(d.languages);

    if (kind === "cv") {
      var sections = [];
      if (work.length) sections.push({ heading: lang === "mn" ? "Ажлын туршлага" : "Work experience", items: work });
      if (study.length) sections.push({ heading: lang === "mn" ? "Боловсрол" : "Study", items: study });
      if (skills.length) sections.push({ heading: lang === "mn" ? "Ур чадвар" : "Skills", items: skills });
      if (langs.length) sections.push({ heading: lang === "mn" ? "Хэл" : "Languages", items: langs });
      var summary = lang === "mn"
        ? "Миний нэр " + name + ". Би " + city + " хотод амьдардаг. \"" + job + "\" ажлын байранд хүсэлтэй байна."
        : "My name is " + name + ". I live in " + city + ". I am applying for this job: " + job + ".";
      return { title: job, summary: summary, sections: sections };
    }

    var p = [];
    if (lang === "mn") {
      p.push("Миний нэрийг " + name + " гэдэг. Би " + city + " хотод амьдардаг.");
      p.push("\"" + job + "\" ажлын байранд хүсэлт гаргаж байна." + (work.length ? " Өмнө нь: " + work[0] + "." : ""));
      var fit = [];
      if (study.length) fit.push("Боловсрол: " + study[0] + ".");
      if (skills.length) fit.push("Сайн чаддаг зүйл: " + skills.join(", ") + ".");
      if (langs.length) fit.push("Хэл: " + langs.join(", ") + ".");
      if (fit.length) p.push(fit.join(" "));
      p.push("Утсаар " + d.phone + " дугаараар холбогдоно уу. Баярлалаа.");
      return { subject: "Ажлын байрны хүсэлт — " + job, paragraphs: p };
    }
    p.push("My name is " + name + ". I live in " + city + ".");
    p.push("I am applying for this job: " + job + "." + (work.length ? " Before this: " + work[0] + "." : ""));
    var fitEn = [];
    if (study.length) fitEn.push("Study: " + study[0] + ".");
    if (skills.length) fitEn.push("Good at: " + skills.join(", ") + ".");
    if (langs.length) fitEn.push("Languages: " + langs.join(", ") + ".");
    if (fitEn.length) p.push(fitEn.join(" "));
    p.push("You can call me on " + d.phone + ". Thank you for your time.");
    return { subject: "Job application — " + job, paragraphs: p };
  }

  /* ---------- the sheet (CV or letter) ---------- */
  function dateLine(lang) {
    var now = new Date();
    if (lang === "mn") return now.getFullYear() + " оны " + (now.getMonth() + 1) + " сарын " + now.getDate();
    try {
      return now.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
    } catch (e) {
      return now.getFullYear() + "-" + (now.getMonth() + 1) + "-" + now.getDate();
    }
  }

  function sheetHTML() {
    var r = S.result || {};
    var d = S.data;
    var contact = [d.phone, d.email, d.city].filter(Boolean).map(esc).join(" · ");
    var h = [];

    if (S.kind === "cv") {
      h.push('<header class="sheet-head">');
      h.push('<h1>' + esc(d.name) + '</h1>');
      h.push('<p class="sheet-job">' + esc(r.title || d.job) + '</p>');
      if (contact) h.push('<p class="sheet-contact">' + contact + '</p>');
      h.push('</header>');
      if (r.summary) h.push('<p class="sheet-summary">' + esc(r.summary) + '</p>');
      (r.sections || []).forEach(function (sec) {
        if (!sec) return;
        var items = (sec.items || []).map(function (x) { return String(x).trim(); }).filter(Boolean);
        if (!sec.heading && !items.length) return;
        h.push('<section>');
        if (sec.heading) h.push('<h2>' + esc(sec.heading) + '</h2>');
        if (items.length) {
          h.push('<ul>' + items.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join("") + '</ul>');
        }
        h.push('</section>');
      });
    } else {
      h.push('<header class="letter-top"><strong>' + esc(d.name) + '</strong>');
      if (contact) h.push('<div>' + contact + '</div>');
      h.push('</header>');
      h.push('<p class="letter-date">' + esc(dateLine(S.lang)) + '</p>');
      if (r.subject) h.push('<p class="letter-subject">' + esc(r.subject) + '</p>');
      h.push('<p class="letter-greet">' + esc(t("greet")) + '</p>');
      (r.paragraphs || []).forEach(function (p) {
        var tx = String(p || "").trim();
        if (tx) h.push('<p>' + esc(tx) + '</p>');
      });
      h.push('<p class="letter-sign">' + esc(t("sign")) + '\n' + esc(d.name) + '</p>');
    }
    return h.join("");
  }

  /* ---------- result (free preview) ---------- */
  function renderResult() {
    var unlocked = isPaid(S.ref);
    S.unlockedNow = unlocked;
    S.tipIdx = nextTipIdx();
    var h = [];
    h.push('<section class="screen result">');
    h.push('<h1 class="ready">' + esc(S.kind === "cv" ? t("cvReady") : t("letterReady")) + '</h1>');
    if (S.notice) h.push('<p class="notice" role="status">' + esc(S.notice) + '</p>');
    if (S.kind === "cv") {
      h.push('<div class="styles"><p class="styles-lbl">' + esc(t("styleLabel")) + '</p><div class="style-row" role="group" aria-label="' + esc(t("styleLabel")) + '">');
      [["classic", "styleClassic"], ["modern", "styleModern"], ["simple", "styleSimple"]].forEach(function (s) {
        var on = (S.style || "classic") === s[0];
        h.push('<button type="button" class="stylebtn' + (on ? " on" : "") + '" data-style="' + s[0] + '" aria-pressed="' + (on ? "true" : "false") + '"><span class="thumb thumb-' + s[0] + '" aria-hidden="true"><i></i><i></i><i></i></span><span>' + esc(t(s[1])) + '</span></button>');
      });
      h.push('</div></div>');
    }
    h.push('<div class="sheet-wrap"><div id="sheet" class="sheet style-' + styleCls() + '">' + sheetHTML() + '</div></div>');
    if (S.kind === "cv") h.push(cvChecksHTML());
    if (unlocked) {
      h.push('<p class="ok" role="status">' + esc(t("unlockedMsg")) + '</p>');
      h.push('<p class="tiny">' + esc(t("printHint")) + '</p>');
    }
    h.push('<div class="actions">');
    h.push('<button type="button" class="btn primary big" id="dlBtn">' + esc(unlocked ? t("downloadFree") : t("download", { price: PRICE_TXT })) + '</button>');
    h.push('<button type="button" class="btn ghost" id="againBtn">' + esc(t("makeAnother")) + '</button>');
    h.push('<button type="button" class="btn ghost" id="editBtn">' + esc(t("edit")) + '</button>');
    h.push('</div>');
    h.push(ideaCardHTML(S.tipIdx));
    h.push('<p class="tiny">' + esc(t("manualNote")) + '</p>');
    h.push('</section>');
    app.innerHTML = h.join("");

    document.getElementById("dlBtn").addEventListener("click", function () {
      if (isPaid(S.ref)) window.print();
      else { S.payInput = ""; S.screen = "pay"; render(); }
    });
    Array.prototype.forEach.call(app.querySelectorAll("[data-style]"), function (b) {
      b.addEventListener("click", function () {
        S.style = b.getAttribute("data-style");
        saveDraft();
        render(false);
      });
    });
    document.getElementById("againBtn").addEventListener("click", makeAnother);
    document.getElementById("editBtn").addEventListener("click", function () {
      S.step = 0;
      S.result = null;
      S.notice = null;
      S.screen = "step";
      saveDraft();
      render();
    });
    saveDraft();
  }
