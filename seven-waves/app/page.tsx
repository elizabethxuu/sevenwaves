import { Pendant } from "./components/Logo";
import { Tile } from "./components/Tile";
import { AskBox } from "./components/AskBox";
import { Words } from "./components/Reveal";
import { Tide } from "./components/Tide";
import { siteUrl } from "../lib/store";

const PREVIEW = [
  { palette: ["#BFE8E4", "#F7E3D4", "#4FC3BD"], h: 220 },
  { palette: ["#F9C4B2", "#FBEDE3", "#F2856D"], h: 300 },
  { palette: ["#F4ECE2", "#BFE8E4", "#F7B6A0"], h: 180 },
];

export default function Home() {
  const host = siteUrl().replace(/^https?:\/\//, "");
  return (
    <main>
      <section className="aurora hero" id="ritual">
        <div>
          <div className="center-mark" data-reveal="fade" style={{ marginBottom: 20 }}>
            <Pendant height={110} id="hero" />
          </div>
          <span className="pill" data-reveal="fade" style={{ ["--delay" as string]: "250ms" }}>
            <span className="spark">✦</span> A remote MCP server for your AI
          </span>
          <h1 data-reveal style={{ ["--delay" as string]: "450ms" }}>
            <Words text="Seven waves." />
            <br />
            <em><Words text="Seven wishes." start={2} /></em>
          </h1>
          <p className="lede" data-reveal style={{ ["--delay" as string]: "1000ms", ["--step" as string]: "22ms" }}>
            <Words text="In Rio on New Year's Eve, people walk into the ocean at midnight and jump seven waves, one wish for each. Seven Waves brings that ritual to your AI: it turns your seven wishes into a living vision board, then checks in with you all year." />
          </p>
          <div className="actions" data-reveal="fade" style={{ ["--delay" as string]: "1900ms" }}>
            <a className="btn btn-solid" href="#connect">Add to your AI</a>
            <a className="btn btn-glass" href="#ask">Try it</a>
          </div>
        </div>
      </section>

      <div className="strip" data-reveal="fade">
        <span><b>12</b>tools</span>
        <span><b>1</b>guided prompt</span>
        <span><b>2</b>resources</span>
        <span><b>0</b>accounts needed</span>
      </div>

      <section className="section wrap" id="how">
        <div className="section-head">
          <p className="eyebrow">How it works</p>
          <h2 data-reveal>
            <Words text="From the shoreline" /> <em><Words text="to the board." start={3} /></em>
          </h2>
          <p>You tell Claude your wishes. Seven Waves saves them, Claude art-directs the board, and the board lives at its own shareable link.</p>
        </div>
        <div className="grid3" data-reveal="fade" style={{ ["--delay" as string]: "300ms" }}>
          <div className="card">
            <p className="eyebrow">01 · Cast</p>
            <h3>Seven wishes, in your words</h3>
            <p>Claude asks for one wish per wave and saves each one in your exact words.</p>
            <div className="mock">
              <div className="bubble">Let&apos;s do Seven Waves for 2027. I&apos;m in Rio.</div>
              <div className="tool"><i /> <code>start_ritual</code><span className="ok">✓</span></div>
              <div className="tool"><i /> <code>cast_wish</code> 7/7<span className="ok">✓</span></div>
            </div>
          </div>
          <div className="card">
            <p className="eyebrow">02 · Compose</p>
            <h3>An editorial board, art directed</h3>
            <p>A headline, key words, a palette and an image idea for every wave, laid out like a moodboard.</p>
            <div className="mock" style={{ flexDirection: "row", gap: 8 }}>
              {PREVIEW.map((p, i) => (
                <div key={i} style={{ flex: 1 }}>
                  <Tile palette={p.palette} seed={i + 2} height={p.h / 1.6} />
                </div>
              ))}
            </div>
          </div>
          <div className="card">
            <p className="eyebrow">03 · Share</p>
            <h3>A link worth posting</h3>
            <p>Every board gets its own page and a link preview image, ready to post on the first day of the year.</p>
            <div className="mock">
              <div className="tool"><i /> <code>compose_board</code><span className="ok">✓</span></div>
              <div className="tool"><i /> <code>share_board</code><span className="ok">✓</span></div>
              <div className="tool" style={{ color: "#2f8f88" }}>{host}/board/…</div>
            </div>
          </div>
        </div>
      </section>

      <section className="section wrap" id="year" style={{ paddingTop: 20 }}>
        <div className="split">
          <div className="section-head" style={{ marginBottom: 0 }}>
            <p className="eyebrow">All year</p>
            <h2 data-reveal>
              <Words text="Most resolutions fade by February." /> <em><Words text="These remember." start={5} /></em>
            </h2>
            <p>
              Tell Claude when something happens and it logs the moment against the right wish. Monthly check-ins
              find the quiet waves and suggest one small next step. Wishes you live turn vivid on the board, and
              the ones still waiting stay soft.
            </p>
          </div>
          <div className="card" data-reveal="fade" style={{ padding: 22, ["--delay" as string]: "300ms" }}>
            <div className="mock" style={{ marginTop: 0 }}>
              <div className="tool"><i style={{ background: "#F2856D" }} /> <code>reflect</code> · wave III<span className="ok">+15%</span></div>
              <div className="tool"><i /> <code>wave_check</code> · quietest: V</div>
              <div className="tool"><i style={{ background: "#F2856D" }} /> <code>next_tide</code> · one watercolor, Sunday</div>
              <div className="tool"><i /> <code>evolve_board</code><span className="ok">✓</span></div>
            </div>
            <div style={{ display: "flex", gap: 28, marginTop: 26, padding: "0 6px" }}>
              <div className="stat">12<small>monthly check-ins</small></div>
              <div className="stat">1<small>small step at a time</small></div>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap" id="ask">
        <div className="sunset ask-section">
          <p className="eyebrow">✦ Ask</p>
          <h2 data-reveal>
            <Words text="What do you" /> <em><Words text="want this year to feel like?" start={3} /></em>
          </h2>
          <AskBox
            mode="claude"
            placeholder="Ask Claude to start your Seven Waves…"
            suggestions={[
              "Let's do Seven Waves for 2027. I'm in Rio.",
              "Help me find my seven wishes",
              "Check on my waves this month",
            ]}
          />
        </div>
      </section>

      <section className="section wrap" id="connect">
        <div className="connect tide-card">
          <Tide />
          <div className="center-mark">
            <Pendant height={72} id="cta" />
          </div>
          <h2 data-reveal style={{ marginTop: 18 }}><Words text="Bring it to your AI." /></h2>
          <div className="endpoint">
            <span className="spark">✦</span> {siteUrl()}/api/mcp
          </div>
          <div className="steps">
            <span><b>1</b>Settings → Connectors</span>
            <span><b>2</b>Add custom connector</span>
            <span><b>3</b>&ldquo;Let&apos;s do Seven Waves&rdquo;</span>
          </div>
          <p className="works-with">Works with Claude · Claude Code · Cursor · VS Code · any client that supports remote MCP</p>
          <p className="docs-link"><a href="/docs">Setup for Claude Code, Cursor and VS Code →</a></p>
        </div>
      </section>
    </main>
  );
}
