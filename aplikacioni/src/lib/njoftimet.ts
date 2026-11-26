import "server-only";
import { getSql } from "./db";
import { profiliIm } from "./lejet";

export type Njoftim = {
  id: number;
  kerkesaId: number;
  udhetimId: string;
  lloji: "pranuar" | "refuzuar";
  krijuar: string;
  lexuar: string | null;
};

export type Lista = { njoftimet: Njoftim[]; palexuar: number };

export type ListaRez = { kod: "ok"; lista: Lista } | { kod: "hyr" };

export type Leximi = "lexuar" | "hyr" | "fushe" | "mungon";

const NJOFTIM_ID_RREGULL = /^\d{1,9}$/;

// Marresi vjen nga sesioni: udhetari sheh vetem njoftimet e veta.
export async function listoNjoftimet(): Promise<ListaRez> {
  const p = await profiliIm();
  if (!p) return { kod: "hyr" };
  const sql = getSql();

  const rows = await sql`
    SELECT n.id, n.kerkesa_id, k.udhetim_id, n.lloji, n.krijuar, n.lexuar
    FROM njoftimet n JOIN kerkesat k ON k.id = n.kerkesa_id
    WHERE n.marresi_id = ${p.id}
    ORDER BY n.id DESC LIMIT 50`;
  const c = await sql`
    SELECT count(*)::int AS n FROM njoftimet
    WHERE marresi_id = ${p.id} AND lexuar IS NULL`;

  return {
    kod: "ok",
    lista: {
      palexuar: Number(c[0]?.n ?? 0),
      njoftimet: rows.map((r) => ({
        id: r.id as number,
        kerkesaId: r.kerkesa_id as number,
        udhetimId: r.udhetim_id as string,
        lloji: r.lloji as "pranuar" | "refuzuar",
        krijuar: new Date(r.krijuar as string).toISOString(),
        lexuar: r.lexuar ? new Date(r.lexuar as string).toISOString() : null,
      })),
    },
  };
}

// Leximi i perseritur nuk ndryshon asgje: COALESCE mban kohen e leximit te pare.
// Kerkesa dhe vendet nuk preken fare.
export async function shenoSiLexuar(njoftimId: string): Promise<Leximi> {
  if (!NJOFTIM_ID_RREGULL.test(njoftimId)) return "fushe";
  const p = await profiliIm();
  if (!p) return "hyr";
  const sql = getSql();
  const rows = await sql`
    UPDATE njoftimet SET lexuar = COALESCE(lexuar, now())
    WHERE id = ${njoftimId}::int AND marresi_id = ${p.id}
    RETURNING id`;
  // Njoftimi i dikujt tjeter kthen "mungon", pa zbuluar nese ekziston.
  return rows.length === 1 ? "lexuar" : "mungon";
}