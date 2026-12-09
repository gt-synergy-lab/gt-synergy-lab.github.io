(function () {
  var chips = document.querySelectorAll(".tutorial-filter__chip");
  var years = document.querySelectorAll(".tutorial-year");
  function apply(tool) {
    chips.forEach(function (c) { c.setAttribute("aria-pressed", String(c.getAttribute("data-tool") === tool)); });
    var shown = 0;
    years.forEach(function (year) {
      var n = 0;
      year.querySelectorAll(".tutorial-entry").forEach(function (entry) {
        var show = !tool || (" " + entry.getAttribute("data-tools") + " ").indexOf(" " + tool + " ") !== -1;
        entry.hidden = !show;
        entry.classList.remove("is-odd", "is-even");
        if (show) { entry.classList.add(n % 2 === 0 ? "is-odd" : "is-even"); n += 1; }
      });
      year.hidden = n === 0;
      if (n) {
        shown += 1;
        var venues = [];
        year.querySelectorAll(".tutorial-entry:not([hidden]) .tools-entry__kind").forEach(function (k) {
          var v = k.textContent.replace(/\s*\d{4}$/, "");
          if (venues.indexOf(v) === -1) { venues.push(v); }
        });
        year.querySelector(".tools-group__marker span").textContent = (shown < 10 ? "0" : "") + shown;
        year.querySelector(".tools-group__header p").textContent = n + (n === 1 ? " tutorial" : " tutorials") + " \u00b7 " + venues.join(", ");
      }
    });
  }
  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      var tool = chip.getAttribute("data-tool");
      apply(tool);
      var url = new URL(window.location.href);
      if (tool) { url.searchParams.set("tool", tool); } else { url.searchParams.delete("tool"); }
      history.replaceState(null, "", url);
    });
  });
  var aliases = { chakra: "astra-sim", maestro: "maeri-maestro", maeri: "maeri-maestro" };
  var initial = new URLSearchParams(window.location.search).get("tool") || "";
  initial = aliases[initial] || initial;
  if (!document.querySelector('.tutorial-filter__chip[data-tool="' + initial.replace(/[^a-z-]/g, "") + '"]')) { initial = ""; }
  apply(initial);
})();
