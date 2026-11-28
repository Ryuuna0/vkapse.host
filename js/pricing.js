// Ceník: přepínač měsíčně/ročně a kalkulačka výhodnosti
(function () {
  var MONTHLY = 1000;
  var YEARLY = 3599;

  var billing = document.getElementById("billing");
  var price = document.getElementById("premiumPrice");
  var period = document.getElementById("premiumPeriod");
  var note = document.getElementById("premiumNote");

  function fmt(n) {
    return n.toLocaleString("cs-CZ") + " Kč";
  }

  function updatePlan() {
    if (billing.checked) {
      price.textContent = fmt(YEARLY);
      period.textContent = "/ rok";
      note.textContent = "to je jen " + fmt(Math.round(YEARLY / 12)) + " měsíčně";
    } else {
      price.textContent = fmt(MONTHLY);
      period.textContent = "/ měsíc";
      note.textContent = "za rok by to bylo " + fmt(MONTHLY * 12);
    }
  }

  billing.addEventListener("change", updatePlan);
  document.getElementById("lblMonthly").addEventListener("click", function () { billing.checked = false; updatePlan(); });
  document.getElementById("lblYearly").addEventListener("click", function () { billing.checked = true; updatePlan(); });
  updatePlan();

  // ---- Kalkulačka ----
  var months = document.getElementById("months");
  var monthsOut = document.getElementById("monthsOut");
  var result = document.getElementById("calcResult");

  function monthWord(n) {
    if (n === 1) return "měsíc";
    if (n >= 2 && n <= 4) return "měsíce";
    return "měsíců";
  }

  function updateCalc() {
    var m = parseInt(months.value, 10);
    monthsOut.textContent = m;
    monthsOut.nextSibling.textContent = " " + monthWord(m);

    var monthlyTotal = m * MONTHLY;
    if (monthlyTotal > YEARLY) {
      result.innerHTML =
        "Měsíčně bys zaplatil/a <strong>" + fmt(monthlyTotal) + "</strong>. " +
        "Roční licence za <strong>" + fmt(YEARLY) + "</strong> ti ušetří <strong>" + fmt(monthlyTotal - YEARLY) + "</strong>.";
    } else {
      result.innerHTML =
        "Měsíčně zaplatíš <strong>" + fmt(monthlyTotal) + "</strong>, roční licence stojí " + fmt(YEARLY) +
        ". Na tak krátkou přípravu se vyplatí měsíční přístup.";
    }
  }

  months.addEventListener("input", updateCalc);
  updateCalc();
})();
