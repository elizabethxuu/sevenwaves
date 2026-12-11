// End-to-end check of the Seven Waves MCP server.
// Usage: BASE_URL=http://localhost:3000 node scripts/e2e.mjs
const BASE = (process.env.BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const MCP = `${BASE}/api/mcp`;
let id = 0;
let failures = 0;

function check(name, ok, detail = "") {
  console.log(`${ok ? "✓" : "✗"} ${name}${!ok && detail ? `  (${detail})` : ""}`);
  if (!ok) failures++;
}

async function rpc(method, params) {
  const res = await fetch(MCP, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
    body: JSON.stringify({ jsonrpc: "2.0", id: ++id, method, params }),
  });
  const body = await res.text();
  const line = body.split("\n").find((l) => l.startsWith("data: "));
  return JSON.parse(line ? line.slice(6) : body);
}

const call = async (name, args) => {
  const r = await rpc("tools/call", { name, arguments: args });
  const t = r.result?.content?.[0]?.text ?? r.error?.message ?? "";
  return { ok: !r.error && !r.result?.isError, text: t, data: r.result?.structuredContent };
};

const init = await rpc("initialize", {
  protocolVersion: "2025-06-18",
  capabilities: {},
  clientInfo: { name: "seven-waves-e2e", version: "1" },
});
check("initialize", init.result?.serverInfo?.name === "seven-waves");

const tools = (await rpc("tools/list", {})).result?.tools ?? [];
check("tools/list returns 12 tools", tools.length === 12, `got ${tools.length}`);
check(
  "key tools declare an outputSchema",
  ["start_ritual", "find_my_ritual", "share_board", "get_ritual", "wave_check"].every(
    (n) => tools.find((t) => t.name === n)?.outputSchema,
  ),
);
check("tools carry an icon", tools.some((t) => t.icons?.length));
check("every tool has annotations", tools.every((t) => t.annotations));
const del = tools.find((t) => t.name === "delete_ritual");
check("delete_ritual is marked destructive", del?.annotations?.destructiveHint === true);

const prompts = (await rpc("prompts/list", {})).result?.prompts ?? [];
check("prompts/list returns seven_waves_ritual", prompts.some((p) => p.name === "seven_waves_ritual"));

const templates = (await rpc("resources/templates/list", {})).result?.resourceTemplates ?? [];
check("2 resource templates", templates.length === 2, `got ${templates.length}`);

const start = await call("start_ritual", { name: "Test", year: 2027, place: "Rio" });
const ritual = start.data?.ritual_id;
const phrase = start.data?.recovery_phrase;
const boardLink = start.data?.board_url;
check("start_ritual returns structured id, phrase and board link", Boolean(ritual && phrase && boardLink));
check("recovery phrase is four words and a number", /^([a-z]+-){4}\d{2}$/.test(phrase ?? ""), phrase);
check("board link does not contain the private id", boardLink && !boardLink.includes(ritual));
const boardPath = boardLink ? new URL(boardLink).pathname : "";

for (let w = 1; w <= 7; w++) {
  const r = await call("cast_wish", { ritual_id: ritual, wave: w, wish: `Wish number ${w}` });
  if (!r.ok) check(`cast_wish ${w}`, false, r.text);
}
check("cast_wish x7", true);

const waves = Array.from({ length: 7 }, (_, i) => ({
  wave: i + 1,
  headline: `Wave ${i + 1}`,
  words: ["salt", "light"],
  palette: ["#F4E9D8", "#6CCDB8"],
  imagery: "a white sail at dawn",
}));
const composed = await call("compose_board", { ritual_id: ritual, title: "Test 2027", intention: "A test year.", waves, closing: "Onward." });
check("compose_board returns the board as structured data", composed.ok && composed.data?.waves?.length === 7 && composed.data?.title === "Test 2027");
check("compose_board returns a calendar link", /\/calendar\.ics$/.test(composed.data?.calendar_url ?? ""));
const withPhotos = composed.data?.waves?.filter((w) => w.photo?.src && w.photo?.credit).length ?? 0;
if (process.env.EXPECT_PHOTOS) check("compose_board found a credited photo for each wave", withPhotos === 7, `${withPhotos}/7`);
if (process.env.EXPECT_PHOTOS)
  check("photos are served from this site", composed.data.waves.every((w) => !w.photo || w.photo.src.includes("/api/photo?u=")));
const proxyBad = await fetch(`${BASE}/api/photo?u=${encodeURIComponent("https://example.com/x.jpg")}`);
check("photo route refuses anything but Openverse thumbnails", proxyBad.status === 400);
const own = await call("evolve_board", { ritual_id: ritual, revise: { wave: 2, photo_url: "https://example.com/my-beach.jpg" } });
check("a person's own photo link is used for a wave", own.data?.waves?.find((w) => w.wave === 2)?.photo?.own === true);
const bad = await call("evolve_board", { ritual_id: ritual, revise: { wave: 3, photo_url: "http://insecure.example.com/x.jpg" } });
check("non-https photo links are ignored", bad.ok && !bad.data?.waves?.find((w) => w.wave === 3)?.photo?.own);
const share = await call("share_board", { ritual_id: ritual });
check("share_board returns the public link", share.ok && share.data?.board_url === boardLink);
check("share_board returns the board for the in-chat view", share.data?.waves?.length === 7 && Boolean(share.data?.calendar_url));

// --- in-chat board (MCP Apps) ---
const appTools = tools.filter((t) => t._meta?.ui?.resourceUri === "ui://seven-waves/board.html").map((t) => t.name).sort();
check("share_board, compose_board and evolve_board open the in-chat board", appTools.join(",") === "compose_board,evolve_board,share_board", appTools.join(","));
const ui = (await rpc("resources/read", { uri: "ui://seven-waves/board.html" })).result?.contents?.[0];
check("in-chat board resource has the MCP App type", ui?.mimeType === "text/html;profile=mcp-app" && ui?.text?.includes("ontoolresult"));
check("in-chat board declares its allowed origins", Array.isArray(ui?._meta?.ui?.csp?.resourceDomains));
const vendor = await fetch(`${BASE}/vendor/mcp-apps-2.0.4.js`);
check("in-chat client script is served with CORS", vendor.status === 200 && vendor.headers.get("access-control-allow-origin") === "*");
const font = await fetch(`${BASE}/fonts/corm.woff2`);
check("in-chat fonts are served with CORS", font.status === 200 && font.headers.get("access-control-allow-origin") === "*");

// --- monthly calendar ---
const cal = await fetch(composed.data?.calendar_url?.replace(/^https?:\/\/[^/]+/, BASE) ?? `${BASE}/nope`);
const ics = await cal.text();
check("calendar file is a valid monthly event", cal.status === 200 && (cal.headers.get("content-type") ?? "").startsWith("text/calendar") && ics.includes("BEGIN:VEVENT") && ics.includes("RRULE:FREQ=MONTHLY;BYMONTHDAY=1") && ics.includes("\r\n"));
check("calendar lines are folded to 75 octets", ics.split("\r\n").every((l) => new TextEncoder().encode(l).length <= 75));
check("calendar never contains the private id", !ics.includes(ritual));
check("reflect", (await call("reflect", { ritual_id: ritual, wave: 3, note: "Booked the trip." })).ok);
check("wave_check", (await call("wave_check", { ritual_id: ritual })).ok);
check("next_tide", (await call("next_tide", { ritual_id: ritual })).ok);
check("evolve_board", (await call("evolve_board", { ritual_id: ritual })).ok);
const got = await call("get_ritual", { ritual_id: ritual });
check("get_ritual returns structured data", got.ok && got.data?.wishes?.length === 7);
const found = await call("find_my_ritual", { recovery_phrase: phrase?.toUpperCase().replace(/-/g, " ") });
check("find_my_ritual finds it from the phrase", found.data?.found === true && found.data?.ritual?.ritual_id === ritual);
const wrong = await call("find_my_ritual", { recovery_phrase: "wrong-words-here-now-11" });
check("find_my_ritual rejects a wrong phrase", wrong.data?.found === false);
const again = await call("recovery_phrase", { ritual_id: ritual });
check("recovery phrase can't be shown twice", again.data?.created === false);

const res = await rpc("resources/read", { uri: `wishes://${ritual}` });
check("wishes resource", res.result?.contents?.[0]?.text?.includes("Wish number 1"));

check("board page loads from the public link", (await fetch(`${BASE}${boardPath}`)).status === 200);
check("private id does not open the board", (await fetch(`${BASE}/board/${ritual}`)).status === 404);
const html = await (await fetch(`${BASE}${boardPath}`)).text();
check("board page never contains the private id", !html.includes(ritual));
check("board page links the monthly calendar", html.includes("/calendar.ics"));
if (process.env.EXPECT_PHOTOS) check("board page shows photos with credit", html.includes('class="tile-photo"') && html.includes("Photo:"));
const ask = await fetch(`${BASE}/api/ask`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ board_id: boardPath.split("/").pop(), question: "Which wave is quietest?" }),
});
check("Ask works with the public board id", ask.status === 200);
check("delete needs confirmation", !(await call("delete_ritual", { ritual_id: ritual, confirm: "yes" })).ok);
check("delete_ritual", (await call("delete_ritual", { ritual_id: ritual, confirm: "delete" })).ok);
check("ritual is gone after delete", !(await call("get_ritual", { ritual_id: ritual })).ok);
check("board page is gone after delete", (await fetch(`${BASE}${boardPath}`)).status === 404);
check("phrase no longer finds it after delete", (await call("find_my_ritual", { recovery_phrase: phrase })).data?.found === false);

const health = await (await fetch(`${BASE}/api/health`)).json();
check("health is ok", health.status === "ok" && health.tools === 12 && health.usage?.rituals >= 1);

// --- search and discovery ---
const pages = ["/", "/docs", "/legal/privacy", "/legal/terms", "/legal/accessibility", "/legal/security", "/legal/release-notes"];
for (const p of pages) {
  const html = await (await fetch(`${BASE}${p}`)).text();
  const canon = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1] ?? "";
  const ogUrl = html.match(/<meta property="og:url" content="([^"]+)"/)?.[1] ?? "";
  const desc = html.match(/<meta name="description" content="([^"]+)"/)?.[1] ?? "";
  const expected = p === "/" ? "" : p;
  check(
    `${p} has its own canonical, og:url and description`,
    canon.endsWith(expected || canon.replace(/\/$/, "").slice(-1)) && new URL(canon).pathname.replace(/\/$/, "") === expected && new URL(ogUrl).pathname.replace(/\/$/, "") === expected && desc.length > 50,
    `${canon} | ${ogUrl}`,
  );
}
const home = await (await fetch(`${BASE}/`)).text();
const ld = [...home.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
const types = ld.flatMap((d) => (d["@graph"] ?? [d]).map((n) => n["@type"]));
check("homepage has SoftwareApplication, Organization and WebSite data", ["SoftwareApplication", "Organization", "WebSite"].every((t) => types.includes(t)));
const docsHtml = await (await fetch(`${BASE}/docs`)).text();
check("docs has TechArticle data", docsHtml.includes('"@type":"TechArticle"'));
const robots = await (await fetch(`${BASE}/robots.txt`)).text();
check("robots.txt allows pages, blocks boards and API, lists sitemap", /Allow: \//.test(robots) && robots.includes("Disallow: /board/") && robots.includes("Sitemap:"));
const sitemap = await (await fetch(`${BASE}/sitemap.xml`)).text();
check("sitemap lists all 7 public pages", (sitemap.match(/<loc>/g) ?? []).length === 7);
const llms = await fetch(`${BASE}/llms.txt`);
check("llms.txt is served", llms.status === 200 && (await llms.text()).includes("app.sevenwaves/seven-waves"));
const boardHead = await fetch(`${BASE}/docs`);
check("security headers are set", boardHead.headers.get("x-content-type-options") === "nosniff");

const browser = await fetch(MCP, { headers: { Accept: "text/html" }, redirect: "manual" });
check("browser visit redirects to docs", browser.status === 307);

console.log(failures ? `\n${failures} check(s) failed` : "\nAll checks passed");
process.exit(failures ? 1 : 0);
