import { useState } from "react";
import { Bell, Brain, CheckCircle2, XCircle, ArrowRight, RotateCcw, Sparkles, BookOpen, Search, Target, Crown, Check, CalendarCheck, TrendingUp, ArrowUpRight, Gauge, ScanLine, Loader2, Lightbulb, ListChecks, User, TrendingDown, Save } from "lucide-react";

const LEVELS = ["Beginner", "Intermediate", "Advanced"];
const DIFFICULTY = ["Easy", "Medium", "Hard"];

const ALERTS = [
  { subject: "Physics", topic: "Kinematics", date: "Fri, Dec 4", due: "in 3 days", color: "bg-sky-500" },
  { subject: "Chemistry", topic: "Mole Concept", date: "Tue, Dec 8", due: "in 7 days", color: "bg-amber-500" },
  { subject: "Biology", topic: "Cell Division", date: "Mon, Dec 14", due: "in 13 days", color: "bg-emerald-500" },
];

const QUESTIONS = [
  {
    level: 0,
    subject: "Biology",
    text: "Which organelle produces most of a cell's ATP?",
    options: ["Ribosome", "Mitochondrion", "Golgi apparatus", "Nucleus"],
    answer: 1,
    why: "Mitochondria make most ATP through aerobic respiration.",
    steps: ["ATP is the cell's usable energy.", "Aerobic respiration releases most of it.", "Its later stages happen in the mitochondrion. Ribosomes build proteins instead."],
  },
  {
    level: 1,
    subject: "Biology",
    text: "During which phase of mitosis do sister chromatids separate?",
    options: ["Prophase", "Metaphase", "Anaphase", "Telophase"],
    answer: 2,
    why: "In anaphase the spindle pulls sister chromatids to opposite poles.",
    steps: ["Chromosomes line up at the cell's equator in metaphase.", "In anaphase the centromeres split and spindle fibres pull the chromatids apart.", "Telophase comes later (nuclei re-form) and prophase comes earlier (chromosomes condense)."],
  },
  {
    level: 2,
    subject: "Biology",
    text: "A cell with 2n = 46 undergoes meiosis. How many cells form, and how many chromosomes does each contain?",
    options: ["2 cells, 46", "2 cells, 23", "4 cells, 46", "4 cells, 23"],
    answer: 3,
    why: "Meiosis gives 4 haploid cells, each with n = 23.",
    steps: ["Meiosis has two divisions, so one cell becomes 4 cells.", "Meiosis I halves the chromosome number: 46 → 23.", "Meiosis II separates chromatids without halving again, so each cell keeps 23. Mitosis would give 2 cells with 46."],
  },
  {
    level: 0,
    subject: "Chemistry",
    text: "What is the pH of a neutral solution at 25 °C?",
    options: ["0", "7", "10", "14"],
    answer: 1,
    why: "Neutral means [H⁺] = 10⁻⁷ M, so pH = 7.",
    steps: ["pH = −log[H⁺].", "In pure water at 25 °C, [H⁺] = 10⁻⁷ M.", "So pH = −log(10⁻⁷) = 7. Below 7 is acidic and above 7 is basic."],
  },
  {
    level: 1,
    subject: "Chemistry",
    text: "How many moles are in 36 g of water (H₂O)?",
    options: ["0.5 mol", "1 mol", "2 mol", "36 mol"],
    answer: 2,
    why: "n = mass ÷ molar mass = 36 ÷ 18 = 2 mol.",
    steps: ["Find the molar mass: 2(1) + 16 = 18 g/mol.", "Use n = m / M.", "Substitute: n = 36 / 18 = 2 mol."],
  },
  {
    level: 2,
    subject: "Chemistry",
    text: "2H₂ + O₂ → 2H₂O. How many grams of water form from 8 g of H₂ with excess O₂? (H = 1, O = 16)",
    options: ["36 g", "72 g", "144 g", "8 g"],
    answer: 1,
    why: "8 g H₂ = 4 mol, the 2:2 ratio gives 4 mol H₂O, and 4 × 18 = 72 g.",
    steps: ["Moles of H₂: 8 ÷ 2 = 4 mol.", "Mole ratio H₂ : H₂O = 2 : 2 = 1 : 1, so 4 mol of H₂O form.", "Mass = 4 mol × 18 g/mol = 72 g. Coefficients are mole ratios, not mass ratios."],
  },
  {
    level: 0,
    subject: "Physics",
    text: "What is the SI unit of force?",
    options: ["Joule", "Newton", "Watt", "Pascal"],
    answer: 1,
    why: "Force is measured in newtons: 1 N = 1 kg·m/s².",
    steps: ["Newton's second law: F = ma.", "Units: kg × m/s² gives kg·m/s².", "That combination is called the newton (N). Joule is energy, watt is power and pascal is pressure."],
  },
  {
    level: 1,
    subject: "Physics",
    text: "A car starts from rest and accelerates at 2 m/s² for 5 s. How far does it travel?",
    options: ["10 m", "25 m", "50 m", "5 m"],
    answer: 1,
    why: "s = ½at² = ½ × 2 × 25 = 25 m.",
    steps: ["Starting from rest, u = 0, so s = ut + ½at² reduces to ½at².", "Substitute: s = ½ × 2 × 5² = ½ × 2 × 25.", "s = 25 m. Using s = at² would wrongly give 50 m."],
  },
  {
    level: 2,
    subject: "Physics",
    text: "A block slides 10 m from rest down a frictionless 30° incline. What is its final speed? (g = 10 m/s²)",
    options: ["5 m/s", "10 m/s", "14 m/s", "20 m/s"],
    answer: 1,
    why: "a = g sin30° = 5 m/s², so v² = 2(5)(10) = 100 and v = 10 m/s.",
    steps: ["Only the gravity component along the slope accelerates the block: a = g sin θ.", "a = 10 × 0.5 = 5 m/s².", "Starting from rest, v² = 2as = 2 × 5 × 10 = 100.", "Take the square root: v = 10 m/s. Using a = g would wrongly give 14 m/s."],
  },
];

const SAMPLES = [
  {
    label: "Physics: sign error",
    text: "Ball thrown up at 20 m/s. Height after 3 s (g = 10):\nh = ut + ½gt² = 20(3) + ½(10)(9) = 105 m",
    type: "Procedural",
    reason: "The right equation family was used, but gravity opposes the upward motion, so a = −10 m/s². The height is 15 m.",
    plan: [
      ["Set a sign convention", "Mark up as positive and label u, a and s before substituting."],
      ["Redo the substitution", "h = 20(3) + ½(−10)(9) = 15 m."],
      ["Drill", "Solve 3 vertical-motion problems, writing the signs first."],
    ],
  },
  {
    label: "Biology: concept mix-up",
    text: "Mitosis produces four haploid gametes, which is why skin cells are different from each other after they divide.",
    type: "Conceptual",
    reason: "Mitosis and meiosis are confused. Mitosis gives two genetically identical cells with the parent's chromosome number.",
    plan: [
      ["Contrast the two", "Table mitosis vs. meiosis: purpose, divisions, cell count, ploidy."],
      ["Draw it", "Sketch both processes starting from a 2n = 4 cell."],
      ["Explain back", "State in your own words why skin repair needs mitosis."],
    ],
  },
  {
    label: "Chemistry: stoichiometry",
    text: "2H₂ + O₂ → 2H₂O\n4 g of H₂ reacts with excess O₂.\nThe coefficients are 2 and 2, so 4 g of H₂ makes 4 g of H₂O.",
    type: "Conceptual",
    reason: "Coefficients were treated as mass ratios. They are mole ratios, so grams must be converted to moles first: 4 g H₂ = 2 mol, which gives 2 mol H₂O = 36 g.",
    plan: [
      ["Map the conversion chain", "Write grams → moles → mole ratio → moles → grams for 2H₂ + O₂ → 2H₂O."],
      ["Redo the problem", "4 g H₂ ÷ 2 g/mol = 2 mol, then 2 mol H₂O × 18 g/mol = 36 g."],
      ["Drill", "Solve 3 reaction-mass problems, writing the full chain every time."],
    ],
  },
];

const SCAN = SAMPLES[2];

const GENERIC = {
  Procedural: [
    ["Find the broken step", "Rework line by line and circle where the value or sign changes wrongly."],
    ["Add a checklist", "Check signs, units, substitution and arithmetic."],
    ["Drill", "Solve 3 similar problems and verify each with an estimate."],
  ],
  Conceptual: [
    ["Name the idea", "Write the principle you relied on and compare it with your textbook."],
    ["Contrast examples", "Find one case where it applies and one where it does not."],
    ["Explain back", "Teach it in 3 sentences, then retry the question."],
  ],
};

function classify(text) {
  const sample = SAMPLES.find((s) => s.text === text.trim());
  if (sample) return sample;
  const count = (re) => (text.match(re) || []).length;
  const procedural = count(/\b(sign|minus|calculat\w*|arithmetic|units?|convert\w*|round\w*|substitut\w*|rearrang\w*)\b|\d\s*[=+×*/^−-]\s*\d/gi);
  const conceptual = count(/\b(because|think|thought|means|same|confus\w*|always|causes?|why|mitosis|meiosis)\b/gi);
  if (procedural === conceptual) return { type: null };
  const type = procedural > conceptual ? "Procedural" : "Conceptual";
  return {
    type,
    reason: type === "Procedural" ? "The method looks right, but a calculation step (sign, units or arithmetic) appears to have slipped." : "The explanation relies on a definition or cause-and-effect idea that appears to be misunderstood.",
    plan: GENERIC[type],
  };
}

const card = "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm";
const SUBJECTS = ["All", "Physics", "Chemistry", "Biology"];
const DIFF_STYLE = ["bg-emerald-100 text-emerald-700", "bg-amber-100 text-amber-700", "bg-rose-100 text-rose-700"];
const TYPES = {
  Conceptual: { cls: "bg-purple-100 text-purple-700", Icon: Lightbulb, def: "A gap in understanding the underlying idea." },
  Procedural: { cls: "bg-amber-100 text-amber-800", Icon: ListChecks, def: "The idea is right, but a step in carrying it out slipped." },
};
const STATS = [
  {
    label: "Current Streak",
    value: "7 Days 🔥",
    Icon: CalendarCheck,
    tone: "bg-orange-100 text-orange-600",
    sub: <div className="mt-2 flex gap-1">{Array.from({ length: 7 }, (_, i) => <span key={i} className="h-1.5 flex-1 rounded-full bg-orange-400" />)}</div>,
  },
  {
    label: "Adaptive Accuracy",
    value: "78%",
    Icon: TrendingUp,
    tone: "bg-emerald-100 text-emerald-600",
    sub: <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-emerald-600"><ArrowUpRight className="h-3.5 w-3.5" /> +12% this week</p>,
  },
  {
    label: "Readiness Score",
    value: "82/100",
    Icon: Gauge,
    tone: "bg-indigo-100 text-indigo-600",
    sub: (
      <>
        <div className="mt-2 h-1.5 rounded-full bg-slate-100"><div className="h-full rounded-full bg-indigo-600" style={{ width: "82%" }} /></div>
        <p className="mt-1 text-xs text-slate-500">Target: Feb Boards</p>
      </>
    ),
  },
];
const primary = "inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-40";

function Header({ level, profile }) {
  const [open, setOpen] = useState(false);
  const delta = Number(profile.curr) - Number(profile.prev);
  const Trend = delta < 0 ? TrendingDown : TrendingUp;
  return (
    <header className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="flex items-center gap-3 text-lg font-bold sm:text-xl">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm"><Brain className="h-5 w-5" /></span>
        Adaptive AI Exam Prep
      </h1>
      <div className="relative flex items-center gap-3">
        <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${delta < 0 ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700"}`}>
          <Trend className="h-3.5 w-3.5" /> {profile.cls.split(" ").slice(0, 2).join(" ")} · {profile.curr}%
        </span>
        <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">
          Level {level + 1}: {LEVELS[level]}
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

function Quiz({ setLevel }) {
  const [subject, setSubject] = useState("All");
  const [history, setHistory] = useState(() => [pickNext(poolOf("All"), [], 1, 1)]);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const pool = poolOf(subject);
  const total = Math.min(5, pool.length);
  const q = history[history.length - 1];
  const answered = picked !== null;
  const correct = picked === q.answer;
  const shift = (right) => Math.max(0, Math.min(2, q.level + (right ? 1 : -1)));
  const target = shift(correct);
  const next = history.length < total ? pickNext(pool, history, target, correct ? 1 : -1) : undefined;
  const progress = history.length - 1 + (answered ? 1 : 0);

  const reset = (s) => {
    setSubject(s);
    setHistory([pickNext(poolOf(s), [], 1, 1)]);
    setPicked(null);
    setScore(0);
    setDone(false);
    setLevel(1);
  };

  const choose = (i) => {
    const right = i === q.answer;
    setPicked(i);
    if (right) setScore(score + 1);
    setLevel(shift(right));
  };

  const advance = () => {
    if (!next) return setDone(true);
    setHistory([...history, next]);
    setLevel(next.level);
    setPicked(null);
  };

  if (done)
    return (
      <div className={`${card} text-center`}>
        <Sparkles className="mx-auto h-8 w-8 text-indigo-600" />
        <p className="mt-2 text-lg font-semibold">Session complete: {score} / {total} correct</p>
        <button onClick={() => reset(subject)} className={`${primary} mt-4`}><RotateCcw className="h-4 w-4" /> Restart</button>
      </div>
    );

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="h-1.5 bg-slate-100" role="progressbar" aria-label="Session progress" aria-valuemin={0} aria-valuemax={total} aria-valuenow={progress}>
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
        <div className="mb-3 flex items-center justify-between text-xs font-medium text-slate-500">
          <span>Question {history.length} of {total} · {q.subject}</span>
          <span className={`rounded-full px-2.5 py-0.5 ${DIFF_STYLE[q.level]}`}>{DIFFICULTY[q.level]}</span>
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
              <button onClick={advance} className={`${primary} mt-3`}>
                {next ? `Next: ${DIFFICULTY[next.level]}` : "Finish"} <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Diagnosis({ result }) {
  const [done, setDone] = useState([false, false, false]);
  const { cls, Icon, def } = TYPES[result.type];
  const cap = "mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400";

  return (
    <div aria-live="polite" className={`${card} divide-y divide-slate-100`}>
      <section className="pb-4">
        <p className={cap}>Error type</p>
        <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold ${cls}`}><Icon className="h-4 w-4" /> {result.type} Mistake</span>
        <p className="mt-2 text-sm text-slate-500">{def}</p>
      </section>
      <section className="py-4">
        <p className={cap}>Root cause</p>
        <p className="text-sm">{result.reason}</p>
      </section>
      <section className="pt-4">
        <div className="mb-3 flex items-center justify-between">
          <p className="flex items-center gap-2 text-sm font-semibold"><BookOpen className="h-4 w-4 text-indigo-600" /> 3-Day Custom Micro-Plan</p>
          <span className="text-xs font-medium text-slate-500">{done.filter(Boolean).length}/3 done</span>
        </div>
        <ul className="space-y-2">
          {result.plan.map(([title, detail], i) => (
            <li key={title}>
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3 hover:bg-slate-50">
                <input type="checkbox" checked={done[i]} onChange={() => setDone(done.map((d, j) => (j === i ? !d : d)))} className="mt-1 h-4 w-4 accent-indigo-600" />
                <span className={`text-sm ${done[i] ? "opacity-50" : ""}`}>
                  <span className="block font-medium">Day {i + 1}: {title}</span>
                  <span className="block text-slate-500">{detail}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Analyzer() {
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);
  const [scanning, setScanning] = useState(false);
  const edit = (value) => {
    setText(value);
    setResult(null);
  };
  const scan = () => {
    setScanning(true);
    setResult(null);
    setTimeout(() => {
      setText(SCAN.text);
      setResult(SCAN);
      setScanning(false);
    }, 1400);
  };

  return (
    <div className="grid gap-4 md:grid-cols-2 md:items-start">
      <div className={card}>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <button onClick={scan} disabled={scanning} className={primary}>
            {scanning ? <Loader2 className="h-4 w-4 animate-spin" /> : <ScanLine className="h-4 w-4" />}
            {scanning ? "Scanning sheet..." : "Scan / Upload Answer Sheet"}
          </button>
          {SAMPLES.map((s) => (
            <button key={s.label} disabled={scanning} onClick={() => edit(s.text)} className="rounded-full border border-slate-300 px-3 py-1 text-xs hover:bg-slate-100 disabled:opacity-40">
              {s.label}
            </button>
          ))}
        </div>
        <textarea value={text} disabled={scanning} onChange={(e) => edit(e.target.value)} rows={6} aria-label="Wrong solution" placeholder="Scan a sheet, pick a sample or paste your wrong solution..." className="w-full rounded-lg border border-slate-300 p-3 text-sm focus:border-indigo-500 focus:outline-none" />
        <button disabled={!text.trim() || scanning} onClick={() => setResult(classify(text))} className={`${primary} mt-2`}>
          <Search className="h-4 w-4" /> Analyze
        </button>
      </div>
      {result?.type ? (
        <Diagnosis key={result.reason} result={result} />
      ) : (
        <div className="grid place-items-center rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-400">
          {result ? "Not enough signal to classify. Add your working steps or explain your reasoning." : scanning ? "Reading your answer sheet..." : "Your diagnosis will appear here."}
        </div>
      )}
    </div>
  );
}

const PLANS = [
  { name: "Free", features: ["5 daily adaptive tests"] },
  { name: "Pro", features: ["Unlimited tests", "Deep mistake analytics", "1-on-1 doubt tutors"] },
];

const TUTORS = [
  { name: "Ananya Rao", subject: "Physics", focus: "Mechanics" },
  { name: "Vikram Sen", subject: "Biology", focus: "Cell biology" },
];

function Plans() {
  const [requested, setRequested] = useState([]);
  const toggle = (name) => setRequested((r) => (r.includes(name) ? r.filter((n) => n !== name) : [...r, name]));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        {PLANS.map((p) => (
          <div key={p.name} className={`${card} ${p.name === "Pro" ? "ring-2 ring-indigo-600" : ""}`}>
            <h2 className="mb-3 flex items-center gap-2 font-semibold">
              {p.name === "Pro" && <Crown className="h-4 w-4 text-indigo-600" />} {p.name}
            </h2>
            <ul className="space-y-2 text-sm">
              {p.features.map((f) => (
                <li key={f} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> {f}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className={card}>
        <h2 className="font-semibold">Book a Tutor</h2>
        <p className="text-xs text-slate-500">1-on-1 doubt tutors are a Pro feature. Demo only: no request is sent.</p>
        <ul className="mt-2 divide-y divide-slate-100">
          {TUTORS.map((t) => {
            const sent = requested.includes(t.name);
            return (
              <li key={t.name} className="flex items-center justify-between gap-3 py-3">
                <div className="text-sm">
                  <p className="font-medium">{t.name}</p>
                  <p className="text-slate-500">{t.subject} · {t.focus}</p>
                </div>
                <button onClick={() => toggle(t.name)} aria-pressed={sent} className={sent ? "rounded-lg bg-emerald-100 px-4 py-2 text-sm font-medium text-emerald-700" : primary}>
                  {sent ? "Requested · Undo" : "Request Session"}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

const CLASSES = ["Class 9", "Class 10", "Class 11 Science", "Class 12 Science"];
const DEFAULT_PROFILE = { cls: "Class 11 Science", prev: "68", curr: "78" };
const num = (v) => (v !== "" && !isNaN(v) && v >= 0 && v <= 100 ? Number(v) : null);
const field = "mt-1 w-full rounded-lg border border-slate-300 p-2.5 text-sm focus:border-indigo-500 focus:outline-none";

function Profile({ profile, setProfile }) {
  const [draft, setDraft] = useState(profile);
  const [saved, setSaved] = useState(false);
  const p = num(draft.prev);
  const c = num(draft.curr);
  const ok = p !== null && c !== null;
  const delta = ok ? c - p : 0;
  const gain = delta >= 0 ? Math.max(3, Math.round(delta * 0.6)) : -delta + 2;
  const target = ok ? Math.min(100, c + gain) : null;
  const set = (k) => (e) => {
    setDraft({ ...draft, [k]: e.target.value });
    setSaved(false);
  };
  const Trend = delta < 0 ? TrendingDown : TrendingUp;

  return (
    <div className="grid gap-4 md:grid-cols-2 md:items-start">
      <form onSubmit={(e) => { e.preventDefault(); setProfile(draft); setSaved(true); }} className={`${card} space-y-4`}>
        <h2 className="flex items-center gap-2 font-semibold"><User className="h-4 w-4 text-indigo-600" /> Academic Profile</h2>
        <label className="block text-sm font-medium">
          Class
          <select value={draft.cls} onChange={set("cls")} className={field}>
            {CLASSES.map((x) => <option key={x}>{x}</option>)}
          </select>
        </label>
        <div className="grid grid-cols-2 gap-3">
          {[["prev", "Previous Marks (%)"], ["curr", "Current Marks (%)"]].map(([k, label]) => (
            <label key={k} className="block text-sm font-medium">
              {label}
              <input type="number" min="0" max="100" value={draft[k]} onChange={set(k)} aria-invalid={num(draft[k]) === null} className={field} />
            </label>
          ))}
        </div>
        {!ok && <p className="text-xs text-rose-600">Enter marks between 0 and 100.</p>}
        <button type="submit" disabled={!ok} className={primary}><Save className="h-4 w-4" /> Save Profile</button>
        {saved && (
          <div role="status" className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white">
            <CheckCircle2 className="h-5 w-5" /> Profile saved
          </div>
        )}
      </form>
      <div className="space-y-4">
        <div className={card}>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Progress Delta</p>
          {ok ? (
            <div className={`mt-2 flex items-center gap-3 ${delta < 0 ? "text-rose-600" : "text-emerald-600"}`}>
              <Trend className="h-8 w-8" />
              <div>
                <p className="text-2xl font-bold">{delta > 0 ? "+" : delta < 0 ? "-" : ""}{Math.abs(delta)}%</p>
                <p className="text-sm font-medium">{delta > 0 ? `+${delta}% improvement` : delta < 0 ? `-${-delta}% drop` : "No change"}</p>
              </div>
            </div>
          ) : (
            <p className="mt-2 text-sm text-slate-400">Enter both marks to see your delta.</p>
          )}
        </div>
        <div className="rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 p-5 text-white shadow-sm">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-indigo-100"><Sparkles className="h-4 w-4" /> AI Target Score</p>
          {ok ? (
            <>
              <p className="mt-2 text-3xl font-bold">{target}%</p>
              <p className="mt-1 text-sm text-indigo-100">
                {target === c ? "You are at the top. Focus on staying consistent." : `Aim for +${target - c} points over your current ${c}% to stay on track for Feb Boards.`}
              </p>
            </>
          ) : (
            <p className="mt-2 text-sm text-indigo-100">Your target appears once both marks are valid.</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState("quiz");
  const [level, setLevel] = useState(1);
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const tabs = [["quiz", "Practice", Target], ["analyzer", "Analyzer", Search], ["plans", "Plans & Tutors", Crown], ["profile", "Profile", User]];

  return (
    <div className="min-h-screen bg-slate-50 p-4 pb-24 text-slate-800 sm:p-6 sm:pb-24">
      <div className="mx-auto max-w-4xl space-y-5">
        <Header level={level} profile={profile} />
        <Stats />
        <div className={tab === "quiz" ? "" : "hidden"}><Quiz setLevel={setLevel} /></div>
        <div className={tab === "analyzer" ? "" : "hidden"}><Analyzer /></div>
        <div className={tab === "plans" ? "" : "hidden"}><Plans /></div>
        <div className={tab === "profile" ? "" : "hidden"}><Profile profile={profile} setProfile={setProfile} /></div>
      </div>
      <nav className="fixed inset-x-0 bottom-0 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl">
          {tabs.map(([id, label, Icon]) => (
            <button key={id} onClick={() => setTab(id)} aria-current={tab === id ? "page" : undefined} className={`flex flex-1 flex-col items-center gap-1 py-2 text-xs font-medium ${tab === id ? "text-indigo-600" : "text-slate-500"}`}>
              <Icon className="h-5 w-5" /> {label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
