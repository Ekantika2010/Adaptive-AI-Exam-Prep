import { useState } from "react";
import { Bell, Brain, CheckCircle2, XCircle, ArrowRight, RotateCcw, Sparkles, BookOpen, Search, Target, Crown, Check, CalendarCheck, TrendingUp, TrendingDown, ArrowUpRight, Gauge, ScanLine, Loader2, Lightbulb, ListChecks, User, Save, Calculator, HelpCircle, Upload, FileText, ShieldCheck, Send, AlertTriangle, Camera, Lock } from "lucide-react";

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const cap = "text-xs font-semibold uppercase tracking-wide text-slate-400";
const card = "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm";
const primary = "inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40";
const ghost = "inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40";
const field = "mt-1 w-full rounded-lg border border-slate-300 p-2.5 text-sm focus:border-indigo-500 focus:outline-none";

const LEVELS = ["Beginner", "Intermediate", "Advanced"];
const DIFFICULTY = ["Easy", "Medium", "Hard"];
const DIFF_STYLE = ["bg-emerald-100 text-emerald-700", "bg-amber-100 text-amber-700", "bg-rose-100 text-rose-700"];
const SUBJECTS = ["All", "Physics", "Chemistry", "Biology"];
const CLASSES = ["Class 9", "Class 10", "Class 11 Science", "Class 12 Science"];
const ALL_SUBJECTS = ["Physics", "Chemistry", "Biology", "Mathematics"];
const DEFAULT_PROFILE = { cls: "Class 11 Science", subjects: ALL_SUBJECTS, prev: "68", curr: "78" };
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

const STATS = [
  { label: "Current Streak", value: "7 Days 🔥", Icon: CalendarCheck, tone: "bg-orange-100 text-orange-600", sub: <div className="mt-2 flex gap-1">{Array.from({ length: 7 }, (_, i) => <span key={i} className="h-1.5 flex-1 rounded-full bg-orange-400" />)}</div> },
  { label: "Adaptive Accuracy", value: "78%", Icon: TrendingUp, tone: "bg-emerald-100 text-emerald-600", sub: <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-emerald-600"><ArrowUpRight className="h-3.5 w-3.5" /> +12% this week</p> },
  {
    label: "Readiness Score", value: "82/100", Icon: Gauge, tone: "bg-indigo-100 text-indigo-600",
    sub: (<><div className="mt-2 h-1.5 rounded-full bg-slate-100"><div className="h-full rounded-full bg-indigo-600" style={{ width: "82%" }} /></div><p className="mt-1 text-xs text-slate-500">Target: Feb Boards</p></>),
  },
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

function Header({ level, profile, tier }) {
  const [open, setOpen] = useState(false);
  const delta = Number(profile.curr) - Number(profile.prev);
  const Trend = delta < 0 ? TrendingDown : TrendingUp;
  return (
    <header className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="flex items-center gap-3 text-lg font-bold sm:text-xl">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm"><Brain className="h-5 w-5" /></span>
        Adaptive AI Exam Prep
      </h1>
      <div className="relative flex flex-wrap items-center gap-2">
        <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${delta < 0 ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700"}`}>
          <Trend className="h-3.5 w-3.5" /> {profile.cls.split(" ").slice(0, 2).join(" ")} · {profile.curr}%
        </span>
        <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">Level {level + 1}: {LEVELS[level]}</span>
        <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${tier === "Pro" ? "bg-amber-100 text-amber-800" : "bg-slate-200 text-slate-600"}`}>
          {tier === "Pro" && <Crown className="h-3.5 w-3.5" />} {tier}
        </span>
        <button onClick={() => setOpen(!open)} aria-label="Test alerts" aria-expanded={open} className="relative rounded-full p-2 hover:bg-slate-200">
          <Bell className="h-5 w-5" />
          <span className="absolute right-0 top-0 grid h-4 w-4 place-items-center rounded-full bg-rose-500 text-[10px] text-white">{ALERTS.length}</span>
        </button>
        {open && (
          <ul className="absolute right-0 top-12 z-10 w-64 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
            {ALERTS.map((a) => (
              <li key={a.subject} className="flex items-start gap-3 rounded-lg p-2 hover:bg-slate-50">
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
    </header>
  );
}

function Stats() {
  return (
    <section className="grid gap-3 sm:grid-cols-3">
      {STATS.map(({ label, value, Icon, tone, sub }) => (
        <div key={label} className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${tone}`}><Icon className="h-5 w-5" /></span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-slate-500">{label}</p>
            <p className="text-xl font-bold">{value}</p>
            {sub}
          </div>
        </div>
      ))}
    </section>
  );
}

const poolOf = (s) => QUESTIONS.filter((x) => s === "All" || x.subject === s);
const pickNext = (pool, used, target, dir) =>
  pool.filter((x) => !used.includes(x)).sort((a, b) => Math.abs(a.level - target) - Math.abs(b.level - target) || dir * (b.level - a.level))[0];

function Quiz({ tier, usage, newSet, setLevel, onAnswer, onDiagnose, goPlans }) {
  const [subject, setSubject] = useState("All");
  const [history, setHistory] = useState(() => [pickNext(poolOf("All"), [], 1, 1)]);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [mid, setMid] = useState(null);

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

  const reset = (s) => {
    setSubject(s);
    setHistory([pickNext(poolOf(s), [], 1, 1)]);
    setPicked(null);
    setScore(0);
    setDone(false);
    setMid(null);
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
      <div className={`${card} text-center`}>
        <Sparkles className="mx-auto h-8 w-8 text-indigo-600" />
        <p className="mt-2 text-lg font-semibold">Set complete: {score} / {total} correct</p>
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
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="h-1.5 bg-slate-100" role="progressbar" aria-label="Set progress" aria-valuemin={0} aria-valuemax={total} aria-valuenow={progress}>
        <div className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-500" style={{ width: `${(progress / total) * 100}%` }} />
      </div>
      <div className="p-5 sm:p-6">
        <div className="mb-5 flex flex-wrap gap-2">
          {SUBJECTS.map((s) => (
            <button key={s} aria-pressed={subject === s} onClick={() => s !== subject && reset(s)} className={`rounded-full px-4 py-1.5 text-sm font-medium ${subject === s ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
              {s}
            </button>
          ))}
        </div>
        <p className="mb-2 text-xs font-medium text-slate-500">Question {history.length} of {total}</p>
        <div className="mb-3 flex flex-wrap items-center gap-1.5 text-xs font-medium">
          <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-indigo-700">CBSE Class {q.cls}</span>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-600">{q.subject}</span>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-600">{q.chapter}</span>
          <span className={`ml-auto rounded-full px-2.5 py-0.5 ${DIFF_STYLE[q.level]}`}>{DIFFICULTY[q.level]}</span>
        </div>
        <p className="mb-5 text-lg font-semibold">{q.text}</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {q.options.map((option, i) => {
            const tone = !answered
              ? "border-slate-200 hover:border-indigo-400 hover:bg-indigo-50"
              : i === q.answer
              ? "border-emerald-500 bg-emerald-50"
              : i === picked
              ? "border-rose-500 bg-rose-50"
              : "border-slate-200 opacity-50";
            return (
              <button key={option} disabled={answered} onClick={() => choose(i)} className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition ${tone}`}>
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

      {phase === "scanning" && <div className="flex items-center gap-2 rounded-xl bg-slate-50 p-4 text-sm"><Loader2 className="h-4 w-4 animate-spin" /> Reading your sheet...</div>}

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

function Practice({ tier, usage, setLevel, newSet, onAnswer, onDiagnose, goPlans, bumpUpload, log }) {
  const [mode, setMode] = useState("quiz");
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
      <div className="flex gap-1 rounded-xl bg-slate-200 p-1">
        {[["quiz", "Adaptive Practice"], ["hw", "Homework Upload"]].map(([id, label]) => (
          <button key={id} onClick={() => setMode(id)} aria-pressed={mode === id} className={`flex-1 rounded-lg py-2 text-sm font-medium ${mode === id ? "bg-white shadow-sm" : "text-slate-500"}`}>{label}</button>
        ))}
      </div>
      <div className={mode === "quiz" ? "" : "hidden"}>
        <Quiz tier={tier} usage={usage} newSet={newSet} setLevel={setLevel} onAnswer={onAnswer} onDiagnose={onDiagnose} goPlans={goPlans} />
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
            <div key={t.id} className={`${card} flex flex-col ${current ? "ring-2 ring-indigo-600" : ""}`}>
              <div className="flex items-center justify-between gap-2">
                <h2 className="flex items-center gap-1.5 font-semibold">{t.id === "Pro" && <Crown className="h-4 w-4 text-indigo-600" />} {t.name}</h2>
                {current && <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-semibold text-indigo-700">Current</span>}
              </div>
              <p className="mt-2"><span className="text-2xl font-bold">{t.price}</span><span className="text-sm text-slate-500">{t.per}</span></p>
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
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-indigo-100"><Sparkles className="h-4 w-4" /> AI Target Score</p>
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

  const go = (t) => {
    setTab(t);
    window.scrollTo({ top: 0 });
  };
  const log = (m) => setMistakes((ms) => [m, ...ms]);
  const bump = (k) => setUsage((u) => ({ ...u, [k]: u[k] + 1 }));
  const answer = (q, right, m) => {
    setMastery((ms) => ({ ...ms, [q.chapter]: clamp((ms[q.chapter] ?? 50) + (right ? 4 : -4), 0, 100) }));
    if (m) log(m);
  };
  const diagnose = (id) => {
    setSelId(id);
    go("analyzer");
  };
  const sendTutor = (item) => {
    setHandoff(item);
    go("plans");
    setTimeout(() => document.getElementById("handoff")?.scrollIntoView({ behavior: "smooth" }), 80);
  };
  const makePlan = (item) => {
    setRev(planFor(item));
    setInfo(null);
    setMastery((ms) => ({ ...ms, [item.chapter]: ms[item.chapter] ?? 35 }));
  };
  const toggleDay = (i) => setRev((r) => ({ ...r, done: r.done.map((d, j) => (j === i ? !d : d)) }));
  const recheck = () => {
    const from = mastery[rev.topic] ?? 35;
    const to = Math.min(100, from + 5 + rev.done.filter(Boolean).length * 10);
    setMastery({ ...mastery, [rev.topic]: to });
    setRev({ ...rev, rechecked: true });
    setInfo({ topic: rev.topic, from, to });
  };
  const add = (item) => {
    log(item);
    setSelId(item.id);
  };

  const tabs = [["practice", "Practice", Target], ["analyzer", "Analyzer", Search], ["plans", "Plans & Tutors", Crown], ["profile", "Profile", User]];

  return (
    <div className="min-h-screen bg-slate-50 p-4 pb-24 text-slate-800 sm:p-6 sm:pb-24">
      <div className="mx-auto max-w-5xl space-y-5">
        <Header level={level} profile={profile} tier={tier} />
        <Stats />
        <div className={tab === "practice" ? "" : "hidden"}>
          <Practice tier={tier} usage={usage} setLevel={setLevel} newSet={() => bump("sets")} onAnswer={answer} onDiagnose={diagnose} goPlans={() => go("plans")} bumpUpload={() => bump(tier === "Free" ? "upFree" : "upPro")} log={log} />
        </div>
        <div className={tab === "analyzer" ? "" : "hidden"}>
          <Analyzer items={[...mistakes, ...SAMPLES]} mistakes={mistakes} selId={selId} setSel={setSelId} add={add} onPlan={makePlan} onTutor={sendTutor} goProfile={() => go("profile")} />
        </div>
        <div className={tab === "plans" ? "" : "hidden"}><Plans tier={tier} setTier={setTier} handoff={handoff} mistakes={mistakes} /></div>
        <div className={tab === "profile" ? "" : "hidden"}>
          <Profile profile={profile} setProfile={setProfile} rev={rev} toggleDay={toggleDay} recheck={recheck} info={info} mastery={mastery} />
        </div>
        <footer className="pt-2 text-center text-xs text-slate-400">SMAR GMSSSS | Team 10 | Prototype & Pilot Model (Panchkula & Tricity)</footer>
      </div>
      <nav className="fixed inset-x-0 bottom-0 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl">
          {tabs.map(([id, label, Icon]) => (
            <button key={id} onClick={() => go(id)} aria-current={tab === id ? "page" : undefined} className={`relative flex flex-1 flex-col items-center gap-1 py-2 text-xs font-medium ${tab === id ? "text-indigo-600" : "text-slate-500"}`}>
              <Icon className="h-5 w-5" /> {label}
              {id === "analyzer" && mistakes.length > 0 && <span className="absolute right-[28%] top-1 grid h-4 min-w-4 place-items-center rounded-full bg-rose-500 px-1 text-[10px] text-white">{mistakes.length}</span>}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
