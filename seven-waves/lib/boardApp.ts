/**
 * The in-chat vision board (an MCP App). Hosts that support MCP Apps, like Claude on the
 * web and desktop, render this HTML in a sandboxed frame next to share_board and
 * compose_board results. It draws from the tool's structuredContent. Other clients
 * simply ignore it and show the text result.
 */
export const BOARD_APP_URI = "ui://seven-waves/board.html";
export const MCP_APP_MIME = "text/html;profile=mcp-app";

export function boardAppHtml(site: string) {
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Seven Waves board</title>
<style>
@font-face{font-family:SW Serif;src:url(${site}/fonts/corm.woff2) format("woff2");font-weight:300 500}
@font-face{font-family:SW Serif;font-style:italic;src:url(${site}/fonts/corm-it.woff2) format("woff2");font-weight:300 500}
@font-face{font-family:SW Sans;src:url(${site}/fonts/inter.woff2) format("woff2");font-weight:300 600}
:root{--ink:#14232e;--muted:#5f6a72;--ivory:#fbf8f3;--coral:#f08a6c;--teal:#2f8f88;--line:rgba(20,35,46,.1)}
*{box-sizing:border-box}html,body{margin:0}
body{font:14px/1.5 "SW Sans",-apple-system,system-ui,sans-serif;color:var(--ink);background:linear-gradient(160deg,#eef9f6 0%,var(--ivory) 45%,#fdeee6 100%);padding:20px 18px 18px;border-radius:18px}
.eyebrow{font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:var(--muted);margin:0}
h1{font:400 34px/1.05 "SW Serif",Georgia,serif;margin:6px 0 6px}
.intent{font:italic 400 19px/1.3 "SW Serif",Georgia,serif;margin:0 0 16px;color:#2b3a44}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px}
.card{background:rgba(255,255,255,.72);border:1px solid rgba(255,255,255,.9);border-radius:16px;overflow:hidden;box-shadow:0 1px 2px rgba(20,35,46,.06)}
.img{position:relative;height:118px;background-size:cover;background-position:center}
.img img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.img .wash{position:absolute;inset:0;mix-blend-mode:soft-light;opacity:.4}
.num{position:absolute;top:10px;left:10px;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font:15px "SW Serif",Georgia,serif;background:rgba(255,255,255,.7)}
.body{padding:12px 14px 14px}
h3{font:400 20px/1.15 "SW Serif",Georgia,serif;margin:0 0 4px}
.wish{font:italic 15px/1.3 "SW Serif",Georgia,serif;color:#33434d;margin:0 0 8px}
.tags{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:10px}
.tag{font-size:11px;padding:3px 8px;border-radius:999px;background:rgba(20,35,46,.05)}
.meter{display:flex;align-items:center;gap:8px;font-size:11px;color:var(--muted)}
.bar{flex:1;height:4px;border-radius:4px;background:rgba(20,35,46,.08);overflow:hidden}.bar i{display:block;height:100%;background:linear-gradient(90deg,var(--teal),var(--coral))}
.credit{font-size:10px;color:var(--muted);margin-top:8px}
.actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}
button{font:500 13px "SW Sans",system-ui,sans-serif;border:0;border-radius:999px;padding:9px 15px;cursor:pointer}
.primary{background:#12232f;color:#fff}.ghost{background:rgba(255,255,255,.8);color:var(--ink);border:1px solid var(--line)}
button:focus-visible{outline:2px solid var(--teal);outline-offset:2px}
.closing{font:italic 18px/1.3 "SW Serif",Georgia,serif;text-align:center;margin:18px 0 2px;color:#2b3a44}
.empty{color:var(--muted)}
</style></head>
<body>
<p class="eyebrow" id="eyebrow">Seven Waves</p>
<h1 id="title">Your vision board</h1>
<p class="intent" id="intent"></p>
<div class="grid" id="grid"><p class="empty">Waiting for your board…</p></div>
<p class="closing" id="closing"></p>
<div class="actions" id="actions" hidden>
  <button class="primary" id="open">Open the full board</button>
  <button class="ghost" id="cal">Add monthly wave checks</button>
</div>
<script type="module">
import { App } from "${site}/vendor/mcp-apps-2.0.4.js";
const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII"];
const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
const app = new App({ name: "Seven Waves board", version: "1.0.0" });
let data = null;
function gradient(p) { const [a, b = a, c = b] = p; return "radial-gradient(70% 60% at 30% 20%," + c + "," + "transparent 70%),linear-gradient(135deg," + a + "," + b + ")"; }
function draw(sc) {
  if (!sc || !sc.waves) return;
  data = sc;
  $("eyebrow").textContent = ["Seven Waves", sc.year, sc.place].filter(Boolean).join(" · ");
  $("title").textContent = sc.title || "Seven Waves " + sc.year;
  $("intent").textContent = sc.intention || "";
  $("closing").textContent = sc.closing || "";
  const cards = sc.waves.map((w) => {
    const card = el("article", "card");
    const img = el("div", "img"); img.style.background = gradient(w.palette || ["#bfe9df", "#f6c6b4"]);
    if (w.photo && w.photo.src) { const i = el("img"); i.src = w.photo.src; i.alt = ""; i.referrerPolicy = "no-referrer"; img.append(i); const wash = el("div", "wash"); wash.style.background = gradient(w.palette || []); img.append(wash); }
    img.append(el("span", "num", ROMAN[w.wave] || String(w.wave)));
    const body = el("div", "body");
    body.append(el("h3", null, w.headline));
    if (w.wish) body.append(el("p", "wish", "\\u201C" + w.wish + "\\u201D"));
    const tags = el("div", "tags"); (w.words || []).forEach((t) => tags.append(el("span", "tag", t))); body.append(tags);
    const meter = el("div", "meter"); const bar = el("span", "bar"); const fill = el("i"); fill.style.width = Math.round((w.lived || 0) * 100) + "%"; bar.append(fill);
    meter.append(el("span", null, "Lived"), bar, el("span", null, Math.round((w.lived || 0) * 100) + "%")); body.append(meter);
    if (w.photo && w.photo.credit) body.append(el("p", "credit", "Photo: " + w.photo.credit + (w.photo.license ? " · " + w.photo.license : "")));
    card.style.opacity = String(0.72 + (w.lived || 0) * 0.28);
    card.append(img, body);
    return card;
  });
  $("grid").replaceChildren(...cards);
  $("actions").hidden = !sc.board_url;
}
$("open").onclick = () => data && app.openLink({ url: data.board_url });
$("cal").onclick = () => data && app.openLink({ url: data.calendar_url });
app.ontoolresult = (result) => draw(result.structuredContent);
await app.connect();
</script>
</body></html>`;
}
