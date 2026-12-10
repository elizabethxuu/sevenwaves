export default function Home() {
  return (
    <main className="page">
      <p className="eyebrow">An MCP for Claude</p>
      <h1 className="title">Seven Waves</h1>
      <p className="intention">
        In Rio on New Year&apos;s Eve, people wear white, walk into the ocean at midnight, and jump seven
        waves, one wish for each. Seven Waves turns those wishes into a living vision board, and keeps
        them with you all year.
      </p>

      <section className="waves">
        {[
          ["I", "Cast", "Make seven wishes, one per wave, in your own words."],
          ["II", "Compose", "Claude composes them into an editorial vision board you can share."],
          ["III", "Reflect", "Log moments against each wish as the year unfolds."],
          ["IV", "Check the tide", "Monthly check-ins find the quiet waves and suggest one small step."],
          ["V", "Evolve", "Lived wishes turn solid on the board. Untouched ones stay faint."],
        ].map(([n, h, t]) => (
          <article key={n} className="wave" style={{ gridTemplateColumns: "96px 1fr" }}>
            <div className="numeral">{n}</div>
            <div>
              <h2 className="headline">{h}</h2>
              <p className="wish">{t}</p>
            </div>
          </article>
        ))}
      </section>

      <p className="closing">Seven waves. Seven wishes.</p>
      <p className="footer eyebrow">Connect: /api/mcp</p>
    </main>
  );
}
