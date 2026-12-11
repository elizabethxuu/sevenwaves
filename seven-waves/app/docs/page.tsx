import type { Metadata } from "next";
import { siteUrl } from "../../lib/store";

export const metadata: Metadata = {
  title: "Docs · Seven Waves",
  description: "Connect the Seven Waves MCP server to Claude, Claude Code, Cursor or VS Code, and see every tool, prompt and resource.",
};

const TOOLS: [string, string, string][] = [
  ["start_ritual", "Begin a ritual for a year. Returns a ritual id used by every other tool.", "name, year, place?"],
  ["cast_wish", "Record the wish for one of the seven waves, in the person's own words.", "ritual_id, wave, wish, feeling?"],
  ["compose_board", "Art-direct the board: a headline, words, palette and image idea for each wave.", "ritual_id, title, intention, waves[], closing"],
  ["share_board", "Return the public board link and its preview image. Read-only.", "ritual_id"],
  ["find_my_ritual", "Bring a ritual back in a new chat with its recovery phrase. Read-only.", "recovery_phrase"],
  ["recovery_phrase", "Create a recovery phrase for a ritual made before phrases existed.", "ritual_id"],
  ["get_ritual", "Read a ritual back: wishes, board status and reflection count. Read-only.", "ritual_id"],
  ["reflect", "Log a moment against a wish. Each reflection makes that wave more vivid.", "ritual_id, wave, note, date?"],
  ["wave_check", "A monthly check-in across all seven waves: moving, quiet or lived. Read-only.", "ritual_id"],
  ["next_tide", "Find the quietest wave and commit one small action for it.", "ritual_id, wave?, action?"],
  ["evolve_board", "Refresh the living board, optionally rewording one wave.", "ritual_id, revise?"],
  ["delete_ritual", "Permanently delete a ritual and its board. Needs confirm: \"delete\".", "ritual_id, confirm"],
];

export default function Docs() {
  const mcp = `${siteUrl()}/api/mcp`;
  const cursorInstall = `https://cursor.com/en/install-mcp?name=seven-waves&config=${encodeURIComponent(
    Buffer.from(JSON.stringify({ url: mcp })).toString("base64"),
  )}`;
  const vscodeInstall = `https://insiders.vscode.dev/redirect/mcp/install?name=seven-waves&config=${encodeURIComponent(
    JSON.stringify({ type: "http", url: mcp }),
  )}`;
  return (
    <main className="legal docs">
      <p className="eyebrow">Documentation</p>
      <h1>Seven Waves MCP</h1>
      <p className="updated">Remote MCP server · Streamable HTTP · No sign-in · Version 1.2 · <a href="/api/health">Live status</a> · <a href="https://github.com/elizabethxuu/sevenwaves">Source on GitHub</a></p>

      <div className="endpoint docs-endpoint"><span className="spark">✦</span> {mcp}</div>

      <h2>Connect</h2>
      <h3>Claude</h3>
      <p>
        Open Settings → Connectors, choose <b>Add custom connector</b>, name it Seven Waves and paste the URL above.
        Then start a new chat and say &ldquo;Let&apos;s do Seven Waves for 2027.&rdquo;
      </p>
      <h3>Claude Code</h3>
      <pre><code>{`claude mcp add --transport http seven-waves ${mcp}`}</code></pre>
      <h3>Cursor</h3>
      <p>
        <a className="install-btn" href={cursorInstall}>Install in Cursor</a>
      </p>
      <p>Or add to <code>~/.cursor/mcp.json</code>:</p>
      <pre><code>{`{\n  "mcpServers": {\n    "seven-waves": { "url": "${mcp}" }\n  }\n}`}</code></pre>
      <h3>VS Code</h3>
      <p>
        <a className="install-btn" href={vscodeInstall}>Install in VS Code</a>
      </p>
      <p>Or add to <code>.vscode/mcp.json</code>:</p>
      <pre><code>{`{\n  "servers": {\n    "seven-waves": { "type": "http", "url": "${mcp}" }\n  }\n}`}</code></pre>
      <h3>Clients that only support stdio</h3>
      <pre><code>{`npx -y mcp-remote ${mcp}`}</code></pre>

      <h2>Tools</h2>
      <div className="tool-table">
        {TOOLS.map(([name, what, args]) => (
          <div className="tool-row" key={name}>
            <code>{name}</code>
            <div>
              <p>{what}</p>
              <span>{args}</span>
            </div>
          </div>
        ))}
      </div>

      <h2>Prompt</h2>
      <p>
        <code>seven_waves_ritual</code> runs the guided New Year&apos;s ritual: it starts a ritual, asks for one wish per
        wave, composes the board and shares the link. Arguments: <code>name</code>, <code>year</code>,{" "}
        <code>place</code> (optional).
      </p>

      <h2>Resources</h2>
      <ul>
        <li><code>board://{"{ritual_id}"}</code> the composed board and each wave&apos;s status, as JSON.</li>
        <li><code>wishes://{"{ritual_id}"}</code> the seven wishes as plain text, to keep them in context all year.</li>
      </ul>

      <h2>Try saying</h2>
      <ul>
        <li>&ldquo;Let&apos;s do Seven Waves for 2027. I&apos;m in Rio.&rdquo;</li>
        <li>&ldquo;Log a reflection on wave three: I booked the surf trip.&rdquo;</li>
        <li>&ldquo;Do my monthly wave check.&rdquo;</li>
        <li>&ldquo;Which wish have I been neglecting? Give me one small step.&rdquo;</li>
        <li>&ldquo;Find my Seven Waves. My phrase is coral-tide-linen-moon-42.&rdquo;</li>
        <li>&ldquo;Delete my Seven Waves.&rdquo;</li>
      </ul>

      <h2>Example</h2>
      <pre><code>{`You:    Let's do Seven Waves for 2027. I'm in Rio.
Claude: → start_ritual { name, year: 2027, place: "Rio" }
        In Rio you jump seven waves at midnight, one wish for each.
        What's your first wish?
You:    Wake up on a new coastline every season.
Claude: → cast_wish { wave: 1, wish: "Wake up on a new coastline every season" }
        ... waves 2 to 7 ...
        → compose_board { title: "Seven Waves 2027", waves: [...] }
        → share_board
        Your board is ready: ${siteUrl()}/board/…`}</code></pre>

      <h2>Limits</h2>
      <ul>
        <li>120 requests a minute per client. Past that, the server answers with HTTP 429 and a retry time.</li>
        <li>Wishes up to 280 characters, reflections up to 1,000, names up to 60.</li>
        <li>Read-only tools are marked with <code>readOnlyHint</code>. The one delete tool is marked <code>destructiveHint</code> and needs an explicit confirmation.</li>
      </ul>

      <h2>Status and versions</h2>
      <p>
        Live status is at <a href="/api/health">/api/health</a>. Changes are listed in the{" "}
        <a href="/legal/release-notes">Release Notes</a>, and security reports go through the{" "}
        <a href="/legal/security">Security</a> page.
      </p>

      <h2>Data and privacy</h2>
      <p>
        Seven Waves stores the name and year you give, your wishes, the board and your reflections. There are no
        accounts. Each board is public to anyone with its link, so keep private details out of your wishes. Read the{" "}
        <a href="/legal/privacy">Privacy Policy</a>.
      </p>
    </main>
  );
}
