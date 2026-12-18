// Interactive charts of the data story. Plain SVG/HTML, no library.
// Data: window.STORY_DATA (assets/js/story-data.js). Each chart is drawn into an
// element with a data-chart attribute, redrawn when its width changes, and
// followed by a "Show the numbers" table so no value depends on hovering.
(function () {
  "use strict";
  var D = window.STORY_DATA;
  if (!D) return;

  var SVGNS = "http://www.w3.org/2000/svg";
  var C = {
    ink: "#1d2733", muted: "#5b6875", rule: "#dce2e8", grid: "#eef1f4",
    hostile: "#c2513e", other: "#728397", model: "#2f5d86",
    outcome: { silence: "#8796a5", target_inactive: "#c5ced7", renewed_exchange: "#2f6fb0",
               repeated_attack: "#d9962b", retaliation: "#c2513e" },
    terciles: { low: "#a9c3df", medium: "#5b8fc6", high: "#1f4f86" }
  };

  // ---------- small helpers ----------
  function svg(tag, attrs, parent) {
    var e = document.createElementNS(SVGNS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function html(tag, attrs, parent, text) {
    var e = document.createElement(tag);
    for (var k in attrs) {
      if (k === "class") e.className = attrs[k]; else e.setAttribute(k, attrs[k]);
    }
    if (text !== undefined) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  function text(parent, x, y, str, attrs) {
    var t = svg("text", Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function pct(x, d) { return (x * 100).toFixed(d === undefined ? 1 : d) + "%"; }
  function num(x) { return x.toLocaleString("en-US"); }
  function fmtHr(x) { return x.toFixed(2); }

  // One tooltip for the whole page. Content is built with textContent only.
  var tip = html("div", { "class": "viz-tip", role: "status", "aria-live": "polite" }, document.body);
  function showTip(evtOrEl, title, lines) {
    tip.textContent = "";
    lines.forEach(function (l) {
      var row = html("div", { "class": "viz-tip-row" }, tip);
      if (l.color) html("span", { "class": "viz-tip-key", style: "background:" + l.color }, row);
      html("strong", {}, row, l.value);
      if (l.label) html("span", {}, row, " " + l.label);
    });
    if (title) tip.insertBefore(html("div", { "class": "viz-tip-title" }, null, title), tip.firstChild);
    tip.style.display = "block";
    var x, y;
    if (evtOrEl && evtOrEl.clientX !== undefined && evtOrEl.clientX !== 0) { x = evtOrEl.clientX; y = evtOrEl.clientY; }
    else {
      var r = (evtOrEl.target || evtOrEl).getBoundingClientRect();
      x = r.left + r.width / 2; y = r.top;
    }
    var w = tip.offsetWidth, h = tip.offsetHeight;
    var left = Math.min(window.innerWidth - w - 8, Math.max(8, x + 14));
    var top = y - h - 12 < 8 ? y + 18 : y - h - 12;
    tip.style.left = left + "px";
    tip.style.top = top + "px";
  }
  function hideTip() { tip.style.display = "none"; }
  window.addEventListener("scroll", hideTip, { passive: true });

  function bindTip(el, getContent) {
    el.setAttribute("tabindex", "0");
    function on(e) { var c = getContent(); showTip(e, c.title, c.lines); }
    el.addEventListener("pointermove", on);
    el.addEventListener("pointerdown", on);
    el.addEventListener("focus", function () { var c = getContent(); showTip(el, c.title, c.lines); });
    el.addEventListener("pointerleave", hideTip);
    el.addEventListener("blur", hideTip);
  }

  // Segmented control (buttons with aria-pressed).
  function controls(parent, label, options, active, onChange) {
    var wrap = html("div", { "class": "viz-controls", role: "group", "aria-label": label }, parent);
    var buttons = options.map(function (o) {
      var b = html("button", { type: "button", "aria-pressed": String(o.id === active) }, wrap, o.label);
      b.addEventListener("click", function () {
        buttons.forEach(function (x) { x.setAttribute("aria-pressed", "false"); });
        b.setAttribute("aria-pressed", "true");
        onChange(o.id);
      });
      return b;
    });
    return wrap;
  }

  // "Show the numbers" table after each chart.
  function tableView(parent, caption, headers, rows) {
    var det = html("details", { "class": "table-view" }, parent);
    html("summary", {}, det, "Show the numbers");
    var wrap = html("div", { "class": "table-scroll" }, det);
    html("p", { "class": "table-caption" }, wrap, caption);
    var t = html("table", {}, wrap);
    var tr = html("tr", {}, html("thead", {}, t));
    headers.forEach(function (h, i) { html("th", { scope: "col", "class": i ? "num" : "" }, tr, h); });
    var tb = html("tbody", {}, t);
    rows.forEach(function (r) {
      var row = html("tr", {}, tb);
      r.forEach(function (c, i) { html(i ? "td" : "th", i ? { "class": "num" } : { scope: "row" }, row, c); });
    });
  }

  // Redraw a chart when its container width changes.
  function responsive(container, draw) {
    var last = 0;
    function run() {
      var w = Math.round(container.clientWidth);
      if (w && w !== last) { last = w; draw(w); }
    }
    if ("ResizeObserver" in window) new ResizeObserver(run).observe(container); else window.addEventListener("resize", run);
    run();
  }

  // Simple tween for SVG transitions (respects reduced motion).
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function tween(duration, step) {
    if (reduceMotion) { step(1); return; }
    var start = null;
    function f(now) {
      if (start === null) start = now;
      var t = Math.min(1, (now - start) / duration);
      step(1 - Math.pow(1 - t, 3));
      if (t < 1) requestAnimationFrame(f);
    }
    requestAnimationFrame(f);
  }

  var charts = {};

  // =====================================================================
  // RQ1. Sankey: first negative link -> prior history -> outcome (90 days)
  // =====================================================================
  charts.sankey = function (root) {
    var S = D.sankey, outs = S.outcomes, hist = S.history;
    var total = hist.reduce(function (s, h) { return s + h.n; }, 0);
    var outTotals = outs.map(function (o, j) { return hist.reduce(function (s, h) { return s + S.flows[h.id][j]; }, 0); });
    var focus = "all";
    var bar = html("div", { "class": "viz-bar" }, root);
    controls(bar, "Highlight a group of pairs", [{ id: "all", label: "All pairs" }].concat(hist.map(function (h) {
      return { id: h.id, label: h.label.replace(" prior links", "").replace("No prior link", "No prior link") };
    })), "all", function (id) { focus = id; applyFocus(); });
    var box = html("div", { "class": "viz-plot" }, root);
    var paths = [];

    function draw(W) {
      box.textContent = "";
      var narrow = W < 560;
      var H = narrow ? 380 : 430, nodeW = 12, gap = narrow ? 10 : 14;
      var s = svg("svg", { viewBox: "0 0 " + W + " " + H, width: W, height: H, role: "img",
        "aria-label": "Flows from the first negative link, through the number of prior links between the two communities, to the outcome after 90 days" }, box);
      var x0 = 0, x1 = Math.round(W * (narrow ? 0.36 : 0.40)), x2 = W - nodeW;
      var top = 8, avail = H - 16;
      function stack(values, k) {
        var usable = avail - gap * (k - 1), y = top, res = [];
        values.forEach(function (v) { var h = Math.max(3, usable * v / total); res.push({ y: y, h: h }); y += h + gap; });
        return res;
      }
      var hPos = stack(hist.map(function (h) { return h.n; }), hist.length);
      var oPos = stack(outTotals, outs.length);
      var unit = (avail - gap * (hist.length - 1)) / total;
      paths = [];
      function band(xa, ya0, ya1, xb, yb0, yb1) {
        var xm = (xa + xb) / 2;
        return "M" + xa + "," + ya0 + "C" + xm + "," + ya0 + " " + xm + "," + yb0 + " " + xb + "," + yb0 +
          "L" + xb + "," + yb1 + "C" + xm + "," + yb1 + " " + xm + "," + ya1 + " " + xa + "," + ya1 + "Z";
      }
      var gFlows = svg("g", {}, s);
      // first node -> history nodes
      var yFirst = top;
      hist.forEach(function (h, i) {
        var hh = h.n * (avail - gap * (hist.length - 1)) / total;
        var p = svg("path", { d: band(x0 + nodeW, yFirst, yFirst + hh, x1, hPos[i].y, hPos[i].y + hPos[i].h),
          fill: "#9aa7b4", "fill-opacity": 0.22 }, gFlows);
        p.__hist = h.id; p.__out = null;
        bindTip(p, function () { return { title: "First negative link → " + h.label,
          lines: [{ value: num(h.n), label: "pairs (" + pct(h.n / total) + " of all)" }] }; });
        paths.push(p);
        yFirst += hh;
      });
      // history -> outcomes
      var outOffset = outs.map(function () { return 0; });
      hist.forEach(function (h, i) {
        var off = 0;
        outs.forEach(function (o, j) {
          var v = S.flows[h.id][j]; if (!v) return;
          var hh = v * unit * (hPos[i].h / (h.n * unit));
          var oh = v * (oPos[j].h / outTotals[j]);
          var p = svg("path", { d: band(x1 + nodeW, hPos[i].y + off, hPos[i].y + off + hh, x2, oPos[j].y + outOffset[j], oPos[j].y + outOffset[j] + oh),
            fill: C.outcome[o.id], "fill-opacity": 0.42 }, gFlows);
          p.__hist = h.id; p.__out = o.id;
          bindTip(p, function () { return { title: h.label + " → " + o.label,
            lines: [{ value: num(v), label: "pairs", color: C.outcome[o.id] },
                    { value: pct(v / h.n), label: "of pairs with " + h.label.toLowerCase() }] }; });
          paths.push(p);
          off += hh; outOffset[j] += oh;
        });
      });
      // nodes
      var first = svg("rect", { x: x0, y: top, width: nodeW, height: avail, rx: 2, fill: C.ink }, s);
      bindTip(first, function () { return { title: "First negative link of a directed pair", lines: [{ value: num(total), label: "pairs followed for 90 days" }] }; });
      hist.forEach(function (h, i) {
        var r = svg("rect", { x: x1, y: hPos[i].y, width: nodeW, height: hPos[i].h, rx: 2, fill: "#6b7885", "class": "viz-node" }, s);
        bindTip(r, function () { return { title: h.label + " (" + num(h.n) + " pairs)",
          lines: outs.map(function (o, j) { return { value: pct(S.flows[h.id][j] / h.n), label: o.label, color: C.outcome[o.id] }; }) }; });
        r.addEventListener("click", function () { focus = focus === h.id ? "all" : h.id; syncButtons(); applyFocus(); });
        var lbl = narrow ? h.label.replace(" prior links", "").replace(" prior link", "") : h.label;
        text(s, x1 + nodeW + 6, hPos[i].y + hPos[i].h / 2 + 4, lbl, { "class": "viz-label viz-halo" });
      });
      outs.forEach(function (o, j) {
        var r = svg("rect", { x: x2, y: oPos[j].y, width: nodeW, height: oPos[j].h, rx: 2, fill: C.outcome[o.id] }, s);
        bindTip(r, function () { return { title: o.label, lines: [{ value: num(outTotals[j]), label: "pairs (" + pct(outTotals[j] / total) + ")", color: C.outcome[o.id] }] }; });
        var t = text(s, x2 - 6, oPos[j].y + oPos[j].h / 2 + 4, "", { "text-anchor": "end", "class": "viz-label viz-halo" });
        var a = svg("tspan", { "font-weight": 600 }, t); a.textContent = o.label + " ";
        var b = svg("tspan", { fill: C.muted }, t); b.textContent = pct(outTotals[j] / total);
      });
      text(s, x0 + nodeW + 6, top + 14, narrow ? num(total) + " pairs" : "First negative link (" + num(total) + " pairs)", { "class": "viz-label viz-halo", "font-weight": 600 });
      applyFocus();
    }
    function syncButtons() {
      bar.querySelectorAll("button").forEach(function (b, i) {
        var id = i === 0 ? "all" : hist[i - 1].id;
        b.setAttribute("aria-pressed", String(id === focus));
      });
    }
    function applyFocus() {
      paths.forEach(function (p) {
        var on = focus === "all" || p.__hist === focus;
        p.setAttribute("fill-opacity", on ? (p.__out ? 0.5 : 0.3) : 0.06);
      });
    }
    responsive(box, draw);
    tableView(root, "Outcome within 90 days of the first negative link, by number of prior links between A and B (number of directed pairs)",
      ["Prior links"].concat(outs.map(function (o) { return o.label; })).concat(["Total"]),
      hist.map(function (h) { return [h.label].concat(S.flows[h.id].map(function (v) { return num(v) + " (" + pct(v / h.n) + ")"; })).concat([num(h.n)]); })
        .concat([["All pairs"].concat(outTotals.map(function (v) { return num(v) + " (" + pct(v / total) + ")"; })).concat([num(total)])]));
  };

  // =====================================================================
  // RQ1. History gradient within terciles of B's activity
  // =====================================================================
  charts.activity = function (root) {
    var A = D.activity, metric = "retaliation";
    var names = { low: "Low activity of B", medium: "Medium activity of B", high: "High activity of B" };
    var bar = html("div", { "class": "viz-bar" }, root);
    controls(bar, "Outcome shown", [{ id: "retaliation", label: "Hostile reply from B" }, { id: "continued", label: "Any further link" }],
      metric, function (id) { metric = id; draw(lastW); });
    var box = html("div", { "class": "viz-plot" }, root), lastW = 0;
    function draw(W) {
      lastW = W; box.textContent = "";
      var H = 300, m = { l: 46, r: W < 560 ? 92 : 150, t: 16, b: 40 };
      var s = svg("svg", { viewBox: "0 0 " + W + " " + H, width: W, height: H, role: "img",
        "aria-label": "Share of pairs with " + (metric === "retaliation" ? "a hostile reply" : "any further link") + " by number of prior links, for three levels of activity of B" }, box);
      var max = metric === "retaliation" ? 0.18 : 1, step = metric === "retaliation" ? 0.05 : 0.25;
      var iw = W - m.l - m.r, ih = H - m.t - m.b;
      function X(i) { return m.l + iw * (i + 0.5) / A.bins.length; }
      function Y(v) { return m.t + ih * (1 - v / max); }
      for (var v = 0; v <= max + 1e-9; v += step) {
        svg("line", { x1: m.l, x2: m.l + iw, y1: Y(v), y2: Y(v), stroke: v === 0 ? C.rule : C.grid }, s);
        text(s, m.l - 8, Y(v) + 4, pct(v, 0), { "text-anchor": "end", "class": "viz-tick" });
      }
      A.labels.forEach(function (l, i) { text(s, X(i), H - m.b + 20, l, { "text-anchor": "middle", "class": "viz-tick" }); });
      text(s, m.l + iw / 2, H - 4, "Prior links between A and B", { "text-anchor": "middle", "class": "viz-axis-title" });
      A.terciles.forEach(function (t) {
        var vals = A[metric][t];
        svg("polyline", { points: vals.map(function (v, i) { return X(i) + "," + Y(v); }).join(" "),
          fill: "none", stroke: C.terciles[t], "stroke-width": 2, "stroke-linejoin": "round", "stroke-linecap": "round" }, s);
        vals.forEach(function (v, i) { svg("circle", { cx: X(i), cy: Y(v), r: 4, fill: C.terciles[t], stroke: "#fff", "stroke-width": 2 }, s); });
      });
      // end labels, spread apart when they collide
      var ends = A.terciles.map(function (t) { return { t: t, y: Y(A[metric][t][3]) }; }).sort(function (a, b) { return a.y - b.y; });
      for (var k = 1; k < ends.length; k++) if (ends[k].y - ends[k - 1].y < 15) ends[k].y = ends[k - 1].y + 15;
      ends.forEach(function (e) {
        var x = X(3) + 10;
        svg("line", { x1: X(3) + 5, x2: x - 1, y1: Y(A[metric][e.t][3]), y2: e.y - 4, stroke: C.terciles[e.t], "stroke-width": 1 }, s);
        text(s, x + 2, e.y, (W < 560 ? e.t.charAt(0).toUpperCase() + e.t.slice(1) : names[e.t]), { "class": "viz-label" });
      });
      // hover columns
      A.bins.forEach(function (b, i) {
        var hit = svg("rect", { x: m.l + iw * i / A.bins.length, y: m.t, width: iw / A.bins.length, height: ih, fill: "transparent", "class": "viz-hit" }, s);
        bindTip(hit, function () {
          return { title: A.labels[i] + " prior links", lines: A.terciles.map(function (t) {
            return { value: pct(A[metric][t][i]), label: names[t].toLowerCase(), color: C.terciles[t] }; }) };
        });
      });
    }
    responsive(box, draw);
    tableView(root, "Share of first negative links followed within 90 days by a hostile reply from B, or by any further link, by prior links and by tercile of B's activity",
      ["Prior links", "Hostile reply, low activity", "Hostile reply, medium", "Hostile reply, high", "Any further link, low", "Any further link, medium", "Any further link, high"],
      A.bins.map(function (b, i) {
        return [A.labels[i]].concat(A.terciles.map(function (t) { return pct(A.retaliation[t][i]); }))
          .concat(A.terciles.map(function (t) { return pct(A.continued[t][i]); }));
      }));
  };

  // =====================================================================
  // RQ1. Cox hazard ratios (forest plot, two models)
  // =====================================================================
  charts.cox = function (root) {
    var X0 = D.cox, model = "base", lastW = 0, cur = {}, rows = [];
    var bar = html("div", { "class": "viz-bar" }, root);
    controls(bar, "Model", [{ id: "base", label: "History and activity" }, { id: "sim", label: "+ audience similarity" }], model,
      function (id) {
        var from = JSON.parse(JSON.stringify(cur)); model = id;
        var to = target();
        tween(450, function (t) {
          X0.order.forEach(function (k) {
            var a = from[k] || to[k], b = to[k];
            if (!a || !b) return;
            cur[k] = { hr: a.hr + (b.hr - a.hr) * t, lo: a.lo + (b.lo - a.lo) * t, hi: a.hi + (b.hi - a.hi) * t, show: b.show };
          });
          place();
        });
      });
    var box = html("div", { "class": "viz-plot" }, root);
    function target() {
      var r = X0.models[model].rows, out = {};
      X0.order.forEach(function (k) { out[k] = r[k] ? { hr: r[k].hr, lo: r[k].lo, hi: r[k].hi, show: true } : { hr: 1, lo: 1, hi: 1, show: false }; });
      return out;
    }
    cur = target();
    var geo = null;
    function draw(W) {
      lastW = W; box.textContent = "";
      var narrow = W < 560, rowH = 38, m = { l: narrow ? 150 : 230, r: 52, t: 26, b: 44 };
      var H = m.t + rowH * X0.order.length + m.b;
      var s = svg("svg", { viewBox: "0 0 " + W + " " + H, width: W, height: H, role: "img",
        "aria-label": "Hazard ratios of a negative reply from B, with 95% confidence intervals" }, box);
      var lo = Math.log(0.5), hi = Math.log(4), iw = W - m.l - m.r;
      function X(v) { return m.l + iw * (Math.log(v) - lo) / (hi - lo); }
      (narrow ? [0.5, 1, 2, 4] : [0.5, 0.75, 1, 1.5, 2, 3, 4]).forEach(function (v) {
        svg("line", { x1: X(v), x2: X(v), y1: m.t - 6, y2: H - m.b, stroke: v === 1 ? "#9aa7b4" : C.grid, "stroke-width": v === 1 ? 1.5 : 1 }, s);
        text(s, X(v), H - m.b + 18, "×" + v, { "text-anchor": "middle", "class": "viz-tick" });
      });
      text(s, X(1) - 6, m.t - 10, "less likely", { "text-anchor": "end", "class": "viz-tick" });
      text(s, X(1) + 6, m.t - 10, "more likely", { "class": "viz-tick" });
      text(s, m.l + iw / 2, H - 6, narrow ? "Hazard ratio (log scale)" : "Hazard ratio of a negative reply from B (log scale)", { "text-anchor": "middle", "class": "viz-axis-title" });
      rows = X0.order.map(function (k, i) {
        var y = m.t + rowH * (i + 0.5);
        var label = text(s, m.l - 12, y + 4, narrow ? X0.labels[k].replace(" (×2.7)", "").replace(" (vs body)", "").replace(" (0 → 1)", "") : X0.labels[k], { "text-anchor": "end", "class": "viz-label" });
        var g = svg("g", {}, s);
        var color = k === "negative" ? C.hostile : C.model;
        var ci = svg("line", { y1: y, y2: y, stroke: color, "stroke-width": 2, "stroke-linecap": "round" }, g);
        var dot = svg("circle", { cy: y, r: 5.5, fill: color, stroke: "#fff", "stroke-width": 2 }, g);
        var val = text(s, 0, y + 4, "", { "class": "viz-value" });
        var hit = svg("rect", { x: 0, y: y - rowH / 2, width: W, height: rowH, fill: "transparent", "class": "viz-hit" }, s);
        bindTip(hit, function () {
          var r = X0.models[model].rows[k];
          if (!r) return { title: X0.labels[k], lines: [{ value: "Not in this model", label: "" }] };
          return { title: X0.labels[k], lines: [{ value: "×" + fmtHr(r.hr), label: "hazard ratio", color: color },
            { value: fmtHr(r.lo) + " to " + fmtHr(r.hi), label: "95% CI" },
            { value: r.p < 0.001 ? "< 0.001" : r.p.toFixed(3), label: "p-value" }] };
        });
        return { k: k, ci: ci, dot: dot, val: val, label: label };
      });
      geo = { X: X, iw: iw, m: m };
      place();
    }
    function place() {
      if (!geo) return;
      rows.forEach(function (r) {
        var c = cur[r.k], vis = c.show;
        r.ci.setAttribute("x1", geo.X(c.lo)); r.ci.setAttribute("x2", geo.X(c.hi));
        r.dot.setAttribute("cx", geo.X(c.hr));
        r.val.setAttribute("x", geo.X(Math.max(c.hi, c.hr)) + 8);
        r.val.textContent = vis ? "×" + fmtHr(X0.models[model].rows[r.k] ? X0.models[model].rows[r.k].hr : c.hr) : "";
        [r.ci, r.dot].forEach(function (e) { e.style.opacity = vis ? 1 : 0; });
        r.label.style.opacity = vis ? 1 : 0.35;
      });
    }
    responsive(box, draw);
    var base = X0.models.base.rows, sim = X0.models.sim.rows;
    tableView(root, "Cox model of the time until a negative link from B to A: hazard ratios with 95% confidence intervals (standard errors clustered by target community)",
      ["Covariate", "History and activity", "+ audience similarity"],
      X0.order.map(function (k) {
        function f(r) { return r ? "×" + fmtHr(r.hr) + " (" + fmtHr(r.lo) + "–" + fmtHr(r.hi) + ")" : "not in model"; }
        return [X0.labels[k], f(base[k]), f(sim[k])];
      }));
  };

  // =====================================================================
  // RQ2. Standardisation stepper
  // =====================================================================
  charts.rq2 = function (root) {
    var R = D.rq2, step = 0, max = 0.012;
    var notes = [
      "Raw rates: pairs with a common enemy connect slightly more often.",
      "Comparing pairs of the same activity makes the gap larger, so activity does not explain it.",
      "Comparing pairs that are equally active and share the same number of targets: the gap disappears."
    ];
    var bar = html("div", { "class": "viz-bar" }, root);
    controls(bar, "Comparison", R.steps.map(function (s, i) { return { id: i, label: ["Raw", "Same activity", "Same activity and overlap"][i] }; }), 0,
      function (id) { step = id; update(); });
    var box = html("div", { "class": "viz-hbars" }, root);
    var ratioBox = html("div", { "class": "viz-ratio" }, box);
    var ratioVal = html("span", { "class": "viz-ratio-value" }, ratioBox, "");
    html("span", { "class": "viz-ratio-label" }, ratioBox, "connection ratio, shared enemy vs reference");
    function row(label, color, withNull) {
      var r = html("div", { "class": "viz-hrow" }, box);
      html("div", { "class": "viz-hlabel" }, r, label);
      var track = html("div", { "class": "viz-htrack" }, r);
      if (withNull) {
        var band = html("div", { "class": "viz-null", style: "left:" + (R.null.lo / max * 100) + "%;width:" + ((R.null.hi - R.null.lo) / max * 100) + "%" }, track);
        bindTip(band, function () { return { title: "Shuffled-sign null model", lines: [{ value: pct(R.null.lo, 2) + " to " + pct(R.null.hi, 2), label: "central 95% of " + R.null.n + " shuffles" }] }; });
      }
      var fill = html("div", { "class": "viz-hfill", style: "background:" + color }, track);
      var val = html("div", { "class": "viz-hvalue" }, track);
      return { fill: fill, val: val };
    }
    var a = row("Shared negative target", C.hostile, true);
    var b = row("Shared non-negative target only (reference)", C.other, false);
    var note = html("p", { "class": "viz-note" }, box, "");
    var axis = html("div", { "class": "viz-haxis" }, box);
    [0, 0.004, 0.008, 0.012].forEach(function (v) { html("span", { style: "left:" + (v / max * 100) + "%" }, axis, pct(v, 1)); });
    bindTip(a.fill, function () { var s = R.steps[step]; return { title: "Shared negative target", lines: [{ value: pct(s.neg, 2), label: "connect within 90 days", color: C.hostile }] }; });
    bindTip(b.fill, function () { var s = R.steps[step]; return { title: "Reference, " + s.label.toLowerCase(), lines: [{ value: pct(s.ref, 2), label: "connect within 90 days", color: C.other }] }; });
    function update() {
      var s = R.steps[step];
      a.fill.style.width = (s.neg / max * 100) + "%"; a.val.textContent = pct(s.neg, 2); a.val.style.left = (s.neg / max * 100) + "%";
      b.fill.style.width = (s.ref / max * 100) + "%"; b.val.textContent = pct(s.ref, 2); b.val.style.left = (s.ref / max * 100) + "%";
      ratioVal.textContent = s.ratio.toFixed(2);
      ratioBox.classList.toggle("is-below", s.ratio < 1);
      note.textContent = notes[step];
    }
    update();
    tableView(root, "Share of previously unlinked pairs that connect within 90 days of 1 January 2016",
      ["Comparison", "Shared negative target", "Reference", "Ratio"],
      R.steps.map(function (s) { return [s.label, pct(s.neg, 2), pct(s.ref, 2), s.ratio.toFixed(2)]; })
        .concat([["Shuffled-sign null model (shared negative rate)", pct(R.null.mean, 2) + " (" + pct(R.null.lo, 2) + "–" + pct(R.null.hi, 2) + ")", "", ""]]));
  };

  // =====================================================================
  // RQ3. Who strikes back: escalation rate grid (descriptive)
  // =====================================================================
  charts.who = function (root) {
    var W0 = D.who;
    var steps = [[0.005, "#f6e4e0"], [0.015, "#eebcb0"], [0.03, "#de8f7b"], [0.06, "#c95c45"], [1, "#9a3926"]];
    function fill(r) { for (var i = 0; i < steps.length; i++) if (r < steps[i][0]) return steps[i][1]; return steps[steps.length - 1][1]; }
    var grid = html("div", { "class": "viz-grid", role: "table", "aria-label": "Share of first attacks followed by a hostile reply within 30 days" }, root);
    html("div", { "class": "viz-grid-corner" }, grid, "");
    html("div", { "class": "viz-grid-head viz-grid-span" }, grid, "Links posted by B in the 30 days before the attack");
    html("div", { "class": "viz-grid-corner" }, grid, "");
    W0.activity.forEach(function (a) { html("div", { "class": "viz-grid-col" }, grid, a); });
    [["yes", "B had linked to A before"], ["no", "B had never linked to A"]].forEach(function (row) {
      html("div", { "class": "viz-grid-row" }, grid, row[1]);
      W0[row[0]].forEach(function (c, i) {
        var r = c[0] / c[1];
        var cell = html("div", { "class": "viz-cell" + (r >= 0.03 ? " is-dark" : ""), style: "background:" + fill(r), role: "cell" }, grid);
        html("strong", {}, cell, pct(r));
        html("span", {}, cell, c[0] + " of " + num(c[1]));
        bindTip(cell, function () { return { title: row[1] + ", B posted " + W0.activity[i] + " links in the previous 30 days",
          lines: [{ value: pct(r), label: "followed by a hostile reply" }, { value: c[0] + " of " + num(c[1]), label: "first attacks" }] }; });
      });
    });
    var legend = html("div", { "class": "viz-scale" }, root);
    html("span", {}, legend, "Share with a hostile reply:");
    ["< 0.5%", "0.5–1.5%", "1.5–3%", "3–6%", "≥ 6%"].forEach(function (l, i) {
      var it = html("span", { "class": "viz-scale-item" }, legend);
      html("i", { style: "background:" + steps[i][1] }, it);
      it.appendChild(document.createTextNode(l));
    });
    tableView(root, "First attacks followed by a hostile reply within 30 days, all 31,909 first attacks (2014–2017, descriptive)",
      ["B's links in the previous 30 days"].concat(W0.activity),
      [["B had linked to A before"].concat(W0.yes.map(function (c) { return c[0] + " / " + num(c[1]) + " (" + pct(c[0] / c[1]) + ")"; })),
       ["B had never linked to A"].concat(W0.no.map(function (c) { return c[0] + " / " + num(c[1]) + " (" + pct(c[0] / c[1]) + ")"; }))]);
  };

  // =====================================================================
  // RQ3. Inspection budget slider (test period)
  // =====================================================================
  charts.inspect = function (root) {
    var I = D.inspection, curve = I.curve, idx = 1;
    var tiles = html("div", { "class": "viz-tiles" }, root);
    function tile(label) { var t = html("div", { "class": "viz-tile" }, tiles); var v = html("strong", {}, t, ""); html("span", {}, t, label); return v; }
    var tInspected = tile("attacks inspected"), tFound = tile("escalations found, of " + I.positives),
        tFalse = tile("false alerts"), tRandom = tile("found by random picking");
    var dots = html("div", { "class": "viz-dots", "aria-hidden": "true" }, root);
    for (var i = 0; i < I.positives; i++) html("i", {}, dots);
    var ctrl = html("div", { "class": "viz-slider" }, root);
    var lab = html("label", { "for": "inspect-range" }, ctrl, "Share of attacks you can inspect, highest risk first");
    var range = html("input", { type: "range", id: "inspect-range", min: 0, max: curve.length - 1, step: 1, value: idx }, ctrl);
    var presets = html("div", { "class": "viz-controls" }, ctrl);
    [[0.01, "1%"], [0.05, "5%"], [0.10, "10%"], [0.25, "25%"]].forEach(function (p) {
      var b = html("button", { type: "button" }, presets, p[1]);
      b.addEventListener("click", function () { idx = curve.findIndex(function (r) { return Math.abs(r.share - p[0]) < 1e-9; }); range.value = idx; update(); });
    });
    range.addEventListener("input", function () { idx = +range.value; update(); });
    var box = html("div", { "class": "viz-plot" }, root), geo = null, marker = null;
    function draw(W) {
      box.textContent = "";
      var H = 300, m = { l: 46, r: 16, t: 14, b: 42 }, iw = W - m.l - m.r, ih = H - m.t - m.b;
      var s = svg("svg", { viewBox: "0 0 " + W + " " + H, width: W, height: H, role: "img",
        "aria-label": "Escalations found when inspecting attacks in the model's order, compared with random picking" }, box);
      var xmax = 0.5, ymax = I.positives;
      function X(v) { return m.l + iw * v / xmax; }
      function Y(v) { return m.t + ih * (1 - v / ymax); }
      [0, 20, 40, 60].forEach(function (v) {
        svg("line", { x1: m.l, x2: m.l + iw, y1: Y(v), y2: Y(v), stroke: v === 0 ? C.rule : C.grid }, s);
        text(s, m.l - 8, Y(v) + 4, v, { "text-anchor": "end", "class": "viz-tick" });
      });
      [0, 0.1, 0.2, 0.3, 0.4, 0.5].forEach(function (v) { text(s, X(v), H - m.b + 18, pct(v, 0), { "text-anchor": "middle", "class": "viz-tick" }); });
      text(s, m.l + iw / 2, H - 6, "Share of attacks inspected, highest risk first", { "text-anchor": "middle", "class": "viz-axis-title" });
      svg("line", { x1: X(0), y1: Y(I.positives), x2: X(xmax), y2: Y(I.positives), stroke: C.rule }, s);
      text(s, X(xmax), Y(I.positives) - 5, "all " + I.positives + " escalations", { "text-anchor": "end", "class": "viz-tick" });
      var pr = "M" + X(0) + "," + Y(0) + " L" + X(xmax) + "," + Y(curve[curve.length - 1].random_expected);
      svg("path", { d: pr, stroke: C.other, "stroke-width": 2, fill: "none" }, s);
      text(s, X(0.48), Y(curve[95].random_expected) + 20, "Random picking", { "class": "viz-label", fill: C.muted, "text-anchor": "end" });
      var d = "M" + X(0) + "," + Y(0);
      var prevFound = 0;
      curve.forEach(function (r) {
        // steps-post: the count found after inspecting a share r.share is reached at r.share
        d += " L" + X(r.share) + "," + Y(prevFound) + " L" + X(r.share) + "," + Y(r.found);
        prevFound = r.found;
      });
      svg("path", { d: d, stroke: C.model, "stroke-width": 2, fill: "none", "stroke-linejoin": "round" }, s);
      text(s, X(0.2), Y(curve[39].found) + 22, "Model: detailed history", { "class": "viz-label", fill: C.model, "font-weight": 600 });
      marker = svg("g", {}, s);
      var vline = svg("line", { y1: m.t, y2: m.t + ih, stroke: C.ink, "stroke-width": 1 }, marker);
      var dm = svg("circle", { r: 5.5, fill: C.model, stroke: "#fff", "stroke-width": 2 }, marker);
      var dr = svg("circle", { r: 5, fill: C.other, stroke: "#fff", "stroke-width": 2 }, marker);
      geo = { X: X, Y: Y, vline: vline, dm: dm, dr: dr };
      // click / drag on the plot moves the selection
      var hit = svg("rect", { x: m.l, y: m.t, width: iw, height: ih, fill: "transparent", style: "cursor:ew-resize" }, s);
      function pick(e) {
        var r = s.getBoundingClientRect(), share = (e.clientX - r.left - m.l) / iw * xmax;
        idx = Math.max(0, Math.min(curve.length - 1, Math.round(share / 0.005) - 1)); range.value = idx; update();
      }
      hit.addEventListener("pointerdown", function (e) { pick(e); hit.setPointerCapture(e.pointerId); });
      hit.addEventListener("pointermove", function (e) { if (e.buttons) pick(e); });
      update();
    }
    function update() {
      var r = curve[idx];
      tInspected.textContent = num(r.inspected) + " (" + pct(r.share, r.share < 0.1 ? 1 : 0) + ")";
      tFound.textContent = r.found;
      tFalse.textContent = num(r.false_alerts);
      tRandom.textContent = "≈ " + r.random_expected.toFixed(1);
      dots.querySelectorAll("i").forEach(function (d, i) { d.className = i < r.found ? "is-found" : ""; });
      lab.textContent = "Share of attacks you can inspect, highest risk first: " + pct(r.share, r.share < 0.1 ? 1 : 0);
      if (geo) {
        var x = geo.X(r.share);
        geo.vline.setAttribute("x1", x); geo.vline.setAttribute("x2", x);
        geo.dm.setAttribute("cx", x); geo.dm.setAttribute("cy", geo.Y(r.found));
        geo.dr.setAttribute("cx", x); geo.dr.setAttribute("cy", geo.Y(r.random_expected));
      }
    }
    responsive(box, draw);
    var pick = [0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.3, 0.5];
    tableView(root, "Test period (" + num(I.n) + " first attacks, " + I.positives + " escalations): escalations found when inspecting the highest-ranked attacks first",
      ["Share inspected", "Attacks inspected", "Escalations found", "False alerts", "Missed", "Random picking (expected)"],
      curve.filter(function (r) { return pick.some(function (p) { return Math.abs(p - r.share) < 1e-9; }); })
        .map(function (r) { return [pct(r.share, 1), num(r.inspected), r.found, num(r.false_alerts), r.missed, r.random_expected.toFixed(1)]; }));
  };

  // =====================================================================
  // RQ3. Model leaderboard: validation and test average precision
  // =====================================================================
  charts.models = function (root) {
    var M = D.models, rows = M.rows.slice().sort(function (a, b) { return a.val[0] - b.val[0]; });
    var legend = html("div", { "class": "viz-legend" }, root);
    [["Validation (used to choose models)", C.other], ["Test (two final models)", C.hostile]].forEach(function (l) {
      var it = html("span", {}, legend); html("i", { style: "background:" + l[1] }, it); it.appendChild(document.createTextNode(l[0]));
    });
    var box = html("div", { "class": "viz-plot" }, root);
    function draw(W) {
      box.textContent = "";
      var narrow = W < 560, rowH = 36, m = { l: narrow ? 150 : 270, r: 20, t: 10, b: 44 };
      var H = m.t + rowH * rows.length + m.b, iw = W - m.l - m.r, xmax = 0.42;
      var s = svg("svg", { viewBox: "0 0 " + W + " " + H, width: W, height: H, role: "img",
        "aria-label": "Average precision of each model on validation, and on test for the two final models, with 95% bootstrap intervals" }, box);
      function X(v) { return m.l + iw * v / xmax; }
      [0, 0.1, 0.2, 0.3, 0.4].forEach(function (v) {
        svg("line", { x1: X(v), x2: X(v), y1: m.t, y2: H - m.b, stroke: v === 0 ? C.rule : C.grid }, s);
        text(s, X(v), H - m.b + 18, v.toFixed(1), { "text-anchor": "middle", "class": "viz-tick" });
      });
      text(s, m.l + iw / 2, H - 6, narrow ? "Average precision" : "Average precision (higher is better; a constant score gets about 0.01)", { "text-anchor": "middle", "class": "viz-axis-title" });
      rows.forEach(function (r, i) {
        var y = m.t + rowH * (i + 0.5), final = !!r.test;
        var short = { "Basic history + 86 text features": "Basic + 86 text", "Detailed history + network": "Detailed + network",
          "Detailed history + network + text": "Detailed + net. + text", "Random forest: detailed history + text": "Forest: detailed + text",
          "Detailed history": "Detailed history", "Detailed history + text": "Detailed + text" };
        var lbl = narrow && short[r.label] ? short[r.label] : r.label;
        text(s, m.l - 12, y + 4, lbl, { "text-anchor": "end", "class": "viz-label", "font-weight": final ? 600 : 400 });
        var yv = final ? y - 6 : y;
        svg("line", { x1: X(r.val[1]), x2: X(r.val[2]), y1: yv, y2: yv, stroke: C.other, "stroke-width": 2, "stroke-linecap": "round" }, s);
        svg("circle", { cx: X(r.val[0]), cy: yv, r: 5, fill: C.other, stroke: "#fff", "stroke-width": 2 }, s);
        if (final) {
          var yt = y + 6;
          svg("line", { x1: X(r.test[1]), x2: X(r.test[2]), y1: yt, y2: yt, stroke: C.hostile, "stroke-width": 2, "stroke-linecap": "round" }, s);
          svg("circle", { cx: X(r.test[0]), cy: yt, r: 5, fill: C.hostile, stroke: "#fff", "stroke-width": 2 }, s);
        }
        var hit = svg("rect", { x: 0, y: y - rowH / 2, width: W, height: rowH, fill: "transparent", "class": "viz-hit" }, s);
        bindTip(hit, function () {
          var lines = [{ value: r.val[0].toFixed(3), label: "validation AP (" + r.val[1].toFixed(3) + "–" + r.val[2].toFixed(3) + ")", color: C.other }];
          if (final) lines.push({ value: r.test[0].toFixed(3), label: "test AP (" + r.test[1].toFixed(3) + "–" + r.test[2].toFixed(3) + ")", color: C.hostile });
          else lines.push({ value: "Not tested", label: "set aside on validation" });
          return { title: r.label, lines: lines };
        });
      });
    }
    responsive(box, draw);
    tableView(root, "Average precision with 95% bootstrap intervals. Constant score: 0.013 on validation, 0.010 on test.",
      ["Model", "Validation AP", "Test AP"],
      M.rows.map(function (r) {
        return [r.label, r.val[0].toFixed(3) + " (" + r.val[1].toFixed(3) + "–" + r.val[2].toFixed(3) + ")",
          r.test ? r.test[0].toFixed(3) + " (" + r.test[1].toFixed(3) + "–" + r.test[2].toFixed(3) + ")" : "not evaluated"];
      }));
  };


  // ---------- shared renderers ----------
  // Bar with a rounded data end and a square baseline end.
  function barPath(x0, y, w, h) {
    var r = Math.min(4, w / 2, h / 2);
    if (w <= 0) return "";
    return "M" + x0 + "," + y + "h" + (w - r) + "a" + r + "," + r + " 0 0 1 " + r + "," + r +
      "v" + (h - 2 * r) + "a" + r + "," + r + " 0 0 1 " + (-r) + "," + r + "h" + (-(w - r)) + "z";
  }

  // Horizontal bars, optional confidence whiskers. cfg.rows: {label, value, lo, hi, color, tip()}
  function hbarChart(box, W, cfg) {
    box.textContent = "";
    var narrow = W < 560, rowH = cfg.rowH || 44, barH = 18;
    var m = { l: narrow ? (cfg.labelNarrow || 128) : (cfg.label || 230), r: 64, t: 6, b: 46 };
    var H = m.t + rowH * cfg.rows.length + m.b, iw = W - m.l - m.r;
    var s = svg("svg", { viewBox: "0 0 " + W + " " + H, width: W, height: H, role: "img", "aria-label": cfg.aria }, box);
    function X(v) { return m.l + iw * v / cfg.max; }
    (narrow && cfg.ticksNarrow ? cfg.ticksNarrow : cfg.ticks).forEach(function (v) {
      svg("line", { x1: X(v), x2: X(v), y1: m.t, y2: H - m.b, stroke: v === 0 ? C.rule : C.grid }, s);
      text(s, X(v), H - m.b + 18, cfg.fmt(v), { "text-anchor": "middle", "class": "viz-tick" });
    });
    text(s, m.l + iw / 2, H - 6, narrow && cfg.axisNarrow ? cfg.axisNarrow : cfg.axis, { "text-anchor": "middle", "class": "viz-axis-title" });
    cfg.rows.forEach(function (r, i) {
      var y = m.t + rowH * (i + 0.5);
      var lines = wrapLabel(narrow && r.short ? r.short : r.label, narrow ? 16 : 42);
      var t = text(s, m.l - 12, y + 4 - (lines.length - 1) * 8, "", { "text-anchor": "end", "class": "viz-label" });
      lines.forEach(function (l, k) { var ts = svg("tspan", { x: m.l - 12, dy: k ? 16 : 0 }, t); ts.textContent = l; });
      svg("path", { d: barPath(X(0), y - barH / 2, Math.max(0, X(r.value) - X(0)), barH), fill: r.color }, s);
      var end = r.value;
      if (r.lo !== undefined) {
        svg("line", { x1: X(r.lo), x2: X(r.hi), y1: y, y2: y, stroke: C.ink, "stroke-width": 1.5 }, s);
        [r.lo, r.hi].forEach(function (v) { svg("line", { x1: X(v), x2: X(v), y1: y - 5, y2: y + 5, stroke: C.ink, "stroke-width": 1.5 }, s); });
        end = Math.max(r.value, r.hi);
      }
      text(s, X(end) + 8, y + 4, cfg.valueFmt(r.value), { "class": "viz-value", "font-weight": 600 });
      var hit = svg("rect", { x: 0, y: y - rowH / 2, width: W, height: rowH, fill: "transparent", "class": "viz-hit" }, s);
      bindTip(hit, r.tip);
    });
  }
  function wrapLabel(str, max) {
    if (str.length <= max) return [str];
    var words = str.split(" "), lines = [""];
    words.forEach(function (w) {
      var cur = lines[lines.length - 1];
      if ((cur + " " + w).trim().length > max && cur) lines.push(w); else lines[lines.length - 1] = (cur + " " + w).trim();
    });
    return lines.slice(0, 2);
  }

  // =====================================================================
  // RQ1. Audience similarity by outcome (interquartile range + median)
  // =====================================================================
  charts.similarity = function (root) {
    var rows = D.similarity.slice().sort(function (a, b) { return b.median - a.median; });
    var random = D.similarity.filter(function (r) { return r.id === "random"; })[0];
    var box = html("div", { "class": "viz-plot" }, root);
    responsive(box, function (W) {
      box.textContent = "";
      var narrow = W < 560, rowH = 42, m = { l: narrow ? 120 : 170, r: 24, t: 26, b: 46 };
      var H = m.t + rowH * rows.length + m.b, iw = W - m.l - m.r;
      var s = svg("svg", { viewBox: "0 0 " + W + " " + H, width: W, height: H, role: "img",
        "aria-label": "Median and interquartile range of audience similarity between A and B, by outcome" }, box);
      function X(v) { return m.l + iw * v; }
      [0, 0.2, 0.4, 0.6, 0.8, 1].forEach(function (v) {
        svg("line", { x1: X(v), x2: X(v), y1: m.t, y2: H - m.b, stroke: C.grid }, s);
        text(s, X(v), H - m.b + 18, v.toFixed(1), { "text-anchor": "middle", "class": "viz-tick" });
      });
      svg("line", { x1: X(random.median), x2: X(random.median), y1: m.t - 6, y2: H - m.b, stroke: "#9aa7b4", "stroke-width": 1.5 }, s);
      text(s, X(random.median), m.t - 12, "random pairs: " + random.median.toFixed(2), { "text-anchor": "middle", "class": "viz-tick" });
      text(s, m.l + iw / 2, H - 6, narrow ? "Audience similarity" : "Audience similarity between A and B (cosine)", { "text-anchor": "middle", "class": "viz-axis-title" });
      rows.forEach(function (r, i) {
        var y = m.t + rowH * (i + 0.5), col = r.id === "random" ? "#9aa7b4" : C.outcome[r.id];
        text(s, m.l - 12, y + 4, r.label, { "text-anchor": "end", "class": "viz-label", "font-weight": r.id === "retaliation" ? 600 : 400 });
        svg("rect", { x: X(r.q25), y: y - 5, width: X(r.q75) - X(r.q25), height: 10, rx: 5, fill: col, "fill-opacity": 0.35 }, s);
        svg("circle", { cx: X(r.median), cy: y, r: 6.5, fill: col, stroke: "#fff", "stroke-width": 2 }, s);
        text(s, X(r.q75) + 8, y + 4, r.median.toFixed(2), { "class": "viz-value", "font-weight": 600 });
        var hit = svg("rect", { x: 0, y: y - rowH / 2, width: W, height: rowH, fill: "transparent", "class": "viz-hit" }, s);
        bindTip(hit, function () { return { title: r.label + " (" + num(r.n) + " pairs)", lines: [
          { value: r.median.toFixed(2), label: "median similarity", color: col },
          { value: r.q25.toFixed(2) + " to " + r.q75.toFixed(2), label: "middle half of pairs" },
          { value: r.mean.toFixed(2), label: "mean" }] }; });
      });
    });
    var leg = html("div", { "class": "viz-legend viz-legend-under" }, root);
    var a = html("span", {}, leg); html("i", { "class": "key-dot" }, a); a.appendChild(document.createTextNode("median"));
    var b = html("span", {}, leg); html("i", { "class": "key-range" }, b); b.appendChild(document.createTextNode("middle half of the pairs (25th to 75th percentile)"));
    tableView(root, "Audience similarity (cosine) between A and B, by outcome of the first negative link (pairs where both have an embedding)",
      ["Outcome", "Pairs", "25th percentile", "Median", "75th percentile", "Mean"],
      rows.map(function (r) { return [r.label, num(r.n), r.q25.toFixed(2), r.median.toFixed(2), r.q75.toFixed(2), r.mean.toFixed(2)]; }));
  };

  // =====================================================================
  // RQ2. Dose-response and sign of the first new link
  // =====================================================================
  charts.dose = function (root) {
    var rows = D.dose.map(function (d) {
      return { label: d.label + (d.label === "1" ? " shared enemy" : " shared enemies"), short: d.label, value: d.rate, lo: d.lo, hi: d.hi, color: C.hostile,
        tip: function () { return { title: d.label + (d.label === "1" ? " shared negative target" : " shared negative targets"), lines: [
          { value: pct(d.rate, 2), label: "connect within 90 days", color: C.hostile },
          { value: pct(d.lo, 2) + " to " + pct(d.hi, 2), label: "95% Wilson interval" },
          { value: num(d.new_links) + " of " + num(d.pairs), label: "pairs" }] }; } };
    });
    var box = html("div", { "class": "viz-plot" }, root);
    responsive(box, function (W) {
      hbarChart(box, W, { rows: rows, max: 0.06, ticks: [0, 0.02, 0.04, 0.06], fmt: function (v) { return pct(v, 0); },
        valueFmt: function (v) { return pct(v, 2); }, label: 170, labelNarrow: 100,
        axis: "Share of previously unlinked pairs that connect within 90 days", axisNarrow: "Connect within 90 days",
        aria: "Share of pairs that connect within 90 days by number of shared negative targets" });
    });
    tableView(root, "Previously unlinked pairs with at least one shared negative target before 1 January 2016, by number of shared negative targets",
      ["Shared negative targets", "Pairs", "Connect within 90 days", "Share", "95% Wilson interval"],
      D.dose.map(function (d) { return [d.label, num(d.pairs), num(d.new_links), pct(d.rate, 2), pct(d.lo, 2) + "–" + pct(d.hi, 2)]; }));
  };

  charts.firstsign = function (root) {
    var colors = [C.hostile, C.other, "#b9c3cd"];
    var rows = D.first_sign.map(function (d, i) {
      return { label: d.label, short: ["Shared enemy", "Reference", "All links"][i], value: d.share, color: colors[i],
        tip: function () { return { title: d.label, lines: [{ value: pct(d.share), label: i < 2 ? "of " + num(d.n) + " first new links are negative" : "of all " + num(d.n) + " links are negative", color: colors[i] }] }; } };
    });
    var box = html("div", { "class": "viz-plot" }, root);
    responsive(box, function (W) {
      hbarChart(box, W, { rows: rows, max: 0.25, ticks: [0, 0.05, 0.1, 0.15, 0.2, 0.25], ticksNarrow: [0, 0.1, 0.2], fmt: function (v) { return pct(v, 0); },
        valueFmt: function (v) { return pct(v); }, label: 230, labelNarrow: 96,
        axis: "Share of links that are negative", aria: "Share of first new links that are negative, by group" });
    });
    tableView(root, "Sign of the first link between previously unlinked pairs that connect within 90 days",
      ["Group", "Links", "Negative"], D.first_sign.map(function (d) { return [d.label, num(d.n), pct(d.share)]; }));
  };

  // =====================================================================
  // RQ3. Gain from adding language features (validation vs test)
  // =====================================================================
  charts.textgain = function (root) {
    var G = D.text_gain;
    var box = html("div", { "class": "viz-plot" }, root);
    responsive(box, function (W) {
      box.textContent = "";
      var narrow = W < 560, rowH = 62, m = { l: narrow ? 100 : 190, r: 30, t: 34, b: 46 };
      var H = m.t + rowH * G.length + m.b, iw = W - m.l - m.r, lo = -0.06, hi = 0.1;
      var s = svg("svg", { viewBox: "0 0 " + W + " " + H, width: W, height: H, role: "img",
        "aria-label": "Change in average precision when language features are added, on validation and on test, with 95% intervals" }, box);
      function X(v) { return m.l + iw * (v - lo) / (hi - lo); }
      [-0.05, 0, 0.05, 0.1].forEach(function (v) {
        svg("line", { x1: X(v), x2: X(v), y1: m.t - 8, y2: H - m.b, stroke: v === 0 ? "#9aa7b4" : C.grid, "stroke-width": v === 0 ? 1.5 : 1 }, s);
        text(s, X(v), H - m.b + 18, (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(2), { "text-anchor": "middle", "class": "viz-tick" });
      });
      text(s, X(0) - 8, m.t - 14, "← text hurts", { "text-anchor": "end", "class": "viz-tick" });
      text(s, X(0) + 8, m.t - 14, "text helps →", { "class": "viz-tick" });
      text(s, m.l + iw / 2, H - 6, narrow ? "Change in average precision" : "Change in average precision when the 15 language features are added", { "text-anchor": "middle", "class": "viz-axis-title" });
      G.forEach(function (g, i) {
        var y = m.t + rowH * (i + 0.5), col = i ? C.hostile : C.other;
        text(s, m.l - 14, y, g.label, { "text-anchor": "end", "class": "viz-label", "font-weight": 600 });
        if (!narrow) text(s, m.l - 14, y + 16, g.sub, { "text-anchor": "end", "class": "viz-tick" });
        svg("line", { x1: X(g.lo), x2: X(g.hi), y1: y, y2: y, stroke: col, "stroke-width": 2.5, "stroke-linecap": "round" }, s);
        svg("circle", { cx: X(g.diff), cy: y, r: 7, fill: col, stroke: "#fff", "stroke-width": 2 }, s);
        text(s, X(g.diff), y - 14, (g.diff >= 0 ? "+" : "−") + Math.abs(g.diff).toFixed(3), { "text-anchor": "middle", "class": "viz-value", "font-weight": 600 });
        var hit = svg("rect", { x: 0, y: y - rowH / 2, width: W, height: rowH, fill: "transparent", "class": "viz-hit" }, s);
        bindTip(hit, function () { return { title: g.label + ": " + g.sub, lines: [
          { value: (g.diff >= 0 ? "+" : "−") + Math.abs(g.diff).toFixed(3), label: "change in average precision", color: col },
          { value: (g.lo >= 0 ? "+" : "−") + Math.abs(g.lo).toFixed(3) + " to " + (g.hi >= 0 ? "+" : "−") + Math.abs(g.hi).toFixed(3), label: "95% paired-bootstrap interval" },
          { value: pct(g.better, 0), label: "of resamples where text helps" }] }; });
      });
    });
    tableView(root, "Detailed-history model with and without the 15 language features: change in average precision",
      ["Period", "Change", "95% interval", "Resamples where text helps"],
      G.map(function (g) { return [g.label, g.diff.toFixed(3), g.lo.toFixed(3) + " to " + g.hi.toFixed(3), pct(g.better, 0)]; }));
  };

  // =====================================================================
  // RQ3. Permutation importance of the detailed-history model
  // =====================================================================
  charts.importance = function (root) {
    var I = D.importance, top = I.rows.slice(0, 7);
    var rows = top.map(function (r, i) {
      var shortLabels = { target_activity: "B's activity, all time", target_negative_share: "B's hostile share",
        days_since_pair_link: "Days since last A–B link", target_activity_30d: "B's activity, last 30 days" };
      return { label: r.label, short: shortLabels[r.id], value: r.mean, lo: Math.max(0, r.mean - r.sd), hi: r.mean + r.sd, color: i < 2 ? C.model : "#7f9cbc",
        tip: function () { return { title: r.label, lines: [
          { value: "−" + r.mean.toFixed(3), label: "change in AP when shuffled", color: C.model },
          { value: (I.ap - r.mean).toFixed(3), label: "average precision left (from " + I.ap.toFixed(3) + ")" },
          { value: "± " + r.sd.toFixed(3), label: "SD over 10 scrambles" }] }; } };
    });
    var box = html("div", { "class": "viz-plot" }, root);
    responsive(box, function (W) {
      hbarChart(box, W, { rows: rows, max: 0.22, ticks: [0, 0.05, 0.1, 0.15, 0.2], ticksNarrow: [0, 0.1, 0.2], fmt: function (v) { return v.toFixed(2); },
        valueFmt: function (v) { return v.toFixed(3); }, label: 300, labelNarrow: 150, rowH: 46,
        axis: "Drop in average precision when the feature is scrambled", axisNarrow: "Drop in average precision",
        aria: "Permutation importance of the features of the detailed-history model" });
    });
    tableView(root, "Permutation importance on validation: mean drop in average precision over 10 scrambles (± standard deviation, not a confidence interval)",
      ["Feature", "Mean drop", "SD"], I.rows.map(function (r) { return [r.label, r.mean.toFixed(4), r.sd.toFixed(4)]; }));
  };


  // =====================================================================
  // RQ4. Community baselines: share of variance explained by the source
  // =====================================================================
  charts.baseline = function (root) {
    var B = D.baseline, loc = "body";
    var bar = html("div", { "class": "viz-bar" }, root);
    controls(bar, "Links in", [{ id: "body", label: "Post bodies" }, { id: "title", label: "Titles" }], loc, function (id) { loc = id; draw(lastW); });
    var box = html("div", { "class": "viz-plot" }, root), lastW = 0;
    var cBefore = "#9aa7b4", cAfter = C.model;
    function draw(W) {
      lastW = W; box.textContent = "";
      var rows = B.rows.filter(function (r) { return r[loc]; });
      rows = [{ id: "median", label: "Median over all features", median: true, body: B.median.body, title: B.median.title }].concat(rows);
      var narrow = W < 560, rowH = 34, m = { l: narrow ? 128 : 200, r: 24, t: 10, b: 46 };
      var H = m.t + rowH * rows.length + m.b, iw = W - m.l - m.r, xmax = 0.45;
      var s = svg("svg", { viewBox: "0 0 " + W + " " + H, width: W, height: H, role: "img",
        "aria-label": "Share of the variance of each feature explained by the source community, before and after subtracting each community's usual writing" }, box);
      function X(v) { return m.l + iw * v / xmax; }
      [0, 0.1, 0.2, 0.3, 0.4].forEach(function (v) {
        svg("line", { x1: X(v), x2: X(v), y1: m.t, y2: H - m.b, stroke: v === 0 ? C.rule : C.grid }, s);
        text(s, X(v), H - m.b + 18, pct(v, 0), { "text-anchor": "middle", "class": "viz-tick" });
      });
      text(s, m.l + iw / 2, H - 6, narrow ? "Variance explained by the community" : "Share of the variance explained by the source community (η²)", { "text-anchor": "middle", "class": "viz-axis-title" });
      rows.forEach(function (r, i) {
        var y = m.t + rowH * (i + 0.5), v = r[loc];
        if (r.median) svg("line", { x1: m.l - (narrow ? 120 : 190), x2: W - m.r, y1: y + rowH / 2, y2: y + rowH / 2, stroke: C.rule }, s);
        text(s, m.l - 12, y + 4, r.label, { "text-anchor": "end", "class": "viz-label", "font-weight": r.median ? 600 : 400 });
        svg("line", { x1: X(v[1]), x2: X(v[0]), y1: y, y2: y, stroke: "#c5ced7", "stroke-width": 3, "stroke-linecap": "round" }, s);
        svg("circle", { cx: X(v[0]), cy: y, r: 5.5, fill: cBefore, stroke: "#fff", "stroke-width": 2 }, s);
        svg("circle", { cx: X(v[1]), cy: y, r: 5.5, fill: cAfter, stroke: "#fff", "stroke-width": 2 }, s);
        var hit = svg("rect", { x: 0, y: y - rowH / 2, width: W, height: rowH, fill: "transparent", "class": "viz-hit" }, s);
        bindTip(hit, function () { return { title: r.label + (loc === "body" ? " (post bodies)" : " (titles)"), lines: [
          { value: pct(v[0]), label: "raw feature", color: cBefore },
          { value: pct(v[1]), label: "after subtracting the community's usual writing", color: cAfter }] }; });
      });
    }
    var leg = html("div", { "class": "viz-legend viz-legend-under" }, root);
    [["Raw feature", cBefore], ["After subtracting the community's usual writing", cAfter]].forEach(function (l) {
      var it = html("span", {}, leg); html("i", { style: "background:" + l[1] }, it); it.appendChild(document.createTextNode(l[0]));
    });
    responsive(box, draw);
    tableView(root, "Share of the variance of each feature, among negative posts, explained by their source community (η²), before and after subtracting the community's baseline. The ten features with the highest raw value in post bodies.",
      ["Feature", "Bodies: raw", "Bodies: after", "Titles: raw", "Titles: after"],
      [["Median over all features", pct(B.median.body[0]), pct(B.median.body[1]), pct(B.median.title[0]), pct(B.median.title[1])]].concat(
        B.rows.map(function (r) { return [r.label, pct(r.body[0]), pct(r.body[1]), r.title ? pct(r.title[0]) : "dropped", r.title ? pct(r.title[1]) : "dropped"]; })));
  };

  // =====================================================================
  // Data. What a hostile post looks like (standardized mean differences)
  // =====================================================================
  charts.smd = function (root) {
    var rows = D.smd.rows, cUp = C.hostile, cDown = C.model, lo = -1.2, hi = 1.4;
    var box = html("div", { "class": "viz-plot" }, root);
    function draw(W) {
      box.textContent = "";
      var narrow = W < 560, rowH = narrow ? 34 : 28, m = { l: narrow ? 134 : 200, r: 44, t: 26, b: 46 };
      var H = m.t + rowH * rows.length + m.b, iw = W - m.l - m.r;
      var s = svg("svg", { viewBox: "0 0 " + W + " " + H, width: W, height: H, role: "img",
        "aria-label": "Standardized mean difference between negative and non-negative posts, for the 15 features that differ most" }, box);
      function X(v) { return m.l + iw * (v - lo) / (hi - lo); }
      (narrow ? [-1, 0, 1] : [-1, -0.5, 0, 0.5, 1]).forEach(function (v) {
        svg("line", { x1: X(v), x2: X(v), y1: m.t - 6, y2: H - m.b, stroke: v === 0 ? "#9aa7b4" : C.grid, "stroke-width": v === 0 ? 1.5 : 1 }, s);
        text(s, X(v), H - m.b + 18, (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v), { "text-anchor": "middle", "class": "viz-tick" });
      });
      text(s, X(0) - 8, m.t - 12, "← lower", { "text-anchor": "end", "class": "viz-tick" });
      text(s, X(0) + 8, m.t - 12, "higher in negative posts →", { "class": "viz-tick" });
      text(s, m.l + iw / 2, H - 6, "Standardized mean difference", { "text-anchor": "middle", "class": "viz-axis-title" });
      rows.forEach(function (r, i) {
        var y = m.t + rowH * (i + 0.5), v = r.smd, col = v >= 0 ? cUp : cDown, x0 = X(0), w = Math.abs(X(v) - x0);
        var lines = wrapLabel(r.label, narrow ? 18 : 40);
        var t = text(s, m.l - 10, y + 4 - (lines.length - 1) * 8, "", { "text-anchor": "end", "class": "viz-label" });
        lines.forEach(function (l, k) { var ts = svg("tspan", { x: m.l - 10, dy: k ? 16 : 0 }, t); ts.textContent = l; });
        var p = svg("path", { d: v >= 0 ? barPath(x0, y - 7, w, 14) : barPath(0, 0, w, 14), fill: col }, s);
        if (v < 0) p.setAttribute("transform", "translate(" + x0 + "," + (y + 7) + ") rotate(180)");
        text(s, v >= 0 ? X(v) + 6 : X(v) - 6, y + 4, (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(2), { "text-anchor": v >= 0 ? "start" : "end", "class": "viz-value" });
        var hit = svg("rect", { x: 0, y: y - rowH / 2, width: W, height: rowH, fill: "transparent", "class": "viz-hit" }, s);
        bindTip(hit, function () { return { title: r.label + " (" + r.id + ")", lines: [
          { value: (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(2), label: v >= 0 ? "higher in negative posts" : "lower in negative posts", color: col }] }; });
      });
    }
    responsive(box, draw);
    tableView(root, "Standardized mean difference between negative and non-negative posts (all 858,488 links), for the 15 features with the largest absolute value.",
      ["Feature", "Variable", "SMD"], rows.map(function (r) { return [r.label, r.id, (r.smd >= 0 ? "+" : "−") + Math.abs(r.smd).toFixed(2)]; }));
  };

  // =====================================================================
  // RQ4. How hostile posts differ from their community's usual posts
  // =====================================================================
  charts.shift = function (root) {
    var Sh = D.shift, loc = "title";
    var bar = html("div", { "class": "viz-bar" }, root);
    controls(bar, "Links in", [{ id: "title", label: "Titles" }, { id: "body", label: "Post bodies" }], loc, function (id) { loc = id; draw(lastW); });
    var box = html("div", { "class": "viz-plot" }, root), lastW = 0;
    var cUp = C.hostile, cDown = C.model;
    // One scale for both locations, so the gap between titles and bodies stays visible.
    var lo = -1.4, hi = 2.2;
    function draw(W) {
      lastW = W; box.textContent = "";
      var narrow = W < 560, show = Sh[loc];
      var rowH = narrow ? 38 : 28, m = { l: narrow ? 134 : 210, r: 14, t: 26, b: 46 };
      var H = m.t + rowH * show.length + m.b, iw = W - m.l - m.r;
      var s = svg("svg", { viewBox: "0 0 " + W + " " + H, width: W, height: H, role: "img",
        "aria-label": "Mean difference between hostile posts and the usual posts of the same community, by feature" }, box);
      function X(v) { return m.l + iw * (v - lo) / (hi - lo); }
      (narrow ? [-1, 0, 1, 2] : [-1, -0.5, 0, 0.5, 1, 1.5, 2]).forEach(function (v) {
        svg("line", { x1: X(v), x2: X(v), y1: m.t - 6, y2: H - m.b, stroke: v === 0 ? "#9aa7b4" : C.grid, "stroke-width": v === 0 ? 1.5 : 1 }, s);
        text(s, X(v), H - m.b + 18, (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v), { "text-anchor": "middle", "class": "viz-tick" });
      });
      text(s, X(0) - 8, m.t - 12, "← less", { "text-anchor": "end", "class": "viz-tick" });
      text(s, X(0) + 8, m.t - 12, "more in hostile posts →", { "class": "viz-tick" });
      text(s, m.l + iw / 2, H - 6, narrow ? "Difference (standard deviations)" : "Difference from the community's usual posts (in standard deviations)", { "text-anchor": "middle", "class": "viz-axis-title" });
      show.forEach(function (r, i) {
        var y = m.t + rowH * (i + 0.5), col = r.shift >= 0 ? cUp : cDown, x0 = X(0), x1 = X(r.shift), w = Math.abs(x1 - x0);
        var lines = wrapLabel(r.label, narrow ? 18 : 40);
        var t = text(s, m.l - 10, y + 4 - (lines.length - 1) * 8, "", { "text-anchor": "end", "class": "viz-label" });
        lines.forEach(function (l, k) { var ts = svg("tspan", { x: m.l - 10, dy: k ? 16 : 0 }, t); ts.textContent = l; });
        var p = svg("path", { d: r.shift >= 0 ? barPath(x0, y - 7, w, 14) : barPath(0, 0, w, 14), fill: col, "fill-opacity": 0.85 }, s);
        if (r.shift < 0) p.setAttribute("transform", "translate(" + x0 + "," + (y + 7) + ") rotate(180)");
        svg("line", { x1: X(r.lo), x2: X(r.hi), y1: y, y2: y, stroke: C.ink, "stroke-width": 1.5 }, s);
        [r.lo, r.hi].forEach(function (v) { svg("line", { x1: X(v), x2: X(v), y1: y - 4, y2: y + 4, stroke: C.ink, "stroke-width": 1.5 }, s); });
        var hit = svg("rect", { x: 0, y: y - rowH / 2, width: W, height: rowH, fill: "transparent", "class": "viz-hit" }, s);
        bindTip(hit, function () { return { title: r.label + (loc === "body" ? " (post bodies)" : " (titles)"), lines: [
          { value: (r.shift >= 0 ? "+" : "−") + Math.abs(r.shift).toFixed(2) + " SD", label: r.shift >= 0 ? "more than in the community's usual posts" : "less than in the community's usual posts", color: col },
          { value: (r.lo >= 0 ? "+" : "−") + Math.abs(r.lo).toFixed(2) + " to " + (r.hi >= 0 ? "+" : "−") + Math.abs(r.hi).toFixed(2), label: "95% interval (bootstrap over communities)" }] }; });
      });
    }
    responsive(box, draw);
    function f(v) { return (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(2); }
    var rows = [];
    ["title", "body"].forEach(function (l) {
      Sh[l].forEach(function (r) { rows.push([l === "body" ? "Bodies" : "Titles", r.label, f(r.shift), f(r.lo) + " to " + f(r.hi)]); });
    });
    tableView(root, "Mean difference between hostile posts and the usual (non-hostile) posts of the same community, in within-community standard deviations, for the 15 features that differ most in each location. 95% intervals from a bootstrap over communities.",
      ["Links in", "Feature", "Difference", "95% interval"], rows);
  };

  // =====================================================================
  // RQ4. Stylistic dimensions (PCA loadings explorer)
  // =====================================================================
  charts.dimensions = function (root) {
    var Dm = D.dimensions, L = D.feature_labels, loc = "body", pc = 0;
    var bar = html("div", { "class": "viz-bar viz-bar-stack" }, root);
    controls(bar, "Links in", [{ id: "body", label: "Post bodies" }, { id: "title", label: "Titles" }], loc,
      function (id) { loc = id; pc = 0; syncPc(); draw(lastW); });
    var pcCtrl = controls(bar, "Dimension", [0, 1, 2, 3].map(function (i) { return { id: i, label: "Dimension " + (i + 1) }; }), 0,
      function (id) { pc = id; draw(lastW); });
    function syncPc() { pcCtrl.querySelectorAll("button").forEach(function (b, i) { b.setAttribute("aria-pressed", String(i === pc)); }); }
    var head = html("div", { "class": "viz-dim-head" }, root);
    var hName = html("p", { "class": "viz-dim-name" }, head), hNote = html("p", { "class": "viz-dim-note" }, head);
    var box = html("div", { "class": "viz-plot" }, root), lastW = 0;
    var cPos = C.outcome.renewed_exchange, cNeg = C.outcome.repeated_attack;
    function draw(W) {
      lastW = W; box.textContent = "";
      var comp = Dm[loc].components[pc];
      hName.textContent = comp.name;
      hNote.textContent = comp.note + (comp.variance ? " Explains about " + pct(comp.variance, 1) + " of the variation." : "");
      var rows = comp.loadings, narrow = W < 560, rowH = narrow ? 40 : 34, m = { l: narrow ? 118 : 220, r: 50, t: 26, b: 44 };
      var pad = 46;  // room for the value labels of negative bars, left of the axis
      var H = m.t + rowH * rows.length + m.b, iw = W - m.l - m.r - pad;
      var s = svg("svg", { viewBox: "0 0 " + W + " " + H, width: W, height: H, role: "img",
        "aria-label": "Features most correlated with " + comp.name }, box);
      function X(v) { return m.l + pad + iw * (v + 1) / 2; }
      (narrow ? [-1, 0, 1] : [-1, -0.5, 0, 0.5, 1]).forEach(function (v) {
        svg("line", { x1: X(v), x2: X(v), y1: m.t - 6, y2: H - m.b, stroke: v === 0 ? "#9aa7b4" : C.grid, "stroke-width": v === 0 ? 1.5 : 1 }, s);
        text(s, X(v), H - m.b + 18, (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(1), { "text-anchor": "middle", "class": "viz-tick" });
      });
      text(s, X(0) - 8, m.t - 12, "← low end", { "text-anchor": "end", "class": "viz-tick" });
      text(s, X(0) + 8, m.t - 12, "high end →", { "class": "viz-tick" });
      text(s, m.l + pad + iw / 2, H - 6, "Correlation with the dimension (loading)", { "text-anchor": "middle", "class": "viz-axis-title" });
      rows.forEach(function (r, i) {
        var y = m.t + rowH * (i + 0.5), v = r[1], col = v >= 0 ? cPos : cNeg, x0 = X(0), x1 = X(v);
        var lines = wrapLabel(L[r[0]] || r[0], narrow ? 15 : 40);
        var t = text(s, m.l - 12, y + 4 - (lines.length - 1) * 8, "", { "text-anchor": "end", "class": "viz-label" });
        lines.forEach(function (l, k) { var ts = svg("tspan", { x: m.l - 12, dy: k ? 16 : 0 }, t); ts.textContent = l; });
        var w = Math.abs(x1 - x0);
        var path = v >= 0 ? barPath(x0, y - 8, w, 16) : barPath(0, 0, w, 16);
        var p = svg("path", { d: path, fill: col }, s);
        if (v < 0) p.setAttribute("transform", "translate(" + x0 + "," + (y + 8) + ") rotate(180)");
        text(s, v >= 0 ? x1 + 6 : x1 - 6, y + 4, (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(2), { "text-anchor": v >= 0 ? "start" : "end", "class": "viz-value", "font-weight": 600 });
        var hit = svg("rect", { x: 0, y: y - rowH / 2, width: W, height: rowH, fill: "transparent", "class": "viz-hit" }, s);
        bindTip(hit, function () { return { title: (L[r[0]] || r[0]) + " (" + r[0] + ")", lines: [
          { value: (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(2), label: "loading on " + comp.pc, color: col },
          { value: v >= 0 ? "Higher" : "Lower", label: "in posts at the high end of the dimension" }] }; });
      });
    }
    responsive(box, draw);
    var rows = [];
    ["body", "title"].forEach(function (l) {
      Dm[l].components.forEach(function (c) {
        rows.push([(l === "body" ? "Bodies " : "Titles ") + c.pc + ": " + c.name,
          c.loadings.map(function (x) { return (L[x[0]] || x[0]) + " " + (x[1] >= 0 ? "+" : "−") + Math.abs(x[1]).toFixed(2); }).join(", ")]);
      });
    });
    tableView(root, "First four stable dimensions in each location: the six features with the largest absolute loading. Names come from the team's reading of the loadings and of posts at both ends.",
      ["Dimension", "Features with the largest loadings"], rows);
  };

  // =====================================================================
  // RQ4. Clusters or a continuum? k-means silhouette vs a cloud without clusters
  // =====================================================================
  charts.silhouette = function (root) {
    var Sd = D.silhouette, loc = "body";
    var bar = html("div", { "class": "viz-bar" }, root);
    controls(bar, "Links in", [{ id: "body", label: "Post bodies" }, { id: "title", label: "Titles" }], loc, function (id) { loc = id; draw(lastW); });
    var box = html("div", { "class": "viz-plot" }, root), lastW = 0;
    function draw(W) {
      lastW = W; box.textContent = "";
      var narrow = W < 560, H = 330, m = { l: 46, r: narrow ? 16 : 190, t: 12, b: 44 }, iw = W - m.l - m.r, ih = H - m.t - m.b, ymax = 0.6;
      var s = svg("svg", { viewBox: "0 0 " + W + " " + H, width: W, height: H, role: "img",
        "aria-label": "Mean silhouette of k-means for k from 2 to 10, observed and on a cloud without clusters" }, box);
      var ks = Sd.k, d = Sd[loc];
      function X(k) { return m.l + iw * (k - 2) / 8; }
      function Y(v) { return m.t + ih * (1 - v / ymax); }
      // Kaufman & Rousseeuw reading scale
      [[0, 0.25, "#f4f6f8", "No substantial structure"], [0.25, 0.5, "#eaeef2", "Weak, possibly artificial"], [0.5, 0.6, "#dfe5eb", "Reasonable structure"]].forEach(function (b) {
        svg("rect", { x: m.l, y: Y(b[1]), width: iw, height: Y(b[0]) - Y(b[1]), fill: b[2] }, s);
        if (!narrow) text(s, m.l + iw + 10, (Y(b[0]) + Y(b[1])) / 2 + 4, b[3], { "class": "viz-tick" });
      });
      [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6].forEach(function (v) { text(s, m.l - 8, Y(v) + 4, v.toFixed(1), { "text-anchor": "end", "class": "viz-tick" }); });
      ks.forEach(function (k) { text(s, X(k), H - m.b + 18, k, { "text-anchor": "middle", "class": "viz-tick" }); });
      text(s, m.l + iw / 2, H - 6, "Number of clusters k", { "text-anchor": "middle", "class": "viz-axis-title" });
      [["reference", "#9aa7b4"], ["observed", C.model]].forEach(function (sr) {
        svg("polyline", { points: d[sr[0]].map(function (v, i) { return X(ks[i]) + "," + Y(v); }).join(" "), fill: "none", stroke: sr[1], "stroke-width": 2, "stroke-linejoin": "round" }, s);
        d[sr[0]].forEach(function (v, i) { svg("circle", { cx: X(ks[i]), cy: Y(v), r: 4, fill: sr[1], stroke: "#fff", "stroke-width": 2 }, s); });
      });
      text(s, X(2) + 10, Y(d.observed[0]) - 8, "Hostile posts", { "class": "viz-label", fill: C.model, "font-weight": 600 });
      text(s, X(5), Y(d.reference[3]) + 20, "Cloud without clusters", { "class": "viz-label", fill: C.muted });
      ks.forEach(function (k, i) {
        var hit = svg("rect", { x: X(k) - iw / 16, y: m.t, width: iw / 8, height: ih, fill: "transparent", "class": "viz-hit" }, s);
        bindTip(hit, function () { return { title: "k = " + k + (loc === "body" ? ", post bodies" : ", titles"), lines: [
          { value: d.observed[i].toFixed(3), label: "mean silhouette, hostile posts", color: C.model },
          { value: d.reference[i].toFixed(3), label: "same k-means on a cloud without clusters", color: "#9aa7b4" }] }; });
      });
      if (narrow) {
        var leg = html("p", { "class": "viz-caption" }, box, "Shading, from bottom to top: no substantial structure (below 0.25), weak and possibly artificial (0.25 to 0.5), reasonable (above 0.5).");
      }
    }
    responsive(box, draw);
    tableView(root, "Mean silhouette of k-means on the stable components, and of the same k-means on a Gaussian cloud with the same variance on each component (no clusters)",
      ["k", "Bodies", "Bodies, no-cluster cloud", "Titles", "Titles, no-cluster cloud"],
      Sd.k.map(function (k, i) { return [String(k), Sd.body.observed[i].toFixed(3), Sd.body.reference[i].toFixed(3), Sd.title.observed[i].toFixed(3), Sd.title.reference[i].toFixed(3)]; }));
  };

  // ---------- mount ----------
  function mount() {
    document.querySelectorAll("[data-chart]").forEach(function (el) {
      var f = charts[el.getAttribute("data-chart")];
      if (f && !el.__mounted) {
        el.__mounted = true; f(el);
        // Keep the caption right under the chart; the number table comes last.
        var viz = el.closest(".viz"), tv = el.querySelector(".table-view");
        if (viz && tv) viz.appendChild(tv);
      }
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
})();
