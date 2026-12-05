import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { DATA, parseResult, starsTxt, shareLines } from "./_lib.js";
const FONT = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "fonts", "NotoSansJP-Bold.ttf"));

const h = (type, props, ...children) => ({ type, props: { ...props, children: children.length <= 1 ? children[0] : children } });

function card(r) {
  const { T, tail, role, rank } = shareLines(r);
  const gold = r.tier === "SSR";
  const flagSvg = DATA.FLAGS[r.iso];
  const flag = flagSvg ? "data:image/svg+xml;utf8," + encodeURIComponent(flagSvg) : null;
  const place = r.country === r.city ? r.city : r.country;
  const cityFont = r.city.length > 9 ? 34 : 44;
  const star = (label, n) =>
    h("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 25, color: "#3b3f4d", width: 460 } },
      h("div", { style: { display: "flex" } }, label),
      h("div", { style: { display: "flex", color: "#d98a00", letterSpacing: 2 } }, starsTxt(n)));
  return h("div", {
    style: {
      width: 1200, height: 630, display: "flex", flexDirection: "column", padding: 34, boxSizing: "border-box",
      background: "linear-gradient(135deg,#0e1a36,#1c2f5e)", fontFamily: "NotoSansJP",
    },
  },
    h("div", {
      style: {
        flex: 1, display: "flex", flexDirection: "column", borderRadius: 28, overflow: "hidden",
        background: "#fffaf0", border: "8px solid " + rank.c2,
      },
    },
      // ribbon
      h("div", {
        style: {
          display: "flex", alignItems: "center", height: 104, padding: "0 34px",
          background: `linear-gradient(90deg,${rank.c1},${rank.c2})`, color: gold ? "#3a2a00" : "#ffffff",
        },
      },
        h("div", { style: { display: "flex", fontSize: 76, lineHeight: 1 } }, rank.n),
        h("div", { style: { display: "flex", flex: 1, marginLeft: 28, fontSize: 31 } }, T.l),
        h("div", { style: { display: "flex", fontSize: 25 } }, "総合商社の海外駐在ガチャ")),
      // body
      h("div", { style: { display: "flex", flex: 1, padding: "26px 40px 20px", gap: 36 } },
        h("div", { style: { display: "flex", flexDirection: "column", width: 580 } },
          h("div", { style: { display: "flex", fontSize: 24, color: "#8a6d2a" } }, "辞令 ・ 赴任先"),
          h("div", { style: { display: "flex", alignItems: "center", marginTop: 10 } },
            flag ? h("img", { src: flag, width: 108, height: 72, style: { borderRadius: 6, border: "2px solid #ddd", marginRight: 22 } }) : null,
            h("div", { style: { display: "flex", fontSize: place.length > 8 ? 46 : 60, color: "#17203a" } }, place)),
          h("div", { style: { display: "flex", fontSize: cityFont, color: "#17203a", marginTop: 14 } }, r.city + (r.country === r.city ? "" : " 赴任")),
          h("div", { style: { display: "flex", fontSize: 23, color: "#3b3f4d", marginTop: 20 } }, role + " ・ " + r.term + "年 ・ " + tail),
          h("div", { style: { display: "flex", fontSize: r.job.length > 16 ? 25 : 30, color: "#17203a", marginTop: 12, lineHeight: 1.35 } }, "担当: " + r.job)),
        h("div", { style: { display: "flex", flexDirection: "column", justifyContent: "center", gap: 16 } },
          star("僻地・過酷度", r.h),
          star("生活の快適さ", r.c),
          star("語学の壁", r.l),
          star("カントリーリスク", r.cr))),
      h("div", { style: { display: "flex", justifyContent: "flex-end", padding: "0 40px 18px", fontSize: 22, color: "#6b7186" } },
        "七菱商事(架空) ・ #海外駐在ガチャ")));
}

export default async function handler(req, res) {
  const r = parseResult(req.query || {});
  if (!r) {
    res.status(400).send("bad params");
    return;
  }
  const svg = await satori(card(r), { width: 1200, height: 630, fonts: [{ name: "NotoSansJP", data: FONT, weight: 700, style: "normal" }] });
  const png = new Resvg(svg, { fitTo: { mode: "width", value: 1200 } }).render().asPng();
  res.setHeader("Content-Type", "image/png");
  res.setHeader("Cache-Control", "public, max-age=31536000, s-maxage=31536000, immutable");
  res.status(200).send(Buffer.from(png));
}
