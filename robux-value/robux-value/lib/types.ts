export type Cat = "accessories" | "clothing" | "body" | "animations" | "other";
export type Status = "FREE" | "ONSALE" | "OFFSALE" | "LIMITED" | "UNAVAILABLE";
export interface Item {
  id: number; name: string; assetType: string; category: Cat; status: Status;
  price: number | null; priceKind: "catalog" | "resale" | null; thumb: string | null; url: string;
}
export interface Result {
  user: { id: number; name: string; displayName: string };
  avatarImage: string | null; items: Item[];
  totals: { catalog: number; resale: number }; fetchedAt: string;
}
