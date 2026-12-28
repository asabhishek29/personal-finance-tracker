"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const router = useRouter();
    const supabase = createClient();

    async function signUp() {
        const { error } = await supabase.auth.signUp({ email, password });
        setMessage(error ? error.message : "Account created. Check your email to confirm, then log in.");
    }

    async function logIn() {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) setMessage(error.message);
        else router.push("/");
    }

    const inputClass =
        "mb-3 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-zinc-500 outline-none transition focus:border-emerald-400/60 focus:ring-2 focus:ring-emerald-400/20";

    return (
        <main className="flex min-h-screen items-center justify-center bg-[#070b14] bg-[radial-gradient(900px_500px_at_20%_-10%,rgba(16,185,129,0.20),transparent),radial-gradient(700px_400px_at_90%_110%,rgba(59,130,246,0.18),transparent)] p-6 text-white">
            <div className="w-full max-w-sm rounded-3xl border border-white/10 bg-white/[0.04] p-8 shadow-2xl shadow-black/40 backdrop-blur">
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-emerald-400">₹ Finance OS</p>
                <h1 className="mt-2 text-3xl font-extrabold tracking-tight">Welcome back</h1>
                <p className="mb-6 mt-1 text-sm text-zinc-400">Your money, beautifully under control.</p>
                <input className={inputClass} type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
                <input className={inputClass} type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
                <button className="mb-3 w-full rounded-full bg-emerald-500 p-3 font-semibold text-emerald-950 shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-400" onClick={logIn}>
                    Log in
                </button>
                <button className="w-full rounded-full border border-white/15 p-3 font-medium transition hover:bg-white/10" onClick={signUp}>
                    Create account
                </button>
                {message && <p className="mt-4 text-sm text-zinc-300">{message}</p>}
            </div>
        </main>
    );
}
