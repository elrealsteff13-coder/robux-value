"use client";
import { FormEvent, useEffect, useRef, useState } from "react";
import type { Result } from "@/lib/types";
import { Blocky, Coin, Sparkle } from "@/components/Art";
import { Results } from "@/components/Results";

const STAGES = ["Finding the username…", "Loading equipped items…", "Checking Marketplace prices…", "Checking Limited resale data…", "Adding it all up…"];

export default function Home() {
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<Result | null>(null);
  const [recent, setRecent] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { try { setRecent(JSON.parse(localStorage.getItem("rv-recent") || "[]")); } catch { /* vacío */ } }, []);
  useEffect(() => {
    if (!loading) return;
    setProgress(6);
    const t = setInterval(() => setProgress((p) => p + (92 - p) * 0.07), 400);
    return () => clearInterval(t);
  }, [loading]);

  async function run(raw: string) {
    const u = raw.trim();
    if (!u || loading) return;
    setError(null); setLoading(true); setData(null);
    try {
      const res = await fetch(`/api/avatar?username=${encodeURIComponent(u)}`);
      const json = await res.json();
      if (!res.ok) { setError(json.error ?? "Could not read this user."); return; }
      setData(json);
      const next = [json.user.name, ...recent.filter((r) => r.toLowerCase() !== json.user.name.toLowerCase())].slice(0, 6);
      setRecent(next); localStorage.setItem("rv-recent", JSON.stringify(next));
      setTimeout(() => document.getElementById("results")?.scrollIntoView({ behavior: "smooth" }), 80);
    } catch { setError("Network error. Check your connection and try again."); }
    finally { setLoading(false); setProgress(100); }
  }
  const submit = (e: FormEvent) => { e.preventDefault(); run(name); };
  const again = () => { setData(null); setName(""); window.scrollTo({ top: 0, behavior: "smooth" }); setTimeout(() => inputRef.current?.focus(), 400); };

  return (
    <main className="overflow-x-clip">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4">
        <a href="#top" className="flex items-center gap-2 font-display text-2xl">
          <Coin size={34} className="!animate-none" /> <span className="bg-gradient-to-r from-grape to-bubble bg-clip-text text-transparent">ROBUX VALUE</span>
        </a>
        <nav className="hidden gap-6 text-sm font-extrabold md:flex">
          <a href="#calc" className="hover:text-grape">Calculate</a><a href="#method" className="hover:text-grape">How it works</a>
        </nav>
        <a href="#calc" className="btn-pop rounded-full px-5 py-2.5 font-display text-white">Start</a>
      </header>

      <section id="top" className="relative mx-auto max-w-6xl px-4 pb-10 pt-8 text-center">
        <Sparkle className="absolute left-[6%] top-10" color="#22C8FF" /><Sparkle className="absolute right-[8%] top-24" color="#FF3D9A" size={36} />
        <h1 className="mx-auto max-w-4xl font-display text-5xl leading-[1.02] sm:text-6xl md:text-7xl">
          HOW MUCH IS YOUR <span className="inline-block -rotate-2 rounded-2xl bg-gradient-to-r from-bubble to-tang px-3 text-white">AVATAR</span> WORTH?
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-lg font-bold text-slate-600">Discover the value of your Roblox avatar in Robux!</p>

        <form id="calc" onSubmit={submit} className="grad-border mx-auto mt-8 flex max-w-2xl flex-col gap-3 rounded-[2rem] p-3 shadow-pop sm:flex-row">
          <label className="sr-only" htmlFor="u">Roblox username</label>
          <input id="u" ref={inputRef} value={name} onChange={(e) => setName(e.target.value)} placeholder="Roblox username" autoComplete="off" maxLength={20}
            className="min-w-0 flex-1 rounded-full bg-violet-50 px-6 py-4 text-lg font-bold placeholder:text-slate-400" />
          <button disabled={loading} className="btn-pop rounded-full px-8 py-4 font-display text-xl text-white disabled:opacity-60">{loading ? "ANALYZING…" : "CALCULATE VALUE"}</button>
        </form>

        {loading && (
          <div className="mx-auto mt-5 max-w-2xl" role="status">
            <div className="h-4 overflow-hidden rounded-full bg-violet-100"><div className="h-full rounded-full bg-gradient-to-r from-grape via-sky2 to-gold transition-all duration-500" style={{ width: `${progress}%` }} /></div>
            <p className="mt-2 font-bold text-grape">{STAGES[Math.min(STAGES.length - 1, Math.floor(progress / 20))]}</p>
          </div>
        )}
        {error && <p role="alert" className="mx-auto mt-5 max-w-2xl rounded-2xl bg-pink-100 px-4 py-3 font-bold text-pink-800">{error}</p>}
        {recent.length > 0 && (
          <div className="mt-5 flex flex-wrap justify-center gap-2 text-sm">
            <span className="py-1 font-bold text-slate-500">Recent:</span>
            {recent.map((r) => <button key={r} onClick={() => { setName(r); run(r); }} className="rounded-full bg-sky-100 px-3 py-1 font-extrabold text-volt hover:bg-sky-200">{r}</button>)}
          </div>
        )}

        <div className="relative mx-auto mt-10 flex h-64 max-w-3xl items-end justify-center gap-2 sm:h-80" aria-hidden>
          <Blocky className="bob h-[75%]" style={{ "--r": "-6deg", "--d": "6s" } as React.CSSProperties} p={{ skin: "#FFD3A8", shirt: "#7C3AED", pants: "#2563FF", hair: "#241B4B" }} />
          <Blocky className="bob z-10 h-full" style={{ "--r": "0deg", "--d": "5s" } as React.CSSProperties} p={{ skin: "#F7B27A", shirt: "#FF3D9A", pants: "#FFC21A", hair: "#FF7A1A" }} />
          <Blocky className="bob h-[75%]" style={{ "--r": "6deg", "--d": "7s" } as React.CSSProperties} p={{ skin: "#FFE0BD", shirt: "#22C8FF", pants: "#7C3AED", hair: "#FFC21A" }} />
          <Coin size={56} className="absolute left-[4%] top-4" /><Coin size={40} className="absolute right-[6%] top-0" style={{ "--d": "4s" } as React.CSSProperties} />
          <Coin size={48} className="absolute bottom-10 right-[2%]" style={{ "--d": "6s" } as React.CSSProperties} /><Sparkle className="absolute left-[24%] top-0" color="#FF7A1A" />
        </div>
      </section>

      {data && <Results data={data} onAgain={again} />}

      <section id="method" className="mx-auto max-w-4xl px-4 pb-16">
        <div className="rounded-[2rem] bg-gradient-to-br from-violet-50 to-sky-50 p-8">
          <h2 className="font-display text-3xl">Real prices, no guessing</h2>
          <p className="mt-3 leading-relaxed">ROBUX VALUE reads public Roblox data for equipped items and adds up current Marketplace prices. Items without a verifiable price are labeled PRICE UNAVAILABLE and are never estimated. Limited resale prices are shown separately from catalog prices. This is an unofficial fan tool and is not affiliated with Roblox.</p>
        </div>
      </section>
    </main>
  );
}
