import { parseResult, shareLines } from "./_lib.js";

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export default function handler(req, res) {
  const q = req.query || {};
  const r = parseResult(q);
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  const base = `https://${host}`;
  if (!r) {
    res.statusCode = 302;
    res.setHeader("Location", "/");
    res.end();
    return;
  }
  const { rank, T } = shareLines(r);
  const keep = new URLSearchParams();
  for (const k of ["i", "k", "o", "m", "t", "j"]) if (q[k] != null) keep.set(k, Array.isArray(q[k]) ? q[k][0] : q[k]);
  const qs = keep.toString();
  const img = `${base}/api/og?${qs}`;
  const place = r.country === r.city ? r.city : `${r.country}・${r.city}`;
  const title = `【${rank.n}】${place} 赴任決定! | 総合商社の海外駐在ガチャ`;
  const desc = `担当: ${r.job || "未定"} / 任期${r.term}年。あなたはどこに飛ばされる?`;
  const html = `<!DOCTYPE html>
<html lang="ja"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="総合商社の海外駐在ガチャ">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${esc(img)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:url" content="${esc(`${base}/r?${qs}`)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${esc(img)}">
<style>
body{margin:0;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;padding:20px;box-sizing:border-box;background:#0e1a36;color:#fff;font-family:system-ui,"Hiragino Sans","Noto Sans JP",sans-serif}
img{width:100%;max-width:640px;height:auto;border-radius:14px;box-shadow:0 10px 40px rgba(0,0,0,.5)}
a.go{display:inline-block;padding:16px 34px;border-radius:999px;background:#ffd24a;color:#3a2a00;font-weight:800;font-size:18px;text-decoration:none}
p{margin:0;color:#b8c3e0;font-size:14px}
</style></head><body>
<img src="${esc(img)}" alt="${esc(title)}" width="1200" height="630">
<a class="go" href="/">自分も回してみる</a>
<p>総合商社の海外駐在ガチャ(結果はゲーム内の架空の抽選です)</p>
</body></html>`;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=3600, s-maxage=86400");
  res.status(200).send(html);
}
