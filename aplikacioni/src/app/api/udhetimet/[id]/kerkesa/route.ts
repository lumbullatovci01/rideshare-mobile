import { dergoKerkesen, lexoGjendjen } from "@/lib/kerkesat";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };
const STATUSET: Record<string, number> = {
  hyr: 401, ndaluar: 403, fushe: 400, mungon: 404, plot: 409,
};

type Ctx = { params: Promise<{ id: string }> };

// Leximi: kthen vetem ate qe ky sesion ka te drejte ta shohe.
export async function GET(_req: Request, { params }: Ctx) {
  try {
    const { id } = await params;
    const r = await lexoGjendjen(id);
    if (r.kod !== "ok") {
      return Response.json({ kod: r.kod }, { status: STATUSET[r.kod], headers: NO_STORE });
    }
    return Response.json(r.gjendja, { headers: NO_STORE });
  } catch {
    return Response.json(
      { error: "Gjendja nuk mund te lexohet tani." },
      { status: 503, headers: NO_STORE },
    );
  }
}

// Ruajtja: udhetari vjen nga sesioni, telefoni dergon vetem ID-ne e udhetimit.
export async function POST(_req: Request, { params }: Ctx) {
  try {
    const { id } = await params;
    const kod = await dergoKerkesen(id);
    if (kod === "ruajtur") return Response.json({ kod }, { status: 201, headers: NO_STORE });
    if (kod === "ekziston") return Response.json({ kod }, { status: 200, headers: NO_STORE });
    return Response.json({ kod }, { status: STATUSET[kod], headers: NO_STORE });
  } catch {
    return Response.json(
      { error: "Kerkesa nuk u ruajt. Provo perseri." },
      { status: 503, headers: NO_STORE },
    );
  }
}