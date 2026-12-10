import { Pendant } from "./components/Logo";
import { Tile } from "./components/Tile";
import { AskBox } from "./components/AskBox";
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
      <section className="aurora hero" id="top">
        <div>
          <div className="center-mark" style={{ marginBottom: 20 }}>
            <Pendant height={110} id="hero" />
          </div>
          <span className="pill">
            <span className="spark">✦</span> An MCP for Claude
          </span>
          <h1>
            Seven waves.
            <br />
            <em>Seven wishes.</em>
          </h1>
          <p className="lede">
            In Rio on New Year&apos;s Eve, people wear white, walk into the ocean at midnight and jump seven
            waves, one wish for each. Seven Waves lets Claude turn yours into a living vision board, and keeps
            them with you all year.
          </p>
          <div className="actions">
            <a className="btn btn-solid" href="#connect">Add to Claude</a>
            <a className="btn btn-glass" href="#ask">Try it</a>
          </div>
        </div>
      </section>

      <div className="strip">
        <span><b>7</b>waves</span>
        <span><b>9</b>tools</span>
        <span><b>1</b>guided ritual</span>
        <span><b>365</b>days of follow-through</span>
      </div>

      <section className="section wrap" id="ritual" style={{ paddingBottom: 40 }}>
        <div className="ritual">
          <figure>
            <img src="/images/waves.jpg" alt="Surfers and swimmers in a turquoise wave at golden hour" />
            <figcaption>✦ The first swell of the year</figcaption>
          </figure>
          <div className="section-head" style={{ marginBottom: 0 }}>
            <p className="eyebrow">The ritual</p>
            <h2>
              Walk into the water. <em>Jump seven times.</em>
            </h2>
            <p>
              On Copacabana at midnight on New Year&apos;s Eve, people dressed in white wade into the ocean and jump
              seven waves, making a wish with each one. Seven Waves brings that ritual to Claude.
            </p>
            <ol>
              <li><b>1</b>Make seven wishes, one for each wave, in your own words.</li>
              <li><b>2</b>Claude composes them into a board with its own link.</li>
              <li><b>3</b>Through the year, it remembers, checks in and helps you follow through.</li>
            </ol>
          </div>
        </div>
      </section>

      <section className="section wrap" id="how">
        <div className="section-head">
          <p className="eyebrow">How it works</p>
          <h2>
            From the shoreline <em>to the board.</em>
          </h2>
          <p>You speak your intentions. Claude does the art direction. The board lives at its own link.</p>
        </div>
        <div className="grid3">
          <div className="card">
            <p className="eyebrow">01 · Cast</p>
            <h3>Seven wishes, in your words</h3>
            <p>Claude asks for one wish per wave and keeps your exact phrasing.</p>
            <div className="mock">
              <div className="bubble">Let&apos;s do Seven Waves for 2027. I&apos;m in Rio.</div>
              <div className="tool"><i /> <code>start_ritual</code><span className="ok">✓</span></div>
              <div className="tool"><i /> <code>cast_wish</code> 7/7<span className="ok">✓</span></div>
            </div>
          </div>
          <div className="card">
            <p className="eyebrow">02 · Compose</p>
            <h3>An editorial board, art directed</h3>
            <p>Headlines, words, palettes and imagery for every wave, laid out like a moodboard.</p>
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
            <p>Every board gets its own page and a preview image, ready for the first day of the year.</p>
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
            <h2>
              Most resolutions fade by February. <em>These remember.</em>
            </h2>
            <p>
              Log moments against each wish. Monthly check-ins find the quiet waves and suggest one small step.
              Lived wishes turn vivid on the board; untouched ones stay soft.
            </p>
          </div>
          <div className="card" style={{ padding: 22 }}>
            <div className="mock" style={{ marginTop: 0 }}>
              <div className="tool"><i style={{ background: "#F2856D" }} /> <code>reflect</code> · wave III<span className="ok">+15%</span></div>
              <div className="tool"><i /> <code>wave_check</code> · quietest: V</div>
              <div className="tool"><i style={{ background: "#F2856D" }} /> <code>next_tide</code> · one watercolor, Sunday</div>
              <div className="tool"><i /> <code>evolve_board</code><span className="ok">✓</span></div>
            </div>
            <div style={{ display: "flex", gap: 28, marginTop: 26, padding: "0 6px" }}>
              <div className="stat">12<small>check-ins</small></div>
              <div className="stat">1<small>small step a week</small></div>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap" id="ask">
        <div className="aurora ask-section">
          <p className="eyebrow">✦ Ask</p>
          <h2>
            What do you <em>want this year to feel like?</em>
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
        <div className="aurora connect">
          <div className="center-mark">
            <Pendant height={72} id="cta" />
          </div>
          <h2 style={{ marginTop: 18 }}>Bring it to Claude.</h2>
          <div className="endpoint">
            <span className="spark">✦</span> {siteUrl()}/api/mcp
          </div>
          <div className="steps">
            <span><b>1</b>Settings → Connectors</span>
            <span><b>2</b>Add custom connector</span>
            <span><b>3</b>&ldquo;Let&apos;s do Seven Waves&rdquo;</span>
          </div>
        </div>
      </section>
    </main>
  );
}
