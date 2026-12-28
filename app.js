/* Good CV — plain JavaScript, no build step, no tracking.
   Settings (price, bank, paid codes) live in config.js.
   The AI writer lives in functions/api/generate.js (the key is a host secret). */
(function () {
  "use strict";

  var CFG = window.GOOD_CV || {};
  var PRICE = Number(CFG.priceMnt) || 5000;
  var PRICE_TXT = PRICE.toLocaleString("en-US") + "₮";

  /* ---------- small storage helpers (safe in private mode) ---------- */
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  /* ---------- words on the screen ---------- */
  var T = {
    mn: {
      tagline: "Хөдөлмөрийн намтар эсвэл захидал. Нэг минут. Үзэх үнэгүй.",
      cv: "CV хийх",
      cvDesc: "Ажилд орох намтар",
      letter: "Захидал хийх",
      letterDesc: "Ажилд орох богино захидал",
      freeNote: "Үзэх үнэгүй. Татахдаа л төлнө.",
      points: ["Энгийн асуултад хариул", "AI 1–2 секундэд бичнэ", "PDF татахдаа " + PRICE_TXT + " төлнө"],
      stepOf: "{i} / {n}",
      back: "Буцах",
      next: "Дараах",
      skip: "Алгасах",
      makeCv: "CV-гээ гаргах",
      makeLetter: "Захидлаа гаргах",
      requiredMsg: "Энэ талбарыг бөглөнө үү.",
      loadingCv: "Таны CV-г бичиж байна…",
      loadingLetter: "Таны захидлыг бичиж байна…",
      loadingSub: "1–2 секунд хүлээнэ үү.",
      cvReady: "Таны CV бэлэн байна",
      letterReady: "Таны захидал бэлэн байна",
      edit: "Хариултаа засах",
      download: "PDF татах — {price}",
      downloadFree: "PDF татах",
      printHint: "«PDF татах» дээр дар. Утсандаа «PDF болгон хадгалах» гэж сонго.",
      aiBusy: "AI одоогоор хариу өгсөнгүй. Таны хариултаас энгийн хувилбар бэлдлээ.",
      limitMsg: "Үнэгүй AI-ийн хязгаар түр дүүрлээ. 1 минутын дараа дахин оролдоно уу. Одоо таны хариултаас энгийн хувилбар бэлдлээ.",
      payTitle: "PDF татахын тулд төлбөр төлнө үү",
      payIntro: "Доорх дансанд шилжүүлэг хийгээд тайлбарт кодоо бич. Дараа нь шилжүүлгийн лавлах дугаараа оруул.",
      refLabel: "Таны төлбөрийн код",
      amountLabel: "Дүн",
      bankLabel: "Банк",
      accLabel: "Дансны дугаар",
      holderLabel: "Дансны эзэн",
      copy: "Хуулах",
      copied: "Хуулагдлаа",
      payStep1: "{price}-г дээрх данс руу банкны апп-аар шилжүүл.",
      payStep2: "Гүйлгээний тайлбарт {code} гэж бич.",
      payStep3: "Шилжүүлгийн лавлах дугаараа доор бич. Эзэн мөнгө орсныг шалгаад кодыг нээнэ.",
      refInputLabel: "Шилжүүлгийн лавлах дугаар эсвэл код",
      refPlaceholder: "Жишээ: GC-1234 эсвэл 123456789",
      unlock: "Татахыг нээх",
      wrongCode: "Энэ код жагсаалтад алга. Эзэн мөнгө орсныг шалгаад нэмнэ. Түр хүлээнэ үү.",
      emptyCode: "Кодоо бичнэ үү.",
      unlockedMsg: "Нээгдлээ! Одоо PDF-ээ татаж болно.",
      manualNote: "Төлбөрийг эзэн гараар шалгана. Энэ нь автомат онлайн төлбөр биш.",
      foot: "Good CV · Нэвтрэх шаардлагагүй · Мөрдөхгүй",
      ownerLink: "Эзэн: төлбөр шалгах хуудас",
      greet: "Эрхэм ажил олгогч,",
      sign: "Хүндэтгэсэн,",
      tipLabel: "Зөвлөгөө",
      makeAnother: "Дахин хийх",
      tips: [
        "Утасны дугаараа хамгийн дээр бич.",
        "Хүсэж буй ажлаа эхний мөрөнд бич.",
        "Сургуулиа, хийсэн ажлаа бич.",
        "Урт өгүүлбэрийн оронд богино мөр бич.",
        "Хэл, ур чадвараа нэм.",
        "Зөвхөн үнэнийг бич.",
        "Нэг хуудас хангалттай.",
        "Мөр бүрийг үйл үгээр эхлүүл: тусалсан, зассан, зарсан.",
        "Хэд гэдгийг бич: «өдөрт 20 хүнд үйлчилсэн».",
        "Төгссөн курс, сургалтаа нэм.",
        "Найзаараа уншуулж, алдаа шалгуул.",
        "Имэйлээ энгийн байлга: нэр болон тоо."
      ]
    },
    en: {
      tagline: "A CV or a letter. One minute. Free to look.",
      cv: "Make a CV",
      cvDesc: "A CV for a job",
      letter: "Make a letter",
      letterDesc: "A short application letter",
      freeNote: "Looking is free. Pay only to download.",
      points: ["Answer a few simple questions", "AI writes it in 1–2 seconds", "Pay " + PRICE_TXT + " only to download the PDF"],
      stepOf: "{i} / {n}",
      back: "Back",
      next: "Next",
      skip: "Skip",
      makeCv: "Make my CV",
      makeLetter: "Make my letter",
      requiredMsg: "Please fill this in.",
      loadingCv: "Writing your CV…",
      loadingLetter: "Writing your letter…",
      loadingSub: "About 1–2 seconds.",
      cvReady: "Your CV is ready",
      letterReady: "Your letter is ready",
      edit: "Edit answers",
      download: "Download PDF — {price}",
      downloadFree: "Download PDF",
      printHint: "Tap Download PDF. On your phone choose “Save as PDF”.",
      aiBusy: "The AI did not answer just now. We made a simple version from your answers.",
      limitMsg: "The free AI limit is reached for now. Try again in a minute. For now, we made a simple version from your answers.",
      payTitle: "Pay to download your PDF",
      payIntro: "Transfer to the account below and write your code in the transfer note. Then enter your transfer reference.",
      refLabel: "Your payment code",
      amountLabel: "Amount",
      bankLabel: "Bank",
      accLabel: "Account number",
      holderLabel: "Account holder",
      copy: "Copy",
      copied: "Copied",
      payStep1: "Send {price} to the account above with your bank app.",
      payStep2: "Write {code} in the transfer note.",
      payStep3: "Enter your transfer reference below. The owner checks the money arrived, then unlocks your code.",
      refInputLabel: "Transfer reference or code",
      refPlaceholder: "Example: GC-1234 or 123456789",
      unlock: "Unlock download",
      wrongCode: "This code is not on the list yet. The owner adds it after checking the transfer. Please wait.",
      emptyCode: "Please enter your code.",
      unlockedMsg: "Unlocked! You can download your PDF now.",
      manualNote: "The owner checks payments by hand. This is not an automatic online checkout.",
      foot: "Good CV · No login · No tracking",
      ownerLink: "Owner: how to confirm a payment",
      greet: "Dear Hiring Manager,",
      sign: "Sincerely,",
      tipLabel: "Tip",
      makeAnother: "Make another",
      tips: [
        "Put your phone number at the top.",
        "Name the job you want on line one.",
        "List your school and any work you did.",
        "Use short lines, not long paragraphs.",
        "Add your languages and skills.",
        "Write only what is true.",
        "One page is enough.",
        "Start each line with a doing word: helped, fixed, sold.",
        "Say how many: “helped 20 customers a day”.",
        "Add a course or training you finished.",
        "Ask a friend to read it and check the spelling.",
        "Keep your email simple: your name and a number."
      ]
    }
  };

  /* ---------- the questions, one per step ---------- */
  var STEPS = [
    { key: "name", type: "text", req: true, auto: "name",
      q: { mn: "Таны нэр хэн бэ?", en: "What is your name?" },
      h: { mn: "Бүтэн нэрээ бич. Жишээ: Сарнай Батбаяр", en: "Write your full name. Example: Sarah Batbayar" },
      ph: { mn: "Сарнай Батбаяр", en: "Sarah Batbayar" } },
    { key: "phone", type: "tel", req: true, auto: "tel", im: "tel",
      q: { mn: "Утасны дугаар?", en: "What is your phone number?" },
      h: { mn: "Ажил олгогч энэ дугаараар залгана.", en: "The employer will call this number." },
      ph: { mn: "9900 1234", en: "9900 1234" } },
    { key: "email", type: "email", req: false, auto: "email", im: "email",
      q: { mn: "Имэйл хаяг?", en: "What is your email?" },
      h: { mn: "Имэйлгүй бол алгас.", en: "No email? Skip this." },
      ph: { mn: "name@example.com", en: "name@example.com" } },
    { key: "city", type: "text", req: true,
      q: { mn: "Чи хаана амьдардаг вэ?", en: "Where do you live?" },
      h: { mn: "Хот эсвэл сум. Жишээ: Улаанбаатар", en: "City or town. Example: Ulaanbaatar" },
      ph: { mn: "Улаанбаатар", en: "Ulaanbaatar" } },
    { key: "job", type: "text", req: true,
      q: { mn: "Ямар ажилд орохыг хүсэж байна?", en: "What job do you want?" },
      h: { mn: "Жишээ: Дэлгүүрийн худалдагч, жолооч, нябо", en: "Example: Shop assistant, driver, cashier" },
      ph: { mn: "Дэлгүүрийн худалдагч", en: "Shop assistant" } },
    { key: "work", type: "textarea", req: false,
      q: { mn: "Чи юу хийж байсан бэ?", en: "What work have you done?" },
      h: { mn: "Ажил, туслах ажил, сайн дурын ажил. Мөр бүрт нэг зүйл. Юу хийсэн, хаана, хэзээ гэж бич.", en: "Jobs, helping out, volunteering. One thing per line. Say what you did, where, and when." },
      ph: { mn: "Гэр бүлийн дэлгүүрт худалдагчаар 2024 онд\nСургуулийн арга хэмжээнд туслах", en: "Shop helper at a family store, 2024\nHelped at school events" } },
    { key: "study", type: "textarea", req: false,
      q: { mn: "Чи юу сурсан бэ?", en: "What have you studied?" },
      h: { mn: "Сургууль, курс, сургалт. Мөр бүрт нэг зүйл.", en: "School, courses, training. One thing per line." },
      ph: { mn: "10-р сургууль, 9-р анги\nКомпьютерын 3 сарын курс", en: "School No. 10, grade 9\n3-month computer course" } },
    { key: "skills", type: "textarea", req: true,
      q: { mn: "Чи юунд сайн бэ?", en: "What are you good at?" },
      h: { mn: "Жишээ: компьютер, монгол хэлээр бичих, машин барих, хүмүүстэй харилцах", en: "Example: computers, writing, driving, talking to people" },
      ph: { mn: "Компьютер\nХүмүүстэй харилцах\nМонгол хэлээр бичих", en: "Computers\nTalking to people\nWriting" } },
    { key: "languages", type: "textarea", req: false,
      q: { mn: "Ямар хэл мэдэх вэ?", en: "What languages do you know?" },
      h: { mn: "Жишээ: Монгол хэл — чөлөөтэй, Англи хэл — бага зэрэг", en: "Example: Mongolian — fluent, English — a little" },
      ph: { mn: "Монгол хэл — чөлөөтэй\nАнгли хэл — бага зэрэг", en: "Mongolian — fluent\nEnglish — a little" } }
  ];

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
    tipIdx: Math.floor(Math.random() * 12)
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

  function ideaCardHTML(idx) {
    return '<aside class="idea" aria-label="' + esc(t("tipLabel")) + '">' +
      '<p class="idea-lbl">' + esc(t("tipLabel")) + '</p>' +
      '<p class="idea-text" id="ideaText">' + esc(T[S.lang].tips[idx]) + '</p>' +
      '</aside>';
  }
  function nextTipIdx() {
    var n = T[S.lang].tips.length;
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
      var txt = T[S.lang].tips[next];
      var soft = !window.matchMedia || !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!soft) { el.textContent = txt; S.tipIdx = next; return; }
      el.classList.add("fade");
      setTimeout(function () {
        var el2 = document.getElementById("ideaText");
        if (!el2) return;
        el2.textContent = txt;
        S.tipIdx = next;
        el2.classList.remove("fade");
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
  }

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
      if (!skip && st.req && !v) {
        document.getElementById("err").textContent = t("requiredMsg");
        fieldEl.focus();
        return;
      }
      S.data[st.key] = v;
      if (S.step < STEPS.length - 1) { S.step++; render(); }
      else startGenerate();
    }

    document.getElementById("stepForm").addEventListener("submit", function (e) { e.preventDefault(); goNext(false); });
    document.getElementById("backBtn").addEventListener("click", function () {
      if (S.step > 0) { S.step--; } else { S.screen = "home"; S.kind = null; }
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
        done(null, err === "rate_limited" ? t("limitMsg") : t("aiBusy"));
      });
    }).catch(function () {
      done(null, t("aiBusy"));
    });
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
    h.push('<div class="sheet-wrap"><div id="sheet" class="sheet">' + sheetHTML() + '</div></div>');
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
    document.getElementById("againBtn").addEventListener("click", makeAnother);
    document.getElementById("editBtn").addEventListener("click", function () {
      S.step = 0;
      S.screen = "step";
      render();
    });
  }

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

    h.push('<div class="sheet-wrap"><div id="sheet" class="sheet">' + sheetHTML() + '</div></div>');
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

    if (S.screen === "home") renderHome();
    else if (S.screen === "step") renderStep();
    else if (S.screen === "loading") renderLoading();
    else if (S.screen === "result") renderResult();
    else if (S.screen === "pay") renderPay();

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

  render();
})();
