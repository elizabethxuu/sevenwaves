"use client";
import { useState } from "react";

export function CopyPrompt({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="check-prompt"
      onClick={async () => {
        try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1800); } catch {}
      }}
    >
      <span>{text}</span>
      <small>{done ? "Copied" : "Copy"}</small>
    </button>
  );
}
