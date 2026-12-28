"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { createClient } from "@/lib/supabase";

export default function LoginPage() {
    const [mode, setMode] = useState<"login" | "signup">("login");
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [busy, setBusy] = useState(false);
    const router = useRouter();
    const supabase = createClient();

    async function signUp() {
        if (!name.trim()) { setMessage("Tell us your name first — it goes on the masthead."); return; }
        setBusy(true);
        const { data, error } = await supabase.auth.signUp({
            email, password,
            options: { data: { full_name: name.trim() } },
        });
        setBusy(false);
        if (error) { setMessage(error.message); return; }
        if (data.session) { router.push("/"); return; }
        setMessage("Account created, " + name.trim().split(" ")[0] + ". Confirm your email, then log in.");
        setMode("login");
    }

    async function logIn() {
        setBusy(true);
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        setBusy(false);
        if (error) { setMessage(error.message); return; }
        router.push("/");
    }

    const inputClass =
        "w-full border-2 border-[#111111] bg-white px-4 py-3.5 text-[#111111] placeholder:text-zinc-400 outline-none transition focus:shadow-[5px_5px_0_#e63b2e]";

    return (
        <main className="grid min-h-screen bg-[#f4f1ea] text-[#111111] selection:bg-[#e63b2e] selection:text-white lg:grid-cols-2">
            {/* Cover */}
            <section className="relative hidden overflow-hidden border-r-2 border-[#111111] bg-[#111111] p-12 text-[#f4f1ea] lg:flex lg:flex-col">
                <span className="pointer-events-none absolute -bottom-24 -right-8 select-none font-serif text-[24rem] font-black leading-none text-white/[0.06]">₹</span>
                <p className="text-xs font-bold uppercase tracking-[0.4em] text-[#e63b2e]">The ₹ Ledger · Est. 2026</p>
                <motion.h1 initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                    className="mt-auto font-serif text-8xl font-black leading-[0.88] tracking-tight">
                    Money,<br />mastered<span className="text-[#e63b2e]">.</span>
                </motion.h1>
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }}
                    className="mt-6 max-w-md font-serif text-2xl leading-snug text-[#f4f1ea]/85">
                    Your income, expenses, budgets and goals — printed in ink, ruled in red, read like the front page.
                </motion.p>
                <div className="mt-10 flex gap-3 text-sm font-bold uppercase tracking-wider">
                    <span className="border border-[#f4f1ea]/40 px-3 py-1.5">Safe to spend</span>
                    <span className="border border-[#f4f1ea]/40 px-3 py-1.5">Health score</span>
                    <span className="border border-[#f4f1ea]/40 px-3 py-1.5">Heatmap</span>
                </div>
            </section>

            {/* Form */}
            <section className="flex items-center justify-center p-6 sm:p-12">
                <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.6 }}
                    className="w-full max-w-md">
                    <p className="text-xs font-bold uppercase tracking-[0.4em] text-[#e63b2e] lg:hidden">The ₹ Ledger · Est. 2026</p>
                    <h2 className="mt-2 font-serif text-6xl font-black tracking-tight">{mode === "login" ? <>Welcome<br />back</> : <>Join the<br />Ledger</>}<span className="text-[#e63b2e]">.</span></h2>
                    <p className="mt-3 text-zinc-600">{mode === "login" ? "Sign in to today's statement." : "Open your first edition — name on the masthead."}</p>

                    <div className="mt-10 space-y-4">
                        {mode === "signup" && (
                            <div>
                                <label className="mb-1.5 block text-xs font-bold uppercase tracking-[0.25em]">Your name</label>
                                <input className={inputClass} type="text" placeholder="Abhishek Sinha"
                                    value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
                            </div>
                        )}
                        <div>
                            <label className="mb-1.5 block text-xs font-bold uppercase tracking-[0.25em]">Email</label>
                            <input className={inputClass} type="email" placeholder="you@example.com"
                                value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
                        </div>
                        <div>
                            <label className="mb-1.5 block text-xs font-bold uppercase tracking-[0.25em]">Password</label>
                            <input className={inputClass} type="password" placeholder="••••••••"
                                value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password"
                                onKeyDown={(e) => e.key === "Enter" && (mode === "login" ? logIn() : signUp())} />
                        </div>
                    </div>

                    <button onClick={mode === "login" ? logIn : signUp} disabled={busy}
                        className="mt-7 w-full border-2 border-[#111111] bg-[#111111] py-4 font-bold uppercase tracking-wider text-[#f4f1ea] shadow-[6px_6px_0_#e63b2e] transition hover:-translate-y-0.5 disabled:opacity-60">
                        {busy ? "Printing…" : mode === "login" ? "Open the Ledger →" : "Create my account →"}
                    </button>
                    <button onClick={() => { setMode(mode === "login" ? "signup" : "login"); setMessage(""); }}
                        className="mt-4 w-full border-2 border-[#111111] bg-white py-4 font-bold uppercase tracking-wider transition hover:bg-[#111111] hover:text-[#f4f1ea]">
                        {mode === "login" ? "New here? Create account" : "Already have an account? Log in"}
                    </button>

                    {message && (
                        <motion.p initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
                            className="mt-5 border-2 border-[#111111] bg-white px-4 py-3 font-serif text-lg font-bold shadow-[5px_5px_0_#111111]">
                            {message}
                        </motion.p>
                    )}

                    <p className="mt-10 border-t border-[#111111]/20 pt-5 text-sm text-zinc-500">
                        New here? <Link href="/welcome" className="font-bold text-[#e63b2e] underline-offset-4 hover:underline">Read the front page →</Link>
                    </p>
                </motion.div>
            </section>
        </main>
    );
}
