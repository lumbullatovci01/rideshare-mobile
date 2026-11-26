import { listoNjoftimet } from "@/lib/njoftimet";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

// Leximi periodik: vetem lexon, nuk krijon asgje.
export async function GET() {
  try {
    const r = await listoNjoftimet();
    if (r.kod !== "ok") {
      return Response.json({ kod: r.kod }, { status: 401, headers: NO_STORE });
    }
    return Response.json(r.lista, { headers: NO_STORE });
  } catch {
    return Response.json(
      { error: "Njoftimet nuk mund te lexohen tani." },
      { status: 503, headers: NO_STORE },
    );
  }
}