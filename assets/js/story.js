// Illustration du reseau debut de site
(function () {
  "use strict";

  // ---------- Hero: a small illustrative network where ~10% of links are hostile ----------
  var canvas = document.querySelector(".hero-network");
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext("2d");
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var HOSTILE = "#c2513e", OTHER = "#728397", NODE = "#9aa7b4";

    // Deterministic pseudo-random generator so the picture is the same at every visit.
    var seed = 66;
    function rand() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

    var nodes = [], edges = [], N = 120;
    for (var i = 0; i < N; i++) {
      // A few large communities and many small ones, like the real degree distribution.
      var size = Math.pow(rand(), 6);
      nodes.push({ x: rand(), y: rand(), r: 1.6 + size * 9, w: 0.2 + size * 6 });
    }
    // Links prefer large communities and nearby ones; one in ten is hostile.
    var totalW = nodes.reduce(function (s, n) { return s + n.w; }, 0);
    function pickWeighted() {
      var t = rand() * totalW;
      for (var k = 0; k < N; k++) { t -= nodes[k].w; if (t <= 0) return k; }
      return N - 1;
    }
    for (var e = 0; e < 230; e++) {
      var a = Math.floor(rand() * N), b = pickWeighted();
      if (a === b) continue;
      var dx = nodes[a].x - nodes[b].x, dy = nodes[a].y - nodes[b].y;
      if (Math.sqrt(dx * dx + dy * dy) > 0.55 && rand() < 0.7) continue;
      edges.push({ a: a, b: b, hostile: rand() < 0.096, t: rand() });
    }

    var start = null, DURATION = 2200;

    function resize() {
      var dpr = window.devicePixelRatio || 1;
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(reduceMotion || start === null ? 1 : Math.min(1, (performance.now() - start) / DURATION));
    }

    function place(n, w, h) {
      // Keep the network mostly on the right so the title stays readable.
      var left = w < 700 ? 0.05 : 0.38;
      return { x: (left + n.x * (0.98 - left)) * w, y: (0.06 + n.y * 0.86) * h };
    }

    function draw(progress) {
      var w = canvas.clientWidth, h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);
      // Ordinary links first, hostile links on top; hostile links appear last.
      [false, true].forEach(function (hostilePass) {
        edges.forEach(function (ed) {
          if (ed.hostile !== hostilePass) return;
          var appear = hostilePass ? 0.55 + ed.t * 0.4 : ed.t * 0.6;
          var p = Math.max(0, Math.min(1, (progress - appear) / 0.25));
          if (p <= 0) return;
          var A = place(nodes[ed.a], w, h), B = place(nodes[ed.b], w, h);
          ctx.beginPath();
          ctx.moveTo(A.x, A.y);
          ctx.lineTo(A.x + (B.x - A.x) * p, A.y + (B.y - A.y) * p);
          ctx.strokeStyle = hostilePass ? HOSTILE : OTHER;
          ctx.globalAlpha = hostilePass ? 0.9 : 0.28;
          ctx.lineWidth = hostilePass ? 1.8 : 1;
          ctx.stroke();
        });
      });
      ctx.globalAlpha = 1;
      nodes.forEach(function (n) {
        var P = place(n, w, h);
        ctx.beginPath();
        ctx.arc(P.x, P.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = NODE;
        ctx.fill();
      });
    }

    function frame(now) {
      if (start === null) start = now;
      var progress = Math.min(1, (now - start) / DURATION);
      draw(progress);
      if (progress < 1) window.requestAnimationFrame(frame);
    }

    window.addEventListener("resize", resize);
    resize();
    if (!reduceMotion) window.requestAnimationFrame(frame);
  }

  // ---------- Navigation: highlight the section being read ----------
  var links = Array.prototype.slice.call(document.querySelectorAll(".chapters li a"));
  var targets = links
    .map(function (l) { return document.getElementById(l.getAttribute("href").slice(1)); })
    .filter(Boolean);
  if (!targets.length) return;

  var list = document.querySelector(".chapters ul"), ticking = false, lastActive = null;
  function update() {
    ticking = false;
    // The active section is the last one whose start has scrolled above 40% of the screen height.
    var current = null;
    targets.forEach(function (t) { if (t.getBoundingClientRect().top < window.innerHeight * 0.4) current = t.id; });
    if (current === lastActive) return;
    lastActive = current;
    links.forEach(function (l) {
      var on = l.getAttribute("href") === "#" + current;
      l.classList.toggle("active", on);
      // On narrow screens the menu scrolls sideways: keep the active entry visible.
      if (on && list.scrollWidth > list.clientWidth) list.scrollLeft = l.parentNode.offsetLeft - 16;
    });
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
  }, { passive: true });
  update();
})();

// RQ3 reader question
(function () {
  const quiz = document.querySelector(".prediction-quiz");
  if (!quiz) return;
  const answers = {
    tone: "You’d think the nastiest digs would get the angriest comebacks, right? Turns out, how angry A sounded told us little about whether B would bite. Their history was a better clue.",
    history: "You called it! If B had linked to A before, B was much more likely to fire back. Especially if B had been busy posting links lately.",
    network: "A shared enemy? Juicy, but we’d bet on their history. Knowing who else they both picked fights with told us little extra about whether B would fire back."
  };
  const buttons = quiz.querySelectorAll("button[data-clue]");
  const result = quiz.querySelector(".prediction-answer");
  buttons.forEach(button => {
    button.addEventListener("click", () => {
      buttons.forEach(choice => choice.setAttribute("aria-pressed", String(choice === button)));
      result.textContent = answers[button.dataset.clue];
    });
  });
  quiz.hidden = false;
})();
