"use client";
import { useEffect, useMemo, useState } from "react";
import type { Cat, Result } from "@/lib/types";
import { ItemCard } from "./ItemCard";

function useCount(target: number) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setV(target); return; }
    let raf = 0; const s = performance.now();
    const f = (n: number) => { const p = Math.min(1, (n - s) / 1800); setV(Math.round(target * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return v;
}

const TABS: { key: "all" | Cat; label: string }[] = [
  { key: "all", label: "All" }, { key: "accessories", label: "Accessories" }, { key: "clothing", label: "Clothing" },
  { key: "body", label: "Body" }, { key: "animations", label: "Animations" }, { key: "other", label: "Other" },
];
const COLORS: Record<Cat, string> = { accessories: "#7C3AED", clothing: "#22C8FF", body: "#FFC21A", animations: "#FF3D9A", other: "#FF7A1A" };

export function Results({ data, onAgain }: { data: Result; onAgain: () => void }) {
  const [tab, setTab] = useState<"all" | Cat>("all");
  const [sort, setSort] = useState<"desc" | "asc">("desc");
  const [msg, setMsg] = useState("");
  const total = data.totals.catalog;
  const shown = useCount(total);

  const s = useMemo(() => {
    const it = data.items;
    const priced = it.filter((i) => i.price !== null);
    const top = [...priced].sort((a, b) => (b.price ?? 0) - (a.price ?? 0))[0];
    const byCat = (Object.keys(COLORS) as Cat[]).map((c) => ({
      c, v: it.filter((i) => i.category === c && i.priceKind === "catalog").reduce((n, i) => n + (i.price ?? 0), 0),
    }));
    const best = [...byCat].sort((a, b) => b.v - a.v)[0];
    return {
      count: it.length, priced: priced.length, free: it.filter((i) => i.status === "FREE").length,
      off: it.filter((i) => i.status === "OFFSALE").length, limited: it.filter((i) => i.status === "LIMITED").length,
      top, byCat, best,
    };
  }, [data]);

  const list = useMemo(() => {
    const f = data.items.filter((i) => tab === "all" || i.category === tab);
    return f.sort((a, b) => {
      if (a.price === null) return b.price === null ? 0 : 1;
      if (b.price === null) return -1;
      return sort === "desc" ? b.price - a.price : a.price - b.price;
    });
  }, [data, tab, sort]);

  const catSum = s.byCat.reduce((n, x) => n + x.v, 0) || 1;
  let acc = 0;
  const donut = s.byCat.map((x) => { const a = acc, b = acc + (x.v / catSum) * 100; acc = b; return `${COLORS[x.c]} ${a}% ${b}%`; }).join(",");

  const flash = (t: string) => { setMsg(t); setTimeout(() => setMsg(""), 2200); };
  const copy = async () => { try { await navigator.clipboard.writeText(`${total.toLocaleString("en-US")} R$`); flash("Value copied"); } catch { flash("Copy failed"); } };
  const share = async () => {
    const text = `${data.user.displayName}'s Roblox avatar is worth ${total.toLocaleString("en-US")} R$ (catalog value) on ROBUX VALUE`;
    try { if (navigator.share) await navigator.share({ text, url: location.href }); else { await navigator.clipboard.writeText(`${text} ${location.href}`); flash("Link copied"); } } catch { /* cancelado */ }
  };

  const tile = (label: string, v: string | number, tone: string) => (
    <div className={`rounded-3xl p-4 ${tone}`}><p className="font-display text-3xl">{v}</p><p className="text-sm font-bold opacity-80">{label}</p></div>
  );

  return (
    <section id="results" className="mx-auto max-w-6xl px-4 py-16">
      <div className="grad-border reveal grid items-center gap-8 rounded-[2.5rem] p-6 md:grid-cols-[minmax(0,320px)_1fr] md:p-10">
        <div className="mx-auto w-full max-w-[320px] rounded-[2rem] bg-gradient-to-br from-sky2/30 via-violet-200/50 to-bubble/30 p-4">
          {data.avatarImage
            // eslint-disable-next-line @next/next/no-img-element
            ? <img src={data.avatarImage} alt={`Avatar of ${data.user.name}`} className="aspect-square w-full object-contain drop-shadow-xl" />
            : <div className="grid aspect-square place-items-center text-slate-500">Avatar image unavailable</div>}
        </div>
        <div className="min-w-0 text-center md:text-left">
          <p className="break-words text-lg font-extrabold">{data.user.displayName} <span className="text-slate-500">@{data.user.name}</span></p>
          <p className="text-sm font-bold text-slate-500">User ID {data.user.id}</p>
          <p className="mt-4 break-words bg-gradient-to-r from-grape via-volt to-bubble bg-clip-text font-display text-6xl text-transparent sm:text-7xl md:text-8xl" aria-label={`${total} Robux`}>
            {shown.toLocaleString("en-US")} R$
          </p>
          <p className="font-display text-xl tracking-wide">TOTAL AVATAR VALUE</p>
          {data.totals.resale > 0 && (
            <p className="mt-2 inline-block rounded-full bg-pink-100 px-3 py-1 text-sm font-bold text-bubble">
              + {data.totals.resale.toLocaleString("en-US")} R$ Limited resale (separate metric, not in the total)
            </p>
          )}
          <div className="mt-6 flex flex-wrap justify-center gap-3 md:justify-start">
            <button onClick={share} className="btn-pop rounded-full px-6 py-3 font-display text-lg text-white">Share result</button>
            <button onClick={copy} className="rounded-full border-2 border-grape px-6 py-3 font-display text-lg text-grape hover:bg-violet-50">Copy value</button>
            <button onClick={onAgain} className="rounded-full border-2 border-tang px-6 py-3 font-display text-lg text-tang hover:bg-orange-50">Search another user</button>
          </div>
          <p role="status" className="mt-2 h-5 text-sm font-bold text-emerald-600">{msg}</p>
        </div>
      </div>

      <h2 className="mt-14 font-display text-4xl">AVATAR STATISTICS</h2>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tile("Items equipped", s.count, "bg-violet-100")}
        {tile("With a price", s.priced, "bg-sky-100")}
        {tile("Free", s.free, "bg-emerald-100")}
        {tile("Offsale", s.off, "bg-slate-100")}
        {tile("Limited", s.limited, "bg-pink-100")}
        {tile("Verified catalog value", `${total.toLocaleString("en-US")} R$`, "bg-amber-100")}
        {tile("Priciest item", s.top ? `${s.top.price?.toLocaleString("en-US")} R$` : "—", "bg-orange-100")}
        {tile("Top category", s.best && s.best.v > 0 ? s.best.c : "—", "bg-blue-100")}
      </div>
      {s.top && <p className="mt-3 break-words text-sm font-bold text-slate-600">Priciest: {s.top.name}</p>}

      <div className="mt-6 grid items-center gap-6 rounded-3xl border-2 border-violet-100 p-6 sm:grid-cols-[180px_1fr]">
        <div className="mx-auto h-40 w-40 rounded-full" style={{ background: `conic-gradient(${total > 0 ? donut : "#eee 0 100%"})` }}>
          <div className="m-auto mt-[22%] grid h-[56%] w-[56%] place-items-center rounded-full bg-white font-display text-sm">by category</div>
        </div>
        <ul className="grid gap-2 text-sm font-bold">
          {s.byCat.map((x) => (
            <li key={x.c} className="flex items-center gap-3">
              <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: COLORS[x.c] }} />
              <span className="w-24 capitalize">{x.c}</span>
              <span className="h-3 flex-1 overflow-hidden rounded-full bg-slate-100"><span className="block h-full rounded-full" style={{ width: `${(x.v / catSum) * 100}%`, background: COLORS[x.c] }} /></span>
              <span className="w-24 text-right">{x.v.toLocaleString("en-US")} R$</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-14 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-4xl">EQUIPPED ITEMS</h2>
        <label className="text-sm font-bold">Sort by price{" "}
          <select value={sort} onChange={(e) => setSort(e.target.value as "asc" | "desc")} className="rounded-full border-2 border-violet-200 bg-white px-3 py-2">
            <option value="desc">High to low</option><option value="asc">Low to high</option>
          </select>
        </label>
      </div>
      <div className="mt-4 flex flex-wrap gap-2" role="tablist">
        {TABS.map((t) => (
          <button key={t.key} role="tab" aria-selected={tab === t.key} onClick={() => setTab(t.key)}
            className={`rounded-full px-4 py-2 text-sm font-extrabold transition ${tab === t.key ? "btn-pop text-white" : "bg-violet-50 text-grape hover:bg-violet-100"}`}>{t.label}</button>
        ))}
      </div>
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        {list.map((i) => <ItemCard key={i.id} item={i} />)}
      </div>
      {list.length === 0 && <p className="mt-6 font-bold text-slate-500">No items in this category.</p>}

      <div className="mt-12 rounded-3xl bg-violet-50 p-6 text-sm leading-relaxed">
        <h3 className="font-display text-2xl">How this value is calculated</h3>
        <p className="mt-2">The headline number adds the <b>current Marketplace price</b> of each unique equipped item (read from Roblox on {new Date(data.fetchedAt).toLocaleString()}). Free items add 0. Offsale items and items with no verifiable price add nothing. Limited items are never added to the headline: their resale price is shown apart because it is a different kind of number. Bundles cannot be detected from the avatar endpoint, so items are counted individually by asset ID and never twice.</p>
      </div>
    </section>
  );
}
