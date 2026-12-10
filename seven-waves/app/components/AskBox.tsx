"use client";

import { useState } from "react";

type Props =
  | { mode: "claude"; suggestions: string[]; placeholder: string }
  | { mode: "board"; ritualId: string; suggestions: string[]; placeholder: string };

/** The AI lookup: a glowing prompt box. On a board it answers about that board; on the home page it opens Claude. */
export function AskBox(props: Props) {
  const [q, setQ] = useState("");
  const [answer, setAnswer] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function ask(question: string) {
    const text = question.trim();
    if (!text) return;
    if (props.mode === "claude") {
      window.open(`https://claude.ai/new?q=${encodeURIComponent(text)}`, "_blank", "noopener");
      return;
    }
    setBusy(true);
    setAnswer(null);
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ritual_id: props.ritualId, question: text }),
      });
      const data = await res.json();
      setAnswer(data.answer ?? "I couldn't find that on this board.");
    } catch {
      setAnswer("Something went wrong. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="ask">
      <form
        className="ask-box"
        onSubmit={(e) => {
          e.preventDefault();
          ask(q);
        }}
      >
        <span className="ask-spark">✦</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={props.placeholder} aria-label="Ask a question" />
        <button type="submit" className="ask-go" aria-label="Ask">
          {busy ? <span className="dots"><i /><i /><i /></span> : "↑"}
        </button>
      </form>
      <div className="ask-chips">
        {props.suggestions.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => {
              setQ(s);
              ask(s);
            }}
          >
            {s}
          </button>
        ))}
      </div>
      {answer && (
        <div className="ask-answer">
          <span className="eyebrow">✦ Seven Waves</span>
          <p>{answer}</p>
        </div>
      )}
      {props.mode === "claude" && <p className="ask-note">Opens in Claude with Seven Waves connected.</p>}
    </div>
  );
}
