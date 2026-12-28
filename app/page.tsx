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

export default function Home() {
  const [email, setEmail] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [type, setType] = useState("expense");
  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState("");
  const [method, setMethod] = useState("UPI");
  const [message, setMessage] = useState("");
  const router = useRouter();
  const supabase = createClient();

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
    }
    load();
  }, []);

  async function addTransaction() {
    const value = Number(amount);
    if (!value || value <= 0) { setMessage("Enter an amount above 0."); return; }
    if (!categoryId) { setMessage("Pick a category."); return; }
    const { error } = await supabase.from("transactions").insert({
      category_id: categoryId, amount: value, type, date,
      note: note || null, payment_method: method,
    });
    if (error) { setMessage("Error: " + error.message); return; }
    setMessage("Saved ✅ ₹" + value.toLocaleString("en-IN") + " " + type);
    setAmount(""); setNote("");
  }

  async function logOut() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  const inputClass = "w-full rounded-lg border bg-white px-3 py-2 text-zinc-900";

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

        <div className="mt-8 rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold">Add transaction</h2>
          <div className="mb-4 flex gap-2">
            <button onClick={() => { setType("expense"); setCategoryId(""); }}
              className={"rounded-lg px-4 py-2 " + (type === "expense" ? "bg-rose-600 text-white" : "border")}>Expense</button>
            <button onClick={() => { setType("income"); setCategoryId(""); }}
              className={"rounded-lg px-4 py-2 " + (type === "income" ? "bg-emerald-600 text-white" : "border")}>Income</button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <input className={inputClass} type="number" min="0" placeholder="Amount ₹"
              value={amount} onChange={(e) => setAmount(e.target.value)} />
            <select className={inputClass} value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
              <option value="">Pick category</option>
              {categories.filter((c) => c.type === type).map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <input className={inputClass} type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            <select className={inputClass} value={method} onChange={(e) => setMethod(e.target.value)}>
              <option>UPI</option><option>Cash</option><option>Card</option><option>Bank</option>
            </select>
            <input className={inputClass + " sm:col-span-2"} placeholder="Note (optional) — e.g. Metro recharge"
              value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
          <button onClick={addTransaction}
            className="mt-4 w-full rounded-lg bg-zinc-900 px-4 py-2 font-medium text-white">Save transaction</button>
          {message && <p className="mt-3 text-sm">{message}</p>}
        </div>

        <div className="mt-6 rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold">Your categories</h2>
          <p className="mb-2 text-sm font-medium text-emerald-600">Income</p>
          <div className="mb-4 flex flex-wrap gap-2">
            {categories.filter((c) => c.type === "income").map((c) => (
              <span key={c.id} className="rounded-full bg-emerald-50 px-3 py-1 text-sm text-emerald-700">{c.name}</span>
            ))}
          </div>
          <p className="mb-2 text-sm font-medium text-rose-600">Expenses</p>
          <div className="flex flex-wrap gap-2">
            {categories.filter((c) => c.type === "expense").map((c) => (
              <span key={c.id} className="rounded-full bg-rose-50 px-3 py-1 text-sm text-rose-700">{c.name}</span>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}