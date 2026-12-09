/* CppSteps — small, dependency-free site script */
(function () {
  "use strict";
  var root = document.body.getAttribute("data-root") || "";
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem("cs-" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem("cs-" + k, JSON.stringify(v)); } catch (e) {} }
  };
  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }

  /* ---------- Theme ---------- */
  var themeBtn = $("#theme-toggle");
  function applyTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    if (themeBtn) themeBtn.setAttribute("aria-label", t === "dark" ? "Switch to light mode" : "Switch to dark mode");
    if (themeBtn) themeBtn.innerHTML = t === "dark" ? "&#9728;" : "&#9790;";
  }
  applyTheme(store.get("theme", "dark"));
  if (themeBtn) themeBtn.addEventListener("click", function () {
    var t = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    store.set("theme", t); applyTheme(t);
  });

  /* ---------- Reader tools: text size + calm reading ---------- */
  function applyScale(s) { document.documentElement.style.setProperty("--scale", s); }
  var scale = store.get("scale", 1);
  applyScale(scale);
  $$(".js-bigger").forEach(function (b) { b.addEventListener("click", function () {
    scale = Math.min(1.6, Math.round((scale + 0.1) * 10) / 10); store.set("scale", scale); applyScale(scale);
  }); });
  $$(".js-smaller").forEach(function (b) { b.addEventListener("click", function () {
    scale = Math.max(0.8, Math.round((scale - 0.1) * 10) / 10); store.set("scale", scale); applyScale(scale);
  }); });
  var calm = store.get("calm", false);
  function applyCalm() {
    document.body.classList.toggle("calm", calm);
    $$(".js-calm").forEach(function (b) {
      b.setAttribute("aria-pressed", calm ? "true" : "false");
      b.textContent = "Calm reading: " + (calm ? "on" : "off");
    });
  }
  applyCalm();
  $$(".js-calm").forEach(function (b) { b.addEventListener("click", function () { calm = !calm; store.set("calm", calm); applyCalm(); }); });

  /* ---------- Copy buttons ---------- */
  $$(".js-copy").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var code = btn.closest(".code-block").querySelector("code");
      var text = $$(".ln", code).map(function (l) { return l.textContent; }).join("\n");
      var done = function () {
        btn.textContent = "Copied!"; btn.classList.add("copied");
        setTimeout(function () { btn.textContent = "Copy"; btn.classList.remove("copied"); }, 1400);
      };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, fallback);
      else fallback();
      function fallback() {
        var ta = document.createElement("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select();
        try { document.execCommand("copy"); done(); } catch (e) {}
        document.body.removeChild(ta);
      }
    });
  });

  /* ---------- Quiz solutions ---------- */
  $$(".solution-toggle").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var sol = btn.nextElementSibling;
      var open = sol.classList.toggle("open");
      var what = btn.getAttribute("data-what") || "answer";
      btn.textContent = (open ? "Hide " : "Show ") + what;
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });

  /* ---------- Progress (lessons marked done) ---------- */
  var done = store.get("done", []);
  function isDone(slug) { return done.indexOf(slug) !== -1; }
  function refreshProgress() {
    $$("[data-status-for]").forEach(function (el) {
      el.textContent = isDone(el.getAttribute("data-status-for")) ? "✓" : "";
    });
    $$("[data-chapter-count]").forEach(function (el) {
      var slugs = el.getAttribute("data-chapter-count").split(",").filter(Boolean);
      var n = slugs.filter(isDone).length;
      el.textContent = n + " / " + slugs.length + " done";
    });
    var fill = $(".progress-fill");
    if (fill) {
      var all = $$("[data-status-for]").map(function (e) { return e.getAttribute("data-status-for"); });
      var n = all.filter(isDone).length;
      fill.style.width = (all.length ? (100 * n / all.length) : 0) + "%";
      var c = $(".progress-card .count"); if (c) c.textContent = n + " of " + all.length + " lessons done";
    }
    var cb = $(".complete-btn");
    if (cb) {
      var d = isDone(cb.getAttribute("data-slug"));
      cb.classList.toggle("is-done", d);
      cb.textContent = d ? "✓ Done! (click to undo)" : "Mark this lesson as done";
    }
  }
  var cbtn = $(".complete-btn");
  if (cbtn) cbtn.addEventListener("click", function () {
    var s = cbtn.getAttribute("data-slug");
    if (isDone(s)) done = done.filter(function (x) { return x !== s; }); else done.push(s);
    store.set("done", done); refreshProgress();
  });
  refreshProgress();

  /* ---------- Remember last lesson / continue button ---------- */
  var lessonTitle = document.body.getAttribute("data-lesson-title");
  if (lessonTitle) store.set("last", { u: document.body.getAttribute("data-lesson-url"), t: lessonTitle });
  var cont = $("#continue-link");
  var last = store.get("last", null);
  if (cont && last) { cont.href = root + last.u; cont.textContent = "Continue: " + last.t; cont.hidden = false; }

  /* ---------- Search ---------- */
  var input = $("#search"), results = $("#search-results"), sel = -1;
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function hl(text, q) {
    var i = text.toLowerCase().indexOf(q);
    if (i < 0) return esc(text);
    return esc(text.slice(0, i)) + "<mark>" + esc(text.slice(i, i + q.length)) + "</mark>" + esc(text.slice(i + q.length));
  }
  function runSearch() {
    var q = input.value.trim().toLowerCase();
    sel = -1;
    if (!q) { results.classList.remove("open"); results.innerHTML = ""; return; }
    var idx = window.SEARCH_INDEX || [];
    var hits = [];
    idx.forEach(function (it) {
      var score = 0, snip = "";
      var title = it.t.toLowerCase();
      if (title.indexOf(q) !== -1) score += title.indexOf(q) === 0 ? 100 : 60;
      if (it.n.toLowerCase() === q) score += 120;
      it.h.forEach(function (h) { if (h.toLowerCase().indexOf(q) !== -1) { score += 20; if (!snip) snip = h; } });
      var bi = it.x.toLowerCase().indexOf(q);
      if (bi !== -1) {
        score += 5;
        if (!snip) { var s = Math.max(0, bi - 40); snip = (s ? "…" : "") + it.x.slice(s, bi + q.length + 60) + "…"; }
      }
      if (score) hits.push({ it: it, score: score, snip: snip });
    });
    hits.sort(function (a, b) { return b.score - a.score; });
    hits = hits.slice(0, 12);
    if (!hits.length) { results.innerHTML = '<div class="sr-empty">No lessons match “' + esc(input.value) + '”</div>'; }
    else results.innerHTML = hits.map(function (h) {
      return '<a href="' + root + h.it.u + '"><span class="sr-num">' + esc(h.it.n) + "</span>" + hl(h.it.t, q) +
        (h.snip ? '<span class="sr-snip">' + hl(h.snip, q) + "</span>" : "") + "</a>";
    }).join("");
    results.classList.add("open");
  }
  if (input && results) {
    input.addEventListener("input", runSearch);
    input.addEventListener("focus", function () { if (input.value) runSearch(); });
    input.addEventListener("keydown", function (e) {
      var links = $$("a", results);
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (!links.length) return;
        sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + links.length) % links.length;
        links.forEach(function (l, i) { l.classList.toggle("sel", i === sel); });
        links[sel].scrollIntoView({ block: "nearest" });
      } else if (e.key === "Enter") {
        var target = links[sel] || links[0];
        if (target) location.href = target.href;
      } else if (e.key === "Escape") { input.value = ""; runSearch(); input.blur(); }
    });
    document.addEventListener("click", function (e) { if (!e.target.closest(".search-wrap")) results.classList.remove("open"); });
  }

  /* ---------- Keyboard shortcuts ---------- */
  document.addEventListener("keydown", function (e) {
    var tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "/" && input) { e.preventDefault(); input.focus(); return; }
    var prev = $("a.pn.prev"), next = $("a.pn.next");
    if (e.key === "ArrowLeft" && prev) location.href = prev.href;
    if (e.key === "ArrowRight" && next) location.href = next.href;
  });

  /* ---------- Mobile nav ---------- */
  var navToggle = $(".nav-toggle");
  if (navToggle) navToggle.addEventListener("click", function () { document.body.classList.toggle("nav-open"); });
  document.addEventListener("click", function (e) {
    if (document.body.classList.contains("nav-open") && !e.target.closest(".sidebar") && !e.target.closest(".nav-toggle"))
      document.body.classList.remove("nav-open");
  });

  /* ---------- "On this page" highlighting + reading progress ---------- */
  var tocLinks = $$(".toc a");
  var heads = tocLinks.map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); }).filter(Boolean);
  var bar = $(".reading-progress"), toTop = $(".to-top");
  function onScroll() {
    var y = window.scrollY;
    if (heads.length) {
      var current = heads[0];
      heads.forEach(function (h) { if (h.getBoundingClientRect().top < 140) current = h; });
      tocLinks.forEach(function (a) { a.classList.toggle("active", a.getAttribute("href") === "#" + current.id); });
    }
    if (bar) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (h > 0 ? (100 * y / h) : 0) + "%";
    }
    if (toTop) toTop.classList.toggle("show", y > 700);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });

  /* ---------- Site index filter ---------- */
  var filter = $("#index-filter");
  if (filter) filter.addEventListener("input", function () {
    var q = filter.value.trim().toLowerCase();
    $$(".index-list .ix-group").forEach(function (g) {
      var any = false;
      $$(".ix-lesson", g).forEach(function (li) {
        var show = !q || li.textContent.toLowerCase().indexOf(q) !== -1;
        li.style.display = show ? "" : "none"; if (show) any = true;
      });
      g.style.display = any ? "" : "none";
    });
  });
})();

/* ---------- Quick checks (multiple choice) + glossary filter ---------- */
(function () {
  "use strict";
  function load() { try { return JSON.parse(localStorage.getItem("cs-mcq")) || {}; } catch (e) { return {}; } }
  function save(v) { try { localStorage.setItem("cs-mcq", JSON.stringify(v)); } catch (e) {} }
  var results = load();
  var mcqs = Array.prototype.slice.call(document.querySelectorAll(".mcq"));

  function show(mcq, pickedIndex) {
    var opts = Array.prototype.slice.call(mcq.querySelectorAll(".mcq-opt"));
    var picked = opts[pickedIndex];
    var ok = picked && picked.hasAttribute("data-correct");
    opts.forEach(function (o, i) {
      o.disabled = true;
      if (o.hasAttribute("data-correct")) o.classList.add("right");
      else if (i === pickedIndex) o.classList.add("wrong");
      else o.classList.add("faded");
    });
    var why = mcq.querySelector(".mcq-why");
    var verdict = mcq.querySelector(".mcq-verdict");
    verdict.textContent = ok ? "✓ Correct!" : "✗ Not quite — the green one is right.";
    verdict.className = "mcq-verdict " + (ok ? "ok" : "no");
    why.hidden = false;
  }
  function reset(mcq) {
    mcq.querySelectorAll(".mcq-opt").forEach(function (o) { o.disabled = false; o.classList.remove("right", "wrong", "faded"); });
    mcq.querySelector(".mcq-why").hidden = true;
  }
  var scoreBox = null;
  if (mcqs.length) {
    scoreBox = document.createElement("div");
    scoreBox.className = "mcq-score";
    scoreBox.innerHTML = '<span class="mcq-score-text"></span><button type="button">Try again</button>';
    var last = mcqs[mcqs.length - 1];
    last.parentNode.insertBefore(scoreBox, last.nextSibling);
    scoreBox.querySelector("button").addEventListener("click", function () {
      mcqs.forEach(function (m) { delete results[m.getAttribute("data-id")]; reset(m); });
      save(results); updateScore();
    });
  }
  function updateScore() {
    if (!scoreBox) return;
    var answered = 0, right = 0;
    mcqs.forEach(function (m) {
      var r = results[m.getAttribute("data-id")];
      if (r) { answered++; if (r.ok) right++; }
    });
    scoreBox.querySelector(".mcq-score-text").textContent = answered < mcqs.length
      ? "Quick check: " + answered + " of " + mcqs.length + " answered (" + right + " right so far)"
      : "Your score: " + right + " / " + mcqs.length + (right === mcqs.length ? " — perfect! 🎉" : " — read the green answers, then try again!");
    scoreBox.querySelector("button").style.display = answered ? "" : "none";
  }
  mcqs.forEach(function (m) {
    var id = m.getAttribute("data-id");
    var opts = Array.prototype.slice.call(m.querySelectorAll(".mcq-opt"));
    opts.forEach(function (o, i) {
      o.addEventListener("click", function () {
        results[id] = { pick: i, ok: o.hasAttribute("data-correct") };
        save(results); show(m, i); updateScore();
      });
    });
    if (results[id]) show(m, results[id].pick);
  });
  updateScore();

  var gf = document.getElementById("glossary-filter");
  if (gf) gf.addEventListener("input", function () {
    var q = gf.value.trim().toLowerCase();
    document.querySelectorAll(".g-letter").forEach(function (sec) {
      var any = false;
      sec.querySelectorAll(".g-entry").forEach(function (e) {
        var hit = !q || e.querySelector("h3").textContent.toLowerCase().indexOf(q) !== -1 || e.textContent.toLowerCase().indexOf(q) !== -1;
        e.style.display = hit ? "" : "none"; if (hit) any = true;
      });
      sec.style.display = any ? "" : "none";
    });
  });
})();

/* ---------- Certificate page ---------- */
(function () {
  "use strict";
  var total = parseInt(document.body.getAttribute("data-total-lessons") || "0", 10);
  if (!total) return;
  var done = [];
  try { done = JSON.parse(localStorage.getItem("cs-done")) || []; } catch (e) {}
  var slugs = (window.SEARCH_INDEX || []).map(function (l) { return l.u.replace(/^lessons\//, "").replace(/\.html$/, ""); });
  var n = slugs.filter(function (s) { return done.indexOf(s) !== -1; }).length;
  var locked = document.getElementById("cert-locked"), unlocked = document.getElementById("cert-unlocked");
  if (n < total) {
    locked.querySelector(".cert-status").textContent = n + " of " + total + " lessons done — " + (total - n) + " to go!";
    locked.querySelector(".progress-fill").style.width = (100 * n / total) + "%";
    var next = slugs.filter(function (s) { return done.indexOf(s) === -1; })[0];
    if (next) document.getElementById("cert-next").href = "lessons/" + next + ".html";
    return;
  }
  locked.hidden = true; unlocked.hidden = false;
  var input = document.getElementById("cert-name"), out = document.getElementById("cert-name-out");
  try { input.value = JSON.parse(localStorage.getItem("cs-cert-name")) || ""; } catch (e) {}
  function sync() { out.textContent = input.value.trim() || "Your Name"; try { localStorage.setItem("cs-cert-name", JSON.stringify(input.value)); } catch (e) {} }
  input.addEventListener("input", sync); sync();
  document.getElementById("cert-date").textContent = "Completed " + new Date().toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
})();

/* ---------- Hover tooltips: explain std::cout, keywords, new words ---------- */
(function () {
  "use strict";
  var TIPS = window.CPP_TIPS;
  if (!TIPS) return;
  var root = document.body.getAttribute("data-root") || "";
  var box = document.createElement("div");
  box.className = "tip-box"; box.id = "tip-box"; box.setAttribute("role", "tooltip"); box.hidden = true;
  document.body.appendChild(box);
  var current = null, hideTimer = null, touch = false;

  function fixLinks(html) { return html.replace(/href="(?!https?:|#)([^"]+)"/g, function (_, u) { return 'href="' + root + u + '"'; }); }
  function show(el) {
    var t = TIPS[el.getAttribute("data-tip")];
    if (!t) return;
    clearTimeout(hideTimer);
    if (current === el && !box.hidden) return;
    if (current) current.removeAttribute("aria-describedby");
    current = el;
    var here = t[2] && location.pathname.slice(-t[2].length - 1) === "/" + t[2];
    box.innerHTML = '<div class="tip-title">' + t[0].replace(/[&<>]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]; }) + "</div>" +
      '<div class="tip-body">' + fixLinks(t[1]) + "</div>" +
      (t[2] && !here ? '<a class="tip-more" href="' + root + t[2] + '">Learn more: ' + t[3] + " →</a>" : "");
    box.hidden = false;
    el.setAttribute("aria-describedby", "tip-box");
    place(el);
  }
  function place(el) {
    var r = el.getBoundingClientRect(), vw = document.documentElement.clientWidth, pad = 8;
    box.classList.remove("below");
    box.style.left = "0px"; box.style.top = "0px";
    var bw = box.offsetWidth, bh = box.offsetHeight;
    var header = parseInt(getComputedStyle(document.documentElement).getPropertyValue("--header-h"), 10) || 60;
    var top = r.top - bh - 10;
    if (top < header + pad) { top = r.bottom + 10; box.classList.add("below"); }
    var left = Math.max(pad, Math.min(r.left + r.width / 2 - bw / 2, vw - bw - pad));
    box.style.left = left + "px"; box.style.top = top + "px";
    box.style.setProperty("--arrow-x", Math.max(12, Math.min(r.left + r.width / 2 - left, bw - 12)) + "px");
  }
  function hide(now) {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(function () {
      box.hidden = true;
      if (current) current.removeAttribute("aria-describedby");
      current = null;
    }, now ? 0 : 180);
  }
  function tipEl(e) { return e.target.closest ? e.target.closest("[data-tip]") : null; }

  document.addEventListener("touchstart", function () { touch = true; }, { passive: true });
  document.addEventListener("mouseover", function (e) {
    if (touch) return;
    var el = tipEl(e);
    if (el) show(el);
    else if (box.contains(e.target)) clearTimeout(hideTimer);
    else if (current) hide();
  });
  document.addEventListener("focusin", function (e) { var el = tipEl(e); if (el) show(el); });
  document.addEventListener("focusout", function (e) { if (tipEl(e) && !box.contains(e.relatedTarget)) hide(); });
  document.addEventListener("click", function (e) {
    var el = tipEl(e);
    if (el) { if (current === el && !box.hidden && touch) hide(true); else show(el); return; }
    if (!box.contains(e.target) && current) hide(true);
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && current) { hide(true); } });
  window.addEventListener("scroll", function () { if (current) { if (touch) place(current); else hide(true); } }, { passive: true });
  window.addEventListener("resize", function () { if (current) place(current); });
})();

/* ---------- Sandbox: run your own code on Compiler Explorer ---------- */
(function () {
  "use strict";
  var code = document.getElementById("sb-code");
  if (!code) return;
  var input = document.getElementById("sb-input"), out = document.getElementById("sb-out"), run = document.getElementById("sb-run");
  var KEY = "cs-sandbox", escaped = false;
  try {
    var saved = localStorage.getItem(KEY), tried = sessionStorage.getItem("cs-try");
    if (saved) code.value = saved;
    sessionStorage.removeItem("cs-try");
    // a lesson's "Try it" button sent a program; don't silently throw away the user's own work
    if (tried && (!saved || saved === code.defaultValue || saved === tried || confirm("Replace the code in your sandbox with the program from the lesson?"))) { code.value = tried; localStorage.setItem(KEY, tried); input.value = ""; }
  } catch (e) {}
  function save() { try { localStorage.setItem(KEY, code.value); } catch (e) {} }
  code.addEventListener("input", save);
  document.getElementById("sb-reset").addEventListener("click", function () {
    if (code.value !== code.defaultValue && !confirm("Throw away your code and start over?")) return;
    code.value = code.defaultValue; save(); code.focus();
  });
  code.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { escaped = true; hideErr(); return; }
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); go(); return; }
    if (e.key === "Tab" && !e.shiftKey && !escaped) {
      e.preventDefault();
      // execCommand keeps Ctrl+Z working; the fallback is for browsers that dropped it
      if (!document.execCommand("insertText", false, "    ")) code.setRangeText("    ", code.selectionStart, code.selectionEnd, "end");
    }
    escaped = false;
  });
  run.addEventListener("click", go);

  var ANSI = /\x1b\[[\d;]*[mK]/g;
  // GCC colours its messages with terminal codes; strip them, call "<source>" "line", hide machine-only fix-it lines
  function clean(lines) {
    return (lines || []).map(function (l) {
      return l.text.replace(ANSI, "").replace(/^<source>:(\d+):(\d+):/, "line $1:$2:").replace(/^<source>: /, "").replace(/\/\S*\/include\/c\+\+\/[\d.]+\//g, "<C++ library>/");
    }).filter(function (t) { return !/^fix-it:/.test(t); }).join("\n");
  }

  /* ----- Help with the first error: plain words, a red line in the code, and a fix when GCC knows one ----- */
  // First match wins, so more specific patterns come first. $1 is filled from the compiler message.
  var HINTS = [
    [/fixable by adding '(#include <\w+>)'/, "You're using a tool from a library that isn't loaded. Add <code>$1</code> at the top."],
    [/expected ';'/, "A semicolon <code>;</code> is missing. Most lines in C++ end with one."],
    [/expected '\}' at end of input/, "A closing <code>}</code> is missing. Every <code>{</code> needs a matching <code>}</code>."],
    [/expected '\)'/, "A closing <code>)</code> is missing."],
    [/missing terminating ["'] character/, "Some text is missing its closing quote. Text needs a quote at both ends, <code>\"like this\"</code>."],
    [/'(\w+)' is not a member of 'std'/, "<code>std</code> has nothing called <code>$1</code>. Check the spelling, or a <code>#include</code> may be missing."],
    [/'([^']+)' was not declared in this scope/, "C++ doesn't know the name <code>$1</code>. Check the spelling, create it before this line, or add <code>std::</code> in front."],
    [/assignment of read-only variable '([^']+)'/, "<code>$1</code> is <code>const</code>, so it can't be changed."],
    [/too few arguments/, "This function needs more values in its brackets."],
    [/too many arguments/, "This function was given too many values in its brackets."],
    [/no match for 'operator(<<|>>)'/, "<code>$1</code> doesn't know how to print or read this kind of value."],
    [/narrowing conversion/, "This value doesn't fit the type without losing part of it, like putting <code>3.7</code> into an <code>int</code>."],
    [/cannot convert|invalid conversion/, "This value is the wrong type for where you're putting it."],
    [/redeclaration of|conflicting declaration/, "Two things have the same name here. Give one of them a different name."],
    [/'(::)?main' must return 'int'/, "Write <code>int main()</code>, not <code>void main()</code>."],
    [/expected primary-expression/, "Something is missing here, maybe a value next to an operator, or there's an extra symbol."],
    [/expected unqualified-id|expected declaration/, "C++ didn't expect this here. Look for an extra <code>}</code> or a stray character."],
  ];
  function escH(t) { return t.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function explain(msg) {
    for (var i = 0; i < HINTS.length; i++) {
      var m = msg.match(HINTS[i][0]);
      if (m) return HINTS[i][1].replace(/\$(\d)/g, function (_, n) { return escH(m[n] || ""); });
    }
    return "Read what the compiler said in the Output box. It names what it expected to find.";
  }
  // The first error, its notes, and GCC's machine-readable fix-its (from -fdiagnostics-parseable-fixits)
  function firstError(lines) {
    var err = null;
    (lines || []).some(function (l) {
      if (l.tag) {
        if (err) return l.tag.severity >= 2;   // the next warning/error starts; notes (severity 1) belong to this one
        if (l.tag.severity === 3) err = { line: l.tag.line, col: l.tag.column, msg: l.tag.text.replace(/^error: /, ""), more: "", fixes: [] };
        return false;
      }
      if (!err) return false;
      var t = l.text.replace(ANSI, ""), f = t.match(/^fix-it:"<source>":\{(\d+):(\d+)-(\d+):(\d+)\}:"((?:\\.|[^"\\])*)"$/);
      if (f) { try { err.fixes.push({ l1: +f[1], c1: +f[2], l2: +f[3], c2: +f[4], text: JSON.parse('"' + f[5] + '"') }); } catch (e) {} }
      else err.more += " " + t;
      return false;
    });
    return err;
  }
  // shortcut: columns are bytes, so a line with a tab or emoji before the error puts the marker a little off; fine for typed code
  function offset(l, c) {
    var ls = code.value.split("\n"), o = 0;
    for (var i = 0; i < l - 1 && i < ls.length; i++) o += ls[i].length + 1;
    return o + c - 1;
  }
  function fixText(fixes) {
    return fixes.map(function (f) {
      var old = code.value.slice(offset(f.l1, f.c1), offset(f.l2, f.c2));
      if (!old) return "add <code>" + escH(f.text.trim() || f.text) + "</code>";
      if (!f.text) return "remove <code>" + escH(old) + "</code>";
      return "change <code>" + escH(old) + "</code> to <code>" + escH(f.text) + "</code>";
    }).join(", then ");
  }
  var block = code.parentNode, band = document.createElement("div"), pop = document.createElement("div"), cur = null;
  band.className = "sb-band"; pop.className = "tip-box sb-pop"; pop.setAttribute("role", "alert");
  band.hidden = pop.hidden = true;
  block.appendChild(band); block.appendChild(pop);
  function hideErr() { cur = null; band.hidden = pop.hidden = true; }
  function showErr(err) {
    cur = err;
    var fix = err.fixes.length ? fixText(err.fixes) : "";
    pop.innerHTML = '<button class="sb-pop-x" type="button" aria-label="Close">×</button>' +
      '<div class="tip-title">Line ' + err.line + ': something is wrong here</div>' +
      '<div class="tip-body">' + explain(err.msg + err.more) + "</div>" +
      (fix ? '<div class="sb-fix">💡 Try this: ' + fix + ' <button class="run-btn sb-apply" type="button">Fix it for me</button></div>' : "") +
      '<div class="sb-raw">' + escH(err.msg) + "</div>";
    var lh = parseFloat(getComputedStyle(code).lineHeight);
    var top = (err.line - 1) * lh;
    if (top < code.scrollTop || top + lh > code.scrollTop + code.clientHeight) code.scrollTop = Math.max(0, top - code.clientHeight / 3);
    place();
    pop.scrollIntoView({ block: "nearest" });
  }
  function place() {
    if (!cur) return;
    var cs = getComputedStyle(code), lh = parseFloat(cs.lineHeight);
    var ctx = document.createElement("canvas").getContext("2d");
    ctx.font = cs.fontSize + " " + cs.fontFamily;
    var cw = ctx.measureText("0").width;
    var y = code.offsetTop + parseFloat(cs.paddingTop) + (cur.line - 1) * lh - code.scrollTop;
    var x = code.offsetLeft + parseFloat(cs.paddingLeft) + (cur.col - 1) * cw - code.scrollLeft;
    var visible = y >= code.offsetTop - 1 && y + lh <= code.offsetTop + code.clientHeight + 1;
    band.hidden = pop.hidden = !visible;
    if (!visible) return;
    band.style.top = y + "px"; band.style.left = code.offsetLeft + "px"; band.style.width = code.clientWidth + "px"; band.style.height = lh + "px";
    var w = pop.offsetWidth, h = pop.offsetHeight, left = Math.max(8, Math.min(x - 24, block.clientWidth - w - 8));
    var below = y + lh + 10 + h <= code.offsetTop + code.offsetHeight;
    pop.classList.toggle("below", below);
    pop.style.left = left + "px";
    pop.style.top = (below ? y + lh + 10 : y - h - 10) + "px";
    pop.style.setProperty("--arrow-x", Math.max(12, Math.min(x - left + cw / 2, w - 12)) + "px");
  }
  pop.addEventListener("click", function (e) {
    if (e.target.closest(".sb-pop-x")) { hideErr(); code.focus(); return; }
    if (!e.target.closest(".sb-apply") || !cur) return;
    // apply from the end backwards so earlier offsets stay right
    cur.fixes.slice().sort(function (a, b) { return offset(b.l1, b.c1) - offset(a.l1, a.c1); }).forEach(function (f) {
      code.setRangeText(f.text, offset(f.l1, f.c1), offset(f.l2, f.c2), "end");
    });
    save(); hideErr(); go();
  });
  code.addEventListener("input", hideErr);
  code.addEventListener("scroll", place);
  window.addEventListener("resize", place);
  function go() {
    if (run.disabled) return;
    run.disabled = true; run.textContent = "Running…"; out.textContent = "Compiling and running your program…"; hideErr();
    fetch("https://godbolt.org/api/compiler/g142/compile", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ source: code.value, options: { userArguments: "-std=c++20 -Wall -fdiagnostics-parseable-fixits -fdiagnostics-column-unit=byte", executeParameters: { stdin: input.value }, compilerOptions: { executorRequest: true }, filters: { execute: true } } })
    }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    }).then(function (j) {
      var b = j.buildResult || {}, msgs = clean(b.stderr);
      if (b.code !== 0) {
        var err = firstError(b.stderr), help = "";
        if (err) {
          var d = document.createElement("div"); d.innerHTML = explain(err.msg + err.more);
          help = "Line " + err.line + ": " + d.textContent + "\n(The red line in your code shows where.)\n\n";
          showErr(err);
        }
        out.textContent = "❌ Your code didn't compile.\n\n" + help + "What the compiler said:\n" + msgs;
        return;
      }
      var text = clean(j.stdout) + (j.stderr && j.stderr.length ? "\n" + clean(j.stderr) : "");
      if (j.timedOut) text += "\n\n⏱ Stopped: it took too long. Is there a loop that never ends?";
      else if (j.code !== 0) text += "\n\n(Program ended with code " + j.code + ". 0 means everything went fine.)";
      if (msgs) text += "\n\n⚠️ Warnings (it still ran, but take a look):\n" + msgs;
      out.textContent = text.replace(/^\n+/, "") || "(Your program ran but printed nothing.)";
    }).catch(function () {
      out.textContent = "Couldn't reach the online compiler. Check your internet connection and try again.";
    }).then(function () { run.disabled = false; run.textContent = "▶ Run"; });
  }
})();

/* ---------- "Try it": open a lesson program in the sandbox ---------- */
document.addEventListener("click", function (e) {
  var btn = e.target.closest && e.target.closest(".try-btn");
  if (!btn) return;
  // the Run link already holds the full program (with any auto-added #includes) as base64 JSON
  var href = btn.closest(".code-block").querySelector("a.run-btn:not(.asm-btn)").href;
  var b64 = decodeURIComponent(href.split("/clientstate/")[1]);
  var json = new TextDecoder().decode(Uint8Array.from(atob(b64), function (c) { return c.charCodeAt(0); }));
  try { sessionStorage.setItem("cs-try", JSON.parse(json).sessions[0].source); } catch (err) {}
  location.href = (document.body.getAttribute("data-root") || "") + "sandbox.html";
});
