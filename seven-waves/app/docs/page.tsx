import type { Metadata } from "next";
import { siteUrl, VERSION } from "../../lib/store";
import { JsonLd } from "../components/JsonLd";

const TITLE = "Seven Waves MCP server docs · Setup, tools and capabilities";
const DESCRIPTION =
  "Connect the Seven Waves vision board MCP server to Claude, Claude Code, Cursor or VS Code. Every tool, prompt, resource and capability, plus the official MCP Registry name.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/docs" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/docs" },
  twitter: { title: TITLE, description: DESCRIPTION },
};

const TOOLS: [string, string, string][] = [
  ["start_ritual", "Begin a ritual for a year. Returns a private ritual id, a recovery phrase and the public board link.", "name, year, place?"],
  ["cast_wish", "Record the wish for one of the seven waves, in the person's own words.", "ritual_id, wave, wish, feeling?"],
  ["compose_board", "Art-direct the board: a headline, words, palette, image idea and real photo for each wave. Shows the board in the chat.", "ritual_id, title, intention, waves[], closing, photos?"],
  ["share_board", "Return the public board link, preview image and monthly calendar link. Shows the board in the chat. Read-only.", "ritual_id"],
  ["find_my_ritual", "Bring a ritual back in a new chat with its recovery phrase. Read-only.", "recovery_phrase"],
  ["recovery_phrase", "Create a recovery phrase for a ritual made before phrases existed.", "ritual_id"],
  ["get_ritual", "Read a ritual back: the seven goals, board status and reflection count. Read-only.", "ritual_id"],
  ["reflect", "Log progress on a goal. Each reflection makes that wave more vivid on the board.", "ritual_id, wave, note, date?"],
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
  const base = siteUrl();
  return (
    <main className="legal docs">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "TechArticle",
          headline: "Seven Waves MCP server documentation",
          description: DESCRIPTION,
          url: `${base}/docs`,
          inLanguage: "en",
          author: { "@type": "Person", name: "Elizabeth Xu", url: "https://github.com/elizabethxuu" },
          publisher: { "@type": "Organization", name: "Seven Waves", url: base, logo: `${base}/icon-512.png` },
          about: { "@type": "SoftwareApplication", name: "Seven Waves", url: base, applicationCategory: "LifestyleApplication" },
          dateModified: "2026-12-11",
        }}
      />
      <p className="eyebrow">Documentation</p>
      <h1>Seven Waves MCP</h1>
      <p className="updated">
        Remote MCP server · Streamable HTTP · No sign-in · Version {VERSION} · <a href="/api/health">Live status</a> ·{" "}
        <a href="https://github.com/elizabethxuu/sevenwaves">Source code on GitHub</a>
      </p>

      <div className="endpoint docs-endpoint"><span className="spark">✦</span> {mcp}</div>

      <h2>Why Seven Waves</h2>
      <p>
        Most vision boards are made once and forgotten. Seven Waves is an AI vision board that stays alive. It starts
        with a New Year&apos;s ritual from Rio: seven wishes, one for each wave. Your AI turns them into an editorial
        vision board at its own link. Through the year you log reflections against each wish, a monthly wave check
        finds the goals that have gone quiet, and the board grows more vivid as you live your annual intentions.
      </p>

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

      <h3>Any other MCP client</h3>
      <p>
        Any client that supports remote MCP servers over Streamable HTTP can connect with the URL above. No API key or
        sign-in is needed.
      </p>

      <h2>Capabilities</h2>
      <div className="tool-table">
        {[
          ["Transport", "Streamable HTTP at /api/mcp. Stateless: each request stands alone."],
          ["Authentication", "None. Rituals are protected by a private ritual id and a recovery phrase."],
          ["Tools", "12, each with MCP annotations (readOnlyHint, destructiveHint, idempotentHint, openWorldHint)."],
          ["Structured output", "start_ritual, find_my_ritual, share_board, get_ritual and wave_check declare an outputSchema and return structuredContent."],
          ["Prompts", "1: seven_waves_ritual, the guided New Year's ritual."],
          ["Resources", "2 templates: board://{ritual_id} and wishes://{ritual_id}."],
          ["MCP Apps", "share_board, compose_board and evolve_board show the board inside the chat in hosts that support MCP Apps (ui://seven-waves/board.html). Other clients get the same text and structured result."],
          ["Photos", "compose_board finds an openly licensed photo per wave on Openverse, with credit and license. photo_url uses the person's own photo. photos: false keeps the board abstract."],
          ["Calendar", "Every board has a monthly wave-check calendar file at /board/{share_id}/calendar.ics, also returned as calendar_url."],
          ["Icons", "Server and tool icons, plus a title and website in serverInfo."],
          ["Limits", "120 requests a minute per client, bounded inputs."],
        ].map(([k, v]) => (
          <div className="tool-row" key={k}>
            <code>{k}</code>
            <div>
              <p>{v}</p>
            </div>
          </div>
        ))}
      </div>

      <h2>Coming back all year</h2>
      <p>
        <code>start_ritual</code> returns a recovery phrase of four words and a number, like{" "}
        <code>coral-tide-linen-moon-42</code>. In any new chat, say &ldquo;Find my Seven Waves, my phrase is
        coral-tide-linen-moon-42&rdquo; and <code>find_my_ritual</code> brings the ritual back. Only a hash of the phrase
        is stored. Board links use a separate public id, so sharing a board never lets anyone change it.
      </p>

      <h2>Monthly wave checks</h2>
      <p>
        An MCP server can&apos;t message you first, so Seven Waves gives every board a calendar file. Add it once and a
        reminder arrives on the 1st of each month with a link that starts your wave check in Claude. There&apos;s no
        account or email list.
      </p>

      <h2>Official MCP Registry</h2>
      <p>
        Seven Waves is published in the official MCP Registry as <code>app.sevenwaves/seven-waves</code>, verified by
        DNS on sevenwaves.app. The listing is generated from{" "}
        <a href="https://github.com/elizabethxuu/sevenwaves/blob/main/server.json">server.json on GitHub</a>.
      </p>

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
