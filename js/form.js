// Validace kontaktního formuláře (bez odesílání na server)
(function () {
  var form = document.getElementById("contactForm");
  var fields = {
    name: document.getElementById("name"),
    email: document.getElementById("email"),
    topic: document.getElementById("topic"),
    message: document.getElementById("message"),
    consent: document.getElementById("consent")
  };
  var charCount = document.getElementById("charCount");
  var facultyField = document.getElementById("facultyField");
  var success = document.getElementById("success");

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

  // Pravidla: vrací chybovou hlášku, nebo "" když je pole v pořádku
  var rules = {
    name: function (v) {
      v = v.trim();
      if (!v) return "Vyplň prosím jméno.";
      if (v.split(/\s+/).length < 2) return "Napiš jméno i příjmení.";
      if (/\d/.test(v)) return "Jméno nesmí obsahovat číslice.";
      return "";
    },
    email: function (v) {
      v = v.trim();
      if (!v) return "Vyplň prosím e-mail.";
      if (!EMAIL_RE.test(v)) return "Tohle nevypadá jako platný e-mail.";
      return "";
    },
    topic: function (v) {
      return v ? "" : "Vyber téma zprávy.";
    },
    message: function (v) {
      v = v.trim();
      if (!v) return "Napiš prosím zprávu.";
      if (v.length < 20) return "Zpráva je moc krátká – ještě " + (20 - v.length) + " znaků.";
      return "";
    },
    consent: function (_, el) {
      return el.checked ? "" : "Bez souhlasu ti nemůžeme odpovědět.";
    }
  };

  function validate(key) {
    var el = fields[key];
    var msg = rules[key](el.value, el);
    var wrap = el.closest(".field");
    document.getElementById(key + "Error").textContent = msg;
    wrap.classList.toggle("invalid", !!msg);
    wrap.classList.toggle("valid", !msg && key !== "consent");
    el.setAttribute("aria-invalid", msg ? "true" : "false");
    return !msg;
  }

  // průběžná kontrola: po opuštění pole a pak při každé změně
  Object.keys(fields).forEach(function (key) {
    var el = fields[key];
    var touched = false;
    el.addEventListener("blur", function () { touched = true; validate(key); });
    el.addEventListener(key === "consent" || key === "topic" ? "change" : "input", function () {
      if (touched || key === "consent" || key === "topic") validate(key);
    });
  });

  // počítadlo znaků
  fields.message.addEventListener("input", function () {
    charCount.textContent = fields.message.value.length;
  });

  // výběr fakulty jen u dotazů a otázek
  fields.topic.addEventListener("change", function () {
    var v = fields.topic.value;
    facultyField.hidden = !(v === "dotaz" || v === "otazka");
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    success.classList.remove("show");

    var ok = true;
    var firstBad = null;
    Object.keys(fields).forEach(function (key) {
      if (!validate(key)) {
        ok = false;
        if (!firstBad) firstBad = fields[key];
      }
    });

    if (!ok) {
      firstBad.focus();
      return;
    }

    var firstName = fields.name.value.trim().split(/\s+/)[0];
    success.innerHTML =
      "<strong>Díky, " + escapeHtml(firstName) + "! ✅</strong><br>" +
      "Zpráva prošla kontrolou. Odpověď pošleme na " + escapeHtml(fields.email.value.trim()) + ".<br>" +
      "<small>(Ukázkový web – zpráva se nikam neodesílá.)</small>";
    success.classList.add("show");
    form.reset();
    charCount.textContent = "0";
    facultyField.hidden = true;
    form.querySelectorAll(".field").forEach(function (f) { f.classList.remove("valid", "invalid"); });
  });

  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
})();
