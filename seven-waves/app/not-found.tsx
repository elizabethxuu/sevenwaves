import { Pendant } from "./components/Logo";

export default function NotFound() {
  return (
    <main className="aurora board-hero" style={{ minHeight: "70vh" }}>
      <div className="center-mark" style={{ marginBottom: 18 }}>
        <Pendant height={72} id="nf" />
      </div>
      <p className="eyebrow">404</p>
      <h1 className="year" style={{ fontSize: "clamp(56px, 8vw, 96px)" }}>Lost at sea.</h1>
      <p className="intent">This page or board doesn&apos;t exist, or its link was mistyped.</p>
      <div className="pills" style={{ marginTop: 28 }}>
        <a className="btn btn-solid" href="/">Back to shore</a>
        <a className="btn btn-glass" href="/docs">Read the docs</a>
      </div>
    </main>
  );
}
