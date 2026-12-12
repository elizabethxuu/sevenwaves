import type { Ritual } from "./store";
import { boardUrl } from "./store";

/** The words a reminder pre-fills in Claude. Names the public board, never the private ritual id. */
export function checkinPrompt(r: Ritual) {
  return `Let's do my Seven Waves wave check for my ${r.year} board: ${boardUrl(r)}`;
}

export const checkinUrl = (r: Ritual) => `${boardUrl(r)}/check`;
