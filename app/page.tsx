"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";
import { motion, AnimatePresence } from "framer-motion";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";
import {
  Wallet, TrendingUp, TrendingDown, Plus, Search, LogOut, LayoutDashboard,
  Receipt, Target, PiggyBank, Sparkles, Pencil, Trash2, X, IndianRupee,
  Utensils, Bike, TrainFront, ShoppingBag, Tv, Lightbulb, Plane, HeartPulse,
  GraduationCap, Clapperboard, Briefcase, Laptop, Coins, Shapes,
} from "lucide-react";

const starterCategories = [
  { name: "Salary", type: "income" }, { name: "Freelance", type: "income" },
  { name: "Pocket Money", type: "income" }, { name: "Other Income", type: "income" },
  { name: "Food & Dining", type: "expense" }, { name: "Food Delivery", type: "expense" },
  { name: "Transport", type: "expense" }, { name: "Shopping", type: "expense" },
  { name: "Subscriptions", type: "expense" }, { name: "Bills & Utilities", type: "expense" },
  { name: "Travel", type: "expense" }, { name: "Health", type: "expense" },
  { name: "Education", type: "expense" }, { name: "Entertainment", type: "expense" },
  { name: "Other", type: "expense" },
];

type Category = { id: string; name: string; type: string };
type Txn = {
  id: string; amount: number; type: string; date: string;
  note: string | null; payment_method: string | null; category_id: string | null;
  categories: { name: string } | null;
};
type Budget = { id: string; category_id: string; limit_amount: number; categories: { name: string } | null };
type Goal = { id: string; title: string; target_amount: number; saved_amount: number; deadline: string | null };

const inr = (n: number) => "₹" + Math.abs(Math.round(n)).toLocaleString("en-IN");
const PALETTE = ["#111111", "#e63b2e", "#177245", "#d99a26", "#315c8c", "#7a4a21", "#5b7553", "#999999"];

const ICONS: Record<string, any> = {
  Salary: Briefcase, Freelance: Laptop, "Pocket Money": Coins, "Other Income": Sparkles,
  "Food & Dining": Utensils, "Food Delivery": Bike, Transport: TrainFront, Shopping: ShoppingBag,
  Subscriptions: Tv, "Bills & Utilities": Lightbulb, Travel: Plane, Health: HeartPulse,
  Education: GraduationCap, Entertainment: Clapperboard, Other: Shapes,
};

function AnimatedNumber({ value }: { value: number }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const start = performance.now();
    const from = shown;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / 700);
      setShown(from + (value - from) * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return <>{value < 0 ? "-" : ""}{inr(shown)}</>;
}

const tooltipStyle = {
  background: "#111111", border: "none", borderRadius: 0, color: "#f4f1ea", fontSize: 13,
};

export default function Home() {
  const [email, setEmail] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [txns, setTxns] = useState<Txn[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [month, setMonth] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [type, setType] = useState("expense");
  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [date, setDate] = useState("");
  const [note, setNote] = useState("");
  const [method, setMethod] = useState("UPI");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [palette, setPalette] = useState(false);
  const [prev, setPrev] = useState({ income: 0, expenses: 0 });
  const [yearRows, setYearRows] = useState<{ date: string; amount: number; type: string }[]>([]);
  const [deepDive, setDeepDive] = useState<string | null>(null);
  const [budgetCategory, setBudgetCategory] = useState("");
  const [budgetLimit, setBudgetLimit] = useState("");
  const [goalTitle, setGoalTitle] = useState("");
  const [goalTarget, setGoalTarget] = useState("");
  const [goalSaved, setGoalSaved] = useState("");
  const router = useRouter();
  const supabase = createClient();

  async function loadAll(m: string) {
    const start = m + "-01";
    const [y, mo] = m.split("-").map(Number);
    const end = new Date(y, mo, 1).toISOString().slice(0, 10);
    const [t, b, g] = await Promise.all([
      supabase.from("transactions")
        .select("id, amount, type, date, note, payment_method, category_id, categories(name)")
        .gte("date", start).lt("date", end).order("date", { ascending: false }),
      supabase.from("budgets").select("id, category_id, limit_amount, categories(name)").eq("month", start),
      supabase.from("goals").select("id, title, target_amount, saved_amount, deadline").order("created_at"),
    ]);
    setTxns((t.data as unknown as Txn[]) ?? []);
    setBudgets((b.data as unknown as Budget[]) ?? []);
    setGoals((g.data as Goal[]) ?? []);
    const prevStart = new Date(y, mo - 2, 1).toISOString().slice(0, 10);
    const { data: prevRows } = await supabase.from("transactions").select("amount, type").gte("date", prevStart).lt("date", start);
    const pr = (prevRows ?? []) as { amount: number; type: string }[];
    const { data: yr } = await supabase.from("transactions").select("date, amount, type")
      .gte("date", m.slice(0, 4) + "-01-01").lt("date", String(Number(m.slice(0, 4)) + 1) + "-01-01");
    setYearRows((yr ?? []) as { date: string; amount: number; type: string }[]);
    setPrev({
      income: pr.filter((r) => r.type === "income").reduce((a, r) => a + Number(r.amount), 0),
      expenses: pr.filter((r) => r.type === "expense").reduce((a, r) => a + Number(r.amount), 0),
    });
  }

  useEffect(() => {
    async function load() {
      const { data } = await supabase.auth.getUser();
      if (!data.user) { router.push("/login"); return; }
      setEmail(data.user.email ?? "");
      let { data: rows } = await supabase.from("categories").select("id, name, type").order("type").order("name");
      if (!rows || rows.length === 0) {
        await supabase.from("categories").insert(starterCategories);
        rows = (await supabase.from("categories").select("id, name, type").order("type").order("name")).data;
      }
      setCategories(rows ?? []);
      const m = new Date().toISOString().slice(0, 7);
      setMonth(m);
      setDate(new Date().toISOString().slice(0, 10));
      loadAll(m);
    }
    load();
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPalette((p) => !p); }
      if (e.key === "Escape") { setPalette(false); setShowForm(false); }
      if (e.key.toLowerCase() === "n" && !(e.target instanceof HTMLInputElement)) setShowForm(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function saveTransaction() {
    const value = Number(amount);
    if (!value || value <= 0) { setMessage("Enter an amount above 0."); return; }
    if (!categoryId) { setMessage("Pick a category."); return; }
    const payload = { category_id: categoryId, amount: value, type, date, note: note || null, payment_method: method };
    const { error } = editingId
      ? await supabase.from("transactions").update(payload).eq("id", editingId)
      : await supabase.from("transactions").insert(payload);
    if (error) { setMessage("Error: " + error.message); return; }
    setMessage(editingId ? "Updated ✅" : "Saved ✅ " + inr(value) + " " + type);
    setEditingId(null); setAmount(""); setNote(""); setShowForm(false);
    loadAll(month);
  }

  function startEdit(t: Txn) {
    setEditingId(t.id); setType(t.type); setAmount(String(t.amount));
    setCategoryId(t.category_id ?? ""); setDate(t.date);
    setNote(t.note ?? ""); setMethod(t.payment_method ?? "UPI");
    setShowForm(true);
  }

  async function deleteTxn(id: string) {
    await supabase.from("transactions").delete().eq("id", id);
    loadAll(month);
  }

  async function saveBudget() {
    const limit = Number(budgetLimit);
    if (!budgetCategory || !limit || limit <= 0) { setMessage("Pick a budget category and limit above 0."); return; }
    const { error } = await supabase.from("budgets").upsert(
      { category_id: budgetCategory, month: month + "-01", limit_amount: limit },
      { onConflict: "user_id,category_id,month" }
    );
    if (error) { setMessage("Error: " + error.message); return; }
    setMessage("Budget saved ✅"); setBudgetLimit(""); loadAll(month);
  }

  async function saveGoal() {
    const target = Number(goalTarget);
    if (!goalTitle || !target || target <= 0) { setMessage("Give the goal a name and target above 0."); return; }
    const { error } = await supabase.from("goals").insert({
      title: goalTitle, target_amount: target, saved_amount: Number(goalSaved) || 0,
    });
    if (error) { setMessage("Error: " + error.message); return; }
    setMessage("Goal saved ✅"); setGoalTitle(""); setGoalTarget(""); setGoalSaved(""); loadAll(month);
  }

  async function addToGoal(g: Goal) {
    const extra = Number(prompt("Add how many rupees to " + g.title + "?") || 0);
    if (!extra || extra <= 0) return;
    await supabase.from("goals").update({ saved_amount: Number(g.saved_amount) + extra }).eq("id", g.id);
    loadAll(month);
  }

  async function logOut() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  const income = txns.filter((t) => t.type === "income").reduce((s, t) => s + Number(t.amount), 0);
  const expenses = txns.filter((t) => t.type === "expense").reduce((s, t) => s + Number(t.amount), 0);
  const savingsRate = income > 0 ? Math.max(0, Math.round(((income - expenses) / income) * 100)) : 0;

  const daily = useMemo(() => {
    if (!month) return [];
    const [y, mo] = month.split("-").map(Number);
    const days = new Date(y, mo, 0).getDate();
    return Array.from({ length: days }, (_, i) => {
      const d = `${month}-${String(i + 1).padStart(2, "0")}`;
      const dayTxns = txns.filter((t) => t.date === d);
      return {
        day: i + 1,
        Income: dayTxns.filter((t) => t.type === "income").reduce((s, t) => s + Number(t.amount), 0),
        Expenses: dayTxns.filter((t) => t.type === "expense").reduce((s, t) => s + Number(t.amount), 0),
      };
    });
  }, [txns, month]);

  const pie = useMemo(() => {
    const map = new Map<string, number>();
    txns.filter((t) => t.type === "expense").forEach((t) => {
      const name = t.categories?.name ?? "Other";
      map.set(name, (map.get(name) ?? 0) + Number(t.amount));
    });
    return [...map.entries()].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [txns]);

  const spentByCategoryId = new Map<string, number>();
  txns.filter((t) => t.type === "expense" && t.category_id).forEach((t) => {
    spentByCategoryId.set(t.category_id!, (spentByCategoryId.get(t.category_id!) ?? 0) + Number(t.amount));
  });

  const filtered = txns.filter((t) => filter === "all" || t.type === filter).filter((t) =>
    (t.note ?? "").toLowerCase().includes(search.toLowerCase()) ||
    (t.categories?.name ?? "").toLowerCase().includes(search.toLowerCase()));

  const topCat = pie[0];
  const biggest = [...txns].filter((t) => t.type === "expense").sort((a, b) => Number(b.amount) - Number(a.amount))[0];
  const activeDays = daily.filter((d) => d.Expenses > 0).length;
  const avgDaily = activeDays ? expenses / activeDays : 0;
  const [yy, mm] = month.split("-").map(Number);
  const daysInMonth = month ? new Date(yy, mm, 0).getDate() : 30;
  const todayDay = month === new Date().toISOString().slice(0, 7) ? new Date().getDate() : daysInMonth;
  const projected = todayDay ? (expenses / todayDay) * daysInMonth : expenses;
  const noSpendDays = daily.slice(0, todayDay).filter((d) => d.Expenses === 0).length;
  const insights = [
    topCat ? `Biggest leak: ${topCat.name} — ${inr(topCat.value)} (${expenses ? Math.round((topCat.value / expenses) * 100) : 0}% of spending).` : "Add expenses and the Ledger starts reading your month.",
    biggest ? `Largest single expense: ${inr(Number(biggest.amount))} on ${biggest.note || biggest.categories?.name || "—"} (${biggest.date}).` : "No expenses recorded yet.",
    `You average ${inr(avgDaily)} on spending days · projected month-end spend ${inr(projected)}.`,
    `${noSpendDays} no-spend day${noSpendDays === 1 ? "" : "s"} so far ${savingsRate >= 30 ? "· savings rate is elite 🏆" : savingsRate > 0 ? "· keep pushing the savings rate." : "."}`,
  ];
  function exportCsv() {
    const rows = [["date", "type", "category", "amount", "method", "note"],
    ...txns.map((t) => [t.date, t.type, t.categories?.name ?? "", String(t.amount), t.payment_method ?? "", t.note ?? ""])];
    const csv = rows.map((r) => r.map((c) => '"' + String(c).replaceAll('"', '""') + '"').join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "ledger-" + month + ".csv"; a.click(); URL.revokeObjectURL(a.href);
  }
  const delta = (now: number, before: number) => before === 0 ? null : Math.round(((now - before) / before) * 100);
  const health = Math.max(0, Math.min(100, Math.round(
    savingsRate * 1.4 + (budgets.length ? 15 : 0) + (goals.length ? 15 : 0) + Math.min(20, noSpendDays)
  )));
  const healthLabel = health >= 75 ? "Excellent — front page material" : health >= 50 ? "Healthy, keep the discipline" : health >= 25 ? "Recovering — watch the leaks" : "Critical — Editor demands a budget";
  const recurringMap = new Map<string, { label: string; amount: number; count: number }>();
  txns.filter((t) => t.type === "expense").forEach((t) => {
    const label = (t.note || t.categories?.name || "Expense").trim();
    const key = label.toLowerCase() + "|" + t.amount;
    const cur = recurringMap.get(key) ?? { label, amount: Number(t.amount), count: 0 };
    cur.count += 1; recurringMap.set(key, cur);
  });
  const recurring = [...recurringMap.values()].filter((r) => r.count >= 2).sort((a, b) => b.amount * b.count - a.amount * a.count);
  const yearData = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((label, i) => {
    const key = month.slice(0, 4) + "-" + String(i + 1).padStart(2, "0");
    const rows = yearRows.filter((r) => r.date.startsWith(key));
    return {
      label,
      Income: rows.filter((r) => r.type === "income").reduce((a, r) => a + Number(r.amount), 0),
      Expenses: rows.filter((r) => r.type === "expense").reduce((a, r) => a + Number(r.amount), 0)
    };
  });
  const daysLeft = Math.max(1, daysInMonth - todayDay + 1);
  const safeToday = Math.max(0, (income - expenses) / daysLeft);
  let streak = 0;
  for (let d = todayDay - 1; d >= 0; d--) { if (daily[d]?.Expenses === 0) streak++; else break; }
  const badges = [
    { icon: "🏆", label: "First entry", got: txns.length > 0 },
    { icon: "🧊", label: "5 no-spend days", got: noSpendDays >= 5 },
    { icon: "🎯", label: "Budget set", got: budgets.length > 0 },
    { icon: "🐷", label: "Goal created", got: goals.length > 0 },
    { icon: "💎", label: "30% saver", got: savingsRate >= 30 },
    { icon: "🔥", label: "3-day streak", got: streak >= 3 },
    { icon: "📰", label: "Health 75+", got: health >= 75 },
    { icon: "⚖️", label: "In the green", got: income > expenses && income > 0 },
  ];
  const diveTxns = deepDive ? txns.filter((t) => (t.categories?.name ?? "Other") === deepDive) : [];
  const inputClass = "w-full border-2 border-[#111111] bg-white px-3.5 py-2.5 text-[#111111] placeholder:text-zinc-600 outline-none transition focus:shadow-[4px_4px_0_#e63b2e]";
  const card = "border-2 border-[#111111] bg-[#fbf9f4] p-6 shadow-[8px_8px_0_#111111] transition duration-300 hover:-translate-y-0.5 hover:shadow-[12px_12px_0_#111111]";
  const navItem = "flex items-center gap-3 border-b border-[#111111]/15 px-2 py-3 text-sm font-semibold uppercase tracking-wider transition hover:bg-[#111111] hover:text-[#f4f1ea]";

  const kpis = [
    { label: "Balance this month", value: income - expenses, icon: Wallet, grad: "from-[#177245] to-[#177245]", glow: "shadow-emerald-500/30" },
    { label: "Income", value: income, icon: TrendingUp, grad: "from-[#315c8c] to-[#315c8c]", glow: "shadow-sky-500/30" },
    { label: "Expenses", value: expenses, icon: TrendingDown, grad: "from-[#e63b2e] to-[#e63b2e]", glow: "shadow-rose-500/30" },
    { label: "Savings rate", value: savingsRate, icon: PiggyBank, grad: "from-[#111111] to-[#111111]", glow: "shadow-fuchsia-500/30", suffix: "%" },
  ];

  return (
    <main className="min-h-screen bg-[#f4f1ea] text-[#111111] selection:bg-[#e63b2e] selection:text-white">
      <style>{`@media print { aside, button { display: none !important; } main { background: #fff !important; } }`}</style>


      <div className="relative mx-auto flex max-w-[1400px] gap-6 p-4 sm:p-6">
        {/* Sidebar */}
        <aside className="sticky top-6 hidden h-[calc(100vh-3rem)] w-60 shrink-0 flex-col border-2 border-[#111111] bg-[#fbf9f4] p-5 shadow-[8px_8px_0_#111111] lg:flex">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#e63b2e]">The ₹ Ledger · Est. 2026</p>
          <h1 className="mt-2 font-serif text-4xl font-black leading-[0.95] tracking-tight">Money,<br />mastered.</h1>
          <nav className="mt-8 space-y-1">
            <a href="#overview" className={navItem}><LayoutDashboard size={18} /> Overview</a>
            <a href="#charts" className={navItem}><TrendingUp size={18} /> Charts</a>
            <a href="#budgets" className={navItem}><Target size={18} /> Budgets</a>
            <a href="#goals" className={navItem}><PiggyBank size={18} /> Goals</a>
            <a href="#transactions" className={navItem}><Receipt size={18} /> Transactions</a>
          </nav>
          <button onClick={() => setShowForm(true)}
            className="mt-8 flex items-center justify-center gap-2 rounded-none bg-[#111111] px-4 py-3 font-bold uppercase tracking-wider text-[#f4f1ea] shadow-[5px_5px_0_#e63b2e] transition hover:-translate-y-0.5">
            <Plus size={18} /> Add transaction
          </button>
          <p className="mt-2 text-center text-xs text-zinc-500">Press <kbd className="rounded bg-[#111111]/10 px-1.5 py-0.5">N</kbd> anywhere</p>
          <div className="mt-auto border-t border-[#111111]/20 pt-4">
            <p className="truncate text-xs text-zinc-600">{email}</p>
            <button onClick={logOut} className="mt-2 flex items-center gap-2 text-sm text-zinc-700 transition hover:text-white">
              <LogOut size={16} /> Log out
            </button>
          </div>
        </aside>

        {/* Content */}
        <section className="min-w-0 flex-1" id="overview">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#e63b2e]">Monthly statement</p><h2 className="font-serif text-6xl font-black leading-none tracking-tight">The Ledger<span className="text-[#e63b2e]">.</span></h2>
              <p className="text-sm text-zinc-600">Your money, in rupees — beautifully under control.</p>
            </div>
            <div className="flex items-center gap-3">
              <input type="month" value={month}
                onChange={(e) => { setMonth(e.target.value); loadAll(e.target.value); }}
                className="rounded-none border border-[#111111] bg-white px-4 py-2 text-white " />
              <button onClick={() => setShowForm(true)}
                className="flex items-center gap-2 rounded-none bg-[#111111] px-5 py-2.5 font-bold uppercase tracking-wider text-[#f4f1ea] shadow-[5px_5px_0_#e63b2e] transition hover:-translate-y-0.5 lg:hidden">
                <Plus size={18} /> Add
              </button>
            </div>
          </div>

          {message && (
            <motion.p initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
              className="mt-4 inline-block rounded-none border border-emerald-400/30 bg-emerald-400/10 px-4 py-1.5 text-sm font-medium text-[#177245]">
              {message}
            </motion.p>
          )}

          {/* KPI cards */}
          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {kpis.map((k, i) => (
              <motion.div key={k.label} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                className="group border-2 border-[#111111] bg-[#fbf9f4] p-5 shadow-[6px_6px_0_#111111] transition duration-300 hover:-translate-y-1 hover:shadow-[10px_10px_0_#e63b2e]">
                <div className={`inline-flex rounded-none bg-gradient-to-br ${k.grad} p-3 shadow-lg ${k.glow} transition group-hover:scale-110`}>
                  <k.icon size={22} className="text-white" />
                </div>
                <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-zinc-600">{k.label}</p>
                <p className="mt-1 font-serif text-4xl font-black tracking-tight">
                  {k.suffix ? <>{k.value}{k.suffix}</> : <AnimatedNumber value={k.value} />}
                </p>
              </motion.div>
            ))}
          </div>

          {/* Insights */}
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }}
            className="mt-6 border-2 border-[#111111] bg-[#111111] p-6 text-[#f4f1ea] shadow-[8px_8px_0_#e63b2e]">
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#e63b2e]">Editor's notes · read of the month</p>
            <div className="mt-3 grid gap-4 md:grid-cols-2">
              {insights.map((line, i) => (
                <p key={i} className="font-serif text-xl leading-snug"><span className="mr-2 font-black text-[#e63b2e]">{i + 1}.</span>{line}</p>
              ))}
            </div>
          </motion.div>

          {/* Charts */}
          <div className="mt-6 grid gap-6 xl:grid-cols-5" id="charts">
            <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className={card + " xl:col-span-3"}>
              <h3 className="font-serif text-2xl font-black tracking-tight">📈 Cash flow this month</h3>
              <p className="mb-4 text-sm text-zinc-600">Daily income vs expenses — hover any point.</p>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={daily}>
                    <defs>
                      <linearGradient id="gIn" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#177245" stopOpacity={0.55} /><stop offset="100%" stopColor="#177245" stopOpacity={0.02} />
                      </linearGradient>
                      <linearGradient id="gOut" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#e63b2e" stopOpacity={0.55} /><stop offset="100%" stopColor="#e63b2e" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="rgba(17,17,17,0.12)" vertical={false} />
                    <XAxis dataKey="day" tick={{ fill: "#555555", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "#555555", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v: number) => "₹" + v} width={64} />
                    <Tooltip contentStyle={tooltipStyle} formatter={(v: any) => inr(Number(v))} labelFormatter={(d: any) => "Day " + d} />
                    <Area type="monotone" dataKey="Income" stroke="#177245" strokeWidth={2.5} fill="url(#gIn)" />
                    <Area type="monotone" dataKey="Expenses" stroke="#e63b2e" strokeWidth={2.5} fill="url(#gOut)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.22 }} className={card + " xl:col-span-2"}>
              <h3 className="font-serif text-2xl font-black tracking-tight">🌈 Where your money went</h3>
              <div className="relative mx-auto h-56 max-w-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pie.length ? pie : [{ name: "No expenses yet", value: 1 }]} dataKey="value" nameKey="name"
                      innerRadius={68} outerRadius={95} paddingAngle={3} cornerRadius={8} stroke="none">
                      {(pie.length ? pie : [{ name: "x", value: 1 }]).map((_, i) => (
                        <Cell key={i} fill={pie.length ? PALETTE[i % PALETTE.length] : "rgba(17,17,17,0.10)"} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} formatter={(v: any) => inr(Number(v))} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <p className="text-[11px] uppercase tracking-widest text-zinc-600">Spent</p>
                  <p className="text-xl font-extrabold">{inr(expenses)}</p>
                </div>
              </div>
              <div className="mt-2 space-y-1.5">
                {pie.slice(0, 5).map((p, i) => {
                  const Icon = ICONS[p.name] ?? Shapes;
                  return (
                    <button key={p.name} onClick={() => setDeepDive(p.name)} className="flex w-full items-center gap-2 text-left text-sm text-zinc-700 transition hover:bg-[#111111]/5">
                      <span className="h-2.5 w-2.5 rounded-none" style={{ background: PALETTE[i % PALETTE.length] }} />
                      <Icon size={15} /> {p.name}
                      <span className="ml-auto font-semibold">{inr(p.value)} →</span>
                    </button>
                  );
                })}
                {pie.length === 0 && <p className="text-sm text-zinc-500">Add an expense and watch the ring light up.</p>}
              </div>
            </motion.div>
          </div>

          {/* Daily bars */}
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.28 }} className={card + " mt-6"}>
            <h3 className="font-serif text-2xl font-black tracking-tight">📊 Daily spending rhythm</h3>
            <div className="mt-4 h-44">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={daily}>
                  <defs>
                    <linearGradient id="gBar" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#e63b2e" /><stop offset="100%" stopColor="#111111" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="rgba(17,17,17,0.12)" vertical={false} />
                  <XAxis dataKey="day" tick={{ fill: "#555555", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "#555555", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v: number) => "₹" + v} width={64} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v: any) => inr(Number(v))} labelFormatter={(d: any) => "Day " + d} cursor={{ fill: "rgba(255,255,255,0.05)" }} />
                  <Bar dataKey="Expenses" fill="url(#gBar)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className={card + " mt-6"}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-serif text-2xl font-black tracking-tight">Spending heatmap</h3>
              <button onClick={exportCsv} className="border-2 border-[#111111] bg-white px-4 py-2 text-sm font-bold uppercase tracking-wider transition hover:bg-[#111111] hover:text-[#f4f1ea]">Export CSV ↓</button>
            </div>
            <p className="mb-4 text-sm text-zinc-600">Every square is a day. Darker red, heavier spending. Hover to inspect.</p>
            <div className="flex flex-wrap gap-1.5">
              {daily.map((d) => {
                const max = Math.max(...daily.map((x) => x.Expenses), 1);
                const intensity = d.Expenses / max;
                return (
                  <div key={d.day} title={`Day ${d.day}: ${inr(d.Expenses)} spent`}
                    className="flex h-9 w-9 items-center justify-center border border-[#111111]/25 text-[11px] font-semibold transition hover:scale-110"
                    style={{
                      background: d.Expenses === 0 ? "#fbf9f4" : `rgba(230,59,46,${0.15 + intensity * 0.85})`,
                      color: intensity > 0.55 ? "#fff" : "#111111"
                    }}>
                    {d.day}
                  </div>
                );
              })}
            </div>
          </motion.div>

          <div className="mt-6 grid gap-6 xl:grid-cols-3">
            <div className={card}>
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#e63b2e]">Money health score</p>
              <div className="mt-3 flex items-end gap-2">
                <span className="font-serif text-7xl font-black leading-none">{health}</span>
                <span className="pb-1 text-zinc-500">/ 100</span>
              </div>
              <div className="mt-3 h-3 border-2 border-[#111111] bg-white">
                <motion.div initial={{ width: 0 }} animate={{ width: health + "%" }} transition={{ duration: 1 }}
                  className={"h-full " + (health >= 50 ? "bg-[#177245]" : "bg-[#e63b2e]")} />
              </div>
              <p className="mt-3 font-serif text-lg font-bold">{healthLabel}</p>
              <p className="text-sm text-zinc-600">From savings rate, budgets, goals and no-spend days.</p>
            </div>
            <div className={card}>
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#e63b2e]">This month vs last</p>
              {[
                { label: "Income", now: income, d: delta(income, prev.income), goodUp: true },
                { label: "Expenses", now: expenses, d: delta(expenses, prev.expenses), goodUp: false },
                { label: "Balance", now: income - expenses, d: delta(income - expenses, prev.income - prev.expenses), goodUp: true },
              ].map((r) => (
                <div key={r.label} className="mt-4 flex items-baseline justify-between border-b border-[#111111]/15 pb-3">
                  <span className="font-serif text-lg font-bold">{r.label}</span>
                  <span className="text-right">
                    <span className="font-serif text-2xl font-black">{inr(r.now)}</span>
                    <span className={"ml-2 text-sm font-bold " + (r.d === null ? "text-zinc-500" : (r.d >= 0) === r.goodUp ? "text-[#177245]" : "text-[#e63b2e]")}>
                      {r.d === null ? "no last month" : (r.d >= 0 ? "▲ " : "▼ ") + Math.abs(r.d) + "%"}
                    </span>
                  </span>
                </div>
              ))}
              <button onClick={() => window.print()}
                className="mt-5 w-full border-2 border-[#111111] bg-[#111111] py-2.5 font-bold uppercase tracking-wider text-[#f4f1ea] shadow-[5px_5px_0_#e63b2e] transition hover:-translate-y-0.5">
                Print statement ⎙
              </button>
            </div>
            <div className={card}>
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#e63b2e]">Recurring detector</p>
              {recurring.length === 0 && <p className="mt-4 font-serif text-lg">No repeat charges spotted. Clean ledger.</p>}
              {recurring.slice(0, 5).map((r) => (
                <div key={r.label + r.amount} className="mt-4 flex items-baseline justify-between border-b border-[#111111]/15 pb-3">
                  <span><span className="font-serif text-lg font-bold">{r.label}</span>
                    <span className="ml-2 bg-[#e63b2e] px-2 py-0.5 text-xs font-bold text-white">×{r.count}</span></span>
                  <span className="font-serif text-xl font-black">{inr(r.amount * r.count)}</span>
                </div>
              ))}
              <p className="mt-3 text-sm text-zinc-600">Same charge, same amount, more than once — subscriptions hide here.</p>
            </div>
          </div>

          <div className="mt-6 grid gap-6 xl:grid-cols-3">
            <div className="border-2 border-[#111111] bg-[#e63b2e] p-6 text-white shadow-[8px_8px_0_#111111]">
              <p className="text-xs font-bold uppercase tracking-[0.3em]">Safe to spend today</p>
              <p className="mt-2 font-serif text-6xl font-black leading-none">{inr(safeToday)}</p>
              <p className="mt-3 text-sm text-white/85">Balance spread over the {daysLeft} day{daysLeft === 1 ? "" : "s"} left this month. Stay under it and the month ends green.</p>
              <p className="mt-4 inline-block bg-white px-3 py-1 font-serif text-lg font-black text-[#111111]">🔥 {streak}-day no-spend streak</p>
            </div>
            <div className={card + " xl:col-span-2"}>
              <h3 className="font-serif text-2xl font-black tracking-tight">The year in money · {month.slice(0, 4)}</h3>
              <div className="mt-4 h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={yearData}>
                    <CartesianGrid stroke="rgba(17,17,17,0.12)" vertical={false} />
                    <XAxis dataKey="label" tick={{ fill: "#555555", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "#555555", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v: number) => "₹" + v} width={64} />
                    <Tooltip contentStyle={tooltipStyle} formatter={(v: any) => inr(Number(v))} cursor={{ fill: "rgba(17,17,17,0.05)" }} />
                    <Bar dataKey="Income" fill="#177245" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Expenses" fill="#e63b2e" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className={card + " mt-6"}>
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#e63b2e]">Honours board</p>
            <div className="mt-4 flex flex-wrap gap-3">
              {badges.map((b) => (
                <span key={b.label} className={"border-2 border-[#111111] px-4 py-2 font-serif text-base font-bold " +
                  (b.got ? "bg-[#111111] text-[#f4f1ea] shadow-[4px_4px_0_#e63b2e]" : "bg-white text-zinc-400 opacity-60")}>
                  {b.icon} {b.label}{b.got ? " ✓" : ""}
                </span>
              ))}
            </div>
          </div>

          {/* Budgets + Goals */}
          <div className="mt-6 grid gap-6 xl:grid-cols-2">
            <div className={card} id="budgets">
              <h3 className="mb-4 flex items-center gap-2 font-serif text-2xl font-black tracking-tight"><Target size={18} className="text-[#177245]" /> Budgets</h3>
              <div className="grid gap-3 sm:grid-cols-3">
                <select className={inputClass} value={budgetCategory} onChange={(e) => setBudgetCategory(e.target.value)}>
                  <option value="">Expense category</option>
                  {categories.filter((c) => c.type === "expense").map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <input className={inputClass} type="number" min="0" placeholder="Monthly limit ₹" value={budgetLimit} onChange={(e) => setBudgetLimit(e.target.value)} />
                <button onClick={saveBudget} className="rounded-none bg-[#111111] px-4 py-2.5 font-bold uppercase tracking-wider text-[#f4f1ea] transition hover:bg-[#e63b2e]">Set budget</button>
              </div>
              {budgets.length === 0 && <p className="mt-4 text-sm text-zinc-500">No budgets for this month yet.</p>}
              {budgets.map((b) => {
                const spent = spentByCategoryId.get(b.category_id) ?? 0;
                const pct = Math.min(100, (spent / Number(b.limit_amount)) * 100);
                const warn = pct >= 100 ? "Over budget 🚨" : pct >= 80 ? "80% used ⚠️" : "";
                const Icon = ICONS[b.categories?.name ?? ""] ?? Shapes;
                return (
                  <div key={b.id} className="mt-5">
                    <div className="mb-1.5 flex justify-between text-sm">
                      <span className="flex items-center gap-2"><Icon size={15} /> {b.categories?.name ?? "Category"}
                        {warn && <span className="font-medium text-[#e63b2e]">{warn}</span>}</span>
                      <span>{inr(spent)} / {inr(Number(b.limit_amount))}
                        <button onClick={async () => { await supabase.from("budgets").delete().eq("id", b.id); loadAll(month); }}
                          className="ml-3 text-[#e63b2e] underline-offset-4 hover:underline">Delete</button>
                      </span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-none bg-[#111111]/10">
                      <motion.div initial={{ width: 0 }} animate={{ width: pct + "%" }} transition={{ duration: 0.8, ease: "easeOut" }}
                        className={"h-full rounded-none " + (pct >= 100 ? "bg-[#e63b2e]" : pct >= 80 ? "bg-[#d99a26]" : "bg-gradient-to-r from-[#177245] to-[#177245]")} />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className={card} id="goals">
              <h3 className="mb-4 flex items-center gap-2 font-serif text-2xl font-black tracking-tight"><PiggyBank size={18} className="text-[#e63b2e]" /> Savings goals</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <input className={inputClass} placeholder="Goal — e.g. New phone" value={goalTitle} onChange={(e) => setGoalTitle(e.target.value)} />
                <input className={inputClass} type="number" min="0" placeholder="Target ₹" value={goalTarget} onChange={(e) => setGoalTarget(e.target.value)} />
                <input className={inputClass} type="number" min="0" placeholder="Saved so far ₹" value={goalSaved} onChange={(e) => setGoalSaved(e.target.value)} />
                <button onClick={saveGoal} className="rounded-none bg-[#e63b2e] px-4 py-2.5 font-bold uppercase tracking-wider text-white transition hover:bg-[#111111]">Add goal</button>
              </div>
              {goals.length === 0 && <p className="mt-4 text-sm text-zinc-500">No goals yet — dream something up.</p>}
              <div className="mt-4 flex flex-wrap gap-5">
                {goals.map((g) => {
                  const pct = Math.min(100, (Number(g.saved_amount) / Number(g.target_amount)) * 100);
                  return (
                    <div key={g.id} className="flex flex-col items-center text-center">
                      <div className="relative h-28 w-28">
                        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
                          <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(17,17,17,0.12)" strokeWidth="11" />
                          <motion.circle cx="60" cy="60" r="50" fill="none" stroke="#e63b2e" strokeWidth="11" strokeLinecap="round"
                            strokeDasharray="314.2" initial={{ strokeDashoffset: 314.2 }}
                            animate={{ strokeDashoffset: 314.2 * (1 - pct / 100) }} transition={{ duration: 1, ease: "easeOut" }} />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center text-lg font-extrabold">{Math.round(pct)}%</div>
                      </div>
                      <p className="mt-2 max-w-[130px] truncate text-sm font-medium">{g.title}</p>
                      <p className="text-xs text-zinc-600">{inr(Number(g.saved_amount))} / {inr(Number(g.target_amount))}</p>
                      <div className="mt-1 flex gap-3 text-xs">
                        <button onClick={() => addToGoal(g)} className="text-[#177245] underline-offset-4 hover:underline">Add ₹</button>
                        <button onClick={async () => { await supabase.from("goals").delete().eq("id", g.id); loadAll(month); }}
                          className="text-[#e63b2e] underline-offset-4 hover:underline">Delete</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Transactions */}
          <div className={card + " mt-6"} id="transactions">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h3 className="flex items-center gap-2 font-semibold"><Receipt size={18} className="text-[#315c8c]" /> Transactions</h3>
              <div className="flex border-2 border-[#111111]">
                {["all", "income", "expense"].map((f) => (
                  <button key={f} onClick={() => setFilter(f)}
                    className={"px-4 py-2 text-sm font-bold uppercase tracking-wider transition " + (filter === f ? "bg-[#111111] text-[#f4f1ea]" : "bg-white hover:bg-[#111111]/5")}>{f}</button>
                ))}
              </div>
              <div className="relative">
                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search note or category…"
                  className="w-64 rounded-none border border-[#111111]/20 bg-white py-2 pl-10 pr-4 text-sm text-white placeholder:text-zinc-500 outline-none focus:border-[#111111]" />
              </div>
            </div>
            {filtered.length === 0 && <p className="text-sm text-zinc-500">Nothing here yet — press N to add your first entry.</p>}
            <AnimatePresence>
              {filtered.map((t) => {
                const Icon = ICONS[t.categories?.name ?? ""] ?? Shapes;
                return (
                  <motion.div key={t.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -24 }}
                    className="flex items-center justify-between border-b border-[#111111]/15 py-3.5 last:border-0">
                    <div className="flex items-center gap-3">
                      <span className={"flex h-11 w-11 items-center justify-center rounded-none " +
                        (t.type === "income" ? "bg-[#177245]/10 text-[#177245]" : "bg-[#e63b2e]/10 text-[#e63b2e]")}>
                        <Icon size={20} />
                      </span>
                      <div>
                        <p className="font-medium">{t.note || t.categories?.name || "Transaction"}</p>
                        <p className="text-sm text-zinc-500">{t.categories?.name ?? "—"} · {t.date} · {t.payment_method ?? ""}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <p className={t.type === "income" ? "font-bold text-[#177245]" : "font-bold text-[#e63b2e]"}>
                        {t.type === "income" ? "+" : "-"}{inr(Number(t.amount))}
                      </p>
                      <button onClick={() => startEdit(t)} className="rounded-none p-2 text-zinc-600 transition hover:bg-[#111111]/10 hover:text-white"><Pencil size={15} /></button>
                      <button onClick={() => deleteTxn(t.id)} className="rounded-none p-2 text-zinc-600 transition hover:bg-[#e63b2e]/10 hover:text-[#e63b2e]"><Trash2 size={15} /></button>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          <p className="mt-8 text-center text-sm text-zinc-600">Built by Abhishek Sinha · Next.js + Supabase</p>
        </section>
      </div>

      <AnimatePresence>
        {deepDive && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end justify-center bg-[#111111]/70 p-4 sm:items-center" onClick={() => setDeepDive(null)}>
            <motion.div initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 60, opacity: 0 }}
              className="max-h-[80vh] w-full max-w-lg overflow-y-auto border-2 border-[#111111] bg-[#fbf9f4] p-6 shadow-[12px_12px_0_#e63b2e]"
              onClick={(e) => e.stopPropagation()}>
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#e63b2e]">Category deep-dive</p>
              <h3 className="mt-1 font-serif text-4xl font-black">{deepDive}</h3>
              <p className="mt-1 text-zinc-600">{diveTxns.length} entries · {inr(diveTxns.reduce((a, t) => a + Number(t.amount), 0))} total · avg {inr(diveTxns.length ? diveTxns.reduce((a, t) => a + Number(t.amount), 0) / diveTxns.length : 0)}</p>
              {diveTxns.map((t) => (
                <div key={t.id} className="flex justify-between border-b border-[#111111]/15 py-3">
                  <span>{t.note || deepDive}<span className="block text-sm text-zinc-500">{t.date} · {t.payment_method ?? ""}</span></span>
                  <span className="font-serif text-lg font-black">-{inr(Number(t.amount))}</span>
                </div>
              ))}
              <button onClick={() => setDeepDive(null)}
                className="mt-5 w-full border-2 border-[#111111] bg-[#111111] py-2.5 font-bold uppercase tracking-wider text-[#f4f1ea]">Close</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {palette && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-start justify-center bg-[#111111]/70 p-4 pt-24" onClick={() => setPalette(false)}>
            <motion.div initial={{ y: -24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -24, opacity: 0 }}
              className="w-full max-w-md border-2 border-[#111111] bg-[#fbf9f4] p-3 shadow-[12px_12px_0_#e63b2e]" onClick={(e) => e.stopPropagation()}>
              <p className="px-3 pb-2 pt-1 text-xs font-bold uppercase tracking-[0.3em] text-[#e63b2e]">Command palette</p>
              {[
                { label: "＋ Add transaction", run: () => setShowForm(true) },
                { label: "↓ Export this month as CSV", run: exportCsv },
                { label: "◉ Go to charts", run: () => document.getElementById("charts")?.scrollIntoView({ behavior: "smooth" }) },
                { label: "◎ Go to budgets", run: () => document.getElementById("budgets")?.scrollIntoView({ behavior: "smooth" }) },
                { label: "⬢ Go to goals", run: () => document.getElementById("goals")?.scrollIntoView({ behavior: "smooth" }) },
                { label: "☰ Go to transactions", run: () => document.getElementById("transactions")?.scrollIntoView({ behavior: "smooth" }) },
              ].map((c) => (
                <button key={c.label} onClick={() => { setPalette(false); c.run(); }}
                  className="block w-full px-3 py-3 text-left font-serif text-lg font-bold transition hover:bg-[#111111] hover:text-[#f4f1ea]">{c.label}</button>
              ))}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating add button */}
      <motion.button whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.94 }} onClick={() => setShowForm(true)}
        className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-none bg-[#e63b2e] text-white shadow-[6px_6px_0_#111111]">
        <Plus size={26} />
      </motion.button>

      {/* Add / edit modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end justify-center bg-[#111111]/70 p-4 sm:items-center"
            onClick={() => setShowForm(false)}>
            <motion.div initial={{ y: 60, opacity: 0, scale: 0.97 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 60, opacity: 0 }}
              transition={{ type: "spring", damping: 26, stiffness: 300 }}
              className="w-full max-w-lg rounded-none border-2 border-[#111111] bg-[#fbf9f4] p-6 shadow-[12px_12px_0_#e63b2e]"
              onClick={(e) => e.stopPropagation()}>
              <div className="mb-5 flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-lg font-bold">
                  <IndianRupee size={20} className="text-[#177245]" />
                  {editingId ? "Edit transaction" : "Add transaction"}
                </h3>
                <button onClick={() => setShowForm(false)} className="rounded-none p-2 text-zinc-600 hover:bg-[#111111]/10 hover:text-white"><X size={18} /></button>
              </div>
              <div className="mb-4 grid grid-cols-2 gap-2 rounded-none border border-[#111111]/20 bg-white p-1.5">
                <button onClick={() => { setType("expense"); setCategoryId(""); }}
                  className={"rounded-none py-2.5 text-sm font-semibold transition " + (type === "expense" ? "bg-[#e63b2e] text-white" : "text-zinc-700")}>Expense</button>
                <button onClick={() => { setType("income"); setCategoryId(""); }}
                  className={"rounded-none py-2.5 text-sm font-semibold transition " + (type === "income" ? "bg-[#177245] text-white" : "text-zinc-700")}>Income</button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <input className={inputClass} type="number" min="0" placeholder="Amount ₹" value={amount} onChange={(e) => setAmount(e.target.value)} autoFocus />
                <select className={inputClass} value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                  <option value="">Pick category</option>
                  {categories.filter((c) => c.type === type).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <div className="flex flex-wrap gap-2 sm:col-span-2">
                  {[50, 100, 200, 500, 1000].map((v) => (
                    <button key={v} onClick={() => setAmount(String(v))}
                      className="rounded-none border border-[#111111] bg-white px-4 py-1.5 text-sm transition hover:border-emerald-400/50 hover:bg-emerald-400/10">₹{v}</button>
                  ))}
                </div>
                <input className={inputClass} type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                <select className={inputClass} value={method} onChange={(e) => setMethod(e.target.value)}>
                  <option>UPI</option><option>Cash</option><option>Card</option><option>Bank</option>
                </select>
                <input className={inputClass + " sm:col-span-2"} placeholder="Note (optional)" value={note} onChange={(e) => setNote(e.target.value)} />
              </div>
              <button onClick={saveTransaction}
                className="mt-5 w-full rounded-none bg-[#111111] py-3 font-bold uppercase tracking-wider text-[#f4f1ea] shadow-[5px_5px_0_#e63b2e] transition hover:-translate-y-0.5">
                {editingId ? "Save changes" : "Save transaction"}
              </button>
              {message && <p className="mt-3 text-center text-sm text-zinc-700">{message}</p>}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
