import { useState, useEffect, useRef, useMemo } from "react";
import { Bell, Brain, CheckCircle2, XCircle, ArrowRight, RotateCcw, Sparkles, BookOpen, Search, Target, Crown, Check, TrendingUp, TrendingDown, ArrowUpRight, ScanLine, Loader2, Lightbulb, ListChecks, User, Save, Calculator, HelpCircle, Upload, FileText, ShieldCheck, Send, AlertTriangle, Camera, Lock, Play, ChevronUp, ChevronDown, Sun, Moon, Mic, Volume2, X, Pause, SkipBack, SkipForward, Square, Headphones } from "lucide-react";

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const cap = "text-xs font-semibold uppercase tracking-wide text-slate-400";
const card = "rounded-3xl border border-white bg-white/85 p-5 shadow-lg shadow-indigo-100/60 backdrop-blur";
const primary = "inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-300/50 transition hover:brightness-110 hover:shadow-lg active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none";
const ghost = "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-indigo-300 hover:bg-indigo-50 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40";
const field = "mt-1 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-sm transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200";

const LEVELS = ["Beginner", "Intermediate", "Advanced"];
const DIFFICULTY = ["Easy", "Medium", "Hard"];
const DIFF_STYLE = ["bg-emerald-100 text-emerald-700", "bg-amber-100 text-amber-700", "bg-rose-100 text-rose-700"];
const SUBJECTS = ["All", "Physics", "Chemistry", "Biology"];
const ICON = { All: "✨", Physics: "⚛️", Chemistry: "🧪", Biology: "🧬" };
const CLASSES = ["Class 9", "Class 10", "Class 11 Science", "Class 12 Science"];
const ALL_SUBJECTS = ["Physics", "Chemistry", "Biology", "Mathematics"];
const DEFAULT_PROFILE = { cls: "Class 11 Science", subjects: ALL_SUBJECTS, prev: "68", curr: "78", name: "" };
const DEFAULT_MASTERY = { "Cell Cycle and Cell Division": 40, "Some Basic Concepts of Chemistry": 55, "Motion in a Straight Line": 62, "Laws of Motion": 58, "Life Processes": 66, "Quadratic Equations": 71 };

const ALERTS = [
  { subject: "Physics", topic: "Kinematics", date: "Fri, Dec 11", due: "in 3 days", color: "bg-sky-500" },
  { subject: "Chemistry", topic: "Mole Concept", date: "Tue, Dec 15", due: "in 7 days", color: "bg-amber-500" },
  { subject: "Biology", topic: "Cell Division", date: "Mon, Dec 21", due: "in 13 days", color: "bg-emerald-500" },
];

const CATS = {
  Conceptual: { label: "Conceptual Gap", Icon: Lightbulb, cls: "bg-purple-100 text-purple-700", def: "The core idea is misunderstood.", steps: ["Re-teach the core idea in two minutes", "Study one worked example", "Pass a short concept check"] },
  Procedural: { label: "Procedural / Calc. Slip", Icon: Calculator, cls: "bg-amber-100 text-amber-800", def: "The idea is right, but one calculation, sign or unit step slipped.", steps: ["See the exact step highlighted", "Redo it with the corrected line", "Solve one similar numerical"] },
  Incomplete: { label: "Incomplete Response", Icon: ListChecks, cls: "bg-sky-100 text-sky-800", def: "The answer is on track but misses marking points.", steps: ["See which marking points are missing", "Read a model answer outline", "Rewrite the answer with every point"] },
  Uncertain: { label: "Uncertain Evidence", Icon: HelpCircle, cls: "bg-slate-200 text-slate-700", def: "The work is unclear, so we ask instead of guessing.", steps: ["Ask the student what was written", "Deduct no marks until confirmed", "Re-diagnose after the answer"] },
};

const Q = (level, subject, cls, chapter, cat, cause, text, options, answer, why, steps, similar) => ({ level, subject, cls, chapter, cat, cause, text, options, answer, why, steps, similar });

const QUESTIONS = [
  Q(0, "Biology", 9, "The Fundamental Unit of Life", "Conceptual", "Confused which organelle releases energy.", "Which organelle produces most of a cell's ATP?", ["Ribosome", "Mitochondrion", "Golgi apparatus", "Nucleus"], 1, "Mitochondria make most ATP through aerobic respiration.", ["ATP is the cell's usable energy.", "Aerobic respiration releases most of it.", "Its later stages happen in the mitochondrion. Ribosomes build proteins instead."]),
  Q(1, "Biology", 11, "Cell Cycle and Cell Division", "Conceptual", "Mixed up the order of the mitosis phases.", "During which phase of mitosis do sister chromatids separate?", ["Prophase", "Metaphase", "Anaphase", "Telophase"], 2, "In anaphase the spindle pulls sister chromatids to opposite poles.", ["Chromosomes line up at the cell's equator in metaphase.", "In anaphase the centromeres split and spindle fibres pull the chromatids apart.", "Telophase comes later (nuclei re-form) and prophase comes earlier (chromosomes condense)."]),
  Q(2, "Biology", 11, "Cell Cycle and Cell Division", "Conceptual", "Confused mitosis with meiosis outcomes.", "A cell with 2n = 46 undergoes meiosis. How many cells form, and how many chromosomes does each contain?", ["2 cells, 46", "2 cells, 23", "4 cells, 46", "4 cells, 23"], 3, "Meiosis gives 4 haploid cells, each with n = 23.", ["Meiosis has two divisions, so one cell becomes 4 cells.", "Meiosis I halves the chromosome number: 46 → 23.", "Meiosis II separates chromatids without halving again, so each cell keeps 23. Mitosis would give 2 cells with 46."]),
  Q(0, "Chemistry", 10, "Acids, Bases and Salts", "Conceptual", "Did not link a neutral solution to pH 7.", "What is the pH of a neutral solution at 25 °C?", ["0", "7", "10", "14"], 1, "Neutral means [H⁺] = 10⁻⁷ M, so pH = 7.", ["pH = −log[H⁺].", "In pure water at 25 °C, [H⁺] = 10⁻⁷ M.", "So pH = −log(10⁻⁷) = 7. Below 7 is acidic and above 7 is basic."]),
  Q(1, "Chemistry", 11, "Some Basic Concepts of Chemistry", "Procedural", "The mole formula was applied with a wrong molar mass or step.", "How many moles are in 36 g of water (H₂O)?", ["0.5 mol", "1 mol", "2 mol", "36 mol"], 2, "n = mass ÷ molar mass = 36 ÷ 18 = 2 mol.", ["Find the molar mass: 2(1) + 16 = 18 g/mol.", "Use n = m / M.", "Substitute: n = 36 / 18 = 2 mol."], { q: "How many moles are in 44 g of CO₂? (C = 12, O = 16)", a: "1 mol" }),
  Q(2, "Chemistry", 11, "Some Basic Concepts of Chemistry", "Conceptual", "Treated coefficients as mass ratios instead of mole ratios.", "2H₂ + O₂ → 2H₂O. How many grams of water form from 8 g of H₂ with excess O₂? (H = 1, O = 16)", ["36 g", "72 g", "144 g", "8 g"], 1, "8 g H₂ = 4 mol, the 2:2 ratio gives 4 mol H₂O, and 4 × 18 = 72 g.", ["Moles of H₂: 8 ÷ 2 = 4 mol.", "Mole ratio H₂ : H₂O = 2 : 2 = 1 : 1, so 4 mol of H₂O form.", "Mass = 4 mol × 18 g/mol = 72 g. Coefficients are mole ratios, not mass ratios."]),
  Q(0, "Physics", 9, "Force and Laws of Motion", "Conceptual", "Mixed up the units of force, energy and power.", "What is the SI unit of force?", ["Joule", "Newton", "Watt", "Pascal"], 1, "Force is measured in newtons: 1 N = 1 kg·m/s².", ["Newton's second law: F = ma.", "Units: kg × m/s² gives kg·m/s².", "That combination is called the newton (N). Joule is energy, watt is power and pascal is pressure."]),
  Q(1, "Physics", 9, "Motion", "Procedural", "Used s = at² instead of s = ½at².", "A car starts from rest and accelerates at 2 m/s² for 5 s. How far does it travel?", ["10 m", "25 m", "50 m", "5 m"], 1, "s = ½at² = ½ × 2 × 25 = 25 m.", ["Starting from rest, u = 0, so s = ut + ½at² reduces to ½at².", "Substitute: s = ½ × 2 × 5² = ½ × 2 × 25.", "s = 25 m. Using s = at² would wrongly give 50 m."], { q: "A train starts from rest and accelerates at 3 m/s² for 4 s. How far does it travel?", a: "24 m" }),
  Q(2, "Physics", 11, "Laws of Motion", "Procedural", "Used a = g and ignored the incline angle.", "A block slides 10 m from rest down a frictionless 30° incline. What is its final speed? (g = 10 m/s²)", ["5 m/s", "10 m/s", "14 m/s", "20 m/s"], 1, "a = g sin30° = 5 m/s², so v² = 2(5)(10) = 100 and v = 10 m/s.", ["Only the gravity component along the slope accelerates the block: a = g sin θ.", "a = 10 × 0.5 = 5 m/s².", "Starting from rest, v² = 2as = 2 × 5 × 10 = 100.", "Take the square root: v = 10 m/s. Using a = g would wrongly give 14 m/s."], { q: "A block slides 8 m from rest down a frictionless 30° incline. Find its final speed. (g = 10 m/s²)", a: "about 8.9 m/s" }),
];

const SAMPLES = [
  {
    id: "s-concept", title: "Chemistry: coefficients used as masses", src: "Sample", subject: "Chemistry", cls: 11, chapter: "Some Basic Concepts of Chemistry", cat: "Conceptual",
    question: "2H₂ + O₂ → 2H₂O. How many grams of water form from 4 g of H₂?",
    attempt: "The coefficients are 2 and 2, so 4 g of H₂ makes 4 g of H₂O.", correct: "36 g",
    cause: "Coefficients were treated as mass ratios. They are mole ratios, so grams must become moles first.",
    reteach: ["Coefficients in a balanced equation give the ratio of moles, not grams.", "4 g H₂ ÷ 2 g/mol = 2 mol H₂, which makes 2 mol H₂O.", "2 mol × 18 g/mol = 36 g of water."],
    check: { q: "In 2H₂ + O₂ → 2H₂O, the coefficients give the ratio of…", options: ["Masses in grams", "Moles", "Densities", "Boiling points"], answer: 1 },
  },
  {
    id: "s-proc", title: "Physics: sign error in vertical motion", src: "Sample", subject: "Physics", cls: 11, chapter: "Motion in a Straight Line", cat: "Procedural",
    question: "A ball is thrown up at 20 m/s. Find its height after 3 s. (g = 10 m/s²)",
    attempt: "h = 20(3) + ½(10)(9) = 105 m", correct: "15 m",
    cause: "Sign error: gravity acts against the upward motion, so a = −10 m/s².",
    lines: [{ t: "h = ut + ½at²" }, { t: "h = 20(3) + ½(10)(9)", bad: true, note: "Sign error: use a = −10 m/s²" }, { t: "h = 105 m", bad: true, note: "Follows from the wrong sign" }],
    fix: ["Take up as positive, so a = −10 m/s²", "h = 20(3) + ½(−10)(9) = 60 − 45 = 15 m"],
    similar: { q: "A stone is thrown up at 15 m/s. Find its height after 2 s. (g = 10 m/s²)", a: "10 m" },
  },
  {
    id: "s-inc", title: "Biology: double circulation (3 marks)", src: "Sample", subject: "Biology", cls: 10, chapter: "Life Processes", cat: "Incomplete",
    question: "Describe double circulation in humans. (3 marks)",
    attempt: "Blood goes from the heart to the lungs and then to the body.", correct: "All 4 marking points",
    cause: "The answer covers 2 of 4 marking points.",
    lines: [{ t: "Deoxygenated blood goes from the right side of the heart to the lungs" }, { t: "Oxygenated blood returns from the lungs to the left atrium", bad: true, note: "Missing" }, { t: "The left ventricle pumps oxygenated blood to the body" }, { t: "Blood passes through the heart twice in one complete circuit", bad: true, note: "Missing" }],
    fix: ["Right side pumps deoxygenated blood to the lungs", "Oxygenated blood returns to the left atrium", "Left ventricle pumps it to the body", "So blood passes through the heart twice per circuit"],
  },
  {
    id: "s-unc", title: "Chemistry: unclear subscript on a scan", src: "Sample", subject: "Chemistry", cls: 10, chapter: "Chemical Reactions and Equations", cat: "Uncertain",
    question: "Write the balanced equation for sodium + chlorine → sodium chloride.",
    attempt: "2Na + Cl₂ → 2NaCl", scan: "Scan note: we could not tell whether the 2 after Cl is a subscript.", correct: "2Na + Cl₂ → 2NaCl",
    cause: "We cannot tell yet whether a subscript is missing, so no marks are deducted.",
    ask: { q: "Did you write Cl₂ or Cl?", options: [{ label: "Cl₂", result: "ok", note: "2Na + Cl₂ → 2NaCl is correct and earns full marks. Nothing to fix." }, { label: "Cl", result: "Procedural", cause: "Missing subscript: chlorine is diatomic, so it must be written Cl₂ for the equation to balance." }] },
    lines: [{ t: "2Na + Cl → 2NaCl", bad: true, note: "Write chlorine as Cl₂" }],
    fix: ["Chlorine gas is Cl₂", "2Na + Cl₂ → 2NaCl (Na: 2 = 2, Cl: 2 = 2)"],
    similar: { q: "Write the balanced equation for hydrogen + chlorine → hydrogen chloride.", a: "H₂ + Cl₂ → 2HCl" },
  },
];

const HW = [
  {
    id: "maths", subject: "Mathematics", cls: 10, chapter: "Quadratic Equations", title: "Maths: solving steps", pages: 2, quality: "high", unit: "steps correct",
    question: "Solve x² − 5x + 6 = 0", attempt: "(x − 2)(x − 3) = 0, so x = −2 or x = −3", correct: "x = 2 or x = 3",
    reading: "x = −2 or x = −3", fixed: (r) => /x\s*=\s*2/.test(r),
    lines: [{ t: "x² − 5x + 6 = 0" }, { t: "(x − 2)(x − 3) = 0" }, { t: "x = −2 or x = −3", bad: true, note: "Sign slip: x − 2 = 0 gives x = +2" }],
    cat: "Procedural", cause: "Sign slip when solving each factor for x.", fix: ["x − 2 = 0, so x = 2", "x − 3 = 0, so x = 3"], similar: { q: "Solve x² − 7x + 12 = 0", a: "x = 3 or x = 4" },
  },
  {
    id: "physics", subject: "Physics", cls: 11, chapter: "Motion in a Straight Line", title: "Physics: formula and units", pages: 1, quality: "medium", unit: "steps correct",
    question: "A car accelerates at 5 m/s² from rest for 4 s. Find its final speed.", attempt: "v = u + at = 0 + 5 × 4 = 20 m/s²", correct: "20 m/s",
    reading: "v = 0 + 5 × 4 = 20 m/s²", fixed: (r) => !r.includes("²"),
    lines: [{ t: "v = u + at" }, { t: "v = 0 + 5 × 4" }, { t: "v = 20 m/s²", bad: true, note: "Unit slip: speed is in m/s, while m/s² is acceleration" }],
    cat: "Procedural", cause: "Wrong unit on the final answer.", fix: ["v = u + at = 0 + 5 × 4 = 20", "Speed is measured in m/s"], similar: { q: "A bike accelerates at 2 m/s² from rest for 6 s. Find its final speed.", a: "12 m/s" },
  },
  {
    id: "chem", subject: "Chemistry", cls: 10, chapter: "Chemical Reactions and Equations", title: "Chemistry: balancing equations", pages: 2, quality: "low", unit: "steps correct",
    question: "Balance: Fe + O₂ → Fe₂O₃", attempt: "2Fe + O₂ → Fe₂O₃", correct: "4Fe + 3O₂ → 2Fe₂O₃",
    reading: "2Fe + O₂ → Fe₂O₃", fixed: (r) => r.includes("4Fe"),
    lines: [{ t: "Fe + O₂ → Fe₂O₃ (unbalanced)" }, { t: "2Fe + O₂ → Fe₂O₃", bad: true, note: "Oxygen is still 2 on the left and 3 on the right" }],
    cat: "Procedural", cause: "Stopped balancing after fixing iron; oxygen is still unbalanced.", fix: ["Make O equal: the LCM of 2 and 3 is 6, so 3O₂ and 2Fe₂O₃", "Then balance Fe: 4Fe", "4Fe + 3O₂ → 2Fe₂O₃"], similar: { q: "Balance: Al + O₂ → Al₂O₃", a: "4Al + 3O₂ → 2Al₂O₃" },
  },
  {
    id: "bio", subject: "Biology", cls: 10, chapter: "Life Processes", title: "Biology: marking points", pages: 1, quality: "high", unit: "marking points found",
    question: "Describe double circulation in humans. (3 marks)", attempt: "Blood goes from the heart to the lungs and then to the body.", correct: "All 4 marking points",
    reading: "Blood goes from the heart to the lungs and then to the body.", fixed: (r) => /left atrium/i.test(r) && /twice/i.test(r),
    lines: [{ t: "Deoxygenated blood goes from the right side of the heart to the lungs" }, { t: "Oxygenated blood returns from the lungs to the left atrium", bad: true, note: "Missing" }, { t: "The left ventricle pumps oxygenated blood to the body" }, { t: "Blood passes through the heart twice in one complete circuit", bad: true, note: "Missing" }],
    cat: "Incomplete", cause: "The answer covers 2 of 4 marking points.", fix: ["Right side pumps deoxygenated blood to the lungs", "Oxygenated blood returns to the left atrium", "Left ventricle pumps it to the body", "So blood passes through the heart twice per circuit"],
  },
];

const PRIOR = [
  { subject: "Physics", text: "Sign error in vertical motion", when: "last week" },
  { subject: "Physics", text: "Used a = g on an incline", when: "2 weeks ago" },
  { subject: "Chemistry", text: "Forgot to convert grams to moles", when: "last week" },
  { subject: "Biology", text: "Mixed up mitosis and meiosis", when: "3 weeks ago" },
  { subject: "Mathematics", text: "Sign slip when factorising", when: "2 weeks ago" },
];

const TUTORS = [
  { name: "Ananya Rao", subject: "Physics", focus: "Mechanics and kinematics" },
  { name: "Meera Kapoor", subject: "Chemistry", focus: "Stoichiometry and equations" },
  { name: "Vikram Sen", subject: "Biology", focus: "Cell biology and life processes" },
  { name: "Rohan Gill", subject: "Mathematics", focus: "Algebra and quadratic equations" },
];

const TIERS = [
  { id: "Free", name: "Free", price: "₹0", per: "/mo", points: ["3 homework uploads a week", "5 adaptive sets a day", "Basic mistake tags", "Exam alerts"] },
  { id: "Pro", name: "Pro Student", price: "₹99", per: "/mo", points: ["30 homework uploads a month", "Unlimited adaptive practice", "Full mistake-to-revision analytics", "Progress tracking"] },
  { id: "Tutor", name: "Tutor Micro-Session", price: "from ₹49", per: " / 10–15 min", points: ["Vetted tutor, in-app session", "Tutor sees your mistake context first", "80% tutor (₹39) · 20% platform (₹10)"] },
  { id: "School", name: "School / Coaching Batch", price: "₹999", per: "/batch/mo", points: ["Up to 30 students per batch", "Class-level mistake insights", "Weak-topic trends for teachers"] },
];

const D1 = {
  Conceptual: "Re-read the core idea, study one worked example, then answer a 2-question concept check.",
  Procedural: "Study one worked example that highlights the exact calculation, sign or unit step.",
  Incomplete: "Study the marking-point scheme and one model answer.",
  Uncertain: "Retake a clearer photo and confirm what you wrote.",
};

const planFor = (item) => ({
  topic: item.chapter, subject: item.subject, cat: item.cat, done: [false, false, false], rechecked: false,
  days: [
    { day: "Day 1", title: "Concept & worked example", detail: D1[item.cat] },
    { day: "Day 2", title: "Guided questions", detail: `3 guided questions on ${item.chapter}, with a hint after each attempt.` },
    { day: "Day 3", title: "Independent check", detail: `5 mixed questions on ${item.chapter} with no hints, then the Recheck Follow-Up.` },
  ],
});

const DEFAULT_REV = planFor({ chapter: "Cell Cycle and Cell Division", subject: "Biology", cat: "Conceptual" });

function classify(text) {
  const n = (re) => (text.match(re) || []).length;
  const proc = n(/\b(sign|minus|calculat\w*|arithmetic|units?|convert\w*|round\w*|substitut\w*|rearrang\w*)\b|\d\s*[=+×*/^−-]\s*\d/gi);
  const conc = n(/\b(because|think|thought|means|same|confus\w*|always|causes?|why|mitosis|meiosis)\b/gi);
  if (text.trim().length < 25 || proc === conc)
    return {
      cat: "Uncertain",
      cause: "We cannot tell what went wrong from this text alone, so we will not guess or deduct marks.",
      ask: {
        q: "Which fits best?",
        options: [
          { label: "I misunderstood the idea", result: "Conceptual", cause: "The underlying idea needs re-teaching." },
          { label: "Right idea, calculation slip", result: "Procedural", cause: "The method was right but one step slipped." },
          { label: "I left out some steps or points", result: "Incomplete", cause: "The answer is missing steps or marking points." },
        ],
      },
    };
  const cat = proc > conc ? "Procedural" : "Conceptual";
  return { cat, cause: cat === "Procedural" ? "The method looks right, but a calculation step (sign, units or arithmetic) appears to have slipped." : "The explanation relies on a definition or cause-and-effect idea that appears to be misunderstood." };
}

const Field = ({ label, children }) => (
  <div>
    <p className={cap}>{label}</p>
    <div className="mt-1 text-sm">{children}</div>
  </div>
);

const Lines = ({ lines }) => (
  <ul className="space-y-1.5">
    {lines.map((l) => (
      <li key={l.t} className={`flex gap-2 rounded-lg px-3 py-2 text-sm ${l.bad ? "bg-rose-50 text-rose-900 ring-1 ring-rose-200" : "bg-white ring-1 ring-slate-100"}`}>
        {l.bad ? <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" /> : <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />}
        <span>
          {l.t}
          {l.bad && l.note && <span className="block text-xs font-medium text-rose-700">{l.note}</span>}
        </span>
      </li>
    ))}
  </ul>
);

const Meter = ({ label, used, limit }) => {
  const full = limit > 0 && used >= limit;
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs">
        <span className="font-medium text-slate-600">{label}</span>
        <span className={full ? "font-semibold text-rose-600" : "text-slate-500"}>{limit ? `${used} / ${limit}` : "Unlimited"}</span>
      </div>
      <div className="h-2 rounded-full bg-slate-100">
        <div className={`h-full rounded-full ${full ? "bg-rose-500" : limit ? "bg-indigo-500" : "bg-emerald-400"}`} style={{ width: `${limit ? Math.min(100, (used / limit) * 100) : 100}%` }} />
      </div>
    </div>
  );
};

const CSS = `
@keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes pop{0%{transform:scale(.85);opacity:0}60%{transform:scale(1.05)}100%{transform:scale(1);opacity:1}}
@keyframes shake{0%,100%{transform:translateX(0)}20%,60%{transform:translateX(-6px)}40%,80%{transform:translateX(6px)}}
@keyframes floaty{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
@keyframes flame{0%,100%{transform:scale(1) rotate(-4deg)}50%{transform:scale(1.2) rotate(4deg)}}
@keyframes blob{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(30px,-24px) scale(1.12)}}
@keyframes blob2{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(-36px,28px) scale(1.15)}}
@keyframes bob{0%,100%{transform:translateY(0) rotate(-6deg)}50%{transform:translateY(-10px) rotate(6deg)}}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
@keyframes orbit{to{transform:rotate(360deg)}}
@keyframes orbitRev{to{transform:rotate(-360deg)}}
@keyframes glow{0%,100%{box-shadow:0 0 0 0 rgba(139,92,246,.55)}50%{box-shadow:0 0 0 18px rgba(139,92,246,0)}}
@keyframes word{0%{opacity:0;transform:translateY(10px)}15%,85%{opacity:1;transform:none}100%{opacity:0;transform:translateY(-10px)}}
@keyframes vglow{0%{box-shadow:0 0 0 0 rgba(52,211,153,.85)}100%{box-shadow:0 0 0 16px rgba(52,211,153,0)}}
@keyframes micpulse{0%{box-shadow:0 0 0 0 rgba(244,63,94,.6)}100%{box-shadow:0 0 0 14px rgba(244,63,94,0)}}
@keyframes confetti{0%{transform:translate3d(0,0,0) rotate(0);opacity:1}100%{transform:translate3d(var(--x),var(--y),0) rotate(var(--r));opacity:0}}
@keyframes xp{0%{opacity:0;transform:translateY(8px)}20%{opacity:1}100%{opacity:0;transform:translateY(-26px)}}
@keyframes scan{from{top:0}to{top:100%}}
.fade-up{animation:fadeUp .45s ease both}
.pop{animation:pop .4s ease both}
.shake{animation:shake .4s}
.floaty{animation:floaty 3.2s ease-in-out infinite}
.flame{display:inline-block;animation:flame 1.2s ease-in-out infinite}
.blob{animation:blob 14s ease-in-out infinite}
.blob2{animation:blob2 19s ease-in-out infinite}
.bob{animation:bob 4.5s ease-in-out infinite}
.vglow{animation:vglow .9s ease-out 2}
.mic-live{animation:micpulse 1.4s ease-out infinite}
.fade-in{animation:fadeIn .7s ease both}
.orbit{animation:orbit 26s linear infinite}
.orbit-rev{animation:orbitRev 38s linear infinite}
.glow{animation:glow 2.2s ease-in-out infinite}
.word{animation:word 1.8s ease both}
.lift{transition:transform .2s,box-shadow .2s}
.lift:hover{transform:translateY(-4px);box-shadow:0 18px 34px -12px rgba(99,102,241,.4)}
.confetti-bit{position:absolute;left:50%;top:40%;width:8px;height:12px;border-radius:2px;animation:confetti 1.3s ease-out forwards}
.xp-pop{animation:xp 1.4s ease-out forwards}
.scanline{position:absolute;left:0;right:0;height:3px;background:linear-gradient(90deg,transparent,#a5b4fc,transparent);box-shadow:0 0 18px #818cf8;animation:scan 1.1s ease-in-out infinite alternate}
[role=status]{animation:pop .4s ease both}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
`;

const DARK_MAP = [
  ["bg-white", "background-color", "#161d3a"], ["bg-white/85", "background-color", "rgba(20,27,56,.85)"], ["bg-white/90", "background-color", "rgba(20,27,56,.92)"], ["bg-white/70", "background-color", "rgba(20,27,56,.7)"],
  ["bg-slate-50", "background-color", "#1a2243"], ["bg-slate-100", "background-color", "#232c52"], ["bg-slate-200", "background-color", "#2c3660"],
  ["bg-indigo-50", "background-color", "rgba(99,102,241,.16)"], ["bg-indigo-100", "background-color", "rgba(99,102,241,.26)"],
  ["bg-emerald-50", "background-color", "rgba(16,185,129,.14)"], ["bg-emerald-100", "background-color", "rgba(16,185,129,.22)"],
  ["bg-rose-50", "background-color", "rgba(244,63,94,.13)"], ["bg-rose-100", "background-color", "rgba(244,63,94,.22)"],
  ["bg-amber-50", "background-color", "rgba(245,158,11,.13)"], ["bg-amber-100", "background-color", "rgba(245,158,11,.22)"],
  ["bg-sky-50", "background-color", "rgba(14,165,233,.13)"], ["bg-sky-100", "background-color", "rgba(14,165,233,.22)"],
  ["bg-purple-50", "background-color", "rgba(168,85,247,.14)"], ["bg-purple-100", "background-color", "rgba(168,85,247,.24)"], ["bg-orange-100", "background-color", "rgba(249,115,22,.22)"],
  ["bg-violet-300/40", "background-color", "rgba(139,92,246,.25)"], ["bg-indigo-300/30", "background-color", "rgba(99,102,241,.22)"], ["bg-teal-300/35", "background-color", "rgba(20,184,166,.2)"],
  ["hover:bg-slate-50", "background-color", "#1f2850"], ["hover:bg-white", "background-color", "#1f2850"], ["hover:bg-slate-100", "background-color", "#2c3660"], ["hover:bg-slate-200", "background-color", "#2c3660"],
  ["hover:bg-indigo-50", "background-color", "rgba(99,102,241,.24)"], ["hover:bg-emerald-100", "background-color", "rgba(16,185,129,.3)"],
  ["text-slate-800", "color", "#e5e9ff"], ["text-slate-700", "color", "#cdd3f5"], ["text-slate-600", "color", "#aab3dd"], ["text-slate-500", "color", "#8d97c7"], ["text-slate-400", "color", "#7580b2"],
  ["text-emerald-900", "color", "#a7f3d0"], ["text-emerald-700", "color", "#6ee7b7"], ["text-emerald-600", "color", "#34d399"],
  ["text-rose-900", "color", "#fecdd3"], ["text-rose-800", "color", "#fecdd3"], ["text-rose-700", "color", "#fda4af"], ["text-rose-600", "color", "#fb7185"],
  ["text-amber-900", "color", "#fde68a"], ["text-amber-800", "color", "#fcd34d"], ["text-amber-700", "color", "#fcd34d"],
  ["text-indigo-700", "color", "#c7d2fe"], ["text-indigo-600", "color", "#a5b4fc"], ["text-indigo-500", "color", "#a5b4fc"],
  ["text-sky-900", "color", "#bae6fd"], ["text-sky-800", "color", "#7dd3fc"], ["text-purple-900", "color", "#e9d5ff"], ["text-purple-700", "color", "#d8b4fe"], ["text-orange-700", "color", "#fdba74"],
  ["border-slate-200", "border-color", "#2f3a66"], ["border-slate-300", "border-color", "#3a4577"], ["border-slate-100", "border-color", "#232c52"], ["border-white", "border-color", "rgba(255,255,255,.07)"],
  ["border-emerald-200", "border-color", "rgba(16,185,129,.4)"], ["border-amber-300", "border-color", "rgba(245,158,11,.5)"],
  ["ring-slate-200", "--tw-ring-color", "#2f3a66"], ["ring-slate-100", "--tw-ring-color", "#232c52"], ["ring-indigo-100", "--tw-ring-color", "#2f3a66"], ["ring-rose-200", "--tw-ring-color", "rgba(244,63,94,.35)"],
  ["focus:ring-indigo-200", "--tw-ring-color", "rgba(129,140,248,.35)"], ["shadow-indigo-100/60", "--tw-shadow-color", "rgba(0,0,0,.5)"],
];
const escCls = (c) => c.replace(/[/:]/g, "\\$&");
const DARK_CSS =
  "div.dk{background-image:linear-gradient(135deg,#0a0f1f,#10163a 55%,#0a1a22);color:#e5e9ff;color-scheme:dark}" +
  DARK_MAP.map(([c, pr, v]) => `.dk .${escCls(c)}${c.startsWith("hover:") ? ":hover" : c.startsWith("focus:") ? ":focus" : ""}{${pr}:${v}}`).join("") +
  ".dk input,.dk select,.dk textarea{color:#e5e9ff}.dk select option{background:#161d3a}.dk ::placeholder{color:#7580b2}.dk .ring-track{stroke:#2c3660}";
const ALL_CSS = CSS + DARK_CSS;

const COLORS = ["#6366f1", "#8b5cf6", "#f59e0b", "#10b981", "#ec4899", "#0ea5e9"];
const RANKS = ["Explorer", "Learner", "Scholar", "Achiever", "Topper"];

function Confetti({ run }) {
  if (!run) return null;
  return (
    <div className="pointer-events-none absolute inset-0 z-10" aria-hidden="true">
      {Array.from({ length: 30 }, (_, i) => {
        const a = (i / 30) * Math.PI * 2;
        const d = 90 + ((i * 37) % 120);
        return <span key={i} className="confetti-bit" style={{ background: COLORS[i % 6], "--x": `${Math.cos(a) * d}px`, "--y": `${Math.sin(a) * d - 40}px`, "--r": `${(i * 53) % 720}deg`, animationDelay: `${(i % 5) * 30}ms` }} />;
      })}
    </div>
  );
}

function useCount(to, ms = 900) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf, t0;
    const f = (t) => {
      if (t0 === undefined) t0 = t;
      const k = Math.min(1, (t - t0) / ms);
      setV(Math.round(to * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f);
    return () => cancelAnimationFrame(raf);
  }, [to, ms]);
  return v;
}

function Ring({ pct }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  const [on, setOn] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setOn(true), 100);
    return () => clearTimeout(t);
  }, []);
  return (
    <svg width="68" height="68" viewBox="0 0 64 64" className="-rotate-90">
      <defs><linearGradient id="rg"><stop offset="0" stopColor="#6366f1" /><stop offset="1" stopColor="#d946ef" /></linearGradient></defs>
      <circle className="ring-track" cx="32" cy="32" r={r} fill="none" stroke="#e0e7ff" strokeWidth="7" />
      <circle cx="32" cy="32" r={r} fill="none" stroke="url(#rg)" strokeWidth="7" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={on ? c * (1 - pct / 100) : c} style={{ transition: "stroke-dashoffset 1.2s ease" }} />
    </svg>
  );
}

function Header({ level, profile, tier, xp, theme, onTheme }) {
  const [open, setOpen] = useState(false);
  const delta = Number(profile.curr) - Number(profile.prev);
  const Trend = delta < 0 ? TrendingDown : TrendingUp;
  const lv = Math.floor(xp / 100);
  const rank = RANKS[Math.min(lv, RANKS.length - 1)];
  const chip = "inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold text-white ring-1 ring-white/30 backdrop-blur";
  return (
    <header className="relative z-20 rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 p-5 text-white shadow-xl shadow-indigo-300/50 sm:p-6">
      <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl" aria-hidden="true">
        <div className="floaty absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" />
        <div className="floaty absolute -bottom-12 left-1/3 h-32 w-32 rounded-full bg-white/10" style={{ animationDelay: "-1.6s" }} />
        <div className="bob absolute bottom-6 left-[52%] hidden text-white/30 lg:block"><BookOpen className="h-8 w-8" /></div>
        <div className="bob absolute bottom-10 left-[59%] hidden text-white/25 lg:block" style={{ animationDelay: "-1.5s" }}><Lightbulb className="h-7 w-7" /></div>
        <div className="bob absolute bottom-5 left-[66%] hidden text-white/30 lg:block" style={{ animationDelay: "-3s" }}><Calculator className="h-7 w-7" /></div>
      </div>
      <div className="relative flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/20 ring-1 ring-white/30 backdrop-blur"><Brain className="h-6 w-6" /></span>
          <div>
            <h1 className="text-lg font-bold sm:text-2xl">Adaptive AI Exam Prep</h1>
            <p className="text-xs text-indigo-100 sm:text-sm">CBSE Classes 9–12 · Practice that adapts to you</p>
          </div>
        </div>
        <div className="relative flex flex-wrap items-center gap-2">
          <span className={chip}><Trend className="h-3.5 w-3.5" /> {profile.cls.split(" ").slice(0, 2).join(" ")} · {profile.curr}%</span>
          <span className={chip}>Level {level + 1}: {LEVELS[level]}</span>
          <span className={chip}>{tier === "Pro" && <Crown className="h-3.5 w-3.5" />} {tier}</span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/25 px-3 py-1 text-xs font-semibold text-white ring-1 ring-emerald-200/60 backdrop-blur">
            <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-75" /><span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-300" /></span>
            AI Active
          </span>
          <button onClick={onTheme} aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"} aria-pressed={theme === "dark"} className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-2 text-xs font-semibold ring-1 ring-white/30 transition hover:bg-white/30 active:scale-95">
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />} {theme === "dark" ? "Light" : "Dark"}
          </button>
          <button onClick={() => setOpen(!open)} aria-label="Test alerts" aria-expanded={open} className="relative rounded-full bg-white/20 p-2 ring-1 ring-white/30 transition hover:bg-white/30 active:scale-90">
            <Bell className={`h-5 w-5 ${open ? "" : "floaty"}`} />
            <span className="absolute -right-0.5 -top-0.5 grid h-4 w-4 place-items-center rounded-full bg-rose-500 text-[10px] font-bold text-white">{ALERTS.length}</span>
          </button>
          {open && (
            <ul className="pop absolute right-0 top-12 z-30 w-64 rounded-2xl border border-slate-200 bg-white p-2 text-slate-800 shadow-2xl">
              {ALERTS.map((a) => (
                <li key={a.subject} className="flex items-start gap-3 rounded-xl p-2 hover:bg-slate-50">
                  <span className={`mt-1.5 h-2 w-2 rounded-full ${a.color}`} />
                  <div>
                    <p className="text-sm font-semibold">{a.subject}: {a.topic}</p>
                    <p className="text-xs text-slate-500">{a.date} · {a.due}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <div className="relative mt-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xl font-bold sm:text-2xl">Welcome back, {profile.name.trim() || "Topper"} 👋</p>
          <p className="text-sm text-indigo-100">Next exam alert: {ALERTS[0].subject} · {ALERTS[0].date}</p>
        </div>
        <div className="w-full sm:w-64">
          <div className="mb-1 flex justify-between text-xs font-semibold"><span>Lv {lv + 1} · {rank}</span><span>{xp % 100}/100 XP</span></div>
          <div className="h-2.5 overflow-hidden rounded-full bg-white/25"><div className="h-full rounded-full bg-gradient-to-r from-amber-300 to-yellow-200 transition-all duration-700" style={{ width: `${xp % 100}%` }} /></div>
        </div>
      </div>
    </header>
  );
}

function Stats({ gain }) {
  const acc = useCount(78);
  const rd = useCount(82);
  const bars = [48, 55, 52, 63, 60, 70, 78];
  const lab = "text-xs font-medium text-slate-500";
  return (
    <section className="grid gap-3 sm:grid-cols-3">
      <div className={`${card} lift fade-up`}>
        <p className={lab}>Current Streak</p>
        <p className="mt-1 text-2xl font-bold">7 Days <span className="flame">🔥</span></p>
        <div className="mt-3 flex gap-1.5">
          {"MTWTFSS".split("").map((d, i) => <span key={i} className="grid h-6 flex-1 place-items-center rounded-lg bg-gradient-to-b from-orange-400 to-amber-500 text-[10px] font-bold text-white">{d}</span>)}
        </div>
      </div>
      <div className={`${card} lift fade-up`} style={{ animationDelay: "80ms" }}>
        <p className={lab}>Adaptive Accuracy</p>
        <div className="mt-1 flex items-end justify-between gap-3">
          <div>
            <p className="text-2xl font-bold">{acc}%</p>
            <p className="flex items-center gap-1 text-xs font-semibold text-emerald-600"><ArrowUpRight className="h-3.5 w-3.5" /> +12% this week</p>
          </div>
          <div className="flex h-12 items-end gap-1">
            {bars.map((b, i) => <span key={i} className="w-2.5 rounded-t bg-gradient-to-t from-emerald-500 to-teal-300" style={{ height: `${b}%` }} />)}
          </div>
        </div>
      </div>
      <div className={`${card} lift fade-up flex items-center gap-4`} style={{ animationDelay: "160ms" }}>
        <div className="relative shrink-0">
          <Ring pct={82} />
          <span className="absolute inset-0 grid place-items-center text-sm font-bold">{rd}</span>
        </div>
        <div>
          <p className={lab}>Readiness Score</p>
          <p className="text-2xl font-bold">{rd}/100</p>
          <p className="text-xs text-slate-500">Target: Feb Boards</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            <span key={gain.id} className="pop inline-flex rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-700">+{gain.n} XP</span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700"><Check className="h-3 w-3" /> Synced</span>
          </div>
        </div>
      </div>
    </section>
  );
}

const poolOf = (s) => QUESTIONS.filter((x) => s === "All" || x.subject === s);
const pickNext = (pool, used, target, dir) =>
  pool.filter((x) => !used.includes(x)).sort((a, b) => Math.abs(a.level - target) - Math.abs(b.level - target) || dir * (b.level - a.level))[0];

function Quiz({ tier, usage, newSet, setLevel, onAnswer, onDiagnose, goPlans, hintSig, say }) {
  const [subject, setSubject] = useState("All");
  const [history, setHistory] = useState(() => [pickNext(poolOf("All"), [], 1, 1)]);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [mid, setMid] = useState(null);
  const [combo, setCombo] = useState(0);

  const pool = poolOf(subject);
  const total = Math.min(5, pool.length);
  const q = history[history.length - 1];
  const answered = picked !== null;
  const correct = picked === q.answer;
  const shift = (right) => clamp(q.level + (right ? 1 : -1), 0, 2);
  const target = shift(correct);
  const next = history.length < total ? pickNext(pool, history, target, correct ? 1 : -1) : undefined;
  const progress = history.length - 1 + (answered ? 1 : 0);
  const limitHit = tier === "Free" && usage.sets >= 5;
  const [hintFor, setHintFor] = useState(null);
  const hint = q.steps[0];
  const hintOn = hintFor === q.text;
  useEffect(() => {
    if (!hintSig.id) return;
    if (answered) say("This question is already answered. Tap next for a new one.");
    else {
      setHintFor(q.text);
      say(`Hint: ${hint}`);
    }
  }, [hintSig.id]);

  const reset = (s) => {
    setSubject(s);
    setHistory([pickNext(poolOf(s), [], 1, 1)]);
    setPicked(null);
    setScore(0);
    setDone(false);
    setMid(null);
    setCombo(0);
    setLevel(1);
  };

  const choose = (i) => {
    const right = i === q.answer;
    const m = right
      ? null
      : {
          id: "p" + Date.now(), src: "Practice", subject: q.subject, cls: q.cls, chapter: q.chapter, question: q.text, attempt: q.options[i], correct: q.options[q.answer],
          cat: q.cat, cause: q.cause, reteach: q.steps, check: { q: q.text, options: q.options, answer: q.answer }, fix: q.steps, similar: q.similar,
          lines: q.cat === "Procedural" ? [{ t: `You chose: ${q.options[i]}`, bad: true, note: "Does not match the worked result" }] : undefined,
        };
    setPicked(i);
    setMid(m ? m.id : null);
    if (right) setScore(score + 1);
    setCombo(right ? combo + 1 : 0);
    setLevel(shift(right));
    onAnswer(q, right, m);
  };

  const advance = () => {
    if (!next) return setDone(true);
    setHistory([...history, next]);
    setLevel(next.level);
    setPicked(null);
    setMid(null);
  };

  if (done)
    return (
      <div className={`${card} pop relative overflow-hidden text-center`}>
        <Confetti run={score > 0} />
        <div className="floaty text-5xl">{score === total ? "🏆" : score >= total / 2 ? "🎉" : "💪"}</div>
        <p className="mt-2 text-xl font-bold">Set complete: {score} / {total} correct</p>
        <p className="text-sm text-slate-500">{score === total ? "Perfect set!" : score >= total / 2 ? "Great work. Keep the streak going." : "Every mistake is data. Check the Analyzer."}</p>
        {limitHit ? (
          <>
            <p className="mt-2 text-sm text-rose-700">Daily limit reached (5 / 5 adaptive sets). Upgrade to Pro for unlimited practice.</p>
            <button onClick={goPlans} className={`${primary} mt-3`}><Crown className="h-4 w-4" /> See Pro</button>
          </>
        ) : (
          <button onClick={() => { newSet(); reset(subject); }} className={`${primary} mt-4`}><RotateCcw className="h-4 w-4" /> Start new set</button>
        )}
      </div>
    );

  return (
    <div className="relative overflow-hidden rounded-3xl border border-white bg-white/85 shadow-lg shadow-indigo-100/60 backdrop-blur">
      <Confetti run={answered && correct} key={history.length} />
      <div className="h-2 bg-slate-100" role="progressbar" aria-label="Set progress" aria-valuemin={0} aria-valuemax={total} aria-valuenow={progress}>
        <div className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-500" style={{ width: `${(progress / total) * 100}%` }} />
      </div>
      <div className="p-5 sm:p-6">
        <div className="mb-5 flex flex-wrap gap-2">
          {SUBJECTS.map((s) => (
            <button key={s} aria-pressed={subject === s} onClick={() => s !== subject && reset(s)} className={`rounded-full px-4 py-1.5 text-sm font-semibold transition active:scale-95 ${subject === s ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-indigo-50"}`}>
              {ICON[s]} {s}
            </button>
          ))}
        </div>
        <div className="mb-2 flex items-center justify-between text-xs font-medium text-slate-500">
          <span>Question {history.length} of {total}</span>
          {combo >= 2 && <span className="pop rounded-full bg-orange-100 px-2.5 py-0.5 font-semibold text-orange-700"><span className="flame">🔥</span> {combo} in a row</span>}
        </div>
        <div className="mb-3 flex flex-wrap items-center gap-1.5 text-xs font-medium">
          <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-indigo-700">CBSE Class {q.cls}</span>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-600">{q.subject}</span>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-600">{q.chapter}</span>
          <span className={`ml-auto rounded-full px-2.5 py-0.5 ${DIFF_STYLE[q.level]}`}>{DIFFICULTY[q.level]}</span>
        </div>
        <p key={q.text} className="fade-up mb-3 text-lg font-semibold sm:text-xl">{q.text}</p>
        {!answered && !hintOn && <button onClick={() => setHintFor(q.text)} className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800 transition hover:brightness-95 active:scale-95"><Lightbulb className="h-3.5 w-3.5" /> Hint</button>}
        {!answered && hintOn && <div className="pop mb-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900"><b>Hint:</b> {hint}</div>}
        {answered && <div className="mb-2" />}
        <div className="grid gap-2 sm:grid-cols-2">
          {q.options.map((option, i) => {
            const tone = !answered
              ? "border-slate-200 bg-white hover:-translate-y-0.5 hover:border-indigo-400 hover:bg-indigo-50 hover:shadow-md"
              : i === q.answer
              ? "border-emerald-500 bg-emerald-50"
              : i === picked
              ? "border-rose-500 bg-rose-50"
              : "border-slate-200 opacity-50";
            return (
              <button key={option} disabled={answered} onClick={() => choose(i)} style={{ animationDelay: `${i * 60}ms` }} className={`fade-up flex items-center gap-3 rounded-2xl border px-4 py-3 text-left text-sm font-medium transition ${tone} ${answered && i === q.answer ? "pop" : ""} ${answered && i === picked && !correct ? "shake" : ""}`}>
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600">{"ABCD"[i]}</span>
                {option}
              </button>
            );
          })}
        </div>
        {answered && (
          <div aria-live="polite" className="mt-5 overflow-hidden rounded-xl">
            <div className={`flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-white ${correct ? "bg-emerald-600" : "bg-rose-600"}`}>
              <p className="flex items-center gap-2 font-semibold">
                {correct ? <CheckCircle2 className="h-5 w-5" /> : <XCircle className="h-5 w-5" />}
                {correct ? "Correct!" : "Not quite"}
                {correct && <span className="xp-pop ml-2 inline-block rounded-full bg-white/25 px-2 py-0.5 text-xs">+10 XP</span>}
              </p>
              <span className={`rounded-full bg-white px-3 py-1 text-xs font-bold ${correct ? "text-emerald-700" : "text-rose-700"}`}>
                {target === q.level ? `Difficulty Held: ${DIFFICULTY[q.level]}` : `Difficulty Adjusted: ${DIFFICULTY[q.level]} → ${DIFFICULTY[target]}`}
              </span>
            </div>
            <div className={`p-4 text-sm ${correct ? "bg-emerald-50" : "bg-rose-50"}`}>
              {correct ? (
                <p>{q.why}</p>
              ) : (
                <>
                  <p className="mb-1 font-semibold">Step-by-step breakdown</p>
                  <ol className="list-decimal space-y-1 pl-5">{q.steps.map((st) => <li key={st}>{st}</li>)}</ol>
                </>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                <button onClick={advance} className={primary}>{next ? `Next: ${DIFFICULTY[next.level]}` : "Finish set"} <ArrowRight className="h-4 w-4" /></button>
                {mid && <button onClick={() => onDiagnose(mid)} className={ghost}><Search className="h-4 w-4" /> Diagnose in Analyzer</button>}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Homework({ tier, usage, bumpUpload, log, onDiagnose, goPlans }) {
  const [sid, setSid] = useState("maths");
  const [quality, setQuality] = useState("high");
  const [phase, setPhase] = useState("idle");
  const [reading, setReading] = useState("");
  const [graded, setGraded] = useState(null);
  const [files, setFiles] = useState(null);
  const sheet = HW.find((h) => h.id === sid);
  const limitHit = tier === "Free" ? usage.upFree >= 3 : usage.upPro >= 30;
  const tooMany = files && files.length > 5;

  const pick = (h) => {
    setSid(h.id);
    setQuality(h.quality);
    setPhase("idle");
    setGraded(null);
  };
  const retake = () => {
    setQuality("high");
    setPhase("idle");
  };
  const finish = (r, via) => {
    const fixed = sheet.fixed(r);
    let mid = null;
    if (!fixed) {
      mid = "h" + Date.now();
      log({ id: mid, src: "Homework", subject: sheet.subject, cls: sheet.cls, chapter: sheet.chapter, question: sheet.question, attempt: sheet.attempt, correct: sheet.correct, cat: sheet.cat, cause: sheet.cause, lines: sheet.lines, fix: sheet.fix, similar: sheet.similar });
    }
    bumpUpload();
    setGraded({ sheet, fixed, mid, via });
    setPhase("graded");
  };
  const scan = () => {
    setPhase("scanning");
    setGraded(null);
    setTimeout(() => {
      if (quality === "low") setPhase("low");
      else if (quality === "medium") {
        setReading(sheet.reading);
        setPhase("medium");
      } else finish(sheet.reading, "High confidence");
    }, 1300);
  };

  const lines = graded ? (graded.fixed ? graded.sheet.lines.map((l) => ({ ...l, bad: false })) : graded.sheet.lines) : [];

  return (
    <div className={`${card} space-y-4`}>
      <div>
        <h2 className="flex items-center gap-2 font-semibold"><FileText className="h-4 w-4 text-indigo-600" /> Homework Upload (Up to 5 Pages)</h2>
        <p className="text-sm text-slate-500">Pick a sample sheet or upload photos. We grade only when we can read the work clearly.</p>
      </div>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {HW.map((h) => (
          <button key={h.id} onClick={() => pick(h)} aria-pressed={sid === h.id} className={`rounded-xl border p-3 text-left text-sm ${sid === h.id ? "border-indigo-500 bg-indigo-50" : "border-slate-200 hover:bg-slate-50"}`}>
            <span className="block font-medium">{h.title}</span>
            <span className="text-xs text-slate-500">Class {h.cls} · {h.pages} {h.pages === 1 ? "page" : "pages"}</span>
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <label className={`${ghost} cursor-pointer`}>
          <Upload className="h-4 w-4" /> Upload photos (max 5)
          <input type="file" accept="image/*,.pdf" multiple className="hidden" onChange={(e) => setFiles([...e.target.files])} />
        </label>
        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 text-xs font-medium" role="group" aria-label="Demo photo quality">
          <span className="px-2 text-slate-500">Demo photo quality</span>
          {[["high", "Sharp"], ["medium", "Okay"], ["low", "Blurry"]].map(([k, l]) => (
            <button key={k} aria-pressed={quality === k} onClick={() => { setQuality(k); setPhase("idle"); setGraded(null); }} className={`rounded-md px-3 py-1 ${quality === k ? "bg-white shadow-sm" : "text-slate-500"}`}>{l}</button>
          ))}
        </div>
      </div>
      {files && (
        <p className={`text-xs ${tooMany ? "text-rose-600" : "text-slate-500"}`}>
          {tooMany ? "Up to 5 pages per upload. Please select fewer files." : `${files.length} page(s) selected. Demo mode: the sample sheet above is graded instead of your file.`}
        </p>
      )}
      {limitHit && (
        <div className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800">
          Upload limit reached ({tier === "Free" ? "3 per week" : "30 per month"}). {tier === "Free" && <button onClick={goPlans} className="font-semibold underline">Upgrade to Pro</button>}
        </div>
      )}
      <button onClick={scan} disabled={limitHit || tooMany || phase === "scanning"} className={primary}>
        {phase === "scanning" ? <Loader2 className="h-4 w-4 animate-spin" /> : <ScanLine className="h-4 w-4" />} Scan & grade
      </button>

      {phase === "scanning" && (
        <div className="relative overflow-hidden rounded-2xl bg-slate-900 p-8 text-center text-sm font-medium text-indigo-100">
          <div className="scanline" />
          <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin" /> Reading your sheet...
          <p className="mt-1 text-xs text-slate-400">Checking steps, units and marking points</p>
        </div>
      )}

      {phase === "graded" && graded && (
        <div className="overflow-hidden rounded-xl border border-emerald-200">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-emerald-600 px-4 py-3 text-white">
            <p className="flex items-center gap-2 font-semibold"><CheckCircle2 className="h-5 w-5" /> Graded · {graded.via}</p>
            <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-emerald-700">{lines.filter((l) => !l.bad).length} / {lines.length} {graded.sheet.unit}</span>
          </div>
          <div className="space-y-3 p-4">
            <p className={cap}>Evidence from your sheet</p>
            <Lines lines={lines} />
            {graded.mid ? (
              <button onClick={() => onDiagnose(graded.mid)} className={primary}>Diagnose in Analyzer <ArrowRight className="h-4 w-4" /></button>
            ) : (
              <p className="text-sm font-medium text-emerald-700">Everything checks out. No mistake logged.</p>
            )}
          </div>
        </div>
      )}

      {phase === "medium" && (
        <div className="overflow-hidden rounded-xl border border-amber-300">
          <div className="flex items-center gap-2 bg-amber-700 px-4 py-3 font-semibold text-white"><AlertTriangle className="h-5 w-5" /> Medium confidence · Please confirm scanned reading</div>
          <div className="space-y-3 bg-amber-50 p-4">
            <p className="text-sm">We read your final answer as:</p>
            <input value={reading} onChange={(e) => setReading(e.target.value)} aria-label="Scanned reading" className={`${field} bg-white`} />
            <p className="text-xs text-slate-600">Correct it if we misread your handwriting. No marks are given until you confirm.</p>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => finish(reading, "Confirmed by you")} className={primary}><Check className="h-4 w-4" /> Confirm reading</button>
              <button onClick={retake} className={ghost}><Camera className="h-4 w-4" /> Retake photo</button>
            </div>
          </div>
        </div>
      )}

      {phase === "low" && (
        <div className="overflow-hidden rounded-xl border border-slate-300">
          <div className="flex items-center gap-2 bg-slate-700 px-4 py-3 font-semibold text-white"><Camera className="h-5 w-5" /> Low confidence · Unreadable</div>
          <div className="space-y-3 bg-slate-50 p-4">
            <p className="font-medium">Upload clearer photo — no penalty.</p>
            <p className="text-sm text-slate-600">Nothing was graded and this upload did not count toward your limit. Tip: flat page, good light, no shadows.</p>
            <button onClick={retake} className={primary}><Camera className="h-4 w-4" /> Retake photo</button>
          </div>
        </div>
      )}
    </div>
  );
}

function Practice({ tier, usage, setLevel, newSet, onAnswer, onDiagnose, goPlans, bumpUpload, log, mode, setMode, hintSig, say }) {
  return (
    <div className="space-y-4">
      <div className={card}>
        <p className={`${cap} mb-3`}>Fair use · {tier} plan</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {tier === "Free" ? (
            <>
              <Meter label="Homework uploads this week" used={usage.upFree} limit={3} />
              <Meter label="Adaptive sets today" used={usage.sets} limit={5} />
            </>
          ) : (
            <>
              <Meter label="Homework uploads this month" used={usage.upPro} limit={30} />
              <Meter label="Adaptive practice" used={0} limit={0} />
            </>
          )}
        </div>
      </div>
      <div className="flex gap-1 rounded-2xl bg-white/70 p-1.5 shadow-inner ring-1 ring-slate-200">
        {[["quiz", "Adaptive Practice"], ["hw", "Homework Upload"]].map(([id, label]) => (
          <button key={id} onClick={() => setMode(id)} aria-pressed={mode === id} className={`flex-1 rounded-xl py-2.5 text-sm font-semibold transition ${mode === id ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md" : "text-slate-500 hover:bg-white"}`}>{label}</button>
        ))}
      </div>
      <div className={mode === "quiz" ? "" : "hidden"}>
        <Quiz tier={tier} usage={usage} newSet={newSet} setLevel={setLevel} onAnswer={onAnswer} onDiagnose={onDiagnose} goPlans={goPlans} hintSig={hintSig} say={say} />
      </div>
      <div className={mode === "hw" ? "" : "hidden"}>
        <Homework tier={tier} usage={usage} bumpUpload={bumpUpload} log={log} onDiagnose={onDiagnose} goPlans={goPlans} />
      </div>
    </div>
  );
}

function Diagnosis({ item, onPlan, onTutor, goProfile }) {
  const [pick, setPick] = useState(null);
  const [ask, setAsk] = useState(null);
  const [planned, setPlanned] = useState(false);
  const opt = item.ask && ask !== null ? item.ask.options[ask] : null;
  const ok = opt?.result === "ok";
  const cat = opt && !ok ? opt.result : item.cat;
  const cause = opt?.cause ?? item.cause;
  const cfg = CATS[cat];
  const Icon = cfg.Icon;
  const eff = { ...item, cat, cause };
  const unresolved = cat === "Uncertain";
  const reteach = item.reteach ? [].concat(item.reteach) : ["Re-read this idea in your textbook, then explain it back in three sentences."];

  return (
    <div className={`${card} space-y-4`}>
      <div className="flex flex-wrap items-center gap-2">
        {ok ? (
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-sm font-semibold text-emerald-700"><CheckCircle2 className="h-4 w-4" /> No mistake found</span>
        ) : (
          <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold ${cfg.cls}`}><Icon className="h-4 w-4" /> {cfg.label}</span>
        )}
        <span className="text-xs text-slate-500">{[item.src, item.subject, item.cls && `Class ${item.cls}`, item.chapter].filter(Boolean).join(" · ")}</span>
        {opt && <button onClick={() => { setAsk(null); setPlanned(false); }} className="text-xs text-indigo-600 underline">Change my answer</button>}
      </div>
      <Field label="Question">{item.question}</Field>
      <Field label={item.src === "Practice" ? "You chose" : "What you wrote"}>
        <p className="whitespace-pre-line rounded-lg bg-slate-50 p-3">{item.attempt}</p>
        {item.scan && <p className="mt-1 text-xs text-amber-700">{item.scan}</p>}
      </Field>
      {ok ? (
        <p className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900">{opt.note}</p>
      ) : (
        <>
          <Field label="Root cause">{cause}</Field>
          {unresolved && (
            <div className="rounded-xl border border-slate-300 bg-slate-50 p-4">
              <p className="mb-2 text-sm font-semibold">{item.ask.q}</p>
              <div className="flex flex-wrap gap-2">
                {item.ask.options.map((o, i) => <button key={o.label} onClick={() => setAsk(i)} className={ghost}>{o.label}</button>)}
              </div>
              <p className="mt-2 text-xs text-slate-500">We will not guess. No marks are deducted until you confirm.</p>
            </div>
          )}
          {cat === "Conceptual" && (
            <div className="space-y-3 rounded-xl bg-purple-50 p-4">
              <p className="text-sm font-semibold text-purple-900">Re-teach the core idea</p>
              <ul className="list-disc space-y-1 pl-5 text-sm">{reteach.map((r) => <li key={r}>{r}</li>)}</ul>
              {item.check && (
                <div>
                  <p className="mb-2 text-sm font-semibold">Concept check: {item.check.q}</p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {item.check.options.map((o, i) => (
                      <button key={o} onClick={() => setPick(i)} className={`rounded-lg border px-3 py-2 text-left text-sm ${pick === null ? "border-slate-200 bg-white hover:border-purple-400" : i === item.check.answer ? "border-emerald-500 bg-emerald-50" : i === pick ? "border-rose-500 bg-rose-50" : "border-slate-200 bg-white opacity-60"}`}>{o}</button>
                    ))}
                  </div>
                  {pick !== null && <p className="mt-2 text-sm font-medium">{pick === item.check.answer ? "Concept check passed." : "Not yet. Re-read the idea above and try again."}</p>}
                </div>
              )}
            </div>
          )}
          {cat === "Procedural" && (
            <div className="space-y-3 rounded-xl bg-amber-50 p-4">
              {item.lines && (
                <div>
                  <p className="mb-2 text-sm font-semibold text-amber-900">Where it went wrong</p>
                  <Lines lines={item.lines} />
                </div>
              )}
              {item.fix && (
                <div>
                  <p className="mb-1 text-sm font-semibold text-amber-900">Corrected working</p>
                  <ol className="list-decimal space-y-1 pl-5 text-sm">{[].concat(item.fix).map((f) => <li key={f}>{f}</li>)}</ol>
                </div>
              )}
              {!item.lines && !item.fix && <p className="text-sm">Redo the working line by line and circle the step where a sign, unit or value changes.</p>}
              {item.similar && (
                <details className="rounded-lg bg-white p-3 text-sm">
                  <summary className="cursor-pointer font-medium">Try a similar numerical</summary>
                  <p className="mt-2">{item.similar.q}</p>
                  <details className="mt-1">
                    <summary className="cursor-pointer text-xs text-indigo-600">Show answer</summary>
                    <p className="mt-1 font-medium">{item.similar.a}</p>
                  </details>
                </details>
              )}
            </div>
          )}
          {cat === "Incomplete" && (
            <div className="space-y-3 rounded-xl bg-sky-50 p-4">
              {item.lines ? (
                <div>
                  <p className="mb-2 text-sm font-semibold text-sky-900">Marking points ({item.lines.filter((l) => !l.bad).length} of {item.lines.length} found)</p>
                  <Lines lines={item.lines} />
                </div>
              ) : (
                <p className="text-sm">Compare your answer with the textbook answer scheme and list each missing step or point.</p>
              )}
              {item.fix && (
                <div>
                  <p className="mb-1 text-sm font-semibold text-sky-900">Model answer outline</p>
                  <ol className="list-decimal space-y-1 pl-5 text-sm">{[].concat(item.fix).map((f) => <li key={f}>{f}</li>)}</ol>
                </div>
              )}
            </div>
          )}
          <Field label="Next steps">
            <ol className="list-decimal space-y-1 pl-5">{cfg.steps.map((s) => <li key={s}>{s}</li>)}</ol>
          </Field>
          <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-4">
            <button disabled={unresolved} onClick={() => { onPlan(eff); setPlanned(true); }} className={primary}><BookOpen className="h-4 w-4" /> Create 3-Day Micro-Revision Plan</button>
            <button disabled={unresolved} onClick={() => onTutor(eff)} className={ghost}><Send className="h-4 w-4" /> Send Mistake Context to Tutor</button>
          </div>
          {planned && (
            <div role="status" className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white">
              <span>Plan created for {item.chapter}</span>
              <button onClick={goProfile} className="rounded-lg bg-white px-3 py-1 text-xs font-bold text-emerald-700">Open in Profile</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function Analyzer({ items, mistakes, selId, setSel, add, onPlan, onTutor, goProfile }) {
  const [text, setText] = useState("");
  const [scanning, setScanning] = useState(false);
  const sel = items.find((i) => i.id === selId) ?? SAMPLES[0];
  const scan = () => {
    setScanning(true);
    setTimeout(() => {
      setText(SAMPLES[0].attempt);
      setSel(SAMPLES[0].id);
      setScanning(false);
    }, 1400);
  };
  const analyze = () => add({ id: "a" + Date.now(), src: "Analyzer", subject: "Your solution", chapter: "Custom solution", question: "Pasted solution", attempt: text.trim(), ...classify(text) });

  return (
    <div className="grid gap-4 lg:grid-cols-5 lg:items-start">
      <div className="space-y-4 lg:col-span-2">
        <div className={card}>
          <p className={cap}>Four mistake types · sample items</p>
          <ul className="mt-3 space-y-2">
            {SAMPLES.map((s) => {
              const c = CATS[s.cat];
              return (
                <li key={s.id}>
                  <button onClick={() => setSel(s.id)} aria-pressed={sel.id === s.id} className={`w-full rounded-xl border p-3 text-left ${sel.id === s.id ? "border-indigo-500 bg-indigo-50" : "border-slate-200 hover:bg-slate-50"}`}>
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${c.cls}`}><c.Icon className="h-3.5 w-3.5" /> {c.label}</span>
                    <span className="mt-1 block text-sm font-medium">{s.title}</span>
                    <span className="block text-xs text-slate-500">{c.def}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        <div className={card}>
          <p className={cap}>From your practice & homework ({mistakes.length})</p>
          {mistakes.length === 0 ? (
            <p className="mt-3 text-sm text-slate-400">Answer a practice question wrong or grade a homework sheet and it appears here.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {mistakes.map((m) => {
                const c = CATS[m.cat];
                return (
                  <li key={m.id}>
                    <button onClick={() => setSel(m.id)} aria-pressed={sel.id === m.id} className={`w-full rounded-xl border p-3 text-left ${sel.id === m.id ? "border-indigo-500 bg-indigo-50" : "border-slate-200 hover:bg-slate-50"}`}>
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${c.cls}`}><c.Icon className="h-3.5 w-3.5" /> {c.label}</span>
                      <span className="mt-1 block text-sm font-medium">{m.chapter}</span>
                      <span className="block text-xs text-slate-500">{m.src} · {m.subject}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <div className={card}>
          <p className={cap}>Scan or paste a solution</p>
          <button onClick={scan} disabled={scanning} className={`${primary} mt-3`}>
            {scanning ? <Loader2 className="h-4 w-4 animate-spin" /> : <ScanLine className="h-4 w-4" />}
            {scanning ? "Scanning sheet..." : "Scan / Upload Answer Sheet"}
          </button>
          <textarea value={text} onChange={(e) => setText(e.target.value)} disabled={scanning} rows={4} aria-label="Wrong solution" placeholder="Or paste your wrong solution..." className={`${field} mt-3`} />
          <button disabled={!text.trim() || scanning} onClick={analyze} className={`${ghost} mt-2`}><Search className="h-4 w-4" /> Analyze</button>
        </div>
      </div>
      <div className="lg:col-span-3">
        <Diagnosis key={sel.id} item={sel} onPlan={onPlan} onTutor={onTutor} goProfile={goProfile} />
      </div>
    </div>
  );
}

function Plans({ tier, setTier, handoff, mistakes }) {
  const [reqs, setReqs] = useState([]);
  const [school, setSchool] = useState(false);
  const item = handoff ?? SAMPLES[0];
  const cfg = CATS[item.cat];
  const tutor = TUTORS.find((t) => t.subject === item.subject) ?? TUTORS[0];
  const requested = reqs.includes(item.id);
  const prior = [
    ...PRIOR.filter((p) => p.subject === item.subject).map((p) => `${p.text} (${p.when})`),
    ...mistakes.filter((m) => m.subject === item.subject && m.id !== item.id).map((m) => `${CATS[m.cat].label}: ${m.chapter} (today)`),
  ].slice(0, 4);

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {TIERS.map((t) => {
          const current = t.id === tier;
          return (
            <div key={t.id} className={`${card} lift fade-up relative flex flex-col ${current ? "ring-2 ring-indigo-600" : ""}`}>
              {t.id === "Pro" && <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 px-3 py-0.5 text-[11px] font-bold text-white shadow-md">★ Popular</span>}
              <div className="flex items-center justify-between gap-2">
                <h2 className="flex items-center gap-1.5 font-semibold">{t.id === "Pro" && <Crown className="h-4 w-4 text-indigo-600" />} {t.name}</h2>
                {current && <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-semibold text-indigo-700">Current</span>}
              </div>
              <p className="mt-2"><span className="bg-gradient-to-r from-indigo-600 to-fuchsia-600 bg-clip-text text-2xl font-bold text-transparent">{t.price}</span><span className="text-sm text-slate-500">{t.per}</span></p>
              <ul className="mt-3 flex-1 space-y-2 text-sm">
                {t.points.map((p) => <li key={p} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> {p}</li>)}
              </ul>
              {t.id === "Tutor" && (
                <div className="mt-3" aria-label="80% tutor, 20% platform">
                  <div className="flex h-2 overflow-hidden rounded-full"><span className="bg-emerald-500" style={{ width: "80%" }} /><span className="bg-indigo-500" style={{ width: "20%" }} /></div>
                </div>
              )}
              <div className="mt-4">
                {(t.id === "Free" || t.id === "Pro") && <button disabled={current} onClick={() => setTier(t.id)} className={`${current ? ghost : primary} w-full`}>{current ? "Your plan (demo)" : `Switch to ${t.id} (demo)`}</button>}
                {t.id === "Tutor" && <button onClick={() => document.getElementById("handoff")?.scrollIntoView({ behavior: "smooth" })} className={`${ghost} w-full`}>See the handoff</button>}
                {t.id === "School" && <button onClick={() => setSchool(!school)} aria-pressed={school} className={`${school ? ghost : primary} w-full`}>{school ? "Pilot requested" : "Request school pilot"}</button>}
              </div>
            </div>
          );
        })}
      </div>
      <p className="text-xs text-slate-500">Tutor micro-session: ₹49 splits ₹39 to the tutor and ₹10 to the platform. Switching Free or Pro here updates the fair-use counters in Practice.</p>

      <div id="handoff" className={`${card} space-y-4 ${handoff ? "ring-2 ring-indigo-500" : ""}`}>
        <div>
          <h2 className="flex items-center gap-2 font-semibold"><Send className="h-4 w-4 text-indigo-600" /> Structured Tutor Handoff</h2>
          <p className="text-sm text-slate-500">
            {handoff ? "Sent from your Analyzer." : "Sample packet. Send a real mistake from the Analyzer to replace it."} The tutor sees this before the session, so the 10–15 minutes go on fixing the mistake.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-3"><Field label="1 · Exact question">{item.question}<p className="mt-1 text-xs text-slate-500">{[item.subject, item.cls && `Class ${item.cls}`, item.chapter].filter(Boolean).join(" · ")}</p></Field></div>
          <div className="rounded-xl bg-slate-50 p-3"><Field label="2 · Student attempt"><span className="whitespace-pre-line">{item.attempt}</span></Field></div>
          <div className="rounded-xl bg-slate-50 p-3">
            <Field label="3 · Mistake category">
              <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${cfg.cls}`}><cfg.Icon className="h-3.5 w-3.5" /> {cfg.label}</span>
              <p className="mt-1 text-xs text-slate-600">{item.cause}</p>
            </Field>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <Field label="4 · Prior errors">
              {prior.length ? <ul className="list-disc space-y-0.5 pl-4">{prior.map((p) => <li key={p}>{p}</li>)}</ul> : <p className="text-slate-500">No earlier errors on record.</p>}
            </Field>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">{tutor.name.split(" ").map((w) => w[0]).join("")}</span>
            <div className="text-sm">
              <p className="font-semibold">{tutor.name} <span className="font-normal text-slate-500">· sample tutor</span></p>
              <p className="text-slate-500">{tutor.subject} · {tutor.focus}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5 text-xs font-semibold">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-emerald-700"><ShieldCheck className="h-3.5 w-3.5" /> Vetted tutor</span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-emerald-700"><Lock className="h-3.5 w-3.5" /> In-app session · Child-safeguarding on</span>
          </div>
        </div>
        <ul className="grid gap-1 text-xs text-slate-500 sm:grid-cols-3">
          <li>Sessions run inside the app; no phone numbers or personal chat are shared.</li>
          <li>Tutors are vetted before they are onboarded.</li>
          <li>Session notes are saved to the student record.</li>
        </ul>
        {requested ? (
          <div role="status" className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white">
            <span className="flex items-center gap-2"><CheckCircle2 className="h-5 w-5" /> Session requested with {tutor.name}. The packet above is shared.</span>
            <button onClick={() => setReqs(reqs.filter((r) => r !== item.id))} className="rounded-lg bg-white px-3 py-1 text-xs font-bold text-emerald-700">Cancel</button>
          </div>
        ) : (
          <button onClick={() => setReqs([...reqs, item.id])} className={primary}><Send className="h-4 w-4" /> Request Micro-Session · from ₹49</button>
        )}
      </div>
    </div>
  );
}

const num = (v) => (v !== "" && !isNaN(v) && v >= 0 && v <= 100 ? Number(v) : null);

function Profile({ profile, setProfile, rev, toggleDay, recheck, info, mastery }) {
  const [draft, setDraft] = useState(profile);
  const [saved, setSaved] = useState(false);
  const p = num(draft.prev);
  const c = num(draft.curr);
  const ok = p !== null && c !== null && draft.subjects.length > 0;
  const delta = ok ? c - p : 0;
  const gain = delta >= 0 ? Math.max(3, Math.round(delta * 0.6)) : -delta + 2;
  const target = ok ? Math.min(100, c + gain) : null;
  const progress = ok && target > p ? clamp(((c - p) / (target - p)) * 100, 0, 100) : 0;
  const Trend = delta < 0 ? TrendingDown : TrendingUp;
  const set = (k) => (e) => {
    setDraft({ ...draft, [k]: e.target.value });
    setSaved(false);
  };
  const toggleSub = (s) => {
    setDraft({ ...draft, subjects: draft.subjects.includes(s) ? draft.subjects.filter((x) => x !== s) : [...draft.subjects, s] });
    setSaved(false);
  };
  const doneCount = rev.done.filter(Boolean).length;
  const rows = Object.entries(mastery).sort((a, b) => a[1] - b[1]);

  return (
    <div className="grid gap-4 md:grid-cols-2 md:items-start">
      <form onSubmit={(e) => { e.preventDefault(); setProfile(draft); setSaved(true); }} className={`${card} space-y-4`}>
        <h2 className="flex items-center gap-2 font-semibold"><User className="h-4 w-4 text-indigo-600" /> Student Profile</h2>
        <label className="block text-sm font-medium">
          Your name (optional)
          <input value={draft.name} onChange={set("name")} maxLength={20} placeholder="e.g. Aarav" className={field} />
        </label>
        <label className="block text-sm font-medium">
          Class
          <select value={draft.cls} onChange={set("cls")} className={field}>{CLASSES.map((x) => <option key={x}>{x}</option>)}</select>
        </label>
        <div>
          <p className="text-sm font-medium">Subjects</p>
          <div className="mt-1 flex flex-wrap gap-2">
            {ALL_SUBJECTS.map((s) => (
              <button type="button" key={s} aria-pressed={draft.subjects.includes(s)} onClick={() => toggleSub(s)} className={`rounded-full px-3 py-1 text-sm font-medium ${draft.subjects.includes(s) ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>{s}</button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {[["prev", "Previous Marks (%)"], ["curr", "Current Marks (%)"]].map(([k, label]) => (
            <label key={k} className="block text-sm font-medium">
              {label}
              <input type="number" min="0" max="100" value={draft[k]} onChange={set(k)} aria-invalid={num(draft[k]) === null} className={field} />
            </label>
          ))}
        </div>
        {!ok && <p className="text-xs text-rose-600">Enter marks between 0 and 100 and keep at least one subject.</p>}
        <button type="submit" disabled={!ok} className={primary}><Save className="h-4 w-4" /> Save Profile</button>
        {saved && <div role="status" className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white"><CheckCircle2 className="h-5 w-5" /> Profile saved</div>}
      </form>

      <div className="space-y-4">
        <div className={card}>
          <p className={cap}>Marks: previous vs current</p>
          {ok ? (
            <>
              <div className={`mt-2 flex items-center gap-3 ${delta < 0 ? "text-rose-600" : "text-emerald-600"}`}>
                <Trend className="h-8 w-8" />
                <div>
                  <p className="text-2xl font-bold">{p}% → {c}%</p>
                  <p className="text-sm font-medium">{delta > 0 ? `+${delta}% improvement` : delta < 0 ? `-${-delta}% drop` : "No change"}</p>
                </div>
              </div>
              <div className="mt-4">
                <div className="mb-1 flex justify-between text-xs text-slate-500"><span>Progress to target</span><span>{Math.round(progress)}% of the way to {target}%</span></div>
                <div className="h-2.5 rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all" style={{ width: `${progress}%` }} /></div>
              </div>
            </>
          ) : (
            <p className="mt-2 text-sm text-slate-400">Enter both marks to see your progress.</p>
          )}
        </div>
        <div className="rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 p-5 text-white shadow-sm">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-indigo-100"><Sparkles className="floaty h-4 w-4" /> AI Target Score</p>
          {ok ? (
            <>
              <p className="mt-2 text-3xl font-bold">{target}%</p>
              <p className="mt-1 text-sm text-indigo-100">{target === c ? "You are at the top. Focus on staying consistent." : `Aim for +${target - c} points over your current ${c}% to stay on track for Feb Boards.`}</p>
            </>
          ) : (
            <p className="mt-2 text-sm text-indigo-100">Your target appears once both marks are valid.</p>
          )}
        </div>
      </div>

      <div className={`${card} space-y-3`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 font-semibold"><BookOpen className="h-4 w-4 text-indigo-600" /> 3-Day Micro-Revision Plan</h2>
          <span className="text-xs font-medium text-slate-500">{doneCount}/3 days done</span>
        </div>
        <p className="text-sm text-slate-600"><span className="font-medium">{rev.topic}</span> · {rev.subject} · {CATS[rev.cat].label}</p>
        <ul className="space-y-2">
          {rev.days.map((d, i) => (
            <li key={d.day}>
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3 hover:bg-slate-50">
                <input type="checkbox" checked={rev.done[i]} onChange={() => toggleDay(i)} className="mt-1 h-4 w-4 accent-indigo-600" />
                <span className={`text-sm ${rev.done[i] ? "opacity-50" : ""}`}>
                  <span className="block font-medium">{d.day}: {d.title}</span>
                  <span className="block text-slate-500">{d.detail}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
        <button onClick={recheck} disabled={rev.rechecked} className={primary}><RotateCcw className="h-4 w-4" /> {rev.rechecked ? "Rechecked" : "Recheck Follow-Up"}</button>
        {!rev.rechecked && <p className="text-xs text-slate-500">Each completed day adds 10% to the mastery gain.</p>}
        {info && info.topic === rev.topic && (
          <div role="status" className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white"><TrendingUp className="h-5 w-5" /> Mastery in {info.topic}: {info.from}% → {info.to}%</div>
        )}
      </div>

      <div className={`${card} space-y-3`}>
        <h2 className="flex items-center gap-2 font-semibold"><Target className="h-4 w-4 text-indigo-600" /> Chapter mastery</h2>
        <ul className="space-y-3">
          {rows.map(([name, v]) => (
            <li key={name}>
              <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-slate-700">{name}{name === rev.topic && <span className="ml-2 rounded-full bg-indigo-100 px-2 py-0.5 text-indigo-700">Revision focus</span>}</span>
                <span className="text-slate-500">{v}%</span>
              </div>
              <div className="h-2 rounded-full bg-slate-100"><div className={`h-full rounded-full transition-all ${v < 50 ? "bg-rose-400" : v < 70 ? "bg-amber-400" : "bg-emerald-500"}`} style={{ width: `${v}%` }} /></div>
            </li>
          ))}
        </ul>
        <p className="text-xs text-slate-500">Practice answers move mastery by 4% each; a Recheck Follow-Up adds more.</p>
      </div>
    </div>
  );
}

const WORDS = ["Physics", "Chemistry", "Biology", "Maths"];
const CHIPS = [
  ["⚛️ Physics", "left-[5%] top-[8%]", "", "0s"],
  ["🧪 Chemistry", "right-[5%] top-[12%]", "", "-1.2s"],
  ["🧬 Biology", "left-[7%] bottom-[2%]", "", "-2.4s"],
  ["➗ Maths", "right-[6%] bottom-[2%]", "", "-3.4s"],
  ["🔥 7-day streak", "left-[4%] top-[40%]", "hidden xl:block", "-0.8s"],
  ["⭐ +10 XP", "right-[4%] top-[42%]", "hidden xl:block", "-2s"],
  ["🤖 AI Active", "left-[4%] bottom-[24%]", "hidden xl:block", "-3s"],
  ["📸 Homework graded", "right-[3%] top-[26%]", "hidden xl:block", "-1.6s"],
];

function NeuralBg({ mouse }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current;
    const x = c.getContext("2d");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, raf, pts = [];
    const init = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = c.clientWidth;
      h = c.clientHeight;
      c.width = w * dpr;
      c.height = h * dpr;
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      pts = Array.from({ length: Math.round(Math.min(80, (w * h) / 16000)) }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35, r: 1.4 + Math.random() * 1.6 }));
    };
    const draw = () => {
      x.clearRect(0, 0, w, h);
      const m = mouse.current;
      for (const p of pts) {
        if (!reduce) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0 || p.x > w) p.vx *= -1;
          if (p.y < 0 || p.y > h) p.vy *= -1;
          const md = Math.hypot(m.x - p.x, m.y - p.y);
          if (md < 170) {
            p.x += (m.x - p.x) * 0.004;
            p.y += (m.y - p.y) * 0.004;
          }
        }
      }
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        for (let j = i + 1; j < pts.length; j++) {
          const d = Math.hypot(a.x - pts[j].x, a.y - pts[j].y);
          if (d < 130) {
            x.strokeStyle = `rgba(165,180,252,${0.28 * (1 - d / 130)})`;
            x.lineWidth = 1;
            x.beginPath();
            x.moveTo(a.x, a.y);
            x.lineTo(pts[j].x, pts[j].y);
            x.stroke();
          }
        }
        const md = Math.hypot(m.x - a.x, m.y - a.y);
        if (md < 170) {
          x.strokeStyle = `rgba(94,234,212,${0.55 * (1 - md / 170)})`;
          x.beginPath();
          x.moveTo(a.x, a.y);
          x.lineTo(m.x, m.y);
          x.stroke();
        }
        x.fillStyle = "rgba(196,181,253,.9)";
        x.beginPath();
        x.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        x.fill();
      }
      if (!reduce) raf = requestAnimationFrame(draw);
    };
    const onResize = () => {
      init();
      if (reduce) draw();
    };
    init();
    draw();
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, [mouse]);
  return <canvas ref={ref} className="absolute inset-0 h-full w-full" aria-hidden="true" />;
}

function Landing({ onStart }) {
  const [leaving, setLeaving] = useState(false);
  const [wi, setWi] = useState(0);
  const mouse = useRef({ x: -999, y: -999 });
  useEffect(() => {
    const t = setInterval(() => setWi((i) => (i + 1) % WORDS.length), 1800);
    return () => clearInterval(t);
  }, []);
  const start = () => {
    setLeaving(true);
    setTimeout(onStart, 650);
  };
  const d = (ms) => ({ animationDelay: `${ms}ms` });
  return (
    <div
      onPointerMove={(e) => { mouse.current = { x: e.clientX, y: e.clientY }; }}
      onPointerLeave={() => { mouse.current = { x: -999, y: -999 }; }}
      className={`fixed inset-0 z-[60] overflow-y-auto bg-gradient-to-br from-slate-950 via-indigo-950 to-violet-950 text-white transition-all duration-700 ${leaving ? "scale-105 opacity-0 blur-sm" : ""}`}
    >
      <div className="relative min-h-full overflow-hidden">
        <div className="blob absolute -left-32 -top-32 h-96 w-96 rounded-full bg-violet-500/30 blur-3xl" />
        <div className="blob2 absolute -right-32 top-1/4 h-[28rem] w-[28rem] rounded-full bg-indigo-500/30 blur-3xl" style={{ animationDelay: "-6s" }} />
        <div className="blob absolute -bottom-32 left-1/4 h-96 w-96 rounded-full bg-teal-400/20 blur-3xl" style={{ animationDelay: "-10s" }} />
        <NeuralBg mouse={mouse} />
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="orbit absolute left-1/2 top-1/2 -ml-[11rem] -mt-[11rem] h-[22rem] w-[22rem] rounded-full border border-white/10">
            <span className="absolute -top-1.5 left-1/2 h-3 w-3 rounded-full bg-teal-300 shadow-lg shadow-teal-300" />
          </div>
          <div className="orbit-rev absolute left-1/2 top-1/2 -ml-[18rem] -mt-[18rem] hidden h-[36rem] w-[36rem] rounded-full border border-white/10 sm:block">
            <span className="absolute -top-1.5 left-1/2 h-3 w-3 rounded-full bg-violet-300 shadow-lg shadow-violet-300" />
          </div>
          <div className="orbit absolute left-1/2 top-1/2 -ml-[26rem] -mt-[26rem] hidden h-[52rem] w-[52rem] rounded-full border border-white/5 lg:block">
            <span className="absolute -top-1.5 left-1/2 h-3 w-3 rounded-full bg-indigo-300 shadow-lg shadow-indigo-300" />
          </div>
          {CHIPS.map(([t, pos, vis, delay]) => (
            <span key={t} className={`floaty absolute rounded-2xl border border-white/15 bg-white/10 px-3 py-2 text-xs font-semibold text-white shadow-xl shadow-black/20 backdrop-blur ${pos} ${vis}`} style={{ animationDelay: delay }}>{t}</span>
          ))}
        </div>
        <main className="relative z-20 mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center px-6 py-10 text-center">
          <div className="fade-up relative mb-6" style={d(0)}>
            <span className="absolute inset-0 animate-ping rounded-3xl bg-violet-500/40" />
            <span className="floaty relative grid h-20 w-20 place-items-center rounded-3xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 shadow-2xl shadow-violet-500/50 ring-1 ring-white/30"><Brain className="h-10 w-10" /></span>
          </div>
          <span className="fade-up mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-semibold text-indigo-100 backdrop-blur" style={d(80)}>
            <span className="h-2 w-2 rounded-full bg-emerald-400" /> SMAR GMSSSS · Team 10 · Panchkula & Tricity
          </span>
          <h1 className="fade-up bg-gradient-to-r from-indigo-200 via-violet-200 to-teal-200 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent sm:text-6xl" style={d(160)}>Adaptive AI Exam Prep</h1>
          <p className="fade-up mt-4 text-lg text-indigo-100 sm:text-xl" style={d(240)}>Practice that adapts to you</p>
          <p className="fade-up mt-1 h-7 text-lg font-bold text-teal-300 sm:text-xl" style={d(280)}><span key={wi} className="word inline-block">{WORDS[wi]}</span></p>
          <p className="fade-up mt-2 text-sm text-slate-300" style={d(320)}>CBSE Classes 9–12 · Adaptive practice, homework grading and tutor support</p>
          <button onClick={start} disabled={leaving} className="glow group fade-up mt-8 inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 px-9 py-4 text-lg font-bold text-white transition hover:scale-105 hover:brightness-110 focus:outline-none focus-visible:ring-4 focus-visible:ring-white/60 active:scale-95" style={d(400)}>
            <Sparkles className="h-5 w-5" /> Start Experience <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1" />
          </button>
          <ul className="fade-up mt-8 flex flex-wrap justify-center gap-2 text-xs font-medium text-indigo-100" style={d(480)}>
            {["Adaptive practice", "NCERT voice study", "Homework AI grading", "Mistake analyzer", "Tutor handoff"].map((f) => (
              <li key={f} className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 backdrop-blur"><Check className="h-3.5 w-3.5 text-emerald-400" /> {f}</li>
            ))}
          </ul>
          <p className="fade-up mt-6 text-xs text-slate-400" style={d(560)}>Interactive prototype · no sign-up needed</p>
        </main>
      </div>
    </div>
  );
}

const VOICE_TIPS = ["open practice", "open study", "start reading", "explain this", "open analyzer", "show mistakes", "open plans", "open profile", "give me a hint"];
const TAB_NAME = { practice: "Practice", study: "Study", analyzer: "Analyzer", plans: "Plans and Tutors", profile: "Profile" };
const ttsBusy = { on: false, cancelAt: 0 };
const micState = { on: false, study: false };

function parseCommand(t) {
  if (/\b(pause|stop) (the )?(reading|chapter)\b|^(pause|stop)$/.test(t)) return { type: "study", act: "pause" };
  if (/\b(start|begin|resume|play|continue) (the )?(reading|chapter|listening)\b|\bread (it|this|aloud|the chapter|chapter)\b/.test(t)) return { type: "study", act: "play" };
  if (/\bexplain\b/.test(t)) return { type: "study", act: "explain" };
  if (/\bstop (listening|voice)\b|\bturn off (the )?voice\b/.test(t)) return { type: "stop" };
  if (/\bhints?\b|\bhelp me\b/.test(t)) return { type: "hint" };
  if (/\b(study|ncert|chapters?|notes)\b/.test(t)) return { type: "tab", tab: "study" };
  if (/\b(analy[sz]e[rd]?|analysis|mistakes?)\b/.test(t)) return { type: "tab", tab: "analyzer" };
  if (/\b(practice|practise|quiz|questions?)\b/.test(t)) return { type: "tab", tab: "practice" };
  if (/\b(plans?|tutors?|pricing)\b/.test(t)) return { type: "tab", tab: "plans" };
  if (/\bprofile\b/.test(t)) return { type: "tab", tab: "profile" };
  return null;
}

function useVoice(exec) {
  const SR = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
  const [on, setOn] = useState(false);
  const [status, setStatus] = useState("Voice off");
  const [heard, setHeard] = useState("");
  const [reply, setReply] = useState("");
  const rec = useRef(null);
  const wantOn = useRef(false);
  const speaking = useRef(false);
  const back = useRef(null);
  const execRef = useRef(exec);
  execRef.current = exec;
  useEffect(() => { micState.on = on; }, [on]);

  const say = (text) => {
    setReply(text);
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try {
      const ss = window.speechSynthesis;
      ttsBusy.cancelAt = Date.now();
      ss.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "en-IN";
      const vs = ss.getVoices();
      const v = vs.find((x) => x.lang === "en-IN") || vs.find((x) => x.lang.startsWith("en"));
      if (v) u.voice = v;
      speaking.current = true;
      const free = () => setTimeout(() => { speaking.current = false; }, 350);
      u.onend = free;
      u.onerror = free;
      ss.speak(u);
      setTimeout(() => { speaking.current = false; }, 7000);
    } catch (err) {
      speaking.current = false;
    }
  };

  const stop = () => {
    wantOn.current = false;
    try { rec.current && rec.current.stop(); } catch (err) {}
    setOn(false);
    setStatus("Voice off");
  };

  const run = (raw, alts) => {
    const norm = (x) => x.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
    const list = alts && alts.length ? alts : [raw];
    const hit = list.map((a) => ({ a, cmd: parseCommand(norm(a)) })).find((x) => x.cmd);
    const said = (hit ? hit.a : raw).trim();
    if (!said) return;
    setHeard(said);
    setStatus(`Heard: ${said.toLowerCase()}`);
    clearTimeout(back.current);
    back.current = setTimeout(() => { if (wantOn.current) setStatus("Listening..."); }, 3200);
    if (!hit) return say("Sorry, I didn't catch that. Try open analyzer, or give me a hint.");
    if (hit.cmd.type === "stop") {
      stop();
      return say("Voice control off");
    }
    const r = execRef.current(hit.cmd);
    if (r) say(r);
  };

  const start = () => {
    const r = new SR();
    r.lang = "en-IN";
    r.continuous = true;
    r.interimResults = true;
    r.maxAlternatives = 3;
    r.onstart = () => setStatus("Listening...");
    r.onresult = (e) => {
      if (speaking.current) return;
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (ttsBusy.on && (!res.isFinal || !/^(pause|stop)( reading)?$/.test(res[0].transcript.toLowerCase().replace(/[^a-z\s]/g, "").trim()))) continue;
        if (res.isFinal) run(res[0].transcript, Array.from(res).map((a) => a.transcript));
        else setStatus(`Hearing: ${res[0].transcript.trim().toLowerCase()}`);
      }
    };
    r.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        stop();
        setStatus("Microphone blocked. Allow mic access and try again.");
      } else if (e.error === "network") {
        stop();
        setStatus("Speech service unreachable. Check your internet.");
      } else if (e.error === "audio-capture") {
        stop();
        setStatus("No microphone found.");
      }
    };
    r.onend = () => {
      if (wantOn.current) {
        try { r.start(); } catch (err) {}
      }
    };
    rec.current = r;
    try { r.start(); } catch (err) {}
  };

  const toggle = () => {
    if (micState.study && !wantOn.current) {
      setStatus("Stop the answer recorder in Study first.");
      return;
    }
    if (!SR) {
      setStatus("Speech recognition isn't supported in this browser. Use Chrome or Edge, or type a command.");
      return;
    }
    if (wantOn.current) return stop();
    wantOn.current = true;
    setOn(true);
    setStatus("Starting mic...");
    start();
  };

  useEffect(() => () => {
    wantOn.current = false;
    clearTimeout(back.current);
    try { rec.current && rec.current.abort(); } catch (err) {}
    try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (err) {}
  }, []);

  return { supported: !!SR, on, status, heard, reply, toggle, run, say };
}

function VoiceCard({ voice, open, onClose }) {
  const [txt, setTxt] = useState("");
  if (!open && !voice.on) return null;
  const tone = voice.status.startsWith("Heard") ? "bg-emerald-100 text-emerald-700" : voice.on ? "bg-rose-100 text-rose-700" : "bg-slate-100 text-slate-600";
  const pill = (
    <span aria-live="polite" className={`inline-flex max-w-full items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold ${tone}`}>
      {voice.on && (
        <span className="relative flex h-2.5 w-2.5 shrink-0">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-rose-500" />
        </span>
      )}
      <span className="min-w-0 break-words">{voice.status}</span>
    </span>
  );
  if (!open) return <div className="pop pointer-events-auto max-w-full rounded-full shadow-xl">{pill}</div>;
  return (
    <div className="pop pointer-events-auto w-72 max-w-full rounded-2xl border border-white bg-white/90 p-3 shadow-2xl shadow-indigo-300/50 backdrop-blur">
      <div className="mb-2 flex items-center justify-between">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Voice control · en-IN</p>
        <button onClick={onClose} aria-label="Close voice panel" className="rounded-full p-1 text-slate-400 hover:bg-slate-100"><X className="h-4 w-4" /></button>
      </div>
      {pill}
      {voice.reply && <p className="mt-2 flex gap-2 text-sm text-slate-600"><Volume2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" /> <span>{voice.reply}</span></p>}
      <p className="mt-3 text-[11px] font-semibold uppercase tracking-wide text-slate-400">Try saying</p>
      <ul className="mt-1.5 flex flex-wrap gap-1.5 text-xs">
        {VOICE_TIPS.map((c) => (
          <li key={c}><button onClick={() => voice.run(c)} className="rounded-full bg-indigo-50 px-2.5 py-1 font-medium text-indigo-700 transition hover:bg-indigo-100 active:scale-95">“{c}”</button></li>
        ))}
      </ul>
      <form onSubmit={(e) => { e.preventDefault(); if (txt.trim()) voice.run(txt); setTxt(""); }} className="mt-3 flex gap-2">
        <input value={txt} onChange={(e) => setTxt(e.target.value)} aria-label="Type a voice command" placeholder="Or type a command..." className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200" />
        <button type="submit" disabled={!txt.trim()} className={`${ghost} px-3`}>Go</button>
      </form>
    </div>
  );
}

const CLASS11 = {
  Physics: ["Units and Measurements", "Motion in a Straight Line", "Motion in a Plane", "Laws of Motion", "Work, Energy and Power", "System of Particles and Rotational Motion", "Gravitation", "Mechanical Properties of Solids", "Mechanical Properties of Fluids", "Thermal Properties of Matter", "Thermodynamics", "Kinetic Theory", "Oscillations", "Waves"],
  Chemistry: ["Some Basic Concepts of Chemistry", "Structure of Atom", "Classification of Elements and Periodicity in Properties", "Chemical Bonding and Molecular Structure", "Chemical Thermodynamics", "Equilibrium", "Redox Reactions", "Organic Chemistry: Some Basic Principles and Techniques", "Hydrocarbons"],
  Biology: ["The Living World", "Biological Classification", "Plant Kingdom", "Animal Kingdom", "Morphology of Flowering Plants", "Anatomy of Flowering Plants", "Structural Organisation in Animals", "Cell: The Unit of Life", "Biomolecules", "Cell Cycle and Cell Division", "Photosynthesis in Higher Plants", "Respiration in Plants", "Plant Growth and Development", "Breathing and Exchange of Gases", "Body Fluids and Circulation", "Excretory Products and their Elimination", "Locomotion and Movement", "Neural Control and Coordination", "Chemical Coordination and Integration"],
  Mathematics: ["Sets", "Relations and Functions", "Trigonometric Functions", "Complex Numbers and Quadratic Equations", "Linear Inequalities", "Permutations and Combinations", "Binomial Theorem", "Sequences and Series", "Straight Lines", "Conic Sections", "Introduction to Three Dimensional Geometry", "Limits and Derivatives", "Statistics", "Probability"],
};

const STUDY_SAMPLES = [
  {
    subject: "Physics", chapter: "Laws of Motion",
    text: `4.1 Introduction
Everything around us is either at rest or in motion. The study of why objects start moving, stop moving or change their motion is called dynamics. A force is a push or a pull that can change the state of motion of an object.

4.2 Newton's First Law
An object stays at rest, or keeps moving in a straight line at constant speed, unless an unbalanced external force acts on it. This tendency of an object to resist a change in its state of motion is called inertia. A heavier object has more inertia than a lighter one. This is why passengers lurch forward when a moving bus stops suddenly.

4.3 Newton's Second Law
The rate of change of momentum of an object is directly proportional to the net force acting on it. For an object of constant mass this is written as F = ma, where F is the net force in newtons, m is the mass in kilograms and a is the acceleration in metres per second squared. One newton is the force that gives a mass of 1 kg an acceleration of 1 m/s².

4.4 Newton's Third Law
To every action there is an equal and opposite reaction. The two forces act on different objects, so they never cancel each other. When a rocket pushes hot gases backward, the gases push the rocket forward.

4.5 Momentum and Impulse
Momentum is the product of mass and velocity, written p = mv. Impulse is the product of force and the time for which it acts, and it equals the change in momentum. A cricketer pulls the hands back while catching a fast ball to increase the time of contact and reduce the force on the hands.`,
  },
  {
    subject: "Chemistry", chapter: "Some Basic Concepts of Chemistry",
    text: `1.1 Atoms and Molecules
Matter is anything that has mass and occupies space. An atom is the smallest particle of an element that takes part in a chemical reaction. A molecule is formed when two or more atoms are joined together by chemical bonds.

1.2 Law of Conservation of Mass
Matter can neither be created nor destroyed in a chemical reaction. The total mass of the reactants is therefore equal to the total mass of the products. This law is the reason chemical equations must be balanced.

1.3 The Mole Concept
The mole is the amount of a substance that contains 6.022 × 10²³ elementary entities. This number is called Avogadro's number. The molar mass of a substance is the mass of one mole of it in grams. The number of moles is given by n = m / M, where m is the given mass and M is the molar mass.

1.4 Stoichiometry
In a balanced chemical equation the coefficients give the ratio of moles, not the ratio of masses. For 2H₂ + O₂ → 2H₂O, two moles of hydrogen react with one mole of oxygen to give two moles of water. The limiting reagent is the reactant that is used up first and decides how much product can form.

1.5 Concentration of Solutions
Molarity is the number of moles of solute present in one litre of solution. It is written as M = n / V, where n is the number of moles of solute and V is the volume of the solution in litres.`,
  },
  {
    subject: "Biology", chapter: "Cell Cycle and Cell Division",
    text: `10.1 The Cell Cycle
The cell cycle is the sequence of events by which a cell duplicates its genome and divides into two daughter cells. It has two main phases, interphase and the M phase. Interphase is the long preparation period between two divisions.

10.2 Interphase
Interphase has three stages. In the G1 phase the cell grows and carries out normal metabolism. In the S phase the DNA is replicated, so the amount of DNA doubles. In the G2 phase the cell makes proteins and prepares for division.

10.3 Mitosis
Mitosis is the division in which one cell forms two identical daughter cells with the same number of chromosomes. It has four stages called prophase, metaphase, anaphase and telophase. In metaphase the chromosomes line up at the equator of the cell. In anaphase the sister chromatids separate and move to opposite poles.

10.4 Cytokinesis
Cytokinesis is the division of the cytoplasm that follows mitosis. In animal cells a furrow pinches the cell into two. In plant cells a new cell plate forms between the two nuclei.

10.5 Meiosis
Meiosis is the special division that produces four haploid cells from one diploid cell through two successive divisions. Crossing over in prophase I exchanges segments between homologous chromosomes and creates genetic variation.`,
  },
  {
    subject: "Mathematics", chapter: "Sets",
    text: `1.1 What is a Set
A set is a well-defined collection of objects. The objects in a set are called its elements. For example, the vowels of the English alphabet form a set with five elements.

1.2 Subsets
A set A is called a subset of a set B if every element of A is also an element of B. The empty set has no elements and is a subset of every set.

1.3 Union and Intersection
The union of two sets A and B is the set of all elements that belong to A or to B or to both. It is written A ∪ B. The intersection of A and B is the set of elements common to both, written A ∩ B.

1.4 Counting with Sets
The number of elements in a finite set A is written n(A). For two finite sets, n(A ∪ B) = n(A) + n(B) − n(A ∩ B). This formula is used to avoid counting the common elements twice.

1.5 Complement of a Set
The complement of a set A is the set of all elements of the universal set that are not in A. It is written A'.`,
  },
];

const STOPW = new Set("a an the of in on at to is are was were be been being it its this that these those and or but for with as by from which who whom into than then so such can may also not no only each any all more most one two when where how what why their there they them we you your our his her he she if will would should could has have had do does did both between during about over under up down out per called written given form formed forms used using known due make makes made take takes taking moving change changes acts act show shows number amount way ways like many much other another same different important".split(" "));
const DEF = /\b(is|are) (called|known as|defined as)\b|\brefers? to\b|\bmeans\b|\bis the (amount|product|ratio|number|force|rate|tendency|smallest|division|sequence|set|special)\b/i;
const FORMULA = /\b[A-Za-z][A-Za-z0-9]{0,3}(?:\([^)]{1,12}\))?\s*=\s*[^,;.]{1,40}/g;
const ttsStopWords = (t) => (t.toLowerCase().match(/[a-z][a-z-]{2,}/g) || []).filter((w) => !STOPW.has(w));
const splitSentences = (t) => t.split(/(?<=[.!?])\s+(?=[A-Z0-9(])/).map((x) => x.trim()).filter(Boolean);
const shorten = (s) => (s.length > 230 ? s.slice(0, 230).replace(/[,;:\s][^,;:\s]*$/, "") + "..." : s);

function speakable(t, lang) {
  if (lang && lang.startsWith("hi")) return speakableHi(t);
  return t
    .replace(/[₀-₉]/g, (c) => ` ${"₀₁₂₃₄₅₆₇₈₉".indexOf(c)} `)
    .replace(/(\w)\/s²/g, "$1 per second squared")
    .replace(/\bm\/s\b/g, "metres per second")
    .replace(/\bkg\b/g, "kilograms")
    .replace(/²/g, " squared").replace(/³/g, " cubed")
    .replace(/10\s*\^?\s*(\d+)/g, "10 to the power $1")
    .replace(/=/g, " equals ").replace(/\+/g, " plus ").replace(/−/g, " minus ").replace(/×/g, " times ").replace(/÷/g, " divided by ")
    .replace(/→/g, " gives ").replace(/Δ/g, " delta ").replace(/∪/g, " union ").replace(/∩/g, " intersection ")
    .replace(/°C/g, " degrees Celsius").replace(/\bFig\b/g, "Figure").replace(/\s+/g, " ").trim();
}

function cleanText(raw) {
  return raw
    .replace(/\r/g, "").replace(/\u00ad/g, "").replace(/ﬁ/g, "fi").replace(/ﬂ/g, "fl").replace(/ﬀ/g, "ff").replace(/ﬃ/g, "ffi").replace(/ﬄ/g, "ffl")
    .replace(/(\w)-\n(\w)/g, "$1$2").replace(/Reprint\s*\d{4}\s*-\s*\d{2,4}/gi, "")
    .replace(/\be\.g\./gi, "for example").replace(/\bi\.e\./gi, "that is").replace(/\bFig\.\s*/g, "Fig ").replace(/[ \t]+/g, " ");
}

const HEAD = /^(\d{1,2}(\.\d{1,2})+\.?\s+[A-Z].{2,70}|#{1,3}\s+.+)$/;

function toSections(raw) {
  let lines = cleanText(raw).split("\n").map((l) => l.trim());
  const ex = lines.findIndex((l) => /^exercises?$/i.test(l));
  if (ex > 3) lines = lines.slice(0, ex);
  const out = [];
  let title = "", buf = [];
  const push = (text) => {
    const sents = splitSentences(text);
    let cur = [];
    const flushChunk = () => {
      if (!cur.length) return;
      out.push({ id: out.length, title, sentences: cur });
      title = "";
      cur = [];
    };
    sents.forEach((s) => {
      if (cur.join(" ").length + s.length > 450) flushChunk();
      cur.push(s);
    });
    flushChunk();
  };
  const flush = () => {
    const text = buf.join(" ").replace(/\s+/g, " ").trim();
    buf = [];
    if (text.length > 20) push(text);
  };
  lines.forEach((l) => {
    if (!l) return flush();
    if (/^\d{1,3}$/.test(l)) return;
    if (HEAD.test(l)) {
      flush();
      title = l.replace(/^#+\s*/, "");
      return;
    }
    buf.push(l);
  });
  flush();
  return out.map((s) => ({ ...s, text: s.sentences.join(" ") }));
}

function explainSection(sec) {
  const freq = {};
  ttsStopWords(sec.text).forEach((w) => { freq[w] = (freq[w] || 0) + 1; });
  const score = (s, i) => ttsStopWords(s).reduce((a, w) => a + (freq[w] || 0), 0) / Math.sqrt(s.length) + (i === 0 ? 0.6 : 0) + (DEF.test(s) ? 1.5 : 0);
  const ranked = sec.sentences.map((s, i) => ({ s, v: s.length > 20 ? score(s, i) : -1 })).sort((a, b) => b.v - a.v);
  const best = ranked[0] ? ranked[0].s : sec.text;
  const def = sec.sentences.find((s) => DEF.test(s) && s !== best);
  const formulas = [...new Set((sec.text.match(FORMULA) || []).map((f) => f.trim()))].slice(0, 2);
  const terms = Object.entries(freq).filter(([w, n]) => n >= 2 && w.length > 3).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([w]) => w);
  const out = [{ label: "In simple words", text: `In simple words: ${shorten(best)}` }];
  if (def) out.push({ label: "Remember", text: `Remember this: ${shorten(def)}` });
  if (formulas.length) out.push({ label: "Formula", text: `Formula to remember: ${formulas.join(", and ")}.` });
  if (terms.length) out.push({ label: "Key terms", text: `Key terms: ${terms.length > 1 ? terms.slice(0, -1).join(", ") + " and " + terms[terms.length - 1] : terms[0]}.` });
  out.push({ label: "Quick check", text: `Quick check: can you explain ${terms[0] || (sec.title ? sec.title.replace(/^[\d.\s]+/, "") : "this idea")} in your own words?` });
  return out;
}

function overviewOf(secs) {
  const all = secs.map((s) => s.text).join(" ");
  const freq = {};
  ttsStopWords(all).forEach((w) => { freq[w] = (freq[w] || 0) + 1; });
  return {
    words: all.split(/\s+/).length,
    terms: Object.entries(freq).filter(([w, n]) => n >= 2 && w.length > 4).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([w]) => w),
    formulas: [...new Set((all.match(FORMULA) || []).map((f) => f.trim()))].slice(0, 4),
    freq,
  };
}

const GLOSS_BY = {
  Physics: [["force", "बल"], ["motion", "गति"], ["rest", "विराम"], ["inertia", "जड़त्व"], ["momentum", "संवेग"], ["impulse", "आवेग"], ["acceleration", "त्वरण"], ["velocity", "वेग"], ["speed", "चाल"], ["mass", "द्रव्यमान"], ["weight", "भार"], ["friction", "घर्षण"], ["energy", "ऊर्जा"], ["work", "कार्य"], ["power", "शक्ति"], ["gravitation", "गुरुत्वाकर्षण"], ["gravity", "गुरुत्व"], ["pressure", "दाब"], ["density", "घनत्व"], ["temperature", "तापमान"], ["heat", "ऊष्मा"], ["wave", "तरंग"], ["oscillation", "दोलन"], ["frequency", "आवृत्ति"], ["displacement", "विस्थापन"], ["distance", "दूरी"], ["dynamics", "गतिकी"]],
  Chemistry: [["atom", "परमाणु"], ["molecule", "अणु"], ["mole", "मोल"], ["element", "तत्व"], ["compound", "यौगिक"], ["mixture", "मिश्रण"], ["reaction", "अभिक्रिया"], ["reactant", "अभिकारक"], ["product", "उत्पाद"], ["solution", "विलयन"], ["solute", "विलेय"], ["solvent", "विलायक"], ["molarity", "मोलरता"], ["concentration", "सांद्रता"], ["equilibrium", "साम्यावस्था"], ["acid", "अम्ल"], ["base", "क्षारक"], ["salt", "लवण"], ["oxidation", "ऑक्सीकरण"], ["reduction", "अपचयन"], ["bond", "आबंध"], ["electron", "इलेक्ट्रॉन"], ["proton", "प्रोटॉन"], ["neutron", "न्यूट्रॉन"], ["nucleus", "नाभिक"]],
  Biology: [["cell", "कोशिका"], ["mitosis", "समसूत्री विभाजन"], ["meiosis", "अर्धसूत्री विभाजन"], ["chromosome", "गुणसूत्र"], ["chromatid", "क्रोमैटिड"], ["genome", "जीनोम"], ["interphase", "अंतरावस्था"], ["cytokinesis", "कोशिकाद्रव्य विभाजन"], ["cytoplasm", "कोशिकाद्रव्य"], ["tissue", "ऊतक"], ["enzyme", "एंजाइम"], ["protein", "प्रोटीन"], ["photosynthesis", "प्रकाश संश्लेषण"], ["respiration", "श्वसन"], ["diploid", "द्विगुणित"], ["haploid", "अगुणित"], ["nucleus", "केंद्रक"]],
  Mathematics: [["set", "समुच्चय"], ["subset", "उपसमुच्चय"], ["union", "संघ"], ["intersection", "प्रतिच्छेदन"], ["complement", "पूरक"], ["element", "अवयव"], ["function", "फलन"], ["equation", "समीकरण"], ["probability", "प्रायिकता"], ["statistics", "सांख्यिकी"], ["derivative", "अवकलज"], ["limit", "सीमा"], ["ratio", "अनुपात"], ["coefficient", "गुणांक"], ["formula", "सूत्र"]],
};
const GENERIC_GLOSS = [["object", "वस्तु"], ["state", "अवस्था"], ["resist", "विरोध"], ["change", "बदलाव"], ["change", "परिवर्तन"], ["tendency", "प्रवृत्ति"], ["unbalanced", "असंतुलित"], ["external", "बाहरी"], ["straight", "सीधी"], ["constant", "स्थिर"], ["opposite", "विपरीत"], ["product", "गुणनफल"], ["proportional", "अनुपाती"], ["amount", "मात्रा"], ["smallest", "सबसे छोटा"], ["particle", "कण"], ["collection", "संग्रह"], ["daughter", "संतति"], ["identical", "समान"], ["divide", "विभाजन"]];
const ALL_GLOSS = [...Object.values(GLOSS_BY).flat(), ...GENERIC_GLOSS];

const HI_SAMPLE = {
  "4.1 Introduction": "हमारे आसपास की हर चीज़ या तो विराम में होती है या गति में। वस्तुएँ क्यों चलना शुरू करती हैं, रुकती हैं या अपनी गति बदलती हैं, इसका अध्ययन गतिकी कहलाता है। बल एक धक्का या खिंचाव है जो किसी वस्तु की गति की अवस्था बदल सकता है।",
  "4.2 Newton's First Law": "न्यूटन का पहला नियम कहता है कि कोई वस्तु तब तक विराम में रहती है या सीधी रेखा में एक समान चाल से चलती रहती है, जब तक उस पर कोई असंतुलित बाहरी बल न लगे। वस्तु के अपनी गति की अवस्था में बदलाव का विरोध करने के इस गुण को जड़त्व कहते हैं। भारी वस्तु में जड़त्व अधिक होता है। इसीलिए अचानक बस रुकने पर यात्री आगे की ओर झुक जाते हैं।",
  "4.3 Newton's Second Law": "न्यूटन का दूसरा नियम बताता है कि बल जितना ज़्यादा होगा, संवेग में बदलाव उतनी ही तेज़ी से होगा। स्थिर द्रव्यमान के लिए इसे F बराबर m गुणा a लिखते हैं, जहाँ F बल है, m द्रव्यमान है और a त्वरण है। एक न्यूटन वह बल है जो 1 किलोग्राम द्रव्यमान में 1 मीटर प्रति सेकंड वर्ग का त्वरण पैदा करे।",
  "4.4 Newton's Third Law": "न्यूटन का तीसरा नियम है कि हर क्रिया की बराबर और विपरीत प्रतिक्रिया होती है। ये दोनों बल अलग-अलग वस्तुओं पर लगते हैं, इसलिए एक-दूसरे को कभी समाप्त नहीं करते। रॉकेट गर्म गैसों को पीछे धकेलता है, तो गैसें रॉकेट को आगे धकेलती हैं।",
  "4.5 Momentum and Impulse": "संवेग द्रव्यमान और वेग का गुणनफल है, यानी p बराबर m गुणा v। आवेग बल और उसके लगने के समय का गुणनफल है, और यह संवेग में बदलाव के बराबर होता है। तेज़ गेंद पकड़ते समय क्रिकेट खिलाड़ी हाथ पीछे खींचता है, ताकि संपर्क का समय बढ़े और हाथों पर लगने वाला बल कम हो।",
  "1.1 Atoms and Molecules": "द्रव्य वह है जिसमें द्रव्यमान होता है और जो स्थान घेरता है। परमाणु किसी तत्व का सबसे छोटा कण है जो रासायनिक अभिक्रिया में भाग लेता है। दो या अधिक परमाणु रासायनिक आबंधों से जुड़ते हैं तो अणु बनता है।",
  "1.2 Law of Conservation of Mass": "रासायनिक अभिक्रिया में द्रव्य न तो बनाया जा सकता है और न नष्ट किया जा सकता है। इसलिए अभिकारकों का कुल द्रव्यमान उत्पादों के कुल द्रव्यमान के बराबर होता है। इसी कारण रासायनिक समीकरण संतुलित करने पड़ते हैं।",
  "1.3 The Mole Concept": "एक मोल किसी पदार्थ की वह मात्रा है जिसमें 6.022 गुणा 10 की घात 23 कण होते हैं। इस संख्या को आवोगाद्रो संख्या कहते हैं। मोलर द्रव्यमान एक मोल पदार्थ का ग्राम में द्रव्यमान है। मोलों की संख्या n बराबर m भाग M से निकलती है।",
  "1.4 Stoichiometry": "संतुलित समीकरण के गुणांक मोलों का अनुपात बताते हैं, द्रव्यमान का नहीं। जैसे दो मोल हाइड्रोजन एक मोल ऑक्सीजन से क्रिया करके दो मोल पानी बनाती है। जो अभिकारक सबसे पहले खत्म हो जाता है, उसे सीमांत अभिकर्मक कहते हैं। वही तय करता है कि कितना उत्पाद बनेगा।",
  "1.5 Concentration of Solutions": "मोलरता एक लीटर विलयन में घुले विलेय के मोलों की संख्या है। इसे M बराबर n भाग V लिखते हैं, जहाँ n विलेय के मोल हैं और V लीटर में विलयन का आयतन है।",
  "10.1 The Cell Cycle": "कोशिका चक्र उन घटनाओं का क्रम है जिसमें कोशिका अपना जीनोम दोगुना करके दो संतति कोशिकाओं में बँटती है। इसकी दो मुख्य अवस्थाएँ हैं, अंतरावस्था और M अवस्था। अंतरावस्था दो विभाजनों के बीच की लंबी तैयारी की अवधि है।",
  "10.2 Interphase": "अंतरावस्था के तीन चरण हैं। G1 में कोशिका बढ़ती है और सामान्य उपापचय करती है। S चरण में DNA का द्विगुणन होता है, इसलिए DNA की मात्रा दोगुनी हो जाती है। G2 में कोशिका प्रोटीन बनाकर विभाजन की तैयारी करती है।",
  "10.3 Mitosis": "समसूत्री विभाजन में एक कोशिका से दो समान संतति कोशिकाएँ बनती हैं, जिनमें गुणसूत्रों की संख्या वही रहती है। इसके चार चरण हैं: प्रोफ़ेज़, मेटाफ़ेज़, एनाफ़ेज़ और टीलोफ़ेज़। मेटाफ़ेज़ में गुणसूत्र कोशिका के मध्य भाग में पंक्तिबद्ध होते हैं। एनाफ़ेज़ में सिस्टर क्रोमैटिड अलग होकर विपरीत ध्रुवों की ओर जाते हैं।",
  "10.4 Cytokinesis": "कोशिकाद्रव्य विभाजन में समसूत्री विभाजन के बाद कोशिकाद्रव्य बँटता है। जंतु कोशिका में एक खाँच कोशिका को दो भागों में बाँट देती है। पादप कोशिका में दोनों केंद्रकों के बीच नई कोशिका पट्टिका बनती है।",
  "10.5 Meiosis": "अर्धसूत्री विभाजन में एक द्विगुणित कोशिका दो क्रमिक विभाजनों से चार अगुणित कोशिकाएँ बनाती है। प्रोफ़ेज़ I में क्रॉसिंग ओवर होता है, जिसमें समजात गुणसूत्र अपने खंडों की अदला-बदली करते हैं और आनुवंशिक विविधता पैदा होती है।",
  "1.1 What is a Set": "समुच्चय वस्तुओं का सुपरिभाषित संग्रह है। समुच्चय की वस्तुओं को उसके अवयव कहते हैं। उदाहरण के लिए, अंग्रेज़ी वर्णमाला के स्वर पाँच अवयवों वाला एक समुच्चय बनाते हैं।",
  "1.2 Subsets": "यदि समुच्चय A का हर अवयव समुच्चय B में भी हो, तो A को B का उपसमुच्चय कहते हैं। रिक्त समुच्चय में कोई अवयव नहीं होता और वह हर समुच्चय का उपसमुच्चय होता है।",
  "1.3 Union and Intersection": "दो समुच्चयों A और B का संघ उन सभी अवयवों का समुच्चय है जो A में हों या B में हों या दोनों में हों। इसे A संघ B लिखते हैं। प्रतिच्छेदन उन अवयवों का समुच्चय है जो दोनों में उभयनिष्ठ हों। इसे A प्रतिच्छेदन B लिखते हैं।",
  "1.4 Counting with Sets": "परिमित समुच्चय A के अवयवों की संख्या n(A) लिखी जाती है। दो परिमित समुच्चयों के लिए A और B के संघ के अवयवों की संख्या, n(A) जोड़ n(B) घटा उभयनिष्ठ अवयवों की संख्या होती है। इस सूत्र से उभयनिष्ठ अवयव दो बार गिनने से बच जाते हैं।",
  "1.5 Complement of a Set": "समुच्चय A का पूरक सार्वत्रिक समुच्चय के उन सभी अवयवों का समुच्चय है जो A में नहीं हैं। इसे A प्राइम लिखते हैं।",
};

const speakableHi = (t) =>
  t.replace(/[₀-₉]/g, (c) => ` ${"₀₁₂₃₄₅₆₇₈₉".indexOf(c)} `).replace(/=/g, " बराबर ").replace(/×/g, " गुणा ").replace(/\+/g, " जोड़ ").replace(/−/g, " घटा ").replace(/÷/g, " भाग ").replace(/→/g, " से बनता है ").replace(/∪/g, " संघ ").replace(/∩/g, " प्रतिच्छेदन ").replace(/\s+/g, " ").trim();

function explainHi(sec, subject) {
  const g = GLOSS_BY[subject] || [];
  const found = g.filter(([en]) => new RegExp(`\\b${en}s?\\b`, "i").test(sec.text)).slice(0, 4);
  const out = [];
  const main = HI_SAMPLE[(sec.title || "").trim()];
  if (main) main.split("।").map((x) => x.trim()).filter(Boolean).forEach((x, i) => out.push({ label: i === 0 ? "सरल शब्दों में" : "", text: x + "।" }));
  else {
    const fm = [...new Set((sec.text.match(FORMULA) || []).map((f) => f.trim()))].slice(0, 2);
    if (fm.length) out.push({ label: "सूत्र", text: `याद रखने योग्य सूत्र: ${fm.join(", और ")}।` });
  }
  if (found.length) out.push({ label: "मुख्य शब्द", text: `मुख्य शब्द: ${found.map(([en, hi]) => `${hi} (${en})`).join(", ")}।` });
  out.push({ label: "जाँचिए", text: `जाँचिए: क्या आप ${found[0] ? found[0][1] : "इस विचार"} को अपने शब्दों में समझा सकते हैं?` });
  return out;
}

const stem = (w) => (w.length > 4 ? w.replace(/(ing|ed|es|s)$/, "") : w);
const ANTI = [["increase", "decrease"], ["heavier", "lighter"], ["equal", "unequal"], ["reactants", "products"], ["positive", "negative"], ["inside", "outside"], ["faster", "slower"], ["haploid", "diploid"], ["union", "intersection"], ["subset", "superset"], ["mitosis", "meiosis"], ["addition", "subtraction"], ["acid", "base"], ["oxidation", "reduction"], ["maximum", "minimum"], ["synthesis", "breakdown"]];
const toks = (t) => t.toLowerCase().match(/[a-z]+/g) || [];

function judge(answer, term, ref, freq) {
  let a = answer.toLowerCase();
  ALL_GLOSS.forEach(([en, hi]) => { if (answer.includes(hi)) a += " " + en; });
  const aw = new Set(toks(a).map(stem));
  const has = (w) => { const sw = stem(w); return aw.has(sw) || (sw.length >= 5 && [...aw].some((x) => x.startsWith(sw.slice(0, 5)))); };
  const t = term.toLowerCase();
  const words = [...new Set(ttsStopWords(ref).filter((w) => w.length > 2 && !t.includes(w)))];
  const key = words.sort((x, y) => (freq[y] || 0) - (freq[x] || 0) || y.length - x.length).slice(0, 5);
  const got = key.filter(has);
  const missing = key.filter((w) => !has(w));
  const rw = new Set(toks(ref).map(stem));
  const mism = [];
  ANTI.forEach(([x, y]) => [[x, y], [y, x]].forEach(([p, q]) => {
    if (rw.has(stem(p)) && !rw.has(stem(q)) && aw.has(stem(q)) && !aw.has(stem(p)) && !mism.some((m) => m.said === q)) mism.push({ said: q, should: p });
  }));
  let pct = key.length ? got.length / key.length : 0;
  if (toks(answer).length < 5 && !/[ऀ-ॿ]/.test(answer)) pct = Math.min(pct, 0.3);
  pct = Math.max(0, pct - 0.15 * mism.length);
  const score = Math.round(pct * 100);
  const f = (ref.match(FORMULA) || [])[0];
  return { score, level: score >= 70 ? "high" : score >= 40 ? "mid" : "low", got, missing, mism, formula: f && !/=/.test(answer) ? f.trim() : null, model: ref, term };
}

const hiWord = (w) => {
  const hit = ALL_GLOSS.find(([en]) => stem(en) === stem(w));
  return hit ? `${hit[1]} (${w})` : w;
};

function feedbackLines(r, lang) {
  const hi = lang === "hi";
  const L = hi ? "hi-IN" : "en-IN";
  const out = [{ lang: L, text: hi ? (r.level === "high" ? "बहुत बढ़िया! आपका उत्तर काफ़ी सही है।" : r.level === "mid" ? "अच्छी शुरुआत! कुछ बातें और जोड़ें।" : "थोड़ा और अभ्यास चाहिए। नीचे सही परिभाषा देखें।") : (r.level === "high" ? "Great job! Your explanation is mostly right." : r.level === "mid" ? "Good start. Let's add a few missing points." : "Needs more practice. Have a look at the correct definition below.") }];
  if (r.got.length) out.push({ lang: L, text: hi ? `आपने ये बातें सही बताईं: ${r.got.map(hiWord).join(", ")}।` : `You covered: ${r.got.join(", ")}.` });
  if (r.missing.length) out.push({ lang: L, text: hi ? `ये बातें छूट गईं: ${r.missing.map(hiWord).join(", ")}।` : `You missed: ${r.missing.join(", ")}.` });
  r.mism.forEach((m) => out.push({ lang: L, text: hi ? `ध्यान दें: आपने ${m.said} कहा, लेकिन सही शब्द ${m.should} है।` : `Check this: you said ${m.said}, but the text says ${m.should}.` }));
  if (r.formula) out.push({ lang: L, text: hi ? `सूत्र भी याद रखें: ${r.formula}।` : `Also remember the formula: ${r.formula}.` });
  out.push({ lang: L, text: hi ? "सही परिभाषा, अंग्रेज़ी पाठ से:" : "Correct definition:" });
  out.push({ lang: "en-IN", text: r.model, model: true });
  return out;
}

function extractTargets(secs, info) {
  const sents = secs.flatMap((x) => x.sentences);
  const out = [];
  const add = (term, ref) => {
    if (ref && !out.some((o) => o.term.toLowerCase() === term.toLowerCase())) out.push({ term, ref });
  };
  sents.forEach((x) => {
    const m = x.match(/(?:called|known as|defined as)\s+(?:the\s+)?([A-Za-z][A-Za-z' -]{2,28}?)(?=[.,;]|\s+where|\s+and\b|$)/);
    if (m && DEF.test(x)) add(m[1].trim(), x);
  });
  info.terms.forEach((t) => {
    const ref = sents.filter((x) => new RegExp(`\\b${t}`, "i").test(x)).sort((a, b) => (DEF.test(b) ? 1 : 0) - (DEF.test(a) ? 1 : 0))[0];
    add(t, ref);
  });
  return out.slice(0, 10);
}

const markWords = (text, words) => {
  const w = words.map((x) => x.replace(/[^a-z-]/gi, "")).filter(Boolean);
  if (!w.length) return text;
  return text.split(new RegExp(`\\b(${w.join("|")})`, "gi")).map((p, i) => (i % 2 ? <mark key={i} className="rounded bg-amber-100 px-0.5 text-amber-900">{p}</mark> : p));
};

const PDFJS = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/";
async function loadPdfJs() {
  if (window.pdfjsLib) return window.pdfjsLib;
  await new Promise((ok, no) => {
    const s = document.createElement("script");
    s.src = PDFJS + "pdf.min.js";
    s.onload = ok;
    s.onerror = () => no(new Error("load"));
    document.head.appendChild(s);
  });
  window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS + "pdf.worker.min.js";
  return window.pdfjsLib;
}
async function pdfText(file, onPage) {
  const lib = await loadPdfJs();
  const doc = await lib.getDocument({ data: await file.arrayBuffer() }).promise;
  let out = "";
  for (let n = 1; n <= doc.numPages; n++) {
    onPage(n, doc.numPages);
    const tc = await (await doc.getPage(n)).getTextContent();
    out += tc.items.map((it) => it.str + (it.hasEOL ? "\n" : " ")).join("") + " ";
  }
  return out;
}

const MODES = [["read", "Read aloud"], ["explain", "Explain"], ["both", "Read + Explain"]];

function Study({ active, sig, say, onDone, onTeach }) {
  const [subject, setSubject] = useState("Physics");
  const [chapter, setChapter] = useState("Laws of Motion");
  const [src, setSrc] = useState(null);
  const [secs, setSecs] = useState([]);
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const [paste, setPaste] = useState("");
  const [showPaste, setShowPaste] = useState(false);
  const [drag, setDrag] = useState(false);
  const [mode, setMode] = useState("both");
  const [rate, setRate] = useState(1);
  const [allVoices, setAllVoices] = useState([]);
  const [lang, setLang] = useState("en");
  const [hiTr, setHiTr] = useState(null);
  const [tTerm, setTTerm] = useState(null);
  const [custom, setCustom] = useState("");
  const [ans, setAns] = useState("");
  const [fb, setFb] = useState(null);
  const [mic, setMic] = useState(false);
  const [tErr, setTErr] = useState("");
  const micRef = useRef(null);
  const hiRef = useRef(null);
  const [vname, setVname] = useState("");
  const [q, setQ] = useState([]);
  const [qi, setQi] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [shown, setShown] = useState({});
  const tok = useRef(0);
  const rateRef = useRef(1);
  const voiceRef = useRef(null);
  const boxRef = useRef(null);
  const whole = useRef(false);
  const doneFor = useRef("");

  const expsEn = useMemo(() => secs.map(explainSection), [secs]);
  const expsHi = useMemo(() => secs.map((x) => explainHi(x, subject)), [secs, subject]);
  const exps = lang === "hi" ? hiTr || expsHi : expsEn;
  const info = useMemo(() => overviewOf(secs), [secs]);
  const targets = useMemo(() => extractTargets(secs, info), [secs, info]);
  const voices = allVoices.filter((v) => v.lang.toLowerCase().startsWith("en"));
  const hiVoice = allVoices.find((v) => v.lang.toLowerCase().startsWith("hi"));
  hiRef.current = hiVoice;
  const isSampleCh = secs.some((x) => HI_SAMPLE[(x.title || "").trim()]);
  const cur = q[qi];
  const voice = voices.find((v) => v.name === vname) || voices.find((v) => v.lang === "en-IN") || voices[0];
  voiceRef.current = voice;

  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const load = () => setAllVoices(window.speechSynthesis.getVoices());
    load();
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", load);
  }, []);

  useEffect(() => {
    ttsBusy.on = playing;
  }, [playing]);

  useEffect(() => () => {
    tok.current++;
    ttsBusy.on = false;
    micState.study = false;
    try { micRef.current && micRef.current.abort(); } catch (e) {}
    try { window.speechSynthesis.cancel(); } catch (e) {}
  }, []);

  const hasTts = typeof window !== "undefined" && "speechSynthesis" in window;

  const speakAt = (items, i) => {
    if (i >= items.length) {
      setPlaying(false);
      setQ([]);
      setQi(0);
      if (whole.current && doneFor.current !== chapter + "|" + (src ? src.name : "")) {
        doneFor.current = chapter + "|" + (src ? src.name : "");
        onDone(chapter);
      }
      return;
    }
    setQi(i);
    const it = items[i];
    const my = ++tok.current;
    if (!hasTts) return;
    const ss = window.speechSynthesis;
    const l = it.lang || "en-IN";
    const u = new SpeechSynthesisUtterance(speakable(it.text, l));
    u.lang = l;
    const vv = l.startsWith("hi") ? hiRef.current : voiceRef.current;
    if (vv) u.voice = vv;
    u.rate = rateRef.current;
    u.onend = () => {
      if (tok.current !== my) return;
      if (Date.now() - ttsBusy.cancelAt < 400) return setPlaying(false);
      speakAt(items, i + 1);
    };
    u.onerror = () => {
      if (tok.current === my) setPlaying(false);
    };
    ss.cancel();
    ss.speak(u);
  };

  const stopSpeech = () => {
    tok.current++;
    try { window.speechSynthesis.cancel(); } catch (e) {}
    setPlaying(false);
  };

  const buildQueue = (from, m, to) => {
    const items = [];
    secs.slice(from, to).forEach((s, off) => {
      const si = from + off;
      if (s.title) items.push({ si, kind: "read", k: -1, text: s.title });
      if (m !== "explain") s.sentences.forEach((t, k) => items.push({ si, kind: "read", k, text: t }));
      if (m !== "read") exps[si].forEach((e, k) => items.push({ si, kind: "explain", k, text: e.text, lang: lang === "hi" ? "hi-IN" : "en-IN" }));
    });
    return items;
  };

  const playFrom = (from, m = mode, to, k0) => {
    const items = buildQueue(from, m, to);
    if (!items.length) return;
    whole.current = to === undefined;
    let start = 0;
    if (k0 !== undefined) start = Math.max(0, items.findIndex((x) => x.si === from && x.kind === "read" && x.k === k0));
    setQ(items);
    setPlaying(true);
    speakAt(items, start);
  };

  const toggle = () => {
    if (playing) return stopSpeech();
    if (q.length) {
      setPlaying(true);
      return speakAt(q, qi);
    }
    playFrom(0);
  };

  const skip = (dir) => {
    const si = cur ? cur.si : 0;
    const first = q.findIndex((x) => cur && x.si === cur.si);
    if (dir > 0) return playFrom(Math.min(secs.length - 1, si + 1));
    playFrom(qi > first && first >= 0 ? si : Math.max(0, si - 1));
  };

  const explainOne = (si) => {
    setShown((s) => ({ ...s, [si]: true }));
    playFrom(si, "explain", si + 1);
  };

  const stopMic = () => {
    try { micRef.current && micRef.current.stop(); } catch (e) {}
    setMic(false);
    micState.study = false;
  };

  const startMic = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return setTErr("Speech recognition isn't supported in this browser. Use Chrome or Edge, or type your answer.");
    if (micState.on) return setTErr("Turn off Voice control (the Listening button) first, then try again.");
    stopSpeech();
    setTErr("");
    setFb(null);
    const r = new SR();
    r.lang = lang === "hi" ? "hi-IN" : "en-IN";
    r.continuous = true;
    r.interimResults = true;
    const base = ans.trim();
    r.onresult = (e) => {
      let t = "";
      for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript + " ";
      setAns((base ? base + " " : "") + t.trim());
    };
    r.onerror = (e) => {
      setMic(false);
      micState.study = false;
      if (e.error === "not-allowed" || e.error === "service-not-allowed") setTErr("Microphone blocked. Allow mic access and try again.");
      else if (e.error === "network") setTErr("Speech service unreachable. Check your internet or type your answer.");
    };
    r.onend = () => {
      setMic(false);
      micState.study = false;
    };
    micRef.current = r;
    micState.study = true;
    setMic(true);
    try { r.start(); } catch (e) {}
  };

  const speakFb = (r) => {
    const items = feedbackLines(r, r.lang).map((x, k) => ({ si: -1, kind: "fb", k, text: x.text, lang: x.lang }));
    whole.current = false;
    setQ(items);
    setPlaying(true);
    speakAt(items, 0);
  };

  const pickTerm = (t) => {
    stopMic();
    setTTerm(t);
    setFb(null);
    setAns("");
    setTErr("");
  };

  const check = () => {
    stopMic();
    if (ans.trim().split(/\s+/).length < 3) return setTErr("Please say or type a full sentence (at least 3 words).");
    setTErr("");
    const r = { ...judge(ans, tTerm.term, tTerm.ref, info.freq), lang };
    setFb(r);
    onTeach(r.score);
    speakFb(r);
  };

  const useCustom = (e) => {
    e.preventDefault();
    const t = custom.trim();
    if (!t) return;
    const re = new RegExp(`\\b${t.replace(/[^A-Za-z0-9' -]/g, "")}`, "i");
    const ref = secs.flatMap((x) => x.sentences).filter((x) => re.test(x)).sort((a, b) => (DEF.test(b) ? 1 : 0) - (DEF.test(a) ? 1 : 0))[0];
    if (!ref) return setTErr("I couldn't find that term in this chapter.");
    pickTerm({ term: t, ref });
    setCustom("");
  };

  useEffect(() => {
    setHiTr(null);
    if (lang !== "hi" || !secs.length || isSampleCh || !("Translator" in self)) return;
    let dead = false;
    (async () => {
      try {
        const tr = await self.Translator.create({ sourceLanguage: "en", targetLanguage: "hi" });
        const out = [];
        for (let i = 0; i < secs.length; i++) {
          if (i >= 30) { out.push(expsHi[i]); continue; }
          const parts = [];
          for (const e of expsEn[i]) parts.push({ label: e.label, text: await tr.translate(e.text) });
          if (dead) return;
          out.push(parts);
        }
        if (!dead) setHiTr(out);
      } catch (e) {}
    })();
    return () => { dead = true; };
  }, [lang, secs]);

  const ingest = (text, name, kind) => {
    stopSpeech();
    stopMic();
    setQ([]);
    setQi(0);
    setShown({});
    setFb(null);
    setTTerm(null);
    setAns("");
    doneFor.current = "";
    const s = toSections(text.slice(0, 250000));
    if (s.reduce((a, x) => a + x.text.length, 0) < 80) {
      setSecs([]);
      setSrc(null);
      setErr("We couldn't find readable text. A scanned PDF has no selectable text. Try a text-based PDF or paste the text instead.");
      return;
    }
    setErr("");
    setSecs(s);
    setSrc({ name, kind });
  };

  const onFile = async (f) => {
    if (!f) return;
    setErr("");
    const ext = f.name.split(".").pop().toLowerCase();
    if (f.size > 30 * 1024 * 1024) return setErr("That file is larger than 30 MB. Upload one chapter at a time.");
    try {
      if (ext === "pdf") {
        setBusy("Opening PDF...");
        ingest(await pdfText(f, (n, N) => setBusy(`Reading page ${n} of ${N}...`)), f.name, "PDF");
      } else if (["txt", "md", "text"].includes(ext)) ingest(await f.text(), f.name, "Text");
      else setErr("Please upload a PDF or a .txt file. Photos of pages can't be read yet.");
    } catch (e) {
      setErr(e && e.message === "load" ? "Couldn't load the PDF reader. It needs internet the first time. You can paste the chapter text instead." : "Couldn't read that file. Try another PDF or paste the text.");
    }
    setBusy("");
  };

  const loadSample = (sm) => {
    setSubject(sm.subject);
    setChapter(sm.chapter);
    ingest(sm.text, `Sample notes: ${sm.chapter}`, "Sample");
  };

  useEffect(() => {
    if (!active && playing) stopSpeech();
  }, [active]);

  useEffect(() => {
    if (!sig.id) return;
    if (sig.act === "pause") return stopSpeech();
    if (!secs.length) return say("Please pick a chapter and upload it first, or try a sample.");
    if (sig.act === "explain") return explainOne(cur && playing ? cur.si : 0);
    if (q.length) {
      setPlaying(true);
      speakAt(q, qi);
    } else playFrom(0);
  }, [sig.id]);

  useEffect(() => {
    if (!cur) return;
    if (cur.kind === "explain") setShown((s) => (s[cur.si] ? s : { ...s, [cur.si]: true }));
    const box = boxRef.current;
    const key = cur.kind === "explain" ? `e-${cur.si}-${cur.k}` : cur.k < 0 ? `t-${cur.si}` : `r-${cur.si}-${cur.k}`;
    const el = box && box.querySelector(`[data-k="${key}"]`);
    if (el) box.scrollTo({ top: box.scrollTop + el.getBoundingClientRect().top - box.getBoundingClientRect().top - box.clientHeight / 3, behavior: "smooth" });
  }, [qi, q]);

  const on = (si, kind, k) => playing && cur && cur.si === si && cur.kind === kind && cur.k === k;
  const progress = cur && q.length ? Math.round(((qi + 1) / q.length) * 100) : 0;
  const mins = Math.max(1, Math.round(info.words / (150 * rate)));

  return (
    <div className="space-y-4">
      <div className={`${card} space-y-4`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 font-semibold"><Headphones className="h-4 w-4 text-indigo-600" /> NCERT Study Reader · Class 11</h2>
          <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">Read + explain by voice</span>
        </div>
        <div>
          <p className={cap}>1 · Pick a chapter</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {Object.keys(CLASS11).map((s) => (
              <button key={s} aria-pressed={subject === s} onClick={() => { setSubject(s); setChapter(CLASS11[s][0]); }} className={`rounded-full px-4 py-1.5 text-sm font-semibold transition active:scale-95 ${subject === s ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-indigo-50"}`}>{s}</button>
            ))}
          </div>
          <select value={chapter} onChange={(e) => setChapter(e.target.value)} aria-label="Chapter" className={field}>
            {CLASS11[subject].map((c, i) => <option key={c} value={c}>Chapter {i + 1}: {c}</option>)}
          </select>
        </div>
        <div>
          <p className={cap}>2 · Upload the chapter</p>
          <label
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => { e.preventDefault(); setDrag(false); onFile(e.dataTransfer.files[0]); }}
            className={`mt-2 flex cursor-pointer flex-col items-center gap-1 rounded-2xl border-2 border-dashed p-6 text-center transition ${drag ? "border-indigo-500 bg-indigo-50" : "border-slate-300 bg-slate-50 hover:border-indigo-400 hover:bg-indigo-50"}`}
          >
            <Upload className="h-6 w-6 text-indigo-600" />
            <span className="text-sm font-semibold">Drop the "{chapter}" PDF here, or tap to choose a file</span>
            <span className="text-xs text-slate-500">PDF or .txt · download chapters free from ncert.nic.in</span>
            <input type="file" accept=".pdf,.txt,.md,application/pdf,text/plain" className="hidden" onChange={(e) => { onFile(e.target.files[0]); e.target.value = ""; }} />
          </label>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-slate-500">No file handy? Try sample notes:</span>
            {STUDY_SAMPLES.map((sm) => <button key={sm.chapter} onClick={() => loadSample(sm)} className="rounded-full bg-indigo-50 px-3 py-1 font-semibold text-indigo-700 transition hover:bg-indigo-100 active:scale-95">{sm.chapter}</button>)}
            <button onClick={() => setShowPaste(!showPaste)} className="rounded-full bg-slate-100 px-3 py-1 font-semibold text-slate-600 transition hover:bg-slate-200 active:scale-95">Paste text</button>
          </div>
          {showPaste && (
            <div className="mt-3">
              <textarea value={paste} onChange={(e) => setPaste(e.target.value)} rows={5} aria-label="Paste chapter text" placeholder="Paste the chapter text here..." className={field} />
              <button disabled={paste.trim().length < 40} onClick={() => ingest(paste, "Pasted text", "Text")} className={`${primary} mt-2`}>Use this text</button>
            </div>
          )}
          {busy && <p className="mt-3 flex items-center gap-2 text-sm text-slate-600"><Loader2 className="h-4 w-4 animate-spin" /> {busy}</p>}
          {err && <p className="mt-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{err}</p>}
          <p className="mt-3 text-xs text-slate-500">Sample notes are written for this demo and are not NCERT text. Files are read in your browser and are not uploaded anywhere.</p>
        </div>
      </div>

      {secs.length > 0 && (
        <div className={`${card} space-y-4`}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className={cap}>3 · Listen and learn</p>
              <p className="mt-1 font-semibold">{chapter}</p>
              <p className="text-xs text-slate-500">{src.kind} · {src.name} · {secs.length} sections · about {mins} min {mode === "both" ? "to read and explain" : "to listen"}</p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {info.terms.map((t) => <span key={t} className="rounded-full bg-purple-100 px-2.5 py-1 text-xs font-semibold text-purple-700">{t}</span>)}
            </div>
          </div>
          {info.formulas.length > 0 && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900"><b>Formulas spotted:</b> {info.formulas.join("  ·  ")}</p>}

          <div className="flex gap-1 rounded-2xl bg-white/70 p-1.5 shadow-inner ring-1 ring-slate-200" role="group" aria-label="Listening mode">
            {MODES.map(([id, l]) => (
              <button key={id} aria-pressed={mode === id} onClick={() => { setMode(id); if (playing) stopSpeech(); }} className={`flex-1 rounded-xl py-2 text-xs font-semibold transition sm:text-sm ${mode === id ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md" : "text-slate-500 hover:bg-white"}`}>{l}</button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500">
            <span>Explain in</span>
            {[["en", "English"], ["hi", "हिन्दी"]].map(([id, l]) => (
              <button key={id} aria-pressed={lang === id} onClick={() => { setLang(id); if (playing) stopSpeech(); }} className={`rounded-full px-3.5 py-1 text-sm transition active:scale-95 ${lang === id ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-indigo-50"}`}>{l}</button>
            ))}
            {lang === "hi" && allVoices.length > 0 && !hiVoice && <span className="text-amber-800">No Hindi voice found on this device. The Hindi text still shows; add a Hindi voice in your device's speech settings to hear it.</span>}
          </div>
          {lang === "hi" && !isSampleCh && !hiTr && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">Full Hindi sentences are written for the sample notes. For an uploaded chapter you get Hindi key terms, formulas and a check question. Chrome browsers with on-device translation can also translate the whole explanation.</p>}
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={() => skip(-1)} aria-label="Previous section" className={`${ghost} px-3`}><SkipBack className="h-4 w-4" /></button>
            <button onClick={toggle} className={primary}>{playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />} {playing ? "Pause" : q.length ? "Resume" : "Start listening"}</button>
            <button onClick={() => skip(1)} aria-label="Next section" className={`${ghost} px-3`}><SkipForward className="h-4 w-4" /></button>
            <button onClick={() => { stopSpeech(); setQ([]); setQi(0); }} aria-label="Stop" className={`${ghost} px-3`}><Square className="h-4 w-4" /></button>
            <label className="ml-auto flex items-center gap-2 text-xs font-semibold text-slate-500">
              Speed
              <select value={rate} onChange={(e) => { const v = Number(e.target.value); setRate(v); rateRef.current = v; if (playing) speakAt(q, qi); }} aria-label="Speed" className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm">
                {[0.8, 1, 1.2, 1.5].map((r) => <option key={r} value={r}>{r}x</option>)}
              </select>
            </label>
          </div>
          {voices.length > 1 && (
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              Voice
              <select value={voice ? voice.name : ""} onChange={(e) => setVname(e.target.value)} aria-label="Voice" className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm">
                {voices.map((v) => <option key={v.name} value={v.name}>{v.name} ({v.lang})</option>)}
              </select>
            </label>
          )}
          {!hasTts && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">This browser can't speak text aloud. Try Chrome or Edge.</p>}
          {q.length > 0 && cur && cur.kind !== "fb" && (
            <div>
              <div className="mb-1 flex justify-between text-xs text-slate-500"><span>{cur && cur.kind === "explain" ? "Explaining" : "Reading"} section {cur ? cur.si + 1 : 1} of {secs.length}</span><span>{progress}%</span></div>
              <div className="h-2 rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all" style={{ width: `${progress}%` }} /></div>
            </div>
          )}

          <div ref={boxRef} className="max-h-[28rem] space-y-3 overflow-y-auto rounded-2xl bg-slate-50 p-3">
            {secs.map((s, si) => (
              <article key={s.id} className="rounded-2xl border border-slate-200 bg-white p-4">
                {s.title && <h3 data-k={`t-${si}`} className={`mb-1 rounded px-1 text-sm font-bold ${on(si, "read", -1) ? "bg-amber-100 text-amber-900" : ""}`}>{s.title}</h3>}
                <p className="text-[15px] leading-7">
                  {s.sentences.map((t, k) => (
                    <span key={k} data-k={`r-${si}-${k}`} onClick={() => playFrom(si, mode, undefined, k)} className={`cursor-pointer rounded px-0.5 transition ${on(si, "read", k) ? "bg-amber-100 text-amber-900" : "hover:bg-indigo-50"}`}>{t} </span>
                  ))}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button onClick={() => playFrom(si)} className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 active:scale-95"><Play className="h-3.5 w-3.5" /> Play from here</button>
                  <button onClick={() => explainOne(si)} className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800 transition hover:brightness-95 active:scale-95"><Lightbulb className="h-3.5 w-3.5" /> Explain this</button>
                </div>
                {shown[si] && (
                  <div className="pop mt-3 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900">
                    <p className="mb-1 text-xs font-semibold uppercase tracking-wide">Simple explanation</p>
                    <ul className="space-y-1">
                      {exps[si].map((e, k) => <li key={k} data-k={`e-${si}-${k}`} className={`rounded px-1 transition ${on(si, "explain", k) ? "bg-emerald-100 font-semibold" : ""}`}>{e.text}</li>)}
                    </ul>
                  </div>
                )}
              </article>
            ))}
          </div>
          <p className="text-xs text-slate-500">The English explainer works offline: it picks the main idea, definitions, formulas and key terms from each section. Connect an AI backend for fuller, rewritten explanations in English and Hindi.</p>
        </div>
      )}

      {secs.length > 0 && (
        <div className={`${card} space-y-4`}>
          <div>
            <p className={cap}>4 · Say it in your own words</p>
            <p className="mt-1 text-sm text-slate-600">Pick a term, then speak or type its definition{lang === "hi" ? " (हिन्दी mic is on)" : ""}. We check it against the chapter and correct you.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {targets.map((t) => (
              <button key={t.term} aria-pressed={!!tTerm && tTerm.term === t.term} onClick={() => pickTerm(t)} className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition active:scale-95 ${tTerm && tTerm.term === t.term ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-indigo-50"}`}>{t.term}</button>
            ))}
          </div>
          <form onSubmit={useCustom} className="flex gap-2">
            <input value={custom} onChange={(e) => setCustom(e.target.value)} aria-label="Type any term" placeholder="Or type any term from this chapter" className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200" />
            <button type="submit" disabled={!custom.trim()} className={ghost}>Use</button>
          </form>
          {tTerm && (
            <div className="space-y-3 rounded-2xl bg-slate-50 p-4">
              <p className="font-semibold">Explain “{tTerm.term}” in your own words</p>
              <div className="flex flex-wrap gap-2">
                <button onClick={mic ? stopMic : startMic} className={mic ? "mic-live inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md active:scale-95" : primary}><Mic className="h-4 w-4" /> {mic ? "Stop recording" : "Speak your answer"}</button>
                <button onClick={() => { setAns(""); setFb(null); }} disabled={!ans} className={ghost}>Clear</button>
              </div>
              {mic && <p className="text-sm font-medium text-rose-600">Listening... say your definition, then tap Stop recording.</p>}
              <textarea value={ans} onChange={(e) => setAns(e.target.value)} rows={3} aria-label="Your definition" placeholder="Your spoken words appear here. You can also type or edit them." className={field} />
              {tErr && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{tErr}</p>}
              <button onClick={check} disabled={!ans.trim()} className={primary}><Check className="h-4 w-4" /> Check my answer</button>
            </div>
          )}
          {!tTerm && tErr && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{tErr}</p>}
          {fb && (
            <div className="pop overflow-hidden rounded-2xl border border-slate-200">
              <div className={`flex items-center justify-between gap-2 px-4 py-3 text-white ${fb.level === "high" ? "bg-emerald-600" : fb.level === "mid" ? "bg-amber-700" : "bg-rose-600"}`}>
                <p className="font-semibold">{feedbackLines(fb, fb.lang)[0].text}</p>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-800">{fb.score}%</span>
              </div>
              <div className="space-y-3 p-4 text-sm">
                {fb.got.length > 0 && (
                  <div>
                    <p className={cap}>{fb.lang === "hi" ? "आपने ये बताया" : "You covered"}</p>
                    <div className="mt-1 flex flex-wrap gap-1.5">{fb.got.map((w) => <span key={w} className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700">✓ {fb.lang === "hi" ? hiWord(w) : w}</span>)}</div>
                  </div>
                )}
                {fb.missing.length > 0 && (
                  <div>
                    <p className={cap}>{fb.lang === "hi" ? "ये छूट गया" : "You missed"}</p>
                    <div className="mt-1 flex flex-wrap gap-1.5">{fb.missing.map((w) => <span key={w} className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800">+ {fb.lang === "hi" ? hiWord(w) : w}</span>)}</div>
                  </div>
                )}
                {fb.mism.map((m) => <p key={m.said} className="rounded-xl bg-rose-50 p-3 text-rose-800"><b>{fb.lang === "hi" ? "ध्यान दें:" : "Check this:"}</b> {fb.lang === "hi" ? `आपने ${m.said} कहा, लेकिन सही शब्द ${m.should} है।` : `you said "${m.said}", but the text says "${m.should}".`}</p>)}
                {fb.formula && <p className="rounded-xl bg-amber-50 p-3 text-amber-900"><b>{fb.lang === "hi" ? "सूत्र:" : "Formula:"}</b> {fb.formula}</p>}
                <div>
                  <p className={cap}>{fb.lang === "hi" ? "सही परिभाषा (पाठ से)" : "Correct definition"}</p>
                  <p className="mt-1 rounded-xl bg-emerald-50 p-3 text-emerald-900">{markWords(fb.model, fb.missing)}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => speakFb(fb)} className={ghost}><Volume2 className="h-4 w-4" /> Hear feedback</button>
                  <button onClick={() => { setFb(null); setAns(""); }} className={ghost}><RotateCcw className="h-4 w-4" /> Try again</button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const STEP_LABELS = ["Practice", "Homework", "Analyzer", "Tutor Handoff"];
const TOAST_TONE = { ok: "bg-emerald-600", info: "bg-indigo-600", gold: "bg-gradient-to-r from-amber-400 to-orange-500" };

function Floating({ toast, cur, jump, voice }) {
  const [open, setOpen] = useState(false);
  const [vp, setVp] = useState(false);
  return (
    <div className="pointer-events-none fixed bottom-[5.25rem] right-3 z-40 flex max-w-[85vw] flex-col items-end gap-2 sm:right-6">
      {toast && (
        <div key={toast.id} className={`pop relative rounded-full px-4 py-2 text-sm font-semibold text-white shadow-xl ${TOAST_TONE[toast.tone]}`}>
          {toast.tone === "gold" && <Confetti run />}
          {toast.tone === "gold" ? "⭐ " : ""}{toast.msg}
        </div>
      )}
      <VoiceCard voice={voice} open={vp} onClose={() => setVp(false)} />
      {open && (
        <div className="pop pointer-events-auto w-56 rounded-2xl border border-white bg-white/90 p-2 shadow-2xl shadow-indigo-300/50 backdrop-blur">
          <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">Demo Flow</p>
          {STEP_LABELS.map((l, i) => (
            <button key={l} onClick={() => jump(i)} className={`flex w-full items-center gap-2 rounded-xl px-2 py-1.5 text-left text-sm font-medium transition active:scale-95 ${cur === i ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md" : "text-slate-600 hover:bg-indigo-50"}`}>
              <span className={`grid h-5 w-5 place-items-center rounded-full text-[11px] font-bold ${cur === i ? "bg-white/25" : "bg-slate-100"}`}>{i + 1}</span>
              {l}
            </button>
          ))}
          <button onClick={() => jump((cur + 1) % 4)} className="mt-1 flex w-full items-center justify-center gap-1 rounded-xl bg-emerald-50 px-2 py-1.5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100 active:scale-95">Next step <ArrowRight className="h-3.5 w-3.5" /></button>
        </div>
      )}
      <div className="pointer-events-auto flex items-center gap-2">
        <button onClick={() => { setVp(true); voice.toggle(); }} aria-pressed={voice.on} aria-label={voice.on ? "Stop voice control" : "Start voice control"} className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-white shadow-lg ring-1 backdrop-blur transition hover:-translate-y-0.5 active:scale-95 ${voice.on ? "mic-live bg-rose-600 ring-rose-300" : "bg-gradient-to-r from-indigo-600 to-violet-600 ring-indigo-200"}`}>
          <Mic className="h-3.5 w-3.5" /> {voice.on ? "Listening" : "Voice"}
        </button>
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3.5 py-2 text-xs font-semibold text-indigo-700 shadow-lg shadow-indigo-200/60 ring-1 ring-indigo-100 backdrop-blur transition hover:-translate-y-0.5 active:scale-95">
        <Play className="h-3.5 w-3.5" /> Demo Flow {open ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
      </button>
      </div>
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState("practice");
  const [level, setLevel] = useState(1);
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [tier, setTier] = useState("Free");
  const [usage, setUsage] = useState({ upFree: 1, upPro: 4, sets: 3 });
  const [mistakes, setMistakes] = useState([]);
  const [selId, setSelId] = useState(SAMPLES[0].id);
  const [handoff, setHandoff] = useState(null);
  const [rev, setRev] = useState(DEFAULT_REV);
  const [mastery, setMastery] = useState(DEFAULT_MASTERY);
  const [info, setInfo] = useState(null);
  const [xp, setXp] = useState(120);
  const [toast, setToast] = useState(null);
  const [gain, setGain] = useState({ n: 15, id: 0 });
  const [pmode, setPmode] = useState("quiz");
  const [vtab, setVtab] = useState(null);
  const [studySig, setStudySig] = useState({ id: 0, act: "play" });
  const [hintSig, setHintSig] = useState({ id: 0 });
  const [started, setStarted] = useState(false);
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem("aiep-theme") === "dark" ? "dark" : "light"; } catch { return "light"; }
  });

  const flash = (msg, tone = "ok") => {
    const id = Date.now() + Math.random();
    setToast({ msg, tone, id });
    setTimeout(() => setToast((t) => (t && t.id === id ? null : t)), 2600);
  };
  const award = (n) => {
    setXp(xp + n);
    setGain({ n, id: Date.now() });
    if (Math.floor((xp + n) / 100) > Math.floor(xp / 100)) flash(`Level up! You reached Lv ${Math.floor((xp + n) / 100) + 1}`, "gold");
  };
  const toggleTheme = () => {
    const t = theme === "dark" ? "light" : "dark";
    setTheme(t);
    try { localStorage.setItem("aiep-theme", t); } catch {}
    flash(`${t === "dark" ? "Dark" : "Light"} theme on`, "info");
  };
  const go = (t) => {
    setTab(t);
    window.scrollTo({ top: 0 });
  };
  const log = (m) => setMistakes((ms) => [m, ...ms]);
  const bump = (k) => setUsage((u) => ({ ...u, [k]: u[k] + 1 }));
  const answer = (q, right, m) => {
    setMastery((ms) => ({ ...ms, [q.chapter]: clamp((ms[q.chapter] ?? 50) + (right ? 4 : -4), 0, 100) }));
    if (m) {
      log(m);
      flash("Mistake saved to Analyzer", "info");
    }
    award(right ? 10 : 3);
  };
  const diagnose = (id) => {
    setSelId(id);
    go("analyzer");
  };
  const sendTutor = (item) => {
    setHandoff(item);
    flash("Mistake context sent to tutor handoff");
    go("plans");
    setTimeout(() => document.getElementById("handoff")?.scrollIntoView({ behavior: "smooth" }), 80);
  };
  const makePlan = (item) => {
    setRev(planFor(item));
    setInfo(null);
    setMastery((ms) => ({ ...ms, [item.chapter]: ms[item.chapter] ?? 35 }));
    flash("3-Day plan created · see Profile");
    award(5);
  };
  const toggleDay = (i) => setRev((r) => ({ ...r, done: r.done.map((d, j) => (j === i ? !d : d)) }));
  const recheck = () => {
    const from = mastery[rev.topic] ?? 35;
    const to = Math.min(100, from + 5 + rev.done.filter(Boolean).length * 10);
    setMastery({ ...mastery, [rev.topic]: to });
    setRev({ ...rev, rechecked: true });
    setInfo({ topic: rev.topic, from, to });
    flash(`Recheck done: mastery ${from}% → ${to}%`);
    award(25);
  };
  const add = (item) => {
    log(item);
    setSelId(item.id);
  };

  const markTab = (id) => {
    setVtab(id);
    setTimeout(() => setVtab((v) => (v === id ? null : v)), 1900);
  };
  const voiceExec = (cmd) => {
    if (cmd.type === "hint") {
      setPmode("quiz");
      go("practice");
      markTab("practice");
      setHintSig({ id: Date.now() });
      return "";
    }
    if (cmd.type === "study") {
      if (cmd.act !== "pause") {
        go("study");
        markTab("study");
      }
      setStudySig({ id: Date.now(), act: cmd.act });
      return "";
    }
    if (cmd.tab === "practice") setPmode("quiz");
    go(cmd.tab);
    markTab(cmd.tab);
    const n = mistakes.length;
    return cmd.tab === "analyzer" && n > 0 ? `Opening Analyzer. ${n} mistake${n > 1 ? "s" : ""} logged.` : `Opening ${TAB_NAME[cmd.tab]}`;
  };
  const voice = useVoice(voiceExec);
  const handoffJump = () => {
    go("plans");
    setTimeout(() => document.getElementById("handoff")?.scrollIntoView({ behavior: "smooth" }), 80);
  };
  const steps = [() => { setPmode("quiz"); go("practice"); }, () => { setPmode("hw"); go("practice"); }, () => go("analyzer"), handoffJump];
  const cur = tab === "practice" ? (pmode === "quiz" ? 0 : 1) : tab === "analyzer" ? 2 : tab === "plans" ? 3 : -1;
  const jump = (i) => {
    steps[i]();
    flash(`Demo step ${i + 1}: ${STEP_LABELS[i]}`, "info");
  };

  const tabs = [["practice", "Practice", Target], ["study", "Study", BookOpen], ["analyzer", "Analyzer", Search], ["plans", "Plans & Tutors", Crown], ["profile", "Profile", User]];
  const show = (id) => (tab === id ? "fade-up" : "hidden");

  if (!started)
    return (
      <>
        <style>{CSS}</style>
        <Landing onStart={() => { setStarted(true); window.scrollTo({ top: 0 }); }} />
      </>
    );

  return (
    <div className={`fade-in relative min-h-screen bg-gradient-to-br from-indigo-50 via-white to-teal-50 p-4 pb-36 text-slate-800 sm:p-6 sm:pb-36 ${theme === "dark" ? "dk" : ""}`}>
      <style>{ALL_CSS}</style>
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="blob absolute -left-24 -top-24 h-80 w-80 rounded-full bg-violet-300/40 blur-3xl" />
        <div className="blob2 absolute -right-24 top-1/3 h-96 w-96 rounded-full bg-indigo-300/30 blur-3xl" style={{ animationDelay: "-6s" }} />
        <div className="blob absolute -bottom-24 left-1/3 h-80 w-80 rounded-full bg-teal-300/35 blur-3xl" style={{ animationDelay: "-10s" }} />
      </div>
      <div className="relative z-10 mx-auto max-w-5xl space-y-5">
        <Header level={level} profile={profile} tier={tier} xp={xp} theme={theme} onTheme={toggleTheme} />
        <Stats gain={gain} />
        <div className={show("practice")}>
          <Practice tier={tier} usage={usage} setLevel={setLevel} newSet={() => bump("sets")} onAnswer={answer} onDiagnose={diagnose} goPlans={() => go("plans")} bumpUpload={() => { bump(tier === "Free" ? "upFree" : "upPro"); flash("Homework graded · +15 XP"); award(15); }} log={log} mode={pmode} setMode={setPmode} hintSig={hintSig} say={voice.say} />
        </div>
        <div className={show("study")}>
          <Study active={tab === "study"} sig={studySig} say={voice.say} onTeach={(sc) => { flash(sc >= 70 ? "Great explanation · +10 XP" : "Nice try · +5 XP"); award(sc >= 70 ? 10 : 5); }} onDone={(ch) => { flash("Chapter finished · +20 XP"); award(20); setMastery((ms) => ({ ...ms, [ch]: clamp((ms[ch] ?? 40) + 3, 0, 100) })); }} />
        </div>
        <div className={show("analyzer")}>
          <Analyzer items={[...mistakes, ...SAMPLES]} mistakes={mistakes} selId={selId} setSel={setSelId} add={add} onPlan={makePlan} onTutor={sendTutor} goProfile={() => go("profile")} />
        </div>
        <div className={show("plans")}><Plans tier={tier} setTier={(t) => { setTier(t); flash(`Switched to ${t} plan (demo)`, "info"); }} handoff={handoff} mistakes={mistakes} /></div>
        <div className={show("profile")}>
          <Profile profile={profile} setProfile={(pr) => { setProfile(pr); flash("Profile saved"); }} rev={rev} toggleDay={toggleDay} recheck={recheck} info={info} mastery={mastery} />
        </div>
        <footer className="pt-2 text-center text-xs text-slate-400">
          SMAR GMSSSS | Team 10 | Prototype & Pilot Model (Panchkula & Tricity)
          <button onClick={() => setStarted(false)} className="mt-1 block w-full text-indigo-500 underline">Replay intro</button>
        </footer>
      </div>
      <nav className="fixed inset-x-0 bottom-3 z-40 px-3">
        <div className="mx-auto flex max-w-lg items-center gap-1 rounded-full border border-white bg-white/85 p-1.5 shadow-2xl shadow-indigo-300/50 backdrop-blur">
          {tabs.map(([id, label, Icon]) => (
            <button key={id} onClick={() => go(id)} aria-current={tab === id ? "page" : undefined} className={`relative flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-full px-0.5 py-2 text-center text-[11px] font-semibold leading-tight transition-all active:scale-95 ${vtab === id ? "vglow" : ""} ${tab === id ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md" : "text-slate-500 hover:bg-slate-100"}`}>
              <Icon className="h-5 w-5" /> {label}
              {id === "analyzer" && mistakes.length > 0 && <span className="pop absolute right-[18%] top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-rose-500 px-1 text-[10px] text-white">{mistakes.length}</span>}
            </button>
          ))}
        </div>
      </nav>
      <Floating toast={toast} cur={cur} jump={jump} voice={voice} />
    </div>
  );
}
