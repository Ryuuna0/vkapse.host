// Ukázkový kvíz: srdíčka, XP, denní streak a jednoduché spaced repetition
// (špatně zodpovězená otázka se v lekci vrátí znovu o 3 pozice dál)
(function () {
  var QUESTIONS = [
    // ---- Biologie ----
    { s: "bio", q: "Které organely obsahují vlastní DNA?",
      o: ["Ribozomy", "Mitochondrie", "Golgiho aparát", "Lyzozomy"], a: 1,
      e: "Mitochondrie (a u rostlin chloroplasty) mají vlastní kruhovou DNA – pozůstatek endosymbiotického původu." },
    { s: "bio", q: "Kde v nefronu vzniká primární moč?",
      o: ["V Henleově kličce", "Ve sběrném kanálku", "V glomerulu (Bowmanově váčku)", "V distálním tubulu"], a: 2,
      e: "Primární moč vzniká filtrací krevní plazmy v glomerulu do Bowmanova váčku." },
    { s: "bio", q: "Který hormon snižuje hladinu glukózy v krvi?",
      o: ["Glukagon", "Adrenalin", "Kortizol", "Inzulin"], a: 3,
      e: "Inzulin z B-buněk Langerhansových ostrůvků podporuje vstup glukózy do buněk. Ostatní hladinu glukózy zvyšují." },
    { s: "bio", q: "Křížíme dva heterozygoty Aa × Aa (úplná dominance). Jaký podíl potomků bude mít recesivní fenotyp?",
      o: ["0 %", "25 %", "50 %", "75 %"], a: 1,
      e: "Genotypy AA : Aa : aa = 1 : 2 : 1. Recesivní fenotyp má jen aa, tedy 1/4 = 25 %." },

    // ---- Chemie ----
    { s: "chem", q: "Jaké je pH roztoku HCl o koncentraci 0,01 mol/l?",
      o: ["1", "2", "0,01", "12"], a: 1,
      e: "HCl je silná kyselina, [H₃O⁺] = 10⁻² mol/l, takže pH = −log 10⁻² = 2." },
    { s: "chem", q: "Jaké oxidační číslo má mangan v KMnO₄?",
      o: ["+II", "+IV", "+VI", "+VII"], a: 3,
      e: "K = +I, 4 × O = −VIII. Aby byl součet 0, musí mít Mn oxidační číslo +VII." },
    { s: "chem", q: "Jaká je molární hmotnost NaOH? (Na = 23, O = 16, H = 1)",
      o: ["40 g/mol", "39 g/mol", "41 g/mol", "24 g/mol"], a: 0,
      e: "23 + 16 + 1 = 40 g/mol." },
    { s: "chem", q: "Jaký typ vazby převládá v chloridu sodném?",
      o: ["Nepolární kovalentní", "Iontová", "Kovová", "Vodíková"], a: 1,
      e: "Rozdíl elektronegativit Na a Cl je větší než 1,7, vazba je proto iontová." },

    // ---- Fyzika ----
    { s: "fyz", q: "Těleso padá volným pádem z klidu. Jakou má rychlost po 2 s? (g = 10 m/s²)",
      o: ["5 m/s", "10 m/s", "20 m/s", "40 m/s"], a: 2,
      e: "v = g · t = 10 · 2 = 20 m/s." },
    { s: "fyz", q: "Jaký je výsledný odpor dvou rezistorů 6 Ω zapojených paralelně?",
      o: ["12 Ω", "6 Ω", "3 Ω", "1,5 Ω"], a: 2,
      e: "1/R = 1/6 + 1/6 = 1/3, takže R = 3 Ω." },
    { s: "fyz", q: "Která jednotka odpovídá wattu?",
      o: ["J · s", "J / s", "N · m", "N / s"], a: 1,
      e: "Výkon je práce za čas: 1 W = 1 J / 1 s." },
    { s: "fyz", q: "Jaká je přibližná rychlost světla ve vakuu?",
      o: ["3 · 10⁵ m/s", "3 · 10⁸ m/s", "3 · 10⁸ km/s", "340 m/s"], a: 1,
      e: "c ≈ 3 · 10⁸ m/s (= 300 000 km/s). 340 m/s je rychlost zvuku ve vzduchu." }
  ];

  var SUBJECT_NAMES = { bio: "Biologie", chem: "Chemie", fyz: "Fyzika" };
  var MAX_HEARTS = 5;

  // ---- DOM ----
  var card = document.getElementById("quizCard");
  var heartsEl = document.getElementById("hearts");
  var xpEl = document.getElementById("xp");
  var streakEl = document.getElementById("streak");
  var progressEl = document.getElementById("progress");
  var chips = document.querySelectorAll(".chip");

  // ---- Uložená data ----
  var stats = loadData("quizStats", { xp: 0, streak: 0, lastDay: null });

  // ---- Stav lekce ----
  var queue, current, hearts, answeredFirstTry, totalUnique, done, mistakes, subject = "all";

  function todayStr(d) {
    d = d || new Date();
    return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  }

  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  function renderStats() {
    heartsEl.innerHTML = icon("heart") + " " + hearts;
    xpEl.innerHTML = icon("star") + " " + stats.xp + " XP";
    streakEl.innerHTML = icon("flame") + " " + stats.streak + (stats.streak === 1 ? " den" : stats.streak >= 2 && stats.streak <= 4 ? " dny" : " dní");
    var pct = totalUnique ? (done / totalUnique) * 100 : 0;
    progressEl.style.width = pct + "%";
  }

  function startLesson() {
    var pool = QUESTIONS.filter(function (q) { return subject === "all" || q.s === subject; });
    queue = shuffle(pool.slice());
    totalUnique = queue.length;
    done = 0;
    hearts = MAX_HEARTS;
    mistakes = [];
    answeredFirstTry = 0;
    renderStats();
    showQuestion();
  }

  function showQuestion() {
    if (hearts <= 0) return showGameOver();
    if (queue.length === 0) return showResult();

    current = queue[0];
    var keys = ["A", "B", "C", "D"];
    var html =
      '<span class="q-subject">' + SUBJECT_NAMES[current.s] + (current.retry ? " · opakování" : "") + "</span>" +
      '<p class="q-text">' + current.q + "</p>" +
      '<div class="options">';
    current.o.forEach(function (opt, i) {
      html += '<button class="option" data-i="' + i + '"><span class="key">' + keys[i] + "</span>" + opt + "</button>";
    });
    html += "</div>" +
      '<div class="feedback" id="feedback"></div>' +
      '<div class="quiz-actions"><button class="btn btn-primary" id="nextBtn" disabled>Pokračovat</button></div>';
    card.innerHTML = html;

    card.querySelectorAll(".option").forEach(function (btn) {
      btn.addEventListener("click", function () { answer(parseInt(btn.dataset.i, 10)); });
    });
    document.getElementById("nextBtn").addEventListener("click", next);
  }

  function answer(i) {
    var buttons = card.querySelectorAll(".option");
    buttons.forEach(function (b) { b.disabled = true; });
    buttons[current.a].classList.add("correct");

    var fb = document.getElementById("feedback");
    var ok = i === current.a;

    if (ok) {
      fb.className = "feedback show good";
      fb.innerHTML = "<h4>Správně! +10 XP</h4><p>" + current.e + "</p>";
      stats.xp += 10;
      if (!current.retry) answeredFirstTry++;
      done++;
      queue.shift();
    } else {
      buttons[i].classList.add("wrong");
      hearts--;
      fb.className = "feedback show bad";
      fb.innerHTML = "<h4>Tohle nevyšlo</h4><p>" + current.e + "</p><p><small>Otázka se ti za chvíli vrátí k zopakování.</small></p>";
      if (mistakes.indexOf(current.q) === -1) mistakes.push(current.q);
      // spaced repetition v malém: zařadit znovu o 3 pozice dál
      queue.shift();
      var again = Object.assign({}, current, { retry: true });
      queue.splice(Math.min(3, queue.length), 0, again);
    }

    saveData("quizStats", stats);
    renderStats();
    var nextBtn = document.getElementById("nextBtn");
    nextBtn.disabled = false;
    nextBtn.focus();
  }

  function next() {
    showQuestion();
  }

  function updateStreak() {
    var today = todayStr();
    if (stats.lastDay === today) return;
    var y = new Date();
    y.setDate(y.getDate() - 1);
    stats.streak = stats.lastDay === todayStr(y) ? stats.streak + 1 : 1;
    stats.lastDay = today;
    saveData("quizStats", stats);
  }

  function showResult() {
    updateStreak();
    renderStats();
    var pct = Math.round((answeredFirstTry / totalUnique) * 100);
    var html =
      '<div class="result">' +
      "<h2>Lekce dokončena!</h2>" +
      '<p class="big">' + pct + " %</p>" +
      "<p>Napoprvé správně " + answeredFirstTry + " z " + totalUnique + " otázek.</p>";
    if (mistakes.length) {
      html += "<h3 style='margin-top:20px'>Na tyhle se zaměř:</h3><ul class='result-list'>";
      mistakes.forEach(function (m) { html += "<li>" + m + "</li>"; });
      html += "</ul>";
    } else {
      html += "<p style='margin:16px 0'>Bez jediné chyby – skvělá práce!</p>";
    }
    html += '<button class="btn btn-primary" id="againBtn">Zkusit znovu</button></div>';
    card.innerHTML = html;
    document.getElementById("againBtn").addEventListener("click", startLesson);
  }

  function showGameOver() {
    renderStats();
    card.innerHTML =
      '<div class="result"><h2>Došla ti srdíčka</h2>' +
      "<p style='margin:12px 0 20px'>V plné verzi se srdíčka postupně doplňují. Tady můžeš začít hned znovu.</p>" +
      '<button class="btn btn-primary" id="againBtn">Začít znovu</button></div>';
    document.getElementById("againBtn").addEventListener("click", startLesson);
  }

  // ---- Filtr předmětů ----
  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      chips.forEach(function (c) { c.classList.remove("active"); c.setAttribute("aria-pressed", "false"); });
      chip.classList.add("active");
      chip.setAttribute("aria-pressed", "true");
      subject = chip.dataset.subject;
      startLesson();
    });
  });

  // ---- Ovládání klávesnicí: 1–4 nebo A–D, Enter = pokračovat ----
  document.addEventListener("keydown", function (e) {
    var map = { "1": 0, "2": 1, "3": 2, "4": 3, a: 0, b: 1, c: 2, d: 3 };
    var key = e.key.toLowerCase();
    var buttons = card.querySelectorAll(".option");
    if (key in map && buttons.length && !buttons[0].disabled) {
      answer(map[key]);
    }
  });

  document.getElementById("resetBtn").addEventListener("click", function () {
    if (confirm("Opravdu smazat XP a streak?")) {
      stats = { xp: 0, streak: 0, lastDay: null };
      saveData("quizStats", stats);
      startLesson();
    }
  });

  startLesson();
})();
