"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";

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

const inr = (n: number) => "₹" + Math.abs(n).toLocaleString("en-IN");

export default function Home() {
  const [email, setEmail] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [txns, setTxns] = useState<Txn[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [editingId, setEditingId] = useState<string | null>(null);
  const [type, setType] = useState("expense");
  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState("");
  const [method, setMethod] = useState("UPI");
  const [message, setMessage] = useState("");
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
      loadAll(month);
    }
    load();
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
    setEditingId(null); setAmount(""); setNote("");
    loadAll(month);
  }

  function startEdit(t: Txn) {
    setEditingId(t.id); setType(t.type); setAmount(String(t.amount));
    setCategoryId(t.category_id ?? ""); setDate(t.date);
    setNote(t.note ?? ""); setMethod(t.payment_method ?? "UPI");
    window.scrollTo({ top: 0, behavior: "smooth" });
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
    setMessage("Budget saved ✅"); setBudgetLimit("");
    loadAll(month);
  }

  async function deleteBudget(id: string) {
    await supabase.from("budgets").delete().eq("id", id);
    loadAll(month);
  }

  async function saveGoal() {
    const target = Number(goalTarget);
    if (!goalTitle || !target || target <= 0) { setMessage("Give the goal a name and target above 0."); return; }
    const { error } = await supabase.from("goals").insert({
      title: goalTitle, target_amount: target, saved_amount: Number(goalSaved) || 0,
    });
    if (error) { setMessage("Error: " + error.message); return; }
    setMessage("Goal saved ✅"); setGoalTitle(""); setGoalTarget(""); setGoalSaved("");
    loadAll(month);
  }

  async function addToGoal(g: Goal) {
    const extra = Number(prompt("Add how many rupees to " + g.title + "?") || 0);
    if (!extra || extra <= 0) return;
    await supabase.from("goals").update({ saved_amount: Number(g.saved_amount) + extra }).eq("id", g.id);
    loadAll(month);
  }

  async function deleteGoal(id: string) {
    await supabase.from("goals").delete().eq("id", id);
    loadAll(month);
  }

  async function logOut() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  const income = txns.filter((t) => t.type === "income").reduce((s, t) => s + Number(t.amount), 0);
  const expenses = txns.filter((t) => t.type === "expense").reduce((s, t) => s + Number(t.amount), 0);
  const byCategory = new Map<string, number>();
  txns.filter((t) => t.type === "expense").forEach((t) => {
    const name = t.categories?.name ?? "Other";
    byCategory.set(name, (byCategory.get(name) ?? 0) + Number(t.amount));
  });
  const chart = [...byCategory.entries()].sort((a, b) => b[1] - a[1]);
  const maxChart = chart.length ? chart[0][1] : 1;
  const spentByCategoryId = new Map<string, number>();
  txns.filter((t) => t.type === "expense" && t.category_id).forEach((t) => {
    spentByCategoryId.set(t.category_id!, (spentByCategoryId.get(t.category_id!) ?? 0) + Number(t.amount));
  });

  const inputClass = "w-full rounded-lg border bg-white px-3 py-2 text-zinc-900";
  const card = "mt-6 rounded-2xl bg-white p-6 shadow-sm";

  return (
    <main className="min-h-screen bg-zinc-50 p-6 text-zinc-900">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold">Personal Finance Tracker</h1>
            <p className="text-zinc-500">Your money, in rupees — at a glance.</p>
            {email && <p className="mt-1 text-sm text-zinc-400">Logged in as {email}</p>}
          </div>
          <button className="rounded-lg border bg-white px-4 py-2" onClick={logOut}>Log out</button>
        </div>

        <div className="mt-6 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Month</h2>
          <input type="month" value={month}
            onChange={(e) => { setMonth(e.target.value); loadAll(e.target.value); }}
            className="rounded-lg border bg-white px-3 py-1 text-zinc-900" />
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-white p-5 shadow-sm"><p className="text-sm text-zinc-500">Balance this month</p><p className="mt-2 text-2xl font-bold">{income - expenses < 0 ? "-" : ""}{inr(income - expenses)}</p></div>
          <div className="rounded-2xl bg-white p-5 shadow-sm"><p className="text-sm text-zinc-500">Income</p><p className="mt-2 text-2xl font-bold text-emerald-600">{inr(income)}</p></div>
          <div className="rounded-2xl bg-white p-5 shadow-sm"><p className="text-sm text-zinc-500">Expenses</p><p className="mt-2 text-2xl font-bold text-rose-600">{inr(expenses)}</p></div>
        </div>

        <div className={card}>
          <h2 className="mb-4 text-lg font-semibold">{editingId ? "Edit transaction" : "Add transaction"}</h2>
          <div className="mb-4 flex gap-2">
            <button onClick={() => { setType("expense"); setCategoryId(""); }}
              className={"rounded-lg px-4 py-2 " + (type === "expense" ? "bg-rose-600 text-white" : "border")}>Expense</button>
            <button onClick={() => { setType("income"); setCategoryId(""); }}
              className={"rounded-lg px-4 py-2 " + (type === "income" ? "bg-emerald-600 text-white" : "border")}>Income</button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <input className={inputClass} type="number" min="0" placeholder="Amount ₹" value={amount} onChange={(e) => setAmount(e.target.value)} />
            <select className={inputClass} value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
              <option value="">Pick category</option>
              {categories.filter((c) => c.type === type).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <input className={inputClass} type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            <select className={inputClass} value={method} onChange={(e) => setMethod(e.target.value)}>
              <option>UPI</option><option>Cash</option><option>Card</option><option>Bank</option>
            </select>
            <input className={inputClass + " sm:col-span-2"} placeholder="Note (optional)" value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
          <button onClick={saveTransaction} className="mt-4 w-full rounded-lg bg-zinc-900 px-4 py-2 font-medium text-white">
            {editingId ? "Save changes" : "Save transaction"}
          </button>
          {editingId && <button onClick={() => { setEditingId(null); setAmount(""); setNote(""); }} className="mt-2 w-full rounded-lg border px-4 py-2">Cancel edit</button>}
          {message && <p className="mt-3 text-sm">{message}</p>}
        </div>

        <div className={card}>
          <h2 className="mb-4 text-lg font-semibold">Spending by category</h2>
          {chart.length === 0 && <p className="text-sm text-zinc-400">No expenses this month yet.</p>}
          {chart.map(([name, total]) => (
            <div key={name} className="mb-3">
              <div className="mb-1 flex justify-between text-sm"><span>{name}</span><span className="font-medium">{inr(total)}</span></div>
              <div className="h-3 rounded-full bg-zinc-100">
                <div className="h-3 rounded-full bg-rose-500" style={{ width: Math.max(4, (total / maxChart) * 100) + "%" }} />
              </div>
            </div>
          ))}
        </div>

        <div className={card}>
          <h2 className="mb-4 text-lg font-semibold">Budgets</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <select className={inputClass} value={budgetCategory} onChange={(e) => setBudgetCategory(e.target.value)}>
              <option value="">Expense category</option>
              {categories.filter((c) => c.type === "expense").map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <input className={inputClass} type="number" min="0" placeholder="Monthly limit ₹" value={budgetLimit} onChange={(e) => setBudgetLimit(e.target.value)} />
            <button onClick={saveBudget} className="rounded-lg bg-zinc-900 px-4 py-2 font-medium text-white">Set budget</button>
          </div>
          {budgets.length === 0 && <p className="mt-4 text-sm text-zinc-400">No budgets for this month yet.</p>}
          {budgets.map((b) => {
            const spent = spentByCategoryId.get(b.category_id) ?? 0;
            const pct = Math.min(100, (spent / Number(b.limit_amount)) * 100);
            const warn = pct >= 100 ? "Over budget 🚨" : pct >= 80 ? "80% used ⚠️" : "";
            return (
              <div key={b.id} className="mt-4">
                <div className="mb-1 flex justify-between text-sm">
                  <span>{b.categories?.name ?? "Category"} {warn && <span className="font-medium text-rose-600">{warn}</span>}</span>
                  <span>{inr(spent)} / {inr(Number(b.limit_amount))}
                    <button onClick={() => deleteBudget(b.id)} className="ml-3 text-rose-500 underline">Delete</button>
                  </span>
                </div>
                <div className="h-3 rounded-full bg-zinc-100">
                  <div className={"h-3 rounded-full " + (pct >= 100 ? "bg-rose-600" : pct >= 80 ? "bg-amber-500" : "bg-emerald-500")} style={{ width: pct + "%" }} />
                </div>
              </div>
            );
          })}
        </div>

        <div className={card}>
          <h2 className="mb-4 text-lg font-semibold">Savings goals</h2>
          <div className="grid gap-3 sm:grid-cols-4">
            <input className={inputClass} placeholder="Goal — e.g. New phone" value={goalTitle} onChange={(e) => setGoalTitle(e.target.value)} />
            <input className={inputClass} type="number" min="0" placeholder="Target ₹" value={goalTarget} onChange={(e) => setGoalTarget(e.target.value)} />
            <input className={inputClass} type="number" min="0" placeholder="Saved so far ₹" value={goalSaved} onChange={(e) => setGoalSaved(e.target.value)} />
            <button onClick={saveGoal} className="rounded-lg bg-zinc-900 px-4 py-2 font-medium text-white">Add goal</button>
          </div>
          {goals.length === 0 && <p className="mt-4 text-sm text-zinc-400">No goals yet.</p>}
          {goals.map((g) => {
            const pct = Math.min(100, (Number(g.saved_amount) / Number(g.target_amount)) * 100);
            return (
              <div key={g.id} className="mt-4">
                <div className="mb-1 flex justify-between text-sm">
                  <span>{g.title}</span>
                  <span>{inr(Number(g.saved_amount))} / {inr(Number(g.target_amount))}
                    <button onClick={() => addToGoal(g)} className="ml-3 underline">Add ₹</button>
                    <button onClick={() => deleteGoal(g.id)} className="ml-3 text-rose-500 underline">Delete</button>
                  </span>
                </div>
                <div className="h-3 rounded-full bg-zinc-100">
                  <div className="h-3 rounded-full bg-emerald-500" style={{ width: pct + "%" }} />
                </div>
              </div>
            );
          })}
        </div>

        <div className={card}>
          <h2 className="mb-4 text-lg font-semibold">Transactions</h2>
          {txns.length === 0 && <p className="text-sm text-zinc-400">No transactions this month yet.</p>}
          {txns.map((t) => (
            <div key={t.id} className="flex items-center justify-between border-b py-3 last:border-0">
              <div>
                <p>{t.note || t.categories?.name || "Transaction"}</p>
                <p className="text-sm text-zinc-500">{t.categories?.name ?? "—"} · {t.date} · {t.payment_method ?? ""}</p>
              </div>
              <div className="flex items-center gap-3">
                <p className={t.type === "income" ? "font-semibold text-emerald-600" : "font-semibold text-rose-600"}>
                  {t.type === "income" ? "+" : "-"}{inr(Number(t.amount))}
                </p>
                <button onClick={() => startEdit(t)} className="text-sm text-zinc-500 underline">Edit</button>
                <button onClick={() => deleteTxn(t.id)} className="text-sm text-rose-500 underline">Delete</button>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-6 text-center text-sm text-zinc-400">Built by Abhishek Sinha · Next.js + Supabase</p>
      </div>
    </main>
  );
}
