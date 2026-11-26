import { shenoSiLexuar } from "@/lib/njoftimet";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };
const STATUSET: Record<string, number> = { hyr: 401, fushe: 400, mungon: 404 };

type Ctx = { params: Promise<{ id: string }> };

export async function POST(_req: Request, { params }: Ctx) {
  try {
    const { id } = await params;
    const kod = await shenoSiLexuar(id);
    if (kod === "lexuar") return Response.json({ kod }, { status: 200, headers: NO_STORE });
    return Response.json({ kod }, { status: STATUSET[kod], headers: NO_STORE });
  } catch {
    return Response.json(
      { error: "Leximi nuk u ruajt. Provo perseri." },
      { status: 503, headers: NO_STORE },
    );
  }
}