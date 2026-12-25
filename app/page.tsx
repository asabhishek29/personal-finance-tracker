const summary = [
  { label: "Total balance", amount: "₹42,350", tone: "text-zinc-900" },
  { label: "Income this month", amount: "₹55,000", tone: "text-emerald-600" },
  { label: "Expenses this month", amount: "₹12,650", tone: "text-rose-600" },
];

const transactions = [
  { name: "Salary", category: "Income", date: "1 Dec 2026", amount: "+₹55,000", positive: true },
  { name: "Groceries", category: "Food", date: "3 Dec 2026", amount: "-₹2,340", positive: false },
  { name: "Rent", category: "Housing", date: "5 Dec 2026", amount: "-₹8,000", positive: false },
  { name: "Metro card recharge", category: "Transport", date: "7 Dec 2026", amount: "-₹500", positive: false },
  { name: "Freelance payment", category: "Income", date: "10 Dec 2026", amount: "+₹4,500", positive: true },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-10 text-zinc-900">
      <div className="mx-auto w-full max-w-3xl">
        <header className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Personal Finance Tracker</h1>
          <p className="mt-1 text-sm text-zinc-500">Your money, in rupees — at a glance.</p>
        </header>

        <section className="grid gap-4 sm:grid-cols-3">
          {summary.map((item) => (
            <div key={item.label} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-zinc-200">
              <p className="text-sm text-zinc-500">{item.label}</p>
              <p className={`mt-2 text-2xl font-bold ${item.tone}`}>{item.amount}</p>
            </div>
          ))}
        </section>

        <section className="mt-8 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-zinc-200">
          <h2 className="text-lg font-semibold">Recent transactions</h2>
          <ul className="mt-4 divide-y divide-zinc-100">
            {transactions.map((tx) => (
              <li key={tx.name} className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium">{tx.name}</p>
                  <p className="text-sm text-zinc-500">{tx.category} · {tx.date}</p>
                </div>
                <p className={tx.positive ? "font-semibold text-emerald-600" : "font-semibold text-rose-600"}>
                  {tx.amount}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <p className="mt-6 text-center text-xs text-zinc-400">
          Sample data for now — real transactions come with the database step.
        </p>
      </div>
    </main>
  );
}