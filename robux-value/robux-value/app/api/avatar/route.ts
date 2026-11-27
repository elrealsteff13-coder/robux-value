import { NextRequest, NextResponse } from "next/server";
import { lookup, RbxError } from "@/lib/roblox";

export const runtime = "nodejs";
export const maxDuration = 30;
const hits = new Map<string, number[]>();

export async function GET(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anon";
  const limit = Number(process.env.RATE_LIMIT_PER_MIN ?? 8);
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  if (recent.length >= limit) return NextResponse.json({ error: "Too many searches. Wait a minute and try again." }, { status: 429 });
  hits.set(ip, [...recent, now]);

  const username = (req.nextUrl.searchParams.get("username") ?? "").trim();
  if (!/^[A-Za-z0-9_]{3,20}$/.test(username))
    return NextResponse.json({ error: "Usernames have 3–20 letters, numbers or underscores." }, { status: 400 });
  try {
    return NextResponse.json(await lookup(username));
  } catch (e) {
    if (e instanceof RbxError) {
      const status = e.code === "NOT_FOUND" ? 404 : e.code === "RATE_LIMIT" ? 429 : 502;
      return NextResponse.json({ error: e.message }, { status });
    }
    return NextResponse.json({ error: "Something went wrong while reading Roblox data." }, { status: 500 });
  }
}
