import charm from "../../lib/charm.json";

/**
 * The Seven Waves mark: the spiral wave etched into a polished piece of sea glass,
 * hung from a small silver loop. Turquoise glass, frosted texture, coral at the tail.
 */
export function Charm({ height = 34, id = "sw" }: { height?: number; id?: string }) {
  const inner = (charm.inner as string).replaceAll("__ID__", `${id}-`);
  return (
    <svg
      height={height}
      width={height * (100 / 124)}
      viewBox="0 0 100 124"
      aria-hidden="true"
      style={{ display: "block", flex: "none" }}
      dangerouslySetInnerHTML={{ __html: inner }}
    />
  );
}

/** Kept so existing pages keep working: every large mark is the sea-glass charm. */
export function Pendant({ height = 34, id = "sw" }: { height?: number; id?: string }) {
  return <Charm height={height} id={id} />;
}

export function Logo({ height = 38 }: { height?: number }) {
  return (
    <span className="logo">
      <Charm height={height} id="logo" />
      <span className="wordmark">Seven Waves</span>
    </span>
  );
}
