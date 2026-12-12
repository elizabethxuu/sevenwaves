"use client";
import { usePathname } from "next/navigation";
import { Logo } from "./Logo";

export function Nav() {
  const path = usePathname() ?? "";
  // On a board, the board is the page: just the logo home and one quiet way to start your own.
  if (path.startsWith("/board/")) {
    return (
      <header className="nav nav-slim">
        <a href="/" aria-label="Seven Waves home">
          <Logo />
        </a>
        <a className="btn btn-glass slim-cta" href="/#connect">Make your own</a>
      </header>
    );
  }
  return (
    <header className="nav">
      <a href="/" aria-label="Seven Waves home">
        <Logo />
      </a>
      <nav className="nav-links">
        <a href="/#ritual">The ritual</a>
        <a href="/#how">How it works</a>
        <a href="/#ask">Ask</a>
        <a href="/#connect">Connect</a>
      </nav>
      <div className="nav-cta">
        <a className="btn btn-glass" href="/#how" aria-label="Learn more about how Seven Waves works">Learn more</a>
        <a className="btn btn-solid" href="/#connect">Add to your AI</a>
      </div>
    </header>
  );
}

export function Footer() {
  const path = usePathname() ?? "";
  // On a board, no site footer: one quiet line keeps the notices.
  if (path.startsWith("/board/")) {
    return (
      <footer className="board-foot">
        <p>
          Boards are public to anyone with their link and composed with AI for reflection, not advice. Seven Waves is
          independent and not made by Anthropic. <a href="/legal/privacy">Privacy</a> · <a href="/legal/terms">Terms</a>
        </p>
      </footer>
    );
  }
  return (
    <footer className="footer">
      <div className="footer-top">
        <div>
          <Logo height={40} />
          <p className="footer-line">Seven waves. Seven wishes.</p>
        </div>
        <div className="footer-cols">
          <div>
            <p className="eyebrow">Product</p>
            <a href="/#ritual">The ritual</a>
            <a href="/#how">How it works</a>
            <a href="/#year">All year</a>
            <a href="/#ask">Ask</a>
          </div>
          <div>
            <p className="eyebrow">Build</p>
            <a href="/docs">Docs</a>
            <a href="/#connect">Connect your AI</a>
            <a href="https://github.com/elizabethxuu/sevenwaves">GitHub</a>
            <a href="/legal/release-notes">Release notes</a>
          </div>
        </div>
      </div>

      <div className="disclaimer">
        <p>
          Seven Waves is an independent project. It is not made, endorsed or sponsored by Anthropic. Claude is a
          trademark of Anthropic, used here only to describe what Seven Waves works with.
        </p>
        <p>
          Boards are public to anyone with their link. Please don&apos;t put private or sensitive information in a
          wish. Boards and answers in Ask are generated with AI for reflection and inspiration, and are not
          professional advice.
        </p>
      </div>

      <div className="legal-bar">
        <span>© 2026 Seven Waves · Open source under the MIT license · <a href="/api/health">Status</a></span>
        <nav className="legal-links" aria-label="Legal">
          <a href="/legal/privacy">Privacy Policy</a>
          <a href="/legal/terms">Terms of Use</a>
          <a href="/legal/accessibility">Accessibility</a>
          <a href="/legal/security">Security</a>
          <a href="/legal/release-notes">Release Notes</a>
        </nav>
      </div>
    </footer>
  );
}
