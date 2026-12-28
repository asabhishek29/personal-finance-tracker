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

    return (
        <main className="flex min-h-screen items-center justify-center bg-zinc-50 p-6">
            <div className="w-full max-w-sm rounded-2xl bg-white p-8 text-zinc-900 shadow">
                <h1 className="mb-6 text-2xl font-bold">Finance Tracker</h1>
                <input className="mb-3 w-full rounded-lg border p-3" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
                <input className="mb-4 w-full rounded-lg border p-3" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
                <button className="mb-3 w-full rounded-lg bg-black p-3 text-white" onClick={logIn}>Log in</button>
                <button className="w-full rounded-lg border p-3" onClick={signUp}>Create account</button>
                {message && <p className="mt-4 text-sm text-zinc-600">{message}</p>}
            </div>
        </main>
    );
}