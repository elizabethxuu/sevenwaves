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
  return { ok: !r.error && !r.result?.isError, text: t };
};

const init = await rpc("initialize", {
  protocolVersion: "2025-06-18",
  capabilities: {},
  clientInfo: { name: "seven-waves-e2e", version: "1" },
});
check("initialize", init.result?.serverInfo?.name === "seven-waves");

const tools = (await rpc("tools/list", {})).result?.tools ?? [];
check("tools/list returns 10 tools", tools.length === 10, `got ${tools.length}`);
check("every tool has annotations", tools.every((t) => t.annotations));
const del = tools.find((t) => t.name === "delete_ritual");
check("delete_ritual is marked destructive", del?.annotations?.destructiveHint === true);

const prompts = (await rpc("prompts/list", {})).result?.prompts ?? [];
check("prompts/list returns seven_waves_ritual", prompts.some((p) => p.name === "seven_waves_ritual"));

const templates = (await rpc("resources/templates/list", {})).result?.resourceTemplates ?? [];
check("2 resource templates", templates.length === 2, `got ${templates.length}`);

const start = await call("start_ritual", { name: "Test", year: 2027, place: "Rio" });
const ritual = start.text.match(/ritual_id: (\S+)/)?.[1];
check("start_ritual returns an id", Boolean(ritual));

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
check(
  "compose_board",
  (await call("compose_board", { ritual_id: ritual, title: "Test 2027", intention: "A test year.", waves, closing: "Onward." })).ok,
);
check("share_board", (await call("share_board", { ritual_id: ritual })).ok);
check("reflect", (await call("reflect", { ritual_id: ritual, wave: 3, note: "Booked the trip." })).ok);
check("wave_check", (await call("wave_check", { ritual_id: ritual })).ok);
check("next_tide", (await call("next_tide", { ritual_id: ritual })).ok);
check("evolve_board", (await call("evolve_board", { ritual_id: ritual })).ok);
check("get_ritual", (await call("get_ritual", { ritual_id: ritual })).ok);

const res = await rpc("resources/read", { uri: `wishes://${ritual}` });
check("wishes resource", res.result?.contents?.[0]?.text?.includes("Wish number 1"));

check("board page loads", (await fetch(`${BASE}/board/${ritual}`)).status === 200);
check("delete needs confirmation", !(await call("delete_ritual", { ritual_id: ritual, confirm: "yes" })).ok);
check("delete_ritual", (await call("delete_ritual", { ritual_id: ritual, confirm: "delete" })).ok);
check("ritual is gone after delete", !(await call("get_ritual", { ritual_id: ritual })).ok);
check("board page is gone after delete", (await fetch(`${BASE}/board/${ritual}`)).status === 404);

const health = await (await fetch(`${BASE}/api/health`)).json();
check("health is ok", health.status === "ok" && health.tools === 10);

const browser = await fetch(MCP, { headers: { Accept: "text/html" }, redirect: "manual" });
check("browser visit redirects to docs", browser.status === 307);

console.log(failures ? `\n${failures} check(s) failed` : "\nAll checks passed");
process.exit(failures ? 1 : 0);
