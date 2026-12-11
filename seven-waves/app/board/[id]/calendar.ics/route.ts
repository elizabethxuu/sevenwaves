import { getPublicRitual } from "../../../../lib/store";
import { waveCheckCalendar } from "../../../../lib/calendar";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const r = await getPublicRitual(id);
  if (!r) return new Response("Not found", { status: 404 });
  return new Response(waveCheckCalendar(r), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="seven-waves-${r.year}-wave-checks.ics"`,
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
