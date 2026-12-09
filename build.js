#!/usr/bin/env node
/*
  CppSteps static site builder (no dependencies).
  Reads content/*.md and writes the finished website into site/.

  Lesson file format:
    @chapter 1 | Chapter title
    @intro One-sentence description of the chapter.
    @lesson 1.1 | Lesson title
    ...lesson text (see README.md for the mini markup)...
*/
"use strict";
const fs = require("fs");
const path = require("path");

const SITE_NAME = "CppSteps";
const TAGLINE = "C++ made easy for beginners";
const SRC = path.join(__dirname, "content");
const OUT = path.join(__dirname, "docs");   // GitHub Pages serves this folder

/* ------------------------------------------------------------------ */
/* 1. Read and split content files                                     */
/* ------------------------------------------------------------------ */
const chapters = [];
const lessons = [];
for (const file of fs.readdirSync(SRC).filter(f => f.endsWith(".md")).sort()) {
  const lines = fs.readFileSync(path.join(SRC, file), "utf8").replace(/\r\n/g, "\n").split("\n");
  let chapter = null, lesson = null;
  for (const line of lines) {
    let m;
    if ((m = line.match(/^@chapter\s+(\S+)\s*\|\s*(.+)$/))) {
      chapter = { id: m[1], title: m[2].trim(), intro: "", lessons: [] };
      chapters.push(chapter); lesson = null;
    } else if ((m = line.match(/^@intro\s+(.+)$/)) && chapter && !lesson) {
      chapter.intro = m[1].trim();
    } else if ((m = line.match(/^@lesson\s+(\S+)\s*\|\s*(.+)$/))) {
      if (!chapter) throw new Error(`${file}: @lesson before @chapter`);
      lesson = { num: m[1], title: m[2].trim(), chapter, body: [] };
      chapter.lessons.push(lesson); lessons.push(lesson);
    } else if (lesson) {
      lesson.body.push(line);
    }
  }
}
const slugify = s => s.toLowerCase().replace(/c\+\+/g, "cpp").replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const bySlug = new Map(), byNum = new Map();
for (const l of lessons) {
  l.slug = slugify(l.title);
  if (bySlug.has(l.slug)) l.slug = slugify(l.num) + "-" + l.slug;
  bySlug.set(l.slug, l);
  if (byNum.has(l.num)) throw new Error("Duplicate lesson number " + l.num);
  byNum.set(l.num, l);
  l.url = "lessons/" + l.slug + ".html";
  l.planned = l.body.join("").trim() === "";
}
const written = lessons.filter(l => !l.planned);
written.forEach((l, i) => { l.prev = written[i - 1] || null; l.next = written[i + 1] || null; });

/* ------------------------------------------------------------------ */
/* 2. C++ syntax highlighter                                           */
/* ------------------------------------------------------------------ */
const KEYWORDS = new Set(("alignas alignof and asm auto break case catch class const consteval constexpr constinit const_cast continue " +
  "co_await co_return co_yield decltype default delete do dynamic_cast else enum explicit export extern false for friend goto if " +
  "inline mutable namespace new noexcept not nullptr operator or private protected public register reinterpret_cast requires return " +
  "sizeof static static_assert static_cast struct switch template this throw true try typedef typeid typename union using virtual " +
  "volatile while override final").split(" "));
const TYPES = new Set(("void bool char char8_t char16_t char32_t wchar_t short int long float double signed unsigned size_t " +
  "int8_t int16_t int32_t int64_t uint8_t uint16_t uint32_t uint64_t std string string_view vector array map unordered_map set " +
  "pair unique_ptr shared_ptr optional ifstream ofstream fstream ostream istream mt19937 random_device uniform_int_distribution " +
  "exception runtime_error invalid_argument out_of_range").split(" "));

const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const escAttr = s => esc(s).replace(/"/g, "&quot;");

/* ---------- Hover tooltips: content/tooltips.txt ("word | lesson | explanation") ---------- */
const TIPS = new Map();
{
  const tf = path.join(SRC, "tooltips.txt");
  if (fs.existsSync(tf)) {
    for (const raw of fs.readFileSync(tf, "utf8").replace(/\r\n/g, "\n").split("\n")) {
      if (!raw.trim() || raw.startsWith("#")) continue;
      const m = raw.match(/^(.+?)\s+\|\s+(\S+)\s+\|\s+(.+)$/);
      if (!m) { console.warn("  ! tooltips.txt: can't read line: " + raw); continue; }
      TIPS.set(m[1].trim(), { lesson: m[2] === "-" ? null : m[2], desc: m[3].trim() });
    }
  }
}
const tipAttr = key => ` data-tip="${escAttr(key)}"`;
/* Find the dictionary key for an inline `code` snippet like `std::cout`, `v.push_back(x)` or `#include <vector>`. */
function tipKeyForCode(c) {
  const t = c.trim();
  const cands = [t, t.replace(/;$/, ""), t.replace(/\(.*\)?;?$/, "")];
  const hdr = t.match(/<[a-z_]+>/); if (hdr) cands.push(hdr[0]);
  const mem = t.match(/(?:\.|->)([A-Za-z_]\w*)\s*(\(.*)?;?$/); if (mem) cands.push("." + mem[1]);
  const q = t.match(/^(std::\w+)/); if (q) cands.push(q[1]);
  cands.push("asm:" + t);
  if (/^\.L\d+:?$/.test(t)) cands.push("asm:.L");
  if (/^'(\\.|[^'])'$/.test(t)) cands.push("'x'");
  if (/^[A-Za-z_]\w*\[[\w ]+\]$/.test(t)) cands.push("v[i]");
  if (/^\w+\+\+$/.test(t)) cands.push("x++");
  if (/^--\w+$/.test(t)) cands.push("--x");
  return cands.find(k => TIPS.has(k)) || null;
}
function tokenizeCpp(src) {
  const re = /(\/\/[^\n]*)|(\/\*[\s\S]*?\*\/)|(^[ \t]*#[^\n]*)|("(?:\\.|[^"\\\n])*")|('(?:\\.|[^'\\\n])+')|(\b\d[\d.']*(?:e[+-]?\d+)?[fFuUlL]*\b)|(std::[A-Za-z_]\w*(?:::[A-Za-z_]\w*)?)|([A-Za-z_]\w*)|(<<|>>|::|->|==|!=|<=|>=|&&|\|\||\+\+|--|\+=|-=|\*=|\/=|%=|%|&)/gm;
  const toks = [];
  let last = 0, m;
  while ((m = re.exec(src))) {
    if (m.index > last) toks.push(["", src.slice(last, m.index)]);
    let cls = "";
    if (m[1] || m[2]) cls = "comment";
    else if (m[3]) cls = "pre";
    else if (m[4] || m[5]) cls = "string";
    else if (m[6]) cls = "number";
    let tip = null;
    if (m[7]) {
      const q = m[7];
      cls = /^\s*\(/.test(src.slice(re.lastIndex)) ? "func" : "type";
      tip = TIPS.has(q) ? q : TIPS.has(q.split("::").slice(0, 2).join("::")) ? q.split("::").slice(0, 2).join("::") : null;
    } else if (m[8]) {
      const w = m[8];
      const before = src.slice(Math.max(0, m.index - 2), m.index);
      if (KEYWORDS.has(w)) cls = "keyword";
      else if (TYPES.has(w)) cls = "type";
      else if (/^\s*\(/.test(src.slice(re.lastIndex))) cls = "func";
      if (/(\.|->)$/.test(before) && TIPS.has("." + w)) tip = "." + w;
      else if (!/(\.|->)$/.test(before) && TIPS.has(w) && !/^(size|length|find|end|begin)$/.test(w)) tip = w;
    } else if (m[9]) {
      const op = m[9];
      const prev = src[m.index - 1] || " ", next = src[m.index + op.length] || " ";
      const spaced = /\s/.test(prev) && /\s/.test(next);
      // << and >> only when written with spaces (so vector<vector<int>> isn't mistaken for input),
      // single & only when NOT spaced (so bitwise "x & 1" isn't called a reference)
      if ((op === "<<" || op === ">>") && !spaced) tip = null;
      else if (op === "&" && spaced) tip = null;
      else if (TIPS.has(op)) tip = op;
    }
    toks.push([cls, m[0], tip]);
    last = re.lastIndex;
  }
  if (last < src.length) toks.push(["", src.slice(last)]);
  return toks;
}
function codeLines(src, highlight) {
  const toks = highlight ? tokenizeCpp(src) : [["", src]];
  const lines = [""];
  for (const [cls, text, tip] of toks) {
    if (cls === "pre") {
      const pm = text.match(/^(\s*)(#\s*\w+)(\s*)(<[^>]+>|"[^"]*")?(.*)$/);
      if (pm) {
        const dk = pm[2].replace(/\s+/g, "");
        lines[lines.length - 1] += esc(pm[1]) + `<span class="tok-pre"${TIPS.has(dk) ? tipAttr(dk) : ""}>${esc(pm[2])}</span>` + esc(pm[3]) +
          (pm[4] ? `<span class="tok-string"${TIPS.has(pm[4]) ? tipAttr(pm[4]) : ""}>${esc(pm[4])}</span>` : "") +
          (pm[5] ? `<span class="tok-pre">${esc(pm[5])}</span>` : "");
        continue;
      }
    }
    text.split("\n").forEach((part, i) => {
      if (i > 0) lines.push("");
      if (!part) return;
      const attrs = tip ? tipAttr(tip) : "";
      lines[lines.length - 1] += (cls || tip) ? `<span${cls ? ` class="tok-${cls}"` : ""}${attrs}>${esc(part)}</span>` : esc(part);
    });
  }
  return lines.map(l => `<span class="ln">${l || " "}</span>`).join("");
}
/* Link that opens a full program in Compiler Explorer (godbolt.org) with GCC, ready to run. */
/* Lessons often leave out #include lines to stay short; add the ones a program needs so "Run" always compiles. */
const AUTO_INCLUDES = [
  ["iostream", /std::(cout|cin|cerr|endl|boolalpha|ws|getline|ostream)\b/],
  ["string", /std::(string|stoi|stod|to_string)\b/],
  ["vector", /std::vector\b/],
  ["array", /std::array\b/],
  ["map", /std::map\b/],
  ["algorithm", /std::(sort|reverse|find|find_if|count|count_if|max_element|min_element|max|min)\b/],
  ["cmath", /std::(sqrt|pow|abs|round|floor|ceil)\b/],
  ["memory", /std::(make_unique|make_shared|unique_ptr|shared_ptr)\b/],
  ["utility", /std::(move|swap)\b/],
  ["iomanip", /std::(setprecision|setw|fixed)\b/],
];
function withIncludes(src) {
  const missing = AUTO_INCLUDES.filter(([h, re]) => re.test(src) && !src.includes(`<${h}>`)).map(([h]) => `#include <${h}>`);
  return missing.length ? missing.join("\n") + "\n\n" + src : src;
}
function runUrl(src) {
  const state = { sessions: [{ id: 1, language: "c++", source: withIncludes(src.replace(/\n+$/, "")) + "\n", compilers: [],
    executors: [{ compiler: { id: "g142", libs: [], options: "-std=c++20 -Wall" } }] }] };
  return "https://godbolt.org/clientstate/" + encodeURIComponent(Buffer.from(JSON.stringify(state)).toString("base64"));
}
/* Link that opens code in Compiler Explorer with the assembly output shown next to it. */
function asmUrl(src, opt) {
  const state = { sessions: [{ id: 1, language: "c++", source: withIncludes(src.replace(/\n+$/, "")) + "\n",
    compilers: [{ id: "g142", options: opt, filters: { binary: false, execute: false, intel: true, demangle: true, labels: true,
      directives: true, commentOnly: true, trim: false, libraryCode: true } }] }] };
  return "https://godbolt.org/clientstate/" + encodeURIComponent(Buffer.from(JSON.stringify(state)).toString("base64"));
}
/* Tiny x86-64 assembly highlighter (Intel syntax). */
const ASM_REGS = /^(r[a-d]x|r[sd]i|r[sb]p|r(8|9|1[0-5])[dwb]?|e[a-d]x|e[sd]i|e[sb]p|[a-d][xlh]|[sd]il|[sb]pl|rip|xmm\d+)$/;
function asmLines(src) {
  return src.split("\n").map(line => {
    let out = "";
    const ci = line.indexOf(";");
    const code = ci >= 0 ? line.slice(0, ci) : line, comment = ci >= 0 ? line.slice(ci) : "";
    if (/:\s*$/.test(code) && !/^\s/.test(code)) {
      const lk = /^\.L\d+:/.test(code) ? "asm:.L" : "asm:label";
      out = `<span class="tok-func"${TIPS.has(lk) ? tipAttr(lk) : ""}>${esc(code)}</span>`;
    }
    else {
      let first = true;
      out = code.replace(/([A-Za-z_.][\w.]*)|(0x[0-9a-fA-F]+|\b\d+\b)|([^A-Za-z_.0-9]+)/g, (m, word, num, other) => {
        if (word) {
          const ak = /^\.L\d+$/.test(word) ? "asm:.L" : "asm:" + word;
          const at = TIPS.has(ak) ? tipAttr(ak) : "";
          if (first) { first = false; return `<span class="tok-keyword"${at}>${esc(word)}</span>`; }
          if (ASM_REGS.test(word)) return `<span class="tok-type"${at}>${esc(word)}</span>`;
          if (/^(QWORD|DWORD|WORD|BYTE|PTR)$/.test(word)) return `<span class="tok-pre"${at}>${esc(word)}</span>`;
          return `<span class="tok-func"${at}>${esc(word)}</span>`;
        }
        if (num) return `<span class="tok-number">${esc(num)}</span>`;
        return esc(other);
      });
    }
    if (comment) out += `<span class="tok-comment">${esc(comment)}</span>`;
    return `<span class="ln">${out || " "}</span>`;
  }).join("");
}
function codeBlock(src, info) {
  const parts = info.trim().split(/\s+/);
  const lang = parts[0] || "text";
  const flags = parts.slice(1);
  const isOut = lang === "output";
  const isAsm = lang === "asm";
  const label = isOut ? "Output" : isAsm ? (flags.includes("O0") ? "Assembly (x86-64, GCC -O0)" : "Assembly (x86-64, GCC -O1)")
    : flags.includes("bad") ? "C++ — wrong ✗" : flags.includes("good") ? "C++ — right ✓" : lang === "cpp" ? "C++" : lang;
  const cls = ["code-block", isOut ? "output" : "", flags.includes("bad") ? "bad" : "", flags.includes("good") ? "good" : ""].filter(Boolean).join(" ");
  const runnable = lang === "cpp" && !flags.includes("bad") && !flags.includes("norun") && /\bint\s+main\s*\(/.test(src);
  const showAsm = lang === "cpp" && (flags.includes("asm") || flags.includes("asm0"));
  const asmBtn = showAsm ? `<a class="run-btn asm-btn" href="${asmUrl(src, flags.includes("asm0") ? "-O0" : "-O1")}" target="_blank" rel="noopener" title="Open in Compiler Explorer and see the assembly the compiler makes">🔍 See assembly</a>` : "";
  const runBtn = runnable ? `<a class="run-btn" href="${runUrl(src)}" target="_blank" rel="noopener" title="Open this program in Compiler Explorer and run it">▶ Run</a>` : "";
  const tryBtn = runnable ? `<button class="copy-btn try-btn" type="button" title="Open this program in the sandbox, where you can change it and run it">✎ Try it</button>` : "";
  const tools = isOut ? "" : `<span class="code-tools">${asmBtn}${tryBtn}${runBtn}<button class="copy-btn js-copy" type="button">Copy</button></span>`;
  const body = isAsm ? asmLines(src.replace(/\n+$/, "")) : codeLines(src.replace(/\n+$/, ""), lang === "cpp");
  return `<div class="${cls}${isAsm ? " asm" : ""}"><div class="code-head"><span>${esc(label)}</span>${tools}</div>` +
    `<pre><code>${body}</code></pre></div>`;
}

/* ------------------------------------------------------------------ */
/* 3. Mini markup → HTML                                               */
/* ------------------------------------------------------------------ */
let currentLesson = null;
function glossaryKeyFor(word) {
  const w = word.toLowerCase().replace(/^(the|a|an)\s+/, "");
  for (const k of [w, w.replace(/s$/, ""), w.replace(/es$/, "")]) if (glossary.has(k)) return k;
  return null;
}
function inline(text, opts = {}) {
  const codes = [];
  let s = text.replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return `\u0000${codes.length - 1}\u0000`; });
  s = esc(s);
  s = s.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, num, label) => {
    const l = byNum.get(num.trim());
    if (!l) { console.warn(`  ! ${currentLesson && currentLesson.num}: unknown lesson link [[${num}]]`); return label || num; }
    return `<a href="${l.slug}.html">${label ? label : `${l.num} — ${esc(l.title)}`}</a>`;
  });
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => `<a href="${u}"${/^https?:/.test(u) ? ' target="_blank" rel="noopener"' : ""}>${t}</a>`);
  s = s.replace(/\*\*([^*]+)\*\*/g, (_, w) => {
    const g = opts.noTips ? null : glossaryKeyFor(w.replace(/<[^>]+>/g, ""));
    return g ? `<strong class="term has-tip"${tipAttr("g:" + g)} tabindex="0">${w}</strong>` : `<strong class="term">${w}</strong>`;
  });
  s = s.replace(/(^|[^\w*])\*([^*\n]+)\*(?!\w)/g, "$1<em>$2</em>");
  s = s.replace(/\u0000(\d+)\u0000/g, (_, i) => {
    const k = opts.noTips ? null : tipKeyForCode(codes[+i]);
    return k ? `<code class="has-tip"${tipAttr(k)} tabindex="0">${esc(codes[+i])}</code>` : `<code>${esc(codes[+i])}</code>`;
  });
  return s;
}
const NOTE_TITLES = { key: "Key idea", best: "Good habit", warn: "Watch out", tip: "Tip", term: "Word to know", adv: "Extra (skip it if you like)" };
const NOTE_ICONS = { key: "💡", best: "✅", warn: "⚠️", tip: "👉", term: "📖", adv: "🔭" };
let questionCounter = 0, mcqCounter = 0;

/* Glossary: filled from "Word to know" boxes with a title, and from sentences like "A **variable** is ...". */
const glossary = new Map();
function addGlossary(term, html, fromBox) {
  const key = term.toLowerCase().replace(/^(the|a|an)\s+/, "");
  const prev = glossary.get(key);
  if (prev && (prev.fromBox || !fromBox)) return;
  glossary.set(key, { term, html, fromBox, lesson: currentLesson });
}

function renderBlocks(lines) {
  let html = "", i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    let m;
    if ((m = line.match(/^```(.*)$/))) {
      const buf = []; i++;
      while (i < lines.length && !/^```\s*$/.test(lines[i])) buf.push(lines[i++]);
      i++; html += codeBlock(buf.join("\n"), m[1] || "text"); continue;
    }
    if ((m = line.match(/^:::(\w+)\s*(.*)$/))) {
      const type = m[1], title = m[2].trim();
      const buf = []; let depth = 0, inFence = false; i++;
      while (i < lines.length) {
        const l = lines[i];
        if (/^```/.test(l)) inFence = !inFence;
        if (!inFence && /^:::\w+/.test(l)) depth++;
        if (!inFence && /^:::\s*$/.test(l)) { if (depth === 0) break; depth--; }
        buf.push(l); i++;
      }
      i++;
      if (type === "question") {
        questionCounter++;
        const split = buf.findIndex(l => /^---answer\s*$/.test(l));
        const hintAt = buf.findIndex(l => /^---hint\s*$/.test(l));
        const qEnd = hintAt !== -1 ? hintAt : split === -1 ? buf.length : split;
        const q = buf.slice(0, qEnd);
        const hint = hintAt === -1 ? null : buf.slice(hintAt + 1, split === -1 ? buf.length : split);
        const a = split === -1 ? [] : buf.slice(split + 1);
        const label = title ? `${esc(title)}` : `Question #${questionCounter}`;
        html += `<div class="question"><div class="q-label">${label}</div><div class="q-body">${renderBlocks(q)}</div>` +
          (hint ? `<button class="solution-toggle hint-toggle" type="button" aria-expanded="false" data-what="hint">Show hint</button><div class="solution hint">${renderBlocks(hint)}</div>` : "") +
          `<button class="solution-toggle" type="button" aria-expanded="false" data-what="answer">Show answer</button><div class="solution">${renderBlocks(a)}</div></div>`;
      } else if (type === "choice") {
        mcqCounter++;
        const split = buf.findIndex(l => /^---why\s*$/.test(l));
        const body = split === -1 ? buf : buf.slice(0, split);
        const why = split === -1 ? [] : buf.slice(split + 1);
        const opts = [], q = [];
        for (const l of body) {
          const om = l.match(/^\s*-\s*\[( |x)\]\s+(.+)$/);
          if (om) opts.push({ ok: om[1] === "x", text: om[2] }); else q.push(l);
        }
        if (opts.filter(o => o.ok).length !== 1) console.warn(`  ! ${currentLesson.num}: quick check #${mcqCounter} needs exactly one [x]`);
        html += `<div class="mcq" data-id="${currentLesson.slug}-${mcqCounter}"><div class="q-label">Quick check #${mcqCounter}</div><div class="q-body">${renderBlocks(q)}</div>` +
          `<div class="mcq-options">${opts.map((o, k) => `<button class="mcq-opt" type="button"${o.ok ? ' data-correct="1"' : ""}><span class="mcq-letter">${"ABCDEF"[k]}</span><span>${inline(o.text)}</span></button>`).join("")}</div>` +
          `<div class="mcq-why" hidden><p class="mcq-verdict"></p>${renderBlocks(why)}</div></div>`;
      } else {
        if (type === "term" && title) addGlossary(title, renderBlocks(buf), true);
        html += `<div class="note ${type}"><div class="note-title"><span aria-hidden="true">${NOTE_ICONS[type] || ""}</span>${esc(title || NOTE_TITLES[type] || type)}</div>` +
          `<div class="note-body">${renderBlocks(buf)}</div></div>`;
      }
      continue;
    }
    if ((m = line.match(/^(#{2,3})\s+(.+)$/))) {
      const lvl = m[1].length, text = m[2].trim(), id = slugify(text);
      html += `<h${lvl} id="${id}">${inline(text)}<a class="anchor" href="#${id}" aria-label="Link to this section">#</a></h${lvl}>`;
      i++; continue;
    }
    if (/^\|/.test(line)) {
      const rows = [];
      while (i < lines.length && /^\|/.test(lines[i])) {
        if (!/^\|[\s:|-]+\|?\s*$/.test(lines[i])) rows.push(lines[i].trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map(c => c.trim().replace(/\\\|/g, "|")));
        i++;
      }
      const [head, ...body] = rows;
      html += `<div class="table-scroll"><table><thead><tr>${head.map(c => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>` +
        body.map(r => `<tr>${r.map(c => `<td>${inline(c)}</td>`).join("")}</tr>`).join("") + "</tbody></table></div>";
      continue;
    }
    if (/^\s*([-*]|\d+\.)\s+/.test(line)) {
      const ordered = /^\s*\d+\./.test(line);
      const items = [];
      while (i < lines.length && lines[i].trim()) {
        const l = lines[i];
        if (/^\s*([-*]|\d+\.)\s+/.test(l)) items.push(l.replace(/^\s*([-*]|\d+\.)\s+/, ""));
        else items[items.length - 1] += " " + l.trim();
        i++;
      }
      const isLines = !ordered && items.every(it => /^`[^`]+`\s*(=|→)/.test(it));
      const tag = ordered ? "ol" : "ul";
      html += `<${tag}${isLines ? ' class="lines"' : ""}>${items.map(it => `<li>${inline(it)}</li>`).join("")}</${tag}>`;
      continue;
    }
    const para = [];
    while (i < lines.length && lines[i].trim() && !/^(```|:::|#{2,3}\s|\||\s*([-*]|\d+\.)\s)/.test(lines[i])) para.push(lines[i++].trim());
    if (para.length) {
      const text = para.join(" "), ph = inline(text);
      const dm = text.match(/^(?:A|An|The)\s+\*\*([^*]+)\*\*\s+(?:is|are|means|lets|holds|lets you)/);
      if (dm) addGlossary(dm[1], `<p>${ph}</p>`, false);
      html += `<p>${ph}</p>`;
    }
    else i++;
  }
  return html;
}

/* Split lesson body into "boxes" at each ## heading. */
function renderLesson(l) {
  currentLesson = l; questionCounter = 0; mcqCounter = 0;
  const sections = [];
  let cur = { heading: null, lines: [] };
  let inFence = false;
  for (const line of l.body) {
    if (/^```/.test(line)) inFence = !inFence;
    if (!inFence && /^##\s+/.test(line)) { sections.push(cur); cur = { heading: line.replace(/^##\s+/, "").trim(), lines: [line] }; }
    else cur.lines.push(line);
  }
  sections.push(cur);
  const toc = [];
  const html = sections.filter(s => s.lines.join("").trim()).map(s => {
    const isQuiz = s.heading && /^(quiz|quick check)/i.test(s.heading);
    if (s.heading) toc.push({ id: slugify(s.heading), text: s.heading });
    let inner;
    if (isQuiz) {
      const id = slugify(s.heading);
      inner = `<div class="quiz-header" id="${id}"><span aria-hidden="true">🧠</span>${inline(s.heading)}</div>` + renderBlocks(s.lines.slice(1));
    } else inner = renderBlocks(s.lines);
    return `<section class="box${s.heading ? "" : " intro"}${isQuiz ? " quiz-box" : ""}">${inner}</section>`;
  }).join("\n");
  return { html, toc };
}
const plain = html => html.replace(/<[^>]+>/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();

/* ------------------------------------------------------------------ */
/* 4. Page templates                                                   */
/* ------------------------------------------------------------------ */
const ICON_SEARCH = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
function layout({ title, root, active, body, bodyAttrs = "", description = TAGLINE }) {
  return `<!doctype html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${escAttr(description)}">
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='8' fill='%230f6e78'/><text x='16' y='22' font-size='14' font-family='monospace' font-weight='700' text-anchor='middle' fill='white'>C++</text></svg>">
<script>try{var t=JSON.parse(localStorage.getItem("cs-theme"));if(t)document.documentElement.setAttribute("data-theme",t);var s=JSON.parse(localStorage.getItem("cs-scale"));if(s)document.documentElement.style.setProperty("--scale",s)}catch(e){}</script>
<link rel="stylesheet" href="${root}assets/style.css">
</head>
<body data-root="${root}" ${bodyAttrs}>
<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header">
  <div class="header-inner">
    <button class="icon-btn nav-toggle" type="button" aria-label="Open lesson menu">&#9776;</button>
    <a class="brand" href="${root}index.html"><span class="brand-mark">C++</span><span>${SITE_NAME}<small>${TAGLINE}</small></span></a>
    <nav class="main-nav" aria-label="Main">
      <a href="${root}index.html"${active === "home" ? ' class="active"' : ""}>Lessons</a>
      <a href="${root}site-index.html"${active === "index" ? ' class="active"' : ""}>Site index</a>
      <a href="${root}${bySlug.has("cheat-sheet") ? "lessons/cheat-sheet.html" : "index.html"}"${active === "cheat" ? ' class="active"' : ""}>Cheat sheet</a>
      <a href="${root}sandbox.html"${active === "sandbox" ? ' class="active"' : ""}>Sandbox</a>
      <a href="${root}glossary.html"${active === "glossary" ? ' class="active"' : ""}>Glossary</a>
      <a href="${root}resources.html"${active === "resources" ? ' class="active"' : ""}>Resources</a>
      <a href="${root}about.html"${active === "about" ? ' class="active"' : ""}>About</a>
    </nav>
    <div class="header-tools">
      <div class="search-wrap">${ICON_SEARCH}<input id="search" type="search" placeholder="Search lessons  ( / )" autocomplete="off" aria-label="Search lessons"><div id="search-results" class="search-results" role="listbox"></div></div>
      <button id="theme-toggle" class="icon-btn" type="button" aria-label="Toggle dark mode">&#9728;</button>
    </div>
  </div>
</header>
${body}
<footer class="site-footer"><div class="footer-inner"><span>${SITE_NAME} — ${TAGLINE}. Read one box at a time. No rush.</span><span>${written.length} lessons · <a href="${root}site-index.html">All lessons</a> · <a href="${root}sandbox.html">Sandbox</a> · <a href="${root}resources.html">Resources</a> · <a href="${root}certificate.html">Certificate</a> · <a href="#" onclick="window.scrollTo({top:0});return false">Back to top ↑</a></span></div></footer>
<button class="icon-btn to-top" type="button" aria-label="Back to top">↑</button>
<script src="${root}assets/search-index.js"></script>
<script src="${root}assets/tips.js"></script>
<script src="${root}assets/app.js"></script>
</body>
</html>
`;
}
const readerTools = `<div class="reader-tools"><button class="js-bigger" type="button">A+ Bigger text</button><button class="js-smaller" type="button">A- Smaller text</button><button class="js-calm" type="button" aria-pressed="false">Calm reading: off</button><span class="hint">Read one box at a time. No rush.</span></div>`;
const chapterLabel = c => /^\d+$/.test(c.id) ? `Chapter ${c.id}` : `Appendix ${c.id}`;

function lessonPage(l) {
  const { html, toc } = renderLesson(l);
  l.headings = toc.map(t => t.text);
  l.text = plain(html.replace(/<div class="code-head">.*?<\/div>/g, " ").replace(/<div class="q-label">.*?<\/div>|<button[^>]*>.*?<\/button>|<a class="anchor"[^>]*>#<\/a>/g, " "));
  const words = l.text.split(" ").length;
  const mins = Math.max(1, Math.round(words / 170));
  const c = l.chapter;
  const sidebar = `<aside class="sidebar" aria-label="Chapter lessons">
  <h4>${esc(chapterLabel(c))}</h4><p class="chapter-name">${esc(c.title)}</p>
  <ol>${c.lessons.map(x => x.planned
    ? `<li><a aria-disabled="true" style="opacity:.55"><span class="num">${x.num}</span><span>${esc(x.title)} <span class="badge soon">soon</span></span></a></li>`
    : `<li><a href="${x.slug}.html"${x === l ? ' class="current" aria-current="page"' : ""}><span class="num">${x.num}</span><span>${esc(x.title)}</span><span class="done-dot" data-status-for="${x.slug}"></span></a></li>`).join("")}</ol>
  <div class="other-chapters"><h4>All chapters</h4>${chapters.filter(ch => ch.lessons.some(x => !x.planned)).map(ch => {
    const first = ch.lessons.find(x => !x.planned);
    return `<a href="${first.slug}.html">${esc(ch.id)}. ${esc(ch.title)}</a>`;
  }).join("")}</div>
</aside>`;
  const tocHtml = toc.length > 1 ? `<nav class="toc" aria-label="On this page"><h4>On this page</h4><ol>${toc.map(t => `<li><a href="#${t.id}">${esc(t.text)}</a></li>`).join("")}</ol></nav>` : `<div class="toc"></div>`;
  const pn = (x, dir) => x
    ? `<a class="pn ${dir}" href="${x.slug}.html"><small>${dir === "prev" ? "← Previous" : "Next →"}</small><b>${x.num} — ${esc(x.title)}</b></a>`
    : `<span class="pn ${dir} empty"></span>`;
  const body = `<div class="reading-progress"></div>
<div class="page"><div class="lesson-layout">
${sidebar}
<main id="main" class="article">
  <div class="breadcrumbs"><a href="../index.html">Lessons</a> › <a href="../index.html#ch-${slugify(c.id)}">${esc(chapterLabel(c))}: ${esc(c.title)}</a></div>
  <h1><span class="lesson-num">${l.num}</span> — ${esc(l.title)}</h1>
  <div class="meta"><span>📘 ${esc(chapterLabel(c))}</span><span>⏱ about ${mins} min read</span><span>✍️ Beginner friendly</span></div>
  ${readerTools}
  <div class="prose">
${html}
  </div>
  <div class="complete-bar"><span>Finished reading? Tick it off. Your progress is saved in this browser.</span><button class="complete-btn" type="button" data-slug="${l.slug}">Mark this lesson as done</button></div>
  <nav class="prevnext" aria-label="Lesson navigation">${pn(l.prev, "prev")}<a class="pn index" href="../index.html"><small>⌂</small><b>All lessons</b></a>${pn(l.next, "next")}</nav>
  <p class="kbd-hint">Tip: press <kbd>←</kbd> / <kbd>→</kbd> to move between lessons, <kbd>/</kbd> to search.</p>
</main>
${tocHtml}
</div></div>`;
  return layout({
    title: `${l.num} — ${l.title} | ${SITE_NAME}`, root: "../", body,
    description: (l.text.slice(0, 150) + "…"),
    bodyAttrs: `data-lesson-title="${escAttr(l.num + " — " + l.title)}" data-lesson-url="${l.url}"`
  });
}

function homePage() {
  const first = written[0];
  const heroCode = codeBlock(`#include <iostream>

int main()
{
    std::cout << "Hello, world!\\n";
    return 0;
}`, "cpp");
  const chaptersHtml = chapters.map(c => {
    const live = c.lessons.filter(x => !x.planned);
    return `<section class="chapter${live.length ? "" : " is-planned"}" id="ch-${slugify(c.id)}">
  <div class="chapter-head"><span class="ch-num">${esc(chapterLabel(c))}</span><h2>${esc(c.title)}</h2>${live.length ? `<span class="ch-count" data-chapter-count="${live.map(x => x.slug).join(",")}"></span>` : '<span class="badge soon">coming soon</span>'}</div>
  ${c.intro ? `<p class="chapter-intro">${inline(c.intro)}</p>` : ""}
  <ol>${c.lessons.map(x => x.planned
    ? `<li class="planned"><span class="num">${x.num}</span><span>${esc(x.title)} <span class="badge soon">soon</span></span></li>`
    : `<li><span class="num">${x.num}</span><a href="${x.url}">${esc(x.title)}</a><span class="status" data-status-for="${x.slug}"></span></li>`).join("")}</ol>
</section>`;
  }).join("\n");
  const body = `<main id="main" class="page">
  <section class="hero">
    <div>
      <h1>C++, made <em>easy</em>.</h1>
      <p>A free, friendly guide to C++ for total beginners. Short lines. Plain words. A tiny example for every idea.</p>
      <p>Go one lesson at a time. Each lesson is split into small boxes — read one box, try the code, then move on. You do <strong>not</strong> need to remember everything. Come back anytime.</p>
      <div class="hero-actions">
        <a class="btn primary" href="${first.url}">Start lesson ${first.num} →</a>
        <a class="btn" id="continue-link" href="#" hidden>Continue</a>
        <a class="btn" href="site-index.html">See every lesson</a>
      </div>
    </div>
    <div class="hero-code">${heroCode}</div>
  </section>
  <div class="progress-card"><span class="label">Your progress</span><div class="progress-track"><div class="progress-fill"></div></div><span class="count"></span><a class="cert-link" href="certificate.html">🎓 Certificate</a></div>
  <div class="legend"><span>✓ = lessons you marked as done</span><span>📦 Every lesson ends with a short quiz or summary</span><span>⌨ Press <kbd>/</kbd> to search</span></div>
  <div class="chapters">
${chaptersHtml}
  </div>
</main>`;
  return layout({ title: `${SITE_NAME} — ${TAGLINE}`, root: "", active: "home", body });
}

function siteIndexPage() {
  const body = `<main id="main" class="page"><div class="narrow">
  <h1>Site index</h1>
  <p>Every lesson on one page. Type to filter.</p>
  <input id="index-filter" class="filter-input" type="search" placeholder="Filter lessons… (try “loop” or “string”)" aria-label="Filter lessons">
  <div class="index-list">${chapters.map(c => `<div class="ix-group"><div class="ix-chapter">${esc(chapterLabel(c))} — ${esc(c.title)}</div>${c.lessons.map(x =>
    `<div class="ix-lesson"><span class="num">${x.num}</span>${x.planned ? `<span>${esc(x.title)} <span class="badge soon">soon</span></span>` : `<a href="${x.url}">${esc(x.title)}</a>`}</div>`).join("")}</div>`).join("")}</div>
</div></main>`;
  return layout({ title: `Site index | ${SITE_NAME}`, root: "", active: "index", body });
}

function aboutPage() {
  const body = `<main id="main" class="page"><div class="narrow prose">
  <h1>About ${SITE_NAME}</h1>
  <section class="box intro">
    <p>${SITE_NAME} is a free guide that teaches C++ from zero. It is written for people who have <strong class="term">never coded before</strong>.</p>
    <p>The rules we follow when writing every lesson:</p>
    <ul>
      <li>Short lines. Plain words.</li>
      <li>One idea per box.</li>
      <li>A tiny example you can copy for every idea.</li>
      <li>New words are explained the first time they appear.</li>
      <li>Every chapter ends with a summary and a quiz, so you can check yourself.</li>
    </ul>
  </section>
  <section class="box"><h2 id="how-to-use">How to use this site</h2>
    <ul>
      <li>Start at <a href="${first().url}">lesson ${first().num}</a> and go in order. Lessons build on each other.</li>
      <li>Type the examples yourself. Typing teaches more than reading.</li>
      <li>Use the <strong>A+ / A-</strong> buttons to change the text size.</li>
      <li>Turn on <strong>Calm reading</strong> to dim everything except the box under your mouse.</li>
      <li>Press <kbd>/</kbd> to search, and <kbd>←</kbd> <kbd>→</kbd> to move between lessons.</li>
      <li>Mark lessons as done to track your progress. It is saved in your browser only.</li>
    </ul>
  </section>
  <section class="box"><h2 id="credits">Credits</h2>
    <p>The chapter-by-chapter layout is inspired by long-running free C++ tutorial sites. All lesson text and examples here are original.</p>
  </section>
</div></main>`;
  return layout({ title: `About | ${SITE_NAME}`, root: "", active: "about", body });
}
function first() { return written[0]; }

const RESOURCES = [
  { title: "Look things up (C++ reference)", items: [
    ["cppreference.com", "https://en.cppreference.com/", "The most complete and accurate C++ reference. Dense, but always right. Use it when you need exact details."],
    ["Learn C++ (learncpp.com)", "https://www.learncpp.com/", "A very detailed free tutorial. A great next step when you want the deeper “why” behind each topic."],
    ["hacking C++", "https://hackingcpp.com/", "Beautiful cheat sheets and diagrams for the standard library and algorithms."],
    ["isocpp.org FAQ", "https://isocpp.org/faq", "Answers to common questions, from the people who look after C++."],
  ]},
  { title: "Write and run code online", items: [
    ["Compiler Explorer", "https://godbolt.org/", "Run C++ in your browser and see the assembly it turns into. Our ▶ Run and 🔍 See assembly buttons open here."],
    ["C++ Insights", "https://cppinsights.io/", "Shows what the compiler secretly adds to your code (great for range-for loops, lambdas and templates)."],
    ["OnlineGDB", "https://www.onlinegdb.com/online_c++_compiler", "A simple online compiler with a debugger built in."],
  ]},
  { title: "Practise C++", items: [
    ["Exercism — C++ track", "https://exercism.org/tracks/cpp", "Free exercises with automatic tests and optional human mentoring."],
    ["Advent of Code", "https://adventofcode.com/", "Fun yearly puzzles. Solve them in C++ to level up your problem solving."],
    ["HackerRank — C++", "https://www.hackerrank.com/domains/cpp", "Short coding challenges. Good for practising loops, strings and vectors."],
  ]},
  { title: "Tools to install", items: [
    ["Visual Studio Community", "https://visualstudio.microsoft.com/vs/community/", "Free all-in-one C++ IDE for Windows with a great debugger."],
    ["VS Code + C/C++ extension", "https://code.visualstudio.com/docs/languages/cpp", "A light editor that works on Windows, Mac and Linux."],
    ["AddressSanitizer", "https://clang.llvm.org/docs/AddressSanitizer.html", "A compiler option that catches memory bugs while your program runs."],
  ]},
  { title: "Reverse engineering", items: [
    ["Reverse Engineering for Beginners (free book)", "https://beginners.re/", "Dennis Yurichev’s huge free book. Shows how code becomes assembly on many CPUs."],
    ["Ghidra", "https://ghidra-sre.org/", "Free disassembler and decompiler. The usual first RE tool."],
    ["x64dbg", "https://x64dbg.com/", "Free, open-source debugger for Windows programs."],
    ["Hackaday: Intro to RE with Ghidra", "https://hackaday.io/course/172292-introduction-to-reverse-engineering-with-ghidra", "A free video course that walks through Ghidra step by step."],
    ["Malware Unicorn RE101", "https://malwareunicorn.org/workshops/re101.html", "A free hands-on workshop on reversing x86 programs."],
    ["crackmes.one", "https://crackmes.one/", "Small programs made to be reversed, legally, with difficulty ratings. Start with level 1."],
    ["picoCTF", "https://picoctf.org/", "A free beginner-friendly security competition with a “Reverse Engineering” category, open all year."],
    ["Root-Me", "https://www.root-me.org/en/Challenges/Cracking/", "Hundreds of cracking challenges, sorted by difficulty."],
  ]},
];
function resourcesPage() {
  const body = `<main id="main" class="page"><div class="narrow">
  <h1>Resources</h1>
  <p>The best free places to keep learning. Everything here is free to use.</p>
  ${RESOURCES.map(g => `<section class="res-group"><h2>${esc(g.title)}</h2><div class="res-grid">${g.items.map(([name, url, desc]) =>
    `<a class="res-card" href="${url}" target="_blank" rel="noopener"><b>${esc(name)} ↗</b><span>${esc(desc)}</span></a>`).join("")}</div></section>`).join("")}
</div></main>`;
  return layout({ title: `Resources | ${SITE_NAME}`, root: "", active: "resources", body });
}
const SANDBOX_START = `#include <iostream>
#include <string>

int main()
{
    std::string name {};
    std::cout << "What's your name? ";
    std::cin >> name;
    std::cout << "Hi, " << name << "!\\n";
    return 0;
}
`;
function sandboxPage() {
  const body = `<main id="main" class="page"><div class="narrow">
  <h1>Sandbox</h1>
  <p>Write any C++ here and press <b>Run</b> (or <kbd>Ctrl</kbd> + <kbd>Enter</kbd>). Your code is saved in this browser, so it's still here next time.</p>
  <div class="code-block">
    <div class="code-head"><label for="sb-code">main.cpp</label><span class="code-tools"><button id="sb-reset" class="copy-btn" type="button">Start over</button><button id="sb-run" class="run-btn" type="button">▶ Run</button></span></div>
    <textarea id="sb-code" class="sb-editor" spellcheck="false" autocapitalize="off" autocomplete="off" aria-describedby="sb-keys">${esc(SANDBOX_START)}</textarea>
  </div>
  <p id="sb-keys" class="sb-note">Tab adds spaces. To leave the editor with the keyboard, press Esc, then Tab.</p>
  <div class="code-block">
    <div class="code-head"><label for="sb-input">Input (what you would type when the program asks)</label></div>
    <textarea id="sb-input" class="sb-editor sb-input" spellcheck="false">Sam</textarea>
  </div>
  <div class="code-block output">
    <div class="code-head"><span>Output</span></div>
    <pre id="sb-out" aria-live="polite">Press Run to see what your program prints.</pre>
  </div>
  <p class="sb-note">Your code runs on <a href="https://godbolt.org/" target="_blank" rel="noopener">Compiler Explorer</a>'s free servers (GCC 14.2, C++20), so you need to be online. Don't put passwords or secrets in your code.</p>
</div></main>`;
  return layout({ title: `Sandbox | ${SITE_NAME}`, root: "", active: "sandbox", body });
}
function certificatePage() {
  const body = `<main id="main" class="page"><div class="narrow">
  <h1 class="no-print">Your certificate</h1>
  <div id="cert-locked" class="cert-locked">
    <p class="cert-status"></p>
    <div class="progress-track"><div class="progress-fill"></div></div>
    <p>Mark every lesson as done (the button at the bottom of each lesson) to unlock your printable certificate. Your progress is saved in this browser.</p>
    <a class="btn primary" id="cert-next" href="index.html">Keep going →</a>
  </div>
  <div id="cert-unlocked" hidden>
    <label class="cert-name-label no-print">Your name: <input id="cert-name" class="filter-input" type="text" maxlength="60" placeholder="Type your name"></label>
    <div class="certificate" id="certificate">
      <div class="cert-mark">C++</div>
      <p class="cert-small">This certifies that</p>
      <p class="cert-name" id="cert-name-out">Your Name</p>
      <p class="cert-small">has completed all ${written.length} lessons of</p>
      <p class="cert-course">${SITE_NAME} — ${TAGLINE}</p>
      <p class="cert-small">from the very first program to classes, templates and reverse engineering.</p>
      <p class="cert-date" id="cert-date"></p>
    </div>
    <p class="no-print"><button class="btn primary" type="button" onclick="window.print()">🖨 Print or save as PDF</button></p>
  </div>
</div></main>`;
  return layout({ title: `Certificate | ${SITE_NAME}`, root: "", active: "", body, bodyAttrs: `data-total-lessons="${written.length}"` });
}

function glossaryPage() {
  const entries = [...glossary.values()].sort((a, b) => a.term.localeCompare(b.term, "en", { sensitivity: "base" }));
  const letterOf = t => /^[A-Za-z]/.test(t) ? t[0].toUpperCase() : "#";
  const letters = [...new Set(entries.map(e => letterOf(e.term)))];
  // definitions were rendered for lesson pages (links relative to lessons/), so point them back into lessons/
  const fix = h => h.replace(/href="(?!https?:|#|\.\.\/|lessons\/)([^"]+\.html)/g, 'href="lessons/$1');
  const body = `<main id="main" class="page"><div class="narrow">
  <h1>Glossary</h1>
  <p>Every new word from the lessons, in plain language. Click a lesson link to read it in context.</p>
  <input id="glossary-filter" class="filter-input" type="search" placeholder="Find a word… (try “pointer”)" aria-label="Filter glossary">
  <nav class="letter-nav" aria-label="Jump to letter">${letters.map(L => `<a href="#letter-${L}">${L}</a>`).join("")}</nav>
  <div class="glossary">${letters.map(L => `<section class="g-letter" id="letter-${L}"><h2>${L}</h2>${entries.filter(e => letterOf(e.term) === L).map(e =>
    `<div class="g-entry"><h3>${esc(e.term)}</h3><div class="g-def">${fix(e.html)}</div><a class="g-src" href="${e.lesson.url}">From ${e.lesson.num} — ${esc(e.lesson.title)} →</a></div>`).join("")}</section>`).join("")}</div>
</div></main>`;
  return layout({ title: `Glossary | ${SITE_NAME}`, root: "", active: "glossary", body });
}

/* ------------------------------------------------------------------ */
/* 5. Write everything                                                 */
/* ------------------------------------------------------------------ */
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, "lessons"), { recursive: true });
fs.mkdirSync(path.join(OUT, "assets"), { recursive: true });
for (const f of fs.readdirSync(path.join(__dirname, "assets"))) fs.copyFileSync(path.join(__dirname, "assets", f), path.join(OUT, "assets", f));

for (const l of written) renderLesson(l);   // first pass: collect glossary words so tooltips can use them
for (const l of written) fs.writeFileSync(path.join(OUT, l.url), lessonPage(l));
fs.writeFileSync(path.join(OUT, "index.html"), homePage());
fs.writeFileSync(path.join(OUT, "site-index.html"), siteIndexPage());
fs.writeFileSync(path.join(OUT, "about.html"), aboutPage());
fs.writeFileSync(path.join(OUT, "glossary.html"), glossaryPage());
fs.writeFileSync(path.join(OUT, "resources.html"), resourcesPage());
fs.writeFileSync(path.join(OUT, "sandbox.html"), sandboxPage());
fs.writeFileSync(path.join(OUT, "certificate.html"), certificatePage());
fs.writeFileSync(path.join(OUT, ".nojekyll"), "");
{
  // tips.js: key -> [title, html, lesson url]. URLs are relative to the site root; app.js adds the right prefix.
  const out = {};
  const rootLinks = h => h.replace(/href="(?!https?:|#|\.\.\/|lessons\/)([^"]+\.html)/g, 'href="lessons/$1');
  for (const [key, t] of TIPS) {
    const l = t.lesson && byNum.get(t.lesson);
    if (t.lesson && !l) console.warn(`  ! tooltips.txt: "${key}" points to unknown lesson ${t.lesson}`);
    out[key] = [key.replace(/^asm:/, ""), inline(t.desc, { noTips: true }), l ? l.url : "", l ? `${l.num} — ${l.title}` : ""];
  }
  for (const [key, g] of glossary) {
    const firstPara = (g.html.match(/<p>[\s\S]*?<\/p>/) || [g.html])[0].replace(/ data-tip="[^"]*"| tabindex="0"| class="has-tip"/g, "").replace(/class="term has-tip"/g, 'class="term"');
    out["g:" + key] = [g.term, rootLinks(firstPara), g.lesson.url, `${g.lesson.num} — ${g.lesson.title}`];
  }
  fs.writeFileSync(path.join(OUT, "assets", "tips.js"), "window.CPP_TIPS=" + JSON.stringify(out) + ";\n");
  console.log(`Tooltips: ${TIPS.size} code words + ${glossary.size} glossary words`);
}
const searchIndex = written.map(l => ({ n: l.num, t: l.title, u: l.url, h: l.headings, x: l.text.slice(0, 4000) }));
fs.writeFileSync(path.join(OUT, "assets", "search-index.js"), "window.SEARCH_INDEX=" + JSON.stringify(searchIndex) + ";\n");

console.log(`Glossary: ${glossary.size} terms`);
console.log(`Built ${written.length} lessons (${lessons.length - written.length} planned) in ${chapters.length} chapters → docs/`);
