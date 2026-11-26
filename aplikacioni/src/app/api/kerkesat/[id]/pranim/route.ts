import { pranoKerkesen } from "@/lib/kerkesat";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };
const STATUSET: Record<string, number> = {
  hyr: 401, ndaluar: 403, fushe: 400, mungon: 404, plot: 409,
};

type Ctx = { params: Promise<{ id: string }> };

// Shoferi pronar pranon kerkesen. Telefoni dergon vetem ID-ne e kerkeses.
export async function POST(_req: Request, { params }: Ctx) {
  try {
    const { id } = await params;
    const kod = await pranoKerkesen(id);
    if (kod === "pranuar" || kod === "ekziston") {
      return Response.json({ kod }, { status: 200, headers: NO_STORE });
    }
    return Response.json({ kod }, { status: STATUSET[kod], headers: NO_STORE });
  } catch {
    return Response.json(
      { error: "Pranimi nuk u ruajt. Provo perseri." },
      { status: 503, headers: NO_STORE },
    );
  }
}