"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";

const features = [
    { n: "01", title: "Editor's Notes", body: "Your month, read like an analyst reads a balance sheet. Biggest leak, projected spend, verdict included." },
    { n: "02", title: "Safe to Spend", body: "One number every morning. Stay under it and the month ends in the green. No spreadsheets, no guilt." },
    { n: "03", title: "The Heatmap", body: "Every day a square, every square a confession. Darker red, heavier spending." },
    { n: "04", title: "Health Score", body: "Savings, budgets, goals and discipline distilled into a single mark out of a hundred." },
    { n: "05", title: "Recurring Detector", body: "Subscriptions hide in repetition. The Ledger spots the pattern and names it." },
    { n: "06", title: "Honours Board", body: "Streaks, badges and front-page material. Money management, gamified with taste." },
];

export default function Welcome() {
    const [loaded, setLoaded] = useState(false);
    const { scrollYProgress } = useScroll();
    const heroY = useTransform(scrollYProgress, [0, 0.3], [0, -120]);
    const rupeeRotate = useTransform(scrollYProgress, [0, 1], [0, 360]);

    useEffect(() => {
        const t = setTimeout(() => setLoaded(true), 1600);
        return () => clearTimeout(t);
    }, []);

    return (
        <main className="overflow-hidden bg-[#f4f1ea] text-[#111111] selection:bg-[#e63b2e] selection:text-white">
            <AnimatePresence>
                {!loaded && (
                    <motion.div exit={{ y: "-100%" }} transition={{ duration: 0.7, ease: [0.83, 0, 0.17, 1] }}
                        className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#111111] text-[#f4f1ea]">
                        <motion.p initial={{ opacity: 0, letterSpacing: "0.1em" }} animate={{ opacity: 1, letterSpacing: "0.45em" }}
                            transition={{ duration: 1.1 }} className="text-sm font-bold uppercase text-[#e63b2e]">
                            The ₹ Ledger
                        </motion.p>
                        <motion.p initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.25 }}
                            className="mt-4 font-serif text-6xl font-black">Money, mastered.</motion.p>
                        <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1.3, ease: "easeInOut" }}
                            className="mt-8 h-1 w-56 origin-left bg-[#e63b2e]" />
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Masthead */}
            <header className="flex items-center justify-between border-b-2 border-[#111111] px-6 py-4 sm:px-10">
                <p className="text-xs font-bold uppercase tracking-[0.35em]">The ₹ Ledger <span className="text-[#e63b2e]">· Est. 2026</span></p>
                <nav className="hidden gap-8 text-sm font-bold uppercase tracking-wider md:flex">
                    <a href="#features" className="hover:text-[#e63b2e]">Features</a>
                    <a href="#manifesto" className="hover:text-[#e63b2e]">Manifesto</a>
                    <Link href="/login" className="hover:text-[#e63b2e]">Sign in</Link>
                </nav>
                <Link href="/login" className="border-2 border-[#111111] bg-[#111111] px-5 py-2 font-bold uppercase tracking-wider text-[#f4f1ea] shadow-[4px_4px_0_#e63b2e] transition hover:-translate-y-0.5">
                    Open the Ledger
                </Link>
            </header>

            {/* Hero */}
            <section className="relative px-6 pb-16 pt-14 sm:px-10">
                <motion.span style={{ rotate: rupeeRotate }}
                    className="pointer-events-none absolute right-4 top-6 select-none font-serif text-[26vw] font-black leading-none text-[#111111]/[0.05]">
                    ₹
                </motion.span>
                <motion.div style={{ y: heroY }} className="relative">
                    <motion.p initial={{ opacity: 0 }} animate={loaded ? { opacity: 1 } : {}} transition={{ delay: 0.2 }}
                        className="text-xs font-bold uppercase tracking-[0.4em] text-[#e63b2e]">
                        A personal finance tracker, printed like a newspaper
                    </motion.p>
                    <h1 className="mt-4 font-serif text-[17vw] font-black leading-[0.85] tracking-tight sm:text-[11rem]">
                        {["MONEY,", "MASTERED."].map((word, i) => (
                            <span key={word} className="block overflow-hidden">
                                <motion.span initial={{ y: "110%" }} animate={loaded ? { y: 0 } : {}}
                                    transition={{ delay: 0.25 + i * 0.15, duration: 0.8, ease: [0.22, 1, 0.36, 1] }} className="block">
                                    {word}{i === 1 && <span className="text-[#e63b2e]">.</span>}
                                </motion.span>
                            </span>
                        ))}
                    </h1>
                    <div className="mt-10 flex flex-wrap items-end justify-between gap-8">
                        <p className="max-w-xl font-serif text-2xl leading-snug">
                            Income, expenses, budgets and goals in rupees — set in ink, ruled in red,
                            and read every morning like the front page of your own economy.
                        </p>
                        <Link href="/login"
                            className="group border-2 border-[#111111] bg-[#e63b2e] px-8 py-4 text-lg font-bold uppercase tracking-wider text-white shadow-[8px_8px_0_#111111] transition hover:-translate-y-1 hover:shadow-[12px_12px_0_#111111]">
                            Start your statement <span className="inline-block transition group-hover:translate-x-1">→</span>
                        </Link>
                    </div>
                </motion.div>
            </section>

            {/* Marquee */}
            <div className="overflow-hidden border-y-2 border-[#111111] bg-[#111111] py-3 text-[#f4f1ea]">
                <motion.div animate={{ x: ["0%", "-50%"] }} transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
                    className="flex w-max whitespace-nowrap font-serif text-2xl font-black">
                    {[0, 1].map((k) => (
                        <span key={k}>
                            {["SAFE TO SPEND", "HEALTH SCORE", "HEATMAP", "EDITOR'S NOTES", "HONOURS BOARD", "₹"].map((w) => (
                                <span key={w} className="mx-6">{w} <span className="text-[#e63b2e]">✦</span></span>
                            ))}
                        </span>
                    ))}
                </motion.div>
            </div>

            {/* Features */}
            <section id="features" className="px-6 py-20 sm:px-10">
                <p className="text-xs font-bold uppercase tracking-[0.4em] text-[#e63b2e]">Inside this edition</p>
                <h2 className="mt-3 font-serif text-6xl font-black tracking-tight">Six columns.<br />Zero noise.</h2>
                <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                    {features.map((f, i) => (
                        <motion.article key={f.n}
                            initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }}
                            transition={{ delay: (i % 3) * 0.12, duration: 0.6 }}
                            className="group border-2 border-[#111111] bg-[#fbf9f4] p-7 shadow-[8px_8px_0_#111111] transition hover:-translate-y-1.5 hover:shadow-[14px_14px_0_#e63b2e]">
                            <p className="font-serif text-5xl font-black text-[#e63b2e]">{f.n}</p>
                            <h3 className="mt-4 font-serif text-3xl font-black tracking-tight">{f.title}</h3>
                            <p className="mt-3 leading-relaxed text-zinc-600">{f.body}</p>
                        </motion.article>
                    ))}
                </div>
            </section>

            {/* Manifesto */}
            <section id="manifesto" className="border-y-2 border-[#111111] bg-[#111111] px-6 py-24 text-[#f4f1ea] sm:px-10">
                <p className="text-xs font-bold uppercase tracking-[0.4em] text-[#e63b2e]">The manifesto</p>
                {[
                    "Finance apps look like spreadsheets wearing makeup.",
                    "We printed a newspaper instead.",
                    "Ink. Paper. One red rule. Your money, front page.",
                ].map((line, i) => (
                    <motion.p key={line}
                        initial={{ opacity: 0.15 }} whileInView={{ opacity: 1 }} viewport={{ margin: "-40% 0px -40% 0px" }}
                        className="mt-6 max-w-5xl font-serif text-4xl font-black leading-tight sm:text-6xl">
                        {line}
                    </motion.p>
                ))}
            </section>

            {/* CTA */}
            <section className="px-6 py-24 text-center sm:px-10">
                <motion.h2 initial={{ scale: 0.92, opacity: 0 }} whileInView={{ scale: 1, opacity: 1 }} viewport={{ once: true }}
                    className="font-serif text-[15vw] font-black leading-none tracking-tight sm:text-9xl">
                    Read your<br />money<span className="text-[#e63b2e]">.</span>
                </motion.h2>
                <Link href="/login"
                    className="mt-12 inline-block border-2 border-[#111111] bg-[#111111] px-10 py-5 text-lg font-bold uppercase tracking-wider text-[#f4f1ea] shadow-[8px_8px_0_#e63b2e] transition hover:-translate-y-1">
                    Open the Ledger →
                </Link>
                <p className="mt-16 border-t border-[#111111]/20 pt-6 text-sm text-zinc-500">
                    The ₹ Ledger · Built by Abhishek Sinha · Next.js + Supabase · Printed in India, 2026
                </p>
            </section>
        </main>
    );
}
