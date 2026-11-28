// Odpočet do přijímaček + výpočet, kolik otázek denně stihnout
(function () {
  var TOTAL_QUESTIONS = 2084; // biologie 447 + fyzika 714 + chemie 923
  var DEFAULT_DATE = "2027-06-01";

  var input = document.getElementById("examDate");
  var tip = document.getElementById("cdTip");
  var els = {
    days: document.getElementById("cdDays"),
    hours: document.getElementById("cdHours"),
    minutes: document.getElementById("cdMinutes"),
    seconds: document.getElementById("cdSeconds")
  };
  if (!input) return;

  input.value = loadData("examDate", DEFAULT_DATE);
  input.min = new Date().toISOString().slice(0, 10);

  input.addEventListener("change", function () {
    if (input.value) {
      saveData("examDate", input.value);
      update();
    }
  });

  function pad(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function update() {
    var target = new Date(input.value + "T08:00:00");
    var diff = target - new Date();

    if (isNaN(diff)) return;

    if (diff <= 0) {
      els.days.textContent = els.hours.textContent = els.minutes.textContent = els.seconds.textContent = "00";
      tip.textContent = "Přijímačky už jsou tady. Držíme palce! 🍀";
      return;
    }

    var s = Math.floor(diff / 1000);
    var days = Math.floor(s / 86400);
    els.days.textContent = days;
    els.hours.textContent = pad(Math.floor((s % 86400) / 3600));
    els.minutes.textContent = pad(Math.floor((s % 3600) / 60));
    els.seconds.textContent = pad(s % 60);

    var perDay = Math.ceil(TOTAL_QUESTIONS / Math.max(days, 1));
    tip.textContent =
      "Když budeš dělat " + perDay + " otázek denně, projdeš všech " +
      TOTAL_QUESTIONS.toLocaleString("cs-CZ") + " otázek ještě před zkouškou.";
  }

  update();
  setInterval(update, 1000);
})();
