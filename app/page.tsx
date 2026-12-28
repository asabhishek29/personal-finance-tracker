"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";

const transactions = [
  { name: "Salary", category: "Income", date: "1 Dec 2026", amount: 55000 },
  { name: "Groceries", category: "Food", date: "3 Dec 2026", amount: -2340 },
  { name: "Rent", category: "Housing", date: "5 Dec 2026", amount: -8000 },
  { name: "Metro card recharge", category: "Transport", date: "7 Dec 2026", amount: -500 },
  { name: "Freelance payment", category: "Income", date: "10 Dec 2026", amount: 4500 },
];

const starterCategories = [
  { name: "Salary", type: "income" },
  { name: "Freelance", type: "income" },
  { name: "Pocket Money", type: "income" },
  { name: "Other Income", type: "income" },
  { name: "Food & Dining", type: "expense" },
  { name: "Food Delivery", type: "expense" },
  { name: "Transport", type: "expense" },
  { name: "Shopping", type: "expense" },
  { name: "Subscriptions", type: "expense" },
  { name: "Bills & Utilities", type: "expense" },
  { name: "Travel", type: "expense" },
  { name: "Health", type: "expense" },
  { name: "Education", type: "expense" },
  { name: "Entertainment", type: "expense" },
  { name: "Other", type: "expense" },
];

type Category = { id: string; name: string; type: string };

export default function Home() {
  const [email, setEmail] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    async function load() {
      const { data } = await supabase.auth.getUser();
      if (!data.user) {
        router.push("/login");
        return;
      }
      setEmail(data.user.email ?? "");

      let { data: rows } = await supabase
        .from("categories")
        .select("id, name, type")
        .order("type")
        .order("name");

      if (!rows || rows.length === 0) {
        await supabase.from("categories").insert(starterCategories);
        const again = await supabase
          .from("categories")
          .select("id, name, type")
          .order("type")
          .order("name");
        rows = again.data;
      }
      setCategories(rows ?? []);
    }
    load();
  }, []);

  async function logOut() {
    await supabase.auth.signOut();
    router.push("/login");
  }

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

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-white p-5 shadow-sm"><p className="text-sm text-zinc-500">Total balance</p><p className="mt-2 text-2xl font-bold">₹42,350</p></div>
          <div className="rounded-2xl bg-white p-5 shadow-sm"><p className="text-sm text-zinc-500">Income this month</p><p className="mt-2 text-2xl font-bold text-emerald-600">₹55,000</p></div>
          <div className="rounded-2xl bg-white p-5 shadow-sm"><p className="text-sm text-zinc-500">Expenses this month</p><p className="mt-2 text-2xl font-bold text-rose-600">₹12,650</p></div>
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
          {categories.length === 0 && <p className="text-sm text-zinc-400">Loading categories…</p>}
        </div>

        <div className="mt-6 rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold">Recent transactions</h2>
          {transactions.map((t) => (
            <div key={t.name} className="flex justify-between border-b py-3 last:border-0">
              <div><p>{t.name}</p><p className="text-sm text-zinc-500">{t.category} · {t.date}</p></div>
              <p className={t.amount > 0 ? "font-semibold text-emerald-600" : "font-semibold text-rose-600"}>
                {t.amount > 0 ? "+" : "-"}₹{Math.abs(t.amount).toLocaleString("en-IN")}
              </p>
            </div>
          ))}
        </div>
        <p className="mt-6 text-center text-sm text-zinc-400">Sample data for now — real transactions come with the database step.</p>
      </div>
    </main>
  );
}