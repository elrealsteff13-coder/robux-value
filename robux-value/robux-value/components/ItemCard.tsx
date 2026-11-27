import type { Cat, Item, Status } from "@/lib/types";

const TONE: Record<Cat, string> = {
  accessories: "bg-violet-50 border-violet-200", clothing: "bg-sky-50 border-sky-200",
  body: "bg-amber-50 border-amber-200", animations: "bg-pink-50 border-pink-200", other: "bg-orange-50 border-orange-200",
};
const BADGE: Record<Status, string> = {
  FREE: "bg-emerald-500 text-white", ONSALE: "bg-volt text-white", OFFSALE: "bg-slate-500 text-white",
  LIMITED: "bg-gradient-to-r from-bubble to-tang text-white", UNAVAILABLE: "bg-slate-200 text-slate-700",
};
const LABEL: Record<Status, string> = { FREE: "FREE", ONSALE: "ON SALE", OFFSALE: "OFFSALE", LIMITED: "LIMITED", UNAVAILABLE: "PRICE UNAVAILABLE" };
const CAT: Record<Cat, string> = { accessories: "Accessory", clothing: "Clothing", body: "Body", animations: "Animation", other: "Other" };

export function ItemCard({ item }: { item: Item }) {
  const price =
    item.price === null ? null : item.price === 0 ? "FREE" : `${item.price.toLocaleString("en-US")} R$`;
  return (
    <a href={item.url} target="_blank" rel="noopener noreferrer"
      className={`group flex flex-col rounded-3xl border-2 p-3 transition hover:-translate-y-1 hover:shadow-pop ${TONE[item.category]}`}>
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-white">
        {item.thumb ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.thumb} alt={item.name} loading="lazy" className="h-full w-full object-contain transition group-hover:scale-110" />
        ) : <div className="grid h-full place-items-center text-sm text-slate-400">No image</div>}
        <span className={`absolute left-2 top-2 rounded-full px-2.5 py-1 text-[11px] font-extrabold ${BADGE[item.status]}`}>{LABEL[item.status]}</span>
      </div>
      <h3 className="mt-3 line-clamp-2 min-h-[2.5rem] break-words text-sm font-extrabold leading-tight">{item.name}</h3>
      <p className="text-xs font-semibold text-slate-500">{CAT[item.category]} · {item.assetType}</p>
      <p className="mt-2 font-display text-xl">
        {price ?? <span className="text-sm font-body font-bold text-slate-400">—</span>}
        {item.priceKind === "resale" && <span className="ml-1 text-xs font-body font-bold text-bubble">resale</span>}
      </p>
    </a>
  );
}
