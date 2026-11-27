/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Cat, Item, Result, Status } from "./types";

export class RbxError extends Error {
  constructor(public code: "NOT_FOUND" | "RATE_LIMIT" | "UPSTREAM", msg: string) { super(msg); }
}

const cache = new Map<string, { exp: number; v: unknown }>();
async function cached<T>(k: string, ttl: number, fn: () => Promise<T>): Promise<T> {
  const hit = cache.get(k);
  if (hit && hit.exp > Date.now()) return hit.v as T;
  const v = await fn();
  cache.set(k, { exp: Date.now() + ttl, v });
  if (cache.size > 2000) cache.delete(cache.keys().next().value as string);
  return v;
}

let csrf = "";
async function rbx(url: string, body?: unknown): Promise<any> {
  for (let attempt = 0; attempt < 2; attempt++) {
    const res = await fetch(url, {
      method: body ? "POST" : "GET",
      headers: { "Content-Type": "application/json", Accept: "application/json", ...(csrf ? { "X-CSRF-TOKEN": csrf } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    const token = res.headers.get("x-csrf-token");
    if (res.status === 403 && token && attempt === 0) { csrf = token; continue; } // token CSRF público de Roblox
    if (res.status === 429) throw new RbxError("RATE_LIMIT", "Roblox is rate limiting requests. Try again in a minute.");
    if (!res.ok) throw new RbxError("UPSTREAM", `Roblox responded with ${res.status}.`);
    return res.json();
  }
  throw new RbxError("UPSTREAM", "Roblox rejected the request.");
}

async function pool<T, R>(limit: number, arr: T[], fn: (x: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(arr.length); let i = 0;
  await Promise.all(Array.from({ length: Math.min(limit, arr.length) }, async () => {
    while (i < arr.length) { const n = i++; out[n] = await fn(arr[n]); }
  }));
  return out;
}
const chunk = <T,>(a: T[], n: number) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));

function categorize(t: string): Cat {
  if (/Animation|Emote/i.test(t)) return "animations";
  if (/Shirt|Pants|Jacket|Sweater|Shorts|Shoe|Dress|TShirt/i.test(t)) return "clothing";
  if (/Hat|Hair|Accessory/i.test(t)) return "accessories";
  if (/Head|Torso|Arm|Leg|Face|Body/i.test(t)) return "body";
  return "other";
}

type Pricing = Pick<Item, "status" | "price" | "priceKind">;
const LIMITED = ["Limited", "LimitedUnique", "Collectible"];

async function resaleAverage(id: number): Promise<number | null> {
  try {
    const r = await cached(`rs:${id}`, 10 * 60e3, () => rbx(`https://economy.roblox.com/v1/assets/${id}/resale-data`));
    return typeof r.recentAveragePrice === "number" && r.recentAveragePrice > 0 ? r.recentAveragePrice : null;
  } catch { return null; }
}

async function priceFromCatalog(id: number, c: any): Promise<Pricing> {
  if ((c.itemRestrictions ?? []).some((r: string) => LIMITED.includes(r))) {
    const lowest = typeof c.lowestResalePrice === "number" ? c.lowestResalePrice : null;
    const p = lowest ?? (c.collectibleItemId ? null : await resaleAverage(id));
    return { status: "LIMITED", price: p, priceKind: p === null ? null : "resale" };
  }
  if (c.priceStatus === "Off Sale" || c.isOffSale) return { status: "OFFSALE", price: null, priceKind: null };
  if (c.priceStatus === "Free" || c.price === 0) return { status: "FREE", price: 0, priceKind: "catalog" };
  if (typeof c.price === "number") return { status: "ONSALE", price: c.price, priceKind: "catalog" };
  return { status: "UNAVAILABLE", price: null, priceKind: null };
}

async function priceFromEconomy(id: number): Promise<Pricing> {
  try {
    const e = await cached(`eco:${id}`, 10 * 60e3, () => rbx(`https://economy.roblox.com/v2/assets/${id}/details`));
    if (e.IsLimited || e.IsLimitedUnique) {
      const p = e.CollectiblesItemDetails?.CollectibleLowestResalePrice ?? (await resaleAverage(id));
      return { status: "LIMITED", price: typeof p === "number" ? p : null, priceKind: typeof p === "number" ? "resale" : null };
    }
    if (e.IsForSale) {
      if (e.PriceInRobux === 0) return { status: "FREE", price: 0, priceKind: "catalog" };
      if (typeof e.PriceInRobux === "number") return { status: "ONSALE", price: e.PriceInRobux, priceKind: "catalog" };
      return { status: "UNAVAILABLE", price: null, priceKind: null };
    }
    if (e.IsForSale === false) return { status: "OFFSALE", price: null, priceKind: null };
  } catch { /* cae a UNAVAILABLE */ }
  return { status: "UNAVAILABLE", price: null, priceKind: null };
}

export async function lookup(username: string): Promise<Result> {
  return cached(`u:${username.toLowerCase()}`, 5 * 60e3, async () => {
    const r = await rbx("https://users.roblox.com/v1/usernames/users", { usernames: [username], excludeBannedUsers: true });
    const u = r.data?.[0];
    if (!u) throw new RbxError("NOT_FOUND", `No public Roblox user named "${username}" was found.`);

    const av = await rbx(`https://avatar.roblox.com/v1/users/${u.id}/avatar`);
    const raw = new Map<number, { id: number; name: string; assetType: string }>();
    for (const a of av.assets ?? []) raw.set(a.id, { id: a.id, name: a.name, assetType: a.assetType?.name ?? "Unknown" });
    for (const e of av.emotes ?? []) if (!raw.has(e.assetId)) raw.set(e.assetId, { id: e.assetId, name: e.assetName, assetType: "Emote" });
    const list = [...raw.values()]; // deduplicado por assetId
    const ids = list.map((i) => i.id);

    const details = new Map<number, any>();
    for (const part of chunk(ids, 100)) {
      try {
        const d = await rbx("https://catalog.roblox.com/v1/catalog/items/details", { items: part.map((id) => ({ itemType: "Asset", id })) });
        for (const c of d.data ?? []) details.set(c.id, c);
      } catch (e) { if (e instanceof RbxError && e.code === "RATE_LIMIT") throw e; }
    }

    const pricing = await pool(5, list, (i) => (details.has(i.id) ? priceFromCatalog(i.id, details.get(i.id)) : priceFromEconomy(i.id)));

    const thumbs = new Map<number, string>();
    for (const part of chunk(ids, 100)) {
      try {
        const t = await rbx(`https://thumbnails.roblox.com/v1/assets?assetIds=${part.join(",")}&size=150x150&format=Png&isCircular=false`);
        for (const x of t.data ?? []) if (x.state === "Completed" && x.imageUrl) thumbs.set(x.targetId, x.imageUrl);
      } catch { /* sin miniatura */ }
    }
    let avatarImage: string | null = null;
    try {
      const t = await rbx(`https://thumbnails.roblox.com/v1/users/avatar?userIds=${u.id}&size=420x420&format=Png&isCircular=false`);
      avatarImage = t.data?.[0]?.state === "Completed" ? t.data[0].imageUrl : null;
    } catch { /* sin imagen */ }

    const items: Item[] = list.map((i, n) => ({
      ...i, category: categorize(i.assetType), ...pricing[n], thumb: thumbs.get(i.id) ?? null,
      url: `https://www.roblox.com/catalog/${i.id}`,
    }));
    const sum = (k: "catalog" | "resale") => items.filter((i) => i.priceKind === k).reduce((s, i) => s + (i.price ?? 0), 0);
    return {
      user: { id: u.id, name: u.name, displayName: u.displayName },
      avatarImage, items, totals: { catalog: sum("catalog"), resale: sum("resale") }, fetchedAt: new Date().toISOString(),
    };
  });
}
export type { Status };
