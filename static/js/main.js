(function () {
  "use strict";

  /* ---------- image comparison picker ---------- */
  var METHODS = [
    { key: "sdxl", label: "SDXL" },
    { key: "sdxlcfgpp", label: "CFG++" },
    { key: "co3", label: "CO3" },
    { key: "dos", label: "DoS" },
    { key: "superdiff", label: "SuperDiff" },
    { key: "r2f", label: "R2F" },
    { key: "ours", label: "TILT (Ours)", ours: true }
  ];
  var PROMPTS = [
    { file: "geneval_train", bm: "GenEval", text: "a photo of a red train and a purple bear" },
    { file: "geneval_sink", bm: "GenEval", text: "a photo of a person and a sink" },
    { file: "geneval_pizza", bm: "GenEval", text: "a photo of a pizza right of a banana" },
    { file: "geneval_surf", bm: "GenEval", text: "a photo of a surfboard and a suitcase" },
    { file: "compbench_bus", bm: "Color", text: "a green school bus and a red bag" },
    { file: "compbench_table", bm: "Shape", text: "an oval coffee table and a square end table" },
    { file: "compbench_spoon", bm: "Texture", text: "a metallic jewelry and a wooden spoon" },
    { file: "compbench_duck", bm: "Complex", text: "The soft yellow duckling swam next to the sleek black swan." }
  ];

  function makeChips(container, items, labelFn, onSelect) {
    var buttons = items.map(function (item, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.innerHTML = labelFn(item);
      b.setAttribute("aria-pressed", i === 0 ? "true" : "false");
      b.addEventListener("click", function () {
        buttons.forEach(function (o) { o.setAttribute("aria-pressed", "false"); });
        b.setAttribute("aria-pressed", "true");
        onSelect(item);
      });
      container.appendChild(b);
      return b;
    });
  }

  function esc(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  }

  var qChips = document.getElementById("qual-chips");
  var qRow = document.getElementById("qual-row");
  var qPrompt = document.getElementById("qual-prompt");
  if (qChips && qRow) {
    var renderQual = function (p) {
      qPrompt.innerHTML = "<b>Prompt:</b> " + esc(p.text) + ' <span class="muted small">(' + p.bm + (p.bm === "GenEval" ? "" : " · T2I-CompBench") + ")</span>";
      qRow.innerHTML = METHODS.map(function (m) {
        var src = "assets/qualitative/" + p.file + "_" + m.key + ".jpg";
        return '<figure class="' + (m.ours ? "ours" : "") + '"><img loading="lazy" src="' + src + '" alt="' + esc(m.label + ": " + p.text) + '"><figcaption>' + m.label + "</figcaption></figure>";
      }).join("");
    };
    makeChips(qChips, PROMPTS, function (p) {
      var short = p.text.replace(/^a photo of /i, "").replace(/\.$/, "");
      return esc(short) + '<span class="bm">' + p.bm + "</span>";
    }, renderQual);
    renderQual(PROMPTS[0]);
  }

  /* ---------- audio picker ---------- */
  var AUDIO = [
    { id: "audio2", text: "A series of doors sliding open as gusts of wind blows and glass clanks" },
    { id: "audio8", text: "A man speaks as rain pitter-patters and thunder rumbles" },
    { id: "audio4", text: "Water running softly in the background followed by several shrill beeps and a man speaking" },
    { id: "audio5", text: "Wind noise while a water vehicle is traveling across water, and a man talks" },
    { id: "audio7", text: "A gun firing several times followed by a revolver chamber spinning and metal clanking as a man talks and a person grunts" },
    { id: "audio9", text: "A few electronic-sounding animal noises followed by barking from a small dog" }
  ];
  var aChips = document.getElementById("audio-chips");
  var aView = document.getElementById("audio-view");
  if (aChips && aView) {
    var renderAudio = function (a) {
      aView.innerHTML =
        '<p class="viewer-prompt"><b>Prompt:</b> ' + esc(a.text) + "</p>" +
        '<div class="players">' +
        '<div class="player"><strong>SCORE-CLAP (external reward)</strong><audio controls preload="none" src="assets/audio/' + a.id + '_clap.wav"></audio></div>' +
        '<div class="player ours"><strong>SCORE-TILT (Ours, intrinsic reward)</strong><audio controls preload="none" src="assets/audio/' + a.id + '_tilt.wav"></audio></div>' +
        "</div>" +
        '<img loading="lazy" src="assets/audio/' + a.id + '_spec.png" alt="Mel spectrograms, SCORE-CLAP vs SCORE-TILT: ' + esc(a.text) + '">';
    };
    makeChips(aChips, AUDIO, function (a) {
      var t = a.text.length > 46 ? a.text.slice(0, 44).replace(/\s+\S*$/, "") + "…" : a.text;
      return esc(t);
    }, renderAudio);
    renderAudio(AUDIO[0]);
  }

  /* ---------- only one audio plays at a time ---------- */
  document.addEventListener("play", function (e) {
    var all = document.getElementsByTagName("audio");
    for (var i = 0; i < all.length; i++) if (all[i] !== e.target) all[i].pause();
  }, true);

  /* ---------- copy BibTeX ---------- */
  var copyBtn = document.getElementById("copy-bib");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var txt = document.getElementById("bibtex").textContent;
      var done = function () {
        copyBtn.textContent = "Copied";
        setTimeout(function () { copyBtn.textContent = "Copy"; }, 1500);
      };
      if (navigator.clipboard) navigator.clipboard.writeText(txt).then(done, function () {});
    });
  }

  /* ---------- highlight current section in nav ---------- */
  var links = Array.prototype.slice.call(document.querySelectorAll(".topnav nav a"));
  if ("IntersectionObserver" in window && links.length) {
    var byId = {};
    links.forEach(function (l) { byId[l.getAttribute("href").slice(1)] = l; });
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && byId[en.target.id]) {
          links.forEach(function (l) { l.classList.remove("active"); });
          byId[en.target.id].classList.add("active");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(byId).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) obs.observe(el);
    });
  }
})();
