import { useState } from "react";

const ZONES = ["Sector 11", "Sector 15"];
const CATEGORY_ICONS = {
  "Art Supplies": "🎨", Textiles: "👖", Packaging: "🎁", Home: "🫙",
  Paper: "📄", Wood: "🪵", Plastic: "🧴", Metal: "🔩", "Glass & Ceramics": "🏺",
  Electronics: "🔌", Books: "📚", Furniture: "🪑", Garden: "🌱", Toys: "🧸", Other: "♻️",
};
const CATEGORIES = Object.keys(CATEGORY_ICONS);
const ICONS = CATEGORY_ICONS;
const STEPS = ["Video Verified", "Seller & Buyer Fees Locked", "Batch Rider Assigned", "Delivered"];
const ACTIONS = ["Confirm pre-shipment video check", "Lock both fee shares", "Assign batch rider", "Mark delivered"];

const SEED = [
  { id: 1, title: "Clean Cardboard Sheets for Art", category: "Art Supplies", zone: "Sector 11", desc: "15 flat, dry sheets. Good for model making.", verified: true },
  { id: 2, title: "Old Denim Jeans", category: "Textiles", zone: "Sector 15", desc: "3 washed pairs, ideal for tote bags or patchwork.", verified: true },
  { id: 3, title: "Rigid Gift Boxes", category: "Packaging", zone: "Sector 11", desc: "Set of 6 sturdy boxes with lids.", verified: true },
  { id: 4, title: "Glass Jars with Lids", category: "Home", zone: "Sector 15", desc: "8 cleaned jars for storage or candles.", verified: true },
];

// Fixed fee structure per order (whole rupees)
const FEES = { deliveryDonor: 20, deliveryBuyer: 50, siteDonor: 1, siteBuyer: 2 };
const F = {
  ...FEES,
  delivery: FEES.deliveryDonor + FEES.deliveryBuyer, // 70
  site: FEES.siteDonor + FEES.siteBuyer, // 3
  buyerPays: FEES.deliveryBuyer + FEES.siteBuyer, // 52
  donorPays: FEES.deliveryDonor + FEES.siteDonor, // 21
};

// Preset ideas standing in for an AI model
const DIY = {
  Cardboard: ["Cut two panels and score the fold lines.", "Slot or glue them into a desk organiser.", "Decorate with paint or old magazine pages."],
  "Old Shirt": ["Cut straight across below the sleeves.", "Turn inside out and stitch the bottom closed.", "Use the sleeves as handles to finish a tote bag."],
  "Glass Jar": ["Wash, dry and remove the label.", "Wrap with twine or paint with glass paint.", "Add a tea light, or use it to store stationery."],
};
// Sample profiles
const STUDENTS = [
  { name: "Aisha", skill: "Patchwork and totes", price: 5 },
  { name: "Rohan", skill: "Denim rework", price: 10 },
  { name: "Meera", skill: "Decor and painting", price: 8 },
];
const EMPTY = { title: "", category: CATEGORIES[0], desc: "", verified: false, accepted: false };

const btn = "rounded-xl px-4 py-2 text-sm font-semibold transition active:scale-95";
const primary = `${btn} bg-gradient-to-r from-emerald-500 to-emerald-700 text-white shadow hover:shadow-lg hover:brightness-110`;
const field = "mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm";
const card = "rounded-2xl border border-stone-200 bg-white p-4 shadow-sm";

// Soft colour behind each category's picture
const TINT = {
  "Art Supplies": "from-pink-100 to-rose-200", Textiles: "from-sky-100 to-blue-200", Packaging: "from-amber-100 to-orange-200",
  Home: "from-teal-100 to-emerald-200", Paper: "from-yellow-100 to-amber-200", Wood: "from-orange-100 to-amber-300",
  Plastic: "from-cyan-100 to-sky-200", Metal: "from-slate-100 to-slate-300", "Glass & Ceramics": "from-indigo-100 to-violet-200",
  Electronics: "from-zinc-100 to-zinc-300", Books: "from-red-100 to-rose-200", Furniture: "from-stone-200 to-amber-200",
  Garden: "from-lime-100 to-green-200", Toys: "from-fuchsia-100 to-pink-200", Other: "from-emerald-100 to-green-200",
};

// Floating pictures: [emoji, left, top, delay]
const FLOATERS = [["📦", "5%", "6%", 0], ["👖", "78%", "9%", 1.2], ["✂️", "86%", "32%", 2.6], ["🫙", "7%", "84%", 2], ["🎁", "80%", "82%", 0.6], ["🌱", "44%", "92%", 1.8], ["🎨", "42%", "2%", 3]];
function Floaters({ tile, fixed }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none inset-0 overflow-hidden ${fixed ? "fixed" : "absolute"}`}>
      {FLOATERS.map(([emoji, x, y, delay], i) => (
        <span key={emoji} className={`float absolute ${tile}`} style={{ left: x, top: y, "--delay": `${delay}s`, "--d": `${5 + (i % 3)}s`, "--r": `${i % 2 ? 8 : -8}deg` }}>
          {emoji}
        </span>
      ))}
    </div>
  );
}

export default function App() {
  const [zone, setZone] = useState(ZONES[0]);
  const [tab, setTab] = useState("explore");
  const [items, setItems] = useState(SEED);
  const [orders, setOrders] = useState({}); // itemId -> { zone, tip, step = stages completed }
  const [activeId, setActiveId] = useState(null);
  const [booked, setBooked] = useState([]); // student names
  const [started, setStarted] = useState(false); // cover page first

  const active = items.find((i) => i.id === activeId);

  const confirm = (tip) =>
    setOrders({ ...orders, [activeId]: { zone, tip, step: 0 } });

  const advance = () => {
    const o = orders[activeId];
    if (o.step === 0) setItems(items.map((i) => (i.id === activeId ? { ...i, verified: true } : i)));
    setOrders({ ...orders, [activeId]: { ...o, step: Math.min(o.step + 1, STEPS.length) } });
  };

  const addItem = (item) => {
    setItems([{ ...item, zone, id: Date.now() }, ...items]);
    setTab("explore");
  };

  if (!started) return <Cover onStart={() => setStarted(true)} />;

  return (
    <div className="relative min-h-screen bg-gradient-to-b from-emerald-50 via-stone-50 to-stone-50 pb-24 text-stone-800">
      <Floaters fixed tile="text-5xl opacity-[0.12]" />
      <header className="sticky top-0 z-20 border-b border-emerald-100 bg-white/80 shadow-sm backdrop-blur">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 p-4">
          <h1><button onClick={() => setStarted(false)} title="Back to cover" className="text-lg font-bold text-emerald-700">♻️ Circular Upcycling Portal</button></h1>
          <label className="text-sm">
            Your zone{" "}
            <select value={zone} onChange={(e) => setZone(e.target.value)} className="rounded-lg border border-stone-300 bg-white px-2 py-1">
              {ZONES.map((z) => <option key={z}>{z}</option>)}
            </select>
          </label>
          <div className="flex w-full rounded-xl bg-stone-100 p-1">
            {[["explore", "Explore (Person A)"], ["donate", "Donate (Person B)"]].map(([key, label]) => (
              <button key={key} onClick={() => setTab(key)} className={`${btn} flex-1 ${tab === key ? "bg-white shadow" : "text-stone-500"}`}>
                {label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-4xl p-4">
        {tab === "explore" && <Explore items={items} orders={orders} onOpen={setActiveId} />}
        {/* kept mounted so a half-filled form survives tab switches */}
        <div hidden={tab !== "donate"}><DonateForm zone={zone} onAdd={addItem} /></div>
        {tab === "ai" && <AiTab booked={booked} onBook={(name) => setBooked([...booked, name])} />}
        {tab === "pitch" && <PitchTab orders={Object.values(orders)} booked={booked} />}
      </main>

      <nav className="fixed inset-x-3 bottom-3 z-20 rounded-2xl border border-stone-200 bg-white/90 p-2 shadow-xl backdrop-blur">
        <div className="mx-auto flex max-w-md gap-2">
          {[["ai", "✂️ Upcycling AI & Students"], ["pitch", "📊 Pitch Metrics"]].map(([key, label]) => (
            <button key={key} aria-current={tab === key ? "page" : undefined} onClick={() => setTab(key)} className={`${btn} flex-1 px-2 text-xs ${tab === key ? "bg-emerald-50 text-emerald-700" : "text-stone-500"}`}>
              {label}
            </button>
          ))}
        </div>
      </nav>

      {active && (
        <ClaimModal key={active.id} item={active} order={orders[active.id]} zone={zone} onConfirm={confirm} onAdvance={advance} onClose={() => setActiveId(null)} />
      )}
    </div>
  );
}

function Cover({ onStart }) {
  const points = [["₹0", "Free items"], ["🎥", "Video verified"], ["🎓", "Student designers"]];
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-emerald-600 via-emerald-800 to-emerald-950 px-6 py-10 text-center text-white">
      <Floaters tile="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 text-3xl ring-1 ring-white/25 backdrop-blur" />
      <div className="relative z-10 flex w-full flex-col items-center">
      <div className="flex h-24 w-24 items-center justify-center float rounded-full bg-white/15 text-5xl ring-4 ring-white/20">♻️</div>
      <p className="mt-6 text-xs font-semibold uppercase tracking-[0.25em] text-emerald-200">Sector 11 · Sector 15</p>
      <h1 className="mt-2 text-4xl font-extrabold leading-tight sm:text-5xl">Circular<br />Upcycling Portal</h1>
      <p className="mt-4 max-w-sm text-emerald-100">Free reuse, paid logistics. Give clean waste a second life, delivered to your door.</p>
      <ul className="mt-8 grid w-full max-w-sm grid-cols-3 gap-3">
        {points.map(([icon, label]) => (
          <li key={label} className="rounded-2xl bg-white/10 p-3 ring-1 ring-white/15">
            <span className="block text-xl font-bold">{icon}</span>
            <span className="text-xs text-emerald-100">{label}</span>
          </li>
        ))}
      </ul>
      <button onClick={onStart} className="mt-10 w-full max-w-sm rounded-xl bg-white px-6 py-3 text-base font-bold text-emerald-800 shadow-lg transition hover:bg-emerald-50">
        Get Started →
      </button>
      <p className="mt-4 text-xs text-emerald-200">Donate · Explore · Upcycle</p>
      </div>
    </main>
  );
}

function Explore({ items, orders, onOpen }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {items.map((item, idx) => {
        const order = orders[item.id];
        return (
          <article key={item.id} style={{ animationDelay: `${idx * 70}ms` }} className="rise group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
            <div className={`relative flex h-32 items-center justify-center bg-gradient-to-br ${TINT[item.category] ?? TINT.Other}`}>
              <span className="text-6xl drop-shadow transition group-hover:scale-110">{ICONS[item.category]}</span>
              <span className={`absolute right-2 top-2 rounded-full px-2 py-1 text-xs font-medium shadow-sm ${item.verified ? "bg-emerald-600 text-white" : "bg-amber-100 text-amber-700"}`}>
                {item.verified ? "Video Verified ✓" : "Not verified"}
              </span>
            </div>
            <div className="flex flex-1 flex-col p-4">
              <h2 className="font-semibold">{item.title}</h2>
              <p className="text-xs text-stone-500">{item.category} · {item.zone}</p>
              <p className="mt-2 flex-1 text-sm text-stone-600">{item.desc}</p>
              <p className="mt-3 text-sm"><b className="rounded-md bg-emerald-100 px-1.5 py-0.5 text-emerald-700">Item ₹0</b> · you pay ₹{F.buyerPays} (delivery + site fee)</p>
              <p className="mb-3 mt-1 text-xs text-stone-500">Donor pays ₹{F.donorPays} · ₹{F.delivery} quick delivery shared</p>
              <button onClick={() => onOpen(item.id)} className={order ? `${btn} border border-emerald-600 text-emerald-700 hover:bg-emerald-50` : primary}>
                {!order ? "Claim (₹0)" : order.step === STEPS.length ? "View receipt" : "Track order"}
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}

function DonateForm({ zone, onAdd }) {
  const [form, setForm] = useState(EMPTY);
  const [notice, setNotice] = useState("");

  const set = (key) => (e) => {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setNotice("");
    setForm({ ...form, [key]: value });
  };

  const submit = (e) => {
    e.preventDefault();
    const title = form.title.trim();
    const desc = form.desc.trim();
    if (!title || !desc) return setNotice("Please add a title and description.");
    if (!form.accepted) return setNotice(`Please accept your ₹${F.donorPays} charges.`);
    const { accepted, ...item } = form;
    onAdd({ ...item, title, desc });
    setForm(EMPTY);
    setNotice("");
  };

  return (
    <form onSubmit={submit} className={`${card} mx-auto max-w-md space-y-3`}>
      <h2 className="font-semibold">Donate an item from {zone}</h2>
      <label className="block text-sm">Title
        <input value={form.title} onChange={set("title")} className={field} />
      </label>
      <label className="block text-sm">Category
        <select value={form.category} onChange={set("category")} className={field}>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <label className="block text-sm">Description
        <textarea rows="3" value={form.desc} onChange={set("desc")} className={field} />
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={form.verified} onChange={set("verified")} />
        Video Verified (I have recorded the item's condition)
      </label>
      <div className="rounded-xl bg-amber-50 p-3 text-sm">
        <p>Item price: <b>₹0</b></p>
        <Rows rows={[["Quick delivery (your share)", F.deliveryDonor], ["Site maintenance (your share)", F.siteDonor]]} total={["You pay", F.donorPays]} />
        <p className="text-xs text-stone-600">Recipient pays ₹{F.buyerPays} (₹{F.deliveryBuyer} delivery + ₹{F.siteBuyer} site).</p>
        <label className="mt-2 flex items-center gap-2 font-medium">
          <input name="accepted" type="checkbox" checked={form.accepted} onChange={set("accepted")} />
          I accept paying ₹{F.donorPays} when the item is dispatched
        </label>
      </div>
      {notice && <p role="alert" className="text-sm text-red-600">{notice}</p>}
      <button className={`${primary} w-full`}>Add to live feed</button>
    </form>
  );
}

function ClaimModal({ item, order, zone, onConfirm, onAdvance, onClose }) {
  const [tip, setTip] = useState(0);
  const fee = order?.tip ?? tip;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm" onClick={onClose}>
      <div role="dialog" aria-modal="true" className="rise max-h-full w-full max-w-sm overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between gap-3">
          <h2 className="font-semibold">{order ? "Order receipt: " : ""}{item.title}</h2>
          <button aria-label="Close" onClick={onClose}>✕</button>
        </div>

        {!order && (
          <fieldset className="mt-4">
            <legend className="text-sm font-medium">Add a Fashion Student (optional)</legend>
            <div className="mt-2 flex gap-2">
              {[0, 5, 10].map((v) => (
                <button key={v} aria-pressed={tip === v} onClick={() => setTip(v)} className={`${btn} flex-1 border ${tip === v ? "border-emerald-600 bg-emerald-50 text-emerald-700" : "border-stone-300"}`}>
                  {v ? `₹${v}` : "None"}
                </button>
              ))}
            </div>
          </fieldset>
        )}

        <Rows
          rows={[["Item price (Free)", 0], ["Quick delivery (your share)", F.deliveryBuyer], ["Site maintenance (your share)", F.siteBuyer], ...(fee ? [["Student designer commission", fee]] : [])]}
          total={["You pay", F.buyerPays + fee]}
        />
        <SplitSummary zone={order?.zone ?? zone} tip={fee} />

        {order ? (
          <Stepper step={order.step} onAdvance={onAdvance} />
        ) : (
          <button onClick={() => onConfirm(tip)} className={`${primary} mt-4 w-full`}>
            Confirm order · ₹{F.buyerPays + tip}
          </button>
        )}
      </div>
    </div>
  );
}

function Rows({ rows, total }) {
  return (
    <dl className="mt-3 space-y-1 rounded-xl bg-stone-50 p-3 text-sm">
      {rows.map(([k, v]) => (
        <div key={k} className="flex justify-between gap-3"><dt>{k}</dt><dd>₹{v.toLocaleString("en-IN")}</dd></div>
      ))}
      {total && (
        <div className="flex justify-between gap-3 border-t border-stone-200 pt-1 font-bold"><dt>{total[0]}</dt><dd>₹{total[1].toLocaleString("en-IN")}</dd></div>
      )}
    </dl>
  );
}

function SplitSummary({ zone, tip }) {
  return (
    <section className="mt-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">Order Fee Summary</h3>
        <span className="rounded-full bg-sky-100 px-2 py-1 text-xs font-medium text-sky-700">📦 {zone} batch</span>
      </div>
      <Rows rows={[["Quick delivery: donor ₹" + F.deliveryDonor + " + buyer ₹" + F.deliveryBuyer, F.delivery], ["Site maintenance: donor ₹" + F.siteDonor + " + buyer ₹" + F.siteBuyer, F.site]]} total={["Order total", F.delivery + F.site]} />
      <Rows rows={[["Buyer pays", F.buyerPays], ["Donor pays", F.donorPays]]} />
      {tip > 0 && <p className="mt-1 text-xs text-stone-500">The ₹{tip} student commission goes to the designer, outside these fees.</p>}
    </section>
  );
}

function Stepper({ step, onAdvance }) {
  return (
    <div className="mt-4">
      <ol className="space-y-2" aria-live="polite">
        {STEPS.map((s, i) => (
          <li key={s} aria-current={i === step ? "step" : undefined} className={`flex items-center gap-2 text-sm ${i < step ? "font-medium" : "text-stone-400"}`}>
            <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs ${i < step ? "bg-emerald-600 text-white" : "bg-stone-200"}`}>
              {i < step ? "✓" : i + 1}
            </span>
            {s}
          </li>
        ))}
      </ol>
      {step < STEPS.length ? (
        <button onClick={onAdvance} className={`${primary} mt-3 w-full`}>{ACTIONS[step]}</button>
      ) : (
        <p className="mt-3 text-center text-sm font-semibold text-emerald-700">Order complete 🎉</p>
      )}
    </div>
  );
}

function AiTab({ booked, onBook }) {
  const [material, setMaterial] = useState("Cardboard");
  return (
    <div className="mx-auto max-w-md space-y-4">
      <section className="rounded-2xl border border-stone-200 bg-white p-4">
        <label className="block text-sm font-semibold">Pick a material
          <select value={material} onChange={(e) => setMaterial(e.target.value)} className={field}>
            {Object.keys(DIY).map((m) => <option key={m}>{m}</option>)}
          </select>
        </label>
        <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm">
          {DIY[material].map((step) => <li key={step}>{step}</li>)}
        </ol>
      </section>
      <section className="rounded-2xl border border-stone-200 bg-white p-4">
        <h2 className="text-sm font-semibold">Student designers</h2>
        {STUDENTS.map((s) => {
          const done = booked.includes(s.name);
          return (
            <div key={s.name} className="mt-3 flex items-center justify-between gap-3 text-sm">
              <p><b>{s.name}</b> · ₹{s.price}<br /><span className="text-stone-500">{s.skill}</span></p>
              <button disabled={done} onClick={() => onBook(s.name)} className={done ? `${btn} text-emerald-700` : primary}>
                {done ? "Booked ✓" : "Book"}
              </button>
            </div>
          );
        })}
      </section>
    </div>
  );
}

function Slider({ label, value, onChange, min, max, step, unit = "" }) {
  return (
    <label className="mt-3 block text-sm">
      <span className="flex justify-between"><span>{label}</span><b>{value.toLocaleString("en-IN")}{unit}</b></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="mt-1 w-full accent-emerald-600" />
    </label>
  );
}

function PitchTab({ orders, booked }) {
  const [monthly, setMonthly] = useState(1000); // orders per month (assumption)
  const [studentPct, setStudentPct] = useState(20); // % of orders adding a student
  const [take, setTake] = useState(20); // platform cut of student fee, %

  const locked = orders.filter((o) => o.step >= 2); // fees locked once stage 2 completes
  const studentPay =
    locked.reduce((a, o) => a + o.tip, 0) +
    STUDENTS.filter((s) => booked.includes(s.name)).reduce((a, s) => a + s.price, 0);

  const studentFees = Math.round(monthly * (studentPct / 100) * 7.5); // avg of ₹5–₹10
  const platformStudent = Math.round((studentFees * take) / 100);
  const revenue = monthly * F.site + platformStudent;

  return (
    <div className="mx-auto max-w-md space-y-4 text-sm">
      <section className={`${card} bg-emerald-50`}>
        <h2 className="text-base font-bold text-emerald-800">Free reuse, paid logistics</h2>
        <p className="mt-1 text-stone-700">Neighbours give away clean waste (cardboard, jars, old clothes) for ₹0. Student designers turn it into products. We earn from a small fee on every delivery, not from the items.</p>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
          {[["1. Donor", "lists with a video check"], ["2. Buyer", "claims for ₹0"], ["3. Rider", "delivers in a zonal batch"]].map(([a, b]) => (
            <div key={a} className="rounded-xl bg-white p-2"><b className="block">{a}</b>{b}</div>
          ))}
        </div>
      </section>

      <section className={card}>
        <h2 className="font-semibold">Per order</h2>
        <Rows rows={[["Item price", 0], ["Quick delivery: donor ₹" + F.deliveryDonor + " + buyer ₹" + F.deliveryBuyer, F.delivery]]} total={["Delivery pool (to riders)", F.delivery]} />
        <Rows rows={[["Site maintenance: donor ₹" + F.siteDonor + " + buyer ₹" + F.siteBuyer, F.site]]} total={["Platform revenue", F.site]} />
        <p className="mt-2 text-xs text-stone-500">Buyer pays ₹{F.buyerPays}, donor pays ₹{F.donorPays}. Optional ₹5–₹10 student fee is extra.</p>
      </section>

      <section className={card}>
        <h2 className="font-semibold">Per 10 Transactions</h2>
        <Rows rows={[["Delivery Pool (10 × ₹" + F.delivery + ")", 10 * F.delivery]]} />
        <Rows rows={[["Donor Maintenance (10 × ₹" + F.siteDonor + ")", 10 * F.siteDonor], ["Buyer Maintenance (10 × ₹" + F.siteBuyer + ")", 10 * F.siteBuyer]]} total={["Maintenance Revenue", 10 * F.site]} />
        <p className="mt-2 text-stone-600">Plus optional ₹5–₹10 student designer commissions on orders that add a student.</p>
      </section>

      <section className={card}>
        <h2 className="font-semibold">Revenue projection <span className="text-xs font-normal text-stone-500">(assumptions, drag to change)</span></h2>
        <Slider label="Orders per month" value={monthly} onChange={setMonthly} min={100} max={10000} step={100} />
        <Slider label="Orders adding a student" value={studentPct} onChange={setStudentPct} min={0} max={100} step={5} unit="%" />
        <Slider label="Platform cut of student fee" value={take} onChange={setTake} min={0} max={30} step={5} unit="%" />
        <Rows rows={[["Delivery pool passed to riders", monthly * F.delivery], ["Maintenance revenue", monthly * F.site], ["Student fees (avg ₹7.50)", studentFees], ["Platform cut of student fees", platformStudent]]} total={["Platform revenue / month", revenue]} />
        <p className="mt-2 text-xs text-stone-500">About ₹{(revenue / monthly).toFixed(2)} per order, before running costs. The student cut rate is an assumption, not a decided policy.</p>
      </section>

      <section className={card}>
        <h2 className="font-semibold">Questions to expect</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-stone-700">
          <li><b>Is ₹3 an order enough?</b> Not alone. Growth levers to test: more pickups per rider batch, a student booking cut, sponsored listings from local businesses and colleges.</li>
          <li><b>Will people pay ₹52 for free items?</b> Run a pilot in one sector and measure claim rate.</li>
          <li><b>Why trust listings?</b> A pre-shipment video check before dispatch.</li>
        </ul>
        <p className="mt-2 text-xs text-stone-500">These are ideas to validate in a pilot, not proven results.</p>
      </section>

      <section className={card}>
        <h2 className="font-semibold">This demo session</h2>
        <p className="text-xs text-stone-500">{locked.length} order(s) with fees locked</p>
        <Rows rows={[["Delivery pool", locked.length * F.delivery], ["Maintenance revenue", locked.length * F.site], ["Student creator earnings (incl. bookings)", studentPay]]} />
      </section>
    </div>
  );
}
