import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
const here = dirname(fileURLToPath(import.meta.url));
export const DATA = JSON.parse(readFileSync(join(here, "_data.json"), "utf8"));

const first = (v) => (Array.isArray(v) ? v[0] : v);

// クエリ文字列から結果を復元する。不正な値は null を返す。
export function parseResult(q) {
  const i = parseInt(first(q.i), 10);
  const d = DATA.D[i];
  if (!d) return null;
  const o = first(q.o);
  const role = DATA.ROLE[o] ? o : "s";
  const term = Math.min(9, Math.max(1, parseInt(first(q.m), 10) || 3));
  const tier = DATA.TIER[first(q.t)] ? first(q.t) : d[4];
  const kind = DATA.KIND[first(q.k)] ? first(q.k) : "s";
  const job = String(first(q.j) || "").slice(0, 60);
  const [city, country, iso, tz, , h, c, l] = d;
  return { i, role, term, tier, kind, job, city, country, iso, tz, h, c, l, cr: DATA.CR[country] || 3 };
}

export const starsTxt = (n) => "★".repeat(n) + "☆".repeat(5 - n);

export function shareLines(r) {
  const T = DATA.TIER[r.tier];
  const tail = r.role === "t" ? "単身" : r.h >= 4 ? "単身赴任" : "家族帯同可";
  const role = r.role === "c" ? "現地法人社長として着任" : r.role === "t" ? "海外トレーニー" : "駐在員";
  return { T, tail, role, rk: T.r, rank: DATA.RANK[T.r] };
}
