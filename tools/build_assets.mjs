// Generates the SVG images used by the profile README.
// Usage: node tools/build_assets.mjs      (writes assets/*.svg)
//
// GitHub shows a README's images but runs no scripts, so everything visual here
// is a self-contained SVG: no external fonts or files, and only CSS animation.
import { mkdirSync, writeFileSync } from "node:fs";

const C = { bg: "#0e1420", card: "#171f2f", line: "#2a3550", ink: "#eef2fb", body: "#b9c4d8", muted: "#8493ad", red: "#ff7a68", blue: "#7aa2ff", green: "#3ecf9a", amber: "#f0a94a", violet: "#b197fc" };
const SANS = "-apple-system,'Segoe UI',Helvetica,Arial,sans-serif";
const SERIF = "Georgia,'Times New Roman',serif";
const MONO = "ui-monospace,'SFMono-Regular',Consolas,'Liberation Mono',monospace";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Break text into lines of at most `max` characters (SVG text does not wrap by itself). */
function wrap(text, max) {
  const lines = [];
  let line = "";
  for (const word of text.split(" ")) {
    if (line && (line + " " + word).length > max) { lines.push(line); line = word; }
    else line = line ? line + " " + word : word;
  }
  if (line) lines.push(line);
  return lines;
}

const svg = (w, h, title, body, css = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(title)}">
<title>${esc(title)}</title>
<style>
text{font-family:${SANS}}
.mono{font-family:${MONO}}
.serif{font-family:${SERIF}}
${css}
@media (prefers-reduced-motion: reduce){*{animation:none!important}}
</style>
${body}
</svg>
`;

// ---------- hero ----------
function hero() {
  const W = 1200, H = 400;
  const phrases = ["LLM and agent evaluation", "benchmark task design", "RAG and tool-using agents", "computer vision and NLP", "models people can open and use"];
  const total = phrases.length * 3;
  const rot = phrases.map((p, i) => `<text class="mono rot r${i}" x="88" y="246" font-size="20" fill="${C.ink}">${esc(p)}</text>`).join("\n");
  // each phrase is visible for one fifth of the cycle; the first stays visible if motion is reduced
  const css = `
.rot{opacity:0;animation:show ${total}s infinite}
${phrases.map((_, i) => `.r${i}{animation-delay:${i * 3}s}`).join("")}
@keyframes show{0%{opacity:0}3%{opacity:1}17%{opacity:1}20%{opacity:0}100%{opacity:0}}
.caret{animation:blink 1s steps(2) infinite}
@keyframes blink{50%{opacity:0}}
.glow{animation:drift 14s ease-in-out infinite alternate}
@keyframes drift{from{transform:translate(0,0)}to{transform:translate(-90px,30px)}}
.pulse{animation:pulse 2s ease-in-out infinite}
@keyframes pulse{50%{opacity:.35}}
@media (prefers-reduced-motion: reduce){.r0{opacity:1}}`;
  const stats = [["9.88", "CGPA, B.Tech CSE 2026"], ["10 months", "LLM evaluation at Ethara.AI"], ["6", "public AI projects"], ["4", "live demos in the browser"]];
  const statW = (W - 2 * 60 - 3 * 16) / 4;
  const statsSvg = stats.map(([n, t], i) => {
    const x = 60 + i * (statW + 16);
    return `<rect x="${x}" y="292" width="${statW}" height="76" rx="10" fill="${C.card}" stroke="${C.line}"/>
<text x="${x + 20}" y="328" font-size="27" font-weight="700" fill="${C.ink}">${esc(n)}</text>
<text class="mono" x="${x + 20}" y="352" font-size="13.5" fill="${C.muted}">${esc(t)}</text>`;
  }).join("\n");
  return svg(W, H, "Anjali Kumari, AI/ML Engineer. I build machine learning systems, and I write the tasks that break them. Open to AI/ML roles in Gurugram and can join immediately.", `
<defs>
  <clipPath id="clip"><rect width="${W}" height="${H}" rx="18"/></clipPath>
  <radialGradient id="g1" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${C.red}" stop-opacity=".34"/><stop offset="1" stop-color="${C.red}" stop-opacity="0"/></radialGradient>
  <radialGradient id="g2" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${C.blue}" stop-opacity=".30"/><stop offset="1" stop-color="${C.blue}" stop-opacity="0"/></radialGradient>
</defs>
<g clip-path="url(#clip)">
  <rect width="${W}" height="${H}" fill="${C.bg}"/>
  <circle class="glow" cx="1040" cy="70" r="300" fill="url(#g1)"/>
  <circle class="glow" cx="860" cy="360" r="260" fill="url(#g2)"/>
  <text class="mono" x="60" y="62" font-size="14" letter-spacing="3" fill="${C.red}">AI/ML ENGINEER  ·  GURUGRAM, INDIA</text>
  <circle class="pulse" cx="1004" cy="57" r="5" fill="${C.green}"/>
  <text class="mono" x="1018" y="62" font-size="13" fill="${C.green}">OPEN TO WORK</text>
  <text class="serif" x="58" y="142" font-size="76" fill="${C.ink}">Anjali Kumari<tspan fill="${C.red}">.</tspan></text>
  <text class="serif" x="60" y="196" font-size="26" fill="${C.body}">I build machine learning systems, and I write the tasks that <tspan fill="${C.red}" font-style="italic">break</tspan> them.</text>
  <text class="mono" x="60" y="246" font-size="20" fill="${C.red}">&gt;</text>
  ${rot}
  <rect class="caret" x="62" y="256" width="14" height="3" fill="${C.red}"/>
  ${statsSvg}
</g>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="18" fill="none" stroke="${C.line}"/>`, css);
}

// ---------- project cards ----------
const PROJECTS = [
  { file: "p-benchmark", kind: "AGENT EVALUATION", color: C.red, live: "RESULTS", title: "Mini Agent Benchmark", cta: "See results",
    text: "A benchmark for command-line AI agents. Every task ships with baseline agents that prove its score means something.",
    facts: [["100 / 0 / 0", "reference, do-nothing and cheating agents"], ["15.3 to 0", "a cheating agent's score once cheat detectors are on"]], stack: ["Python", "Claude API", "Docker", "Bash"] },
  { file: "p-skillproof", kind: "AI PRODUCT", color: C.blue, live: "LIVE", title: "SkillProof AI", cta: "Open live app",
    text: "Compares a resume, GitHub and a short assessment with a job description: skill gaps, a roadmap and a shareable profile.",
    facts: [["9 steps", "from job description to shareable skill profile"], ["No server", "resumes are read in the browser, never uploaded"]], stack: ["JavaScript", "pdf.js", "GitHub API"] },
  { file: "p-support", kind: "AGENTIC AI", color: C.violet, live: null, title: "Support Agent with Evaluation", cta: "View code",
    text: "A support agent with retrieval, tools and human handover, and a test set that measures whether it does them correctly.",
    facts: [["36 cases", "in 7 categories, graded on 6 kinds of check"], ["Access control", "enforced in the tool, not in the prompt"]], stack: ["Python", "Claude API", "RAG (BM25)", "Streamlit"] },
  { file: "p-ticket", kind: "NLP", color: C.green, live: "LIVE", title: "IT Ticket AI Service", cta: "Open live demo",
    text: "Reads a helpdesk ticket and returns its category, priority and suggested fixes. Unsure cases are flagged for a person.",
    facts: [["89.3%", "category accuracy on held-out tickets"], ["300 of 300", "browser results match the Python model"]], stack: ["Python", "Scikit-learn", "Flask"] },
  { file: "p-vision", kind: "COMPUTER VISION", color: C.amber, live: "LIVE", title: "Night-Vision Motion Highlighter", cta: "Open live demo",
    text: "Finds and outlines moving objects in dark, noisy video with CLAHE, frame subtraction, edges and morphology.",
    facts: [["0.115 to 0.544", "F1 against plain frame subtraction"], ["6 detectors", "compared, with an ablation of every step"]], stack: ["Python", "OpenCV", "OpenCV.js"] },
  { file: "p-isl", kind: "COMPUTER VISION", color: C.amber, live: "LIVE", title: "ISL Gesture to Text and Speech", cta: "Open live demo",
    text: "Turns hand signs seen by a webcam into text and speech, in English or Hindi. Teach it your own signs in the browser.",
    facts: [["21 landmarks", "normalised for hand position and size"], ["English + Hindi", "text and speech, with a built-in namaste"]], stack: ["Python", "MediaPipe", "Scikit-learn"] },
];

function card(p) {
  const W = 600, H = 336;
  const lines = wrap(p.text, 54).slice(0, 3);
  const factsY = 118 + lines.length * 24 + 12;          // facts sit just under the description
  let chipX = 28;
  const chips = p.stack.map((s) => {
    const w = Math.round(s.length * 8 + 22);
    const out = `<rect x="${chipX}" y="${H - 88}" width="${w}" height="27" rx="6" fill="${C.bg}" stroke="${C.line}"/><text class="mono" x="${chipX + 11}" y="${H - 70}" font-size="13" fill="${C.body}">${esc(s)}</text>`;
    chipX += w + 8;
    return out;
  }).join("");
  const live = p.live ? `<circle class="pulse" cx="${W - 34 - p.live.length * 8.4 - 12}" cy="40" r="5" fill="${C.green}"/><text class="mono" x="${W - 28}" y="45" text-anchor="end" font-size="13.5" fill="${C.green}">${p.live}</text>` : "";
  const css = `.pulse{animation:pulse 2s ease-in-out infinite}@keyframes pulse{50%{opacity:.3}}.arrow{animation:nudge 1.6s ease-in-out infinite}@keyframes nudge{50%{transform:translateX(5px)}}`;
  return svg(W, H, `${p.title}. ${p.text} ${p.facts.map(([a, b]) => `${a}: ${b}.`).join(" ")} Built with ${p.stack.join(", ")}.`, `
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="14" fill="${C.card}" stroke="${C.line}"/>
<rect x="28" y="0" width="64" height="4" fill="${p.color}"/>
<text class="mono" x="28" y="45" font-size="13.5" letter-spacing="1.5" fill="${p.color}">${esc(p.kind)}</text>
${live}
<text x="28" y="86" font-size="27" font-weight="700" fill="${C.ink}">${esc(p.title)}</text>
${lines.map((l, i) => `<text x="28" y="${118 + i * 24}" font-size="17" fill="${C.body}">${esc(l)}</text>`).join("\n")}
${p.facts.map(([a, b], i) => `<rect x="28" y="${factsY - 14 + i * 28}" width="3" height="18" fill="${p.color}"/><text x="41" y="${factsY + i * 28}" font-size="15.5" fill="${C.muted}"><tspan font-weight="700" fill="${C.ink}">${esc(a)}</tspan>  ${esc(b)}</text>`).join("\n")}
${chips}
<rect x="28" y="${H - 46}" width="${W - 56}" height="1" fill="${C.line}"/>
<text class="mono" x="${W - 46}" y="${H - 18}" text-anchor="end" font-size="14.5" fill="${p.color}">${esc(p.cta)}</text>
<text class="mono arrow" x="${W - 40}" y="${H - 18}" font-size="15" fill="${p.color}">→</text>`, css);
}

// ---------- experience ----------
function experience() {
  const W = 1200, rows = [
    ["Feb 2026 to Nov 2026", "Post-LLM Intern", "Ethara.AI", "Led task design for a terminal-based benchmark for AI agents. Wrote grading rubrics, evaluated and compared LLM responses, and reported where frontier models fail in reasoning, instruction-following and truthfulness."],
    ["Jul 2025 to Dec 2025", "Research Intern", "GD Goenka University", "Researched AI and large language models, analysed transformer-based architectures, and co-designed AI workflows with a four-member research team."],
    ["May 2025 to Jul 2025", "Software Intern (R&D)", "SciCept Advanced Technologies", "Built a night-vision motion-highlighting algorithm in Python and OpenCV: CLAHE, frame subtraction, edge detection and morphology, tuned on wildlife, human-activity and static-background video."],
  ];
  let y = 40, body = "";
  rows.forEach(([when, role, org, text], i) => {
    const lines = wrap(text, 92);
    const h = 50 + lines.length * 25;
    body += `<circle cx="74" cy="${y + 12}" r="6" fill="${i === 0 ? C.red : C.line}"/>
${i < rows.length - 1 ? `<rect x="73" y="${y + 22}" width="2" height="${h + 6}" fill="${C.line}"/>` : ""}
<text x="104" y="${y + 19}" font-size="22" font-weight="700" fill="${C.ink}">${esc(role)}<tspan font-weight="400" fill="${C.muted}">   ${esc(org)}</tspan></text>
<text class="mono" x="${W - 60}" y="${y + 19}" text-anchor="end" font-size="15" fill="${C.muted}">${esc(when)}</text>
${lines.map((l, k) => `<text x="104" y="${y + 53 + k * 25}" font-size="17.5" fill="${C.body}">${esc(l)}</text>`).join("\n")}`;
    y += h + 22;
  });
  const H = y + 6;
  return svg(W, H, "Experience: " + rows.map(([w, r, o, t]) => `${r} at ${o}, ${w}. ${t}`).join(" "), `<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="16" fill="${C.card}" stroke="${C.line}"/>${body}`);
}

// ---------- skills ----------
function skills() {
  const W = 1200, groups = [
    ["LLM AND AGENTS", C.red, ["Benchmark task design", "Rubric design", "Response evaluation", "Prompt engineering", "Tool use", "RAG", "LLM-as-judge"]],
    ["AI AND ML", C.blue, ["Python", "Scikit-learn", "OpenCV", "MediaPipe", "Pandas", "NumPy", "NLP", "Computer vision"]],
    ["ENGINEERING", C.green, ["Flask", "REST APIs", "JavaScript", "React", "Node.js", "SQL", "MongoDB", "Git", "Docker", "pytest"]],
  ];
  let y = 46, body = "";
  for (const [name, color, list] of groups) {
    body += `<text class="mono" x="60" y="${y + 5}" font-size="14.5" letter-spacing="2" fill="${color}">${name}</text>`;
    let x = 270;
    for (const s of list) {
      const w = Math.round(s.length * 9.4 + 30);
      if (x + w > W - 50) { x = 270; y += 46; }
      body += `<rect x="${x}" y="${y - 19}" width="${w}" height="36" rx="18" fill="${C.bg}" stroke="${C.line}"/><text x="${x + w / 2}" y="${y + 5}" text-anchor="middle" font-size="16.5" fill="${C.ink}">${esc(s)}</text>`;
      x += w + 10;
    }
    y += 62;
  }
  const H = y - 14;
  return svg(W, H, "Skills. " + groups.map(([n, , l]) => `${n}: ${l.join(", ")}.`).join(" "), `<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="16" fill="${C.card}" stroke="${C.line}"/>${body}`);
}

// ---------- buttons ----------
function button(label, primary) {
  const w = Math.round(label.length * 9.6 + 48), h = 46;
  return svg(w, h, label, `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="9" fill="${primary ? C.red : C.card}" stroke="${primary ? C.red : C.line}"/>
<text class="mono" x="${w / 2}" y="29" text-anchor="middle" font-size="15" font-weight="${primary ? 700 : 400}" fill="${primary ? "#14171c" : C.ink}">${esc(label)}</text>`);
}

mkdirSync("assets", { recursive: true });
const files = {
  "hero.svg": hero(), "experience.svg": experience(), "skills.svg": skills(),
  "btn-portfolio.svg": button("Open interactive portfolio", true), "btn-linkedin.svg": button("LinkedIn", false), "btn-demos.svg": button("Try the live demos", false),
  ...Object.fromEntries(PROJECTS.map((p) => [`${p.file}.svg`, card(p)])),
};
for (const [name, content] of Object.entries(files)) writeFileSync(`assets/${name}`, content);
console.log(`wrote ${Object.keys(files).length} files to assets/`);
