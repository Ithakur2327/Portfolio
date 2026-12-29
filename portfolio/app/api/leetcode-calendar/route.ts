import { NextResponse } from "next/server";

export const revalidate = 3600;

type Repo = { stargazers_count: number; fork: boolean };
type Stats = { stars: number; repos: number };

const TTL_MS = 60 * 60 * 1000;
let lastGood: { at: number; value: Stats } | null = null;

async function fetchStats(username: string): Promise<Stats> {
  const headers: Record<string, string> = { Accept: "application/vnd.github+json", "User-Agent": "portfolio-stats" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  let stars = 0;
  let repos = 0;
  for (let page = 1; page <= 10; page += 1) {
    const res = await fetch(`https://api.github.com/users/${username}/repos?per_page=100&type=owner&page=${page}`, {
      headers,
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`github ${res.status}`);
    const list = (await res.json()) as Repo[];
    for (const repo of list) {
      if (!repo.fork) {
        stars += repo.stargazers_count;
        repos += 1;
      }
    }
    if (list.length < 100) break;
  }
  return { stars, repos };
}

export async function GET(request: Request) {
  const username = new URL(request.url).searchParams.get("username") ?? "";
  if (!/^[A-Za-z0-9-]{1,39}$/.test(username)) {
    return NextResponse.json({ error: "invalid username" }, { status: 400 });
  }
  const headers = { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" };
  if (lastGood && Date.now() - lastGood.at < TTL_MS) {
    return NextResponse.json(lastGood.value, { headers });
  }
  try {
    const value = await fetchStats(username);
    lastGood = { at: Date.now(), value };
    return NextResponse.json(value, { headers });
  } catch {
    if (lastGood) return NextResponse.json(lastGood.value, { headers });
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}