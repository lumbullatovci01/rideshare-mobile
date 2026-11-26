import "server-only";
import { getSql } from "./db";
import { profiliIm } from "./lejet";

export type Statusi = "ne_pritje" | "e_pranuar";

export type Kerkesa = {
  id: number;
  udhetimId: string;
  udhetarId: string;
  udhetarEmri: string;
  statusi: Statusi;
};

export type Gjendja = {
  roli: "udhetar" | "shofer";
  eshtePronar: boolean;
  vende: number;
  // Shoferi pronar: te gjitha kerkesat e udhetimit. Udhetari: vetem kerkesa e tij.
  kerkesat: Kerkesa[];
};

export type Lexim =
  | { kod: "ok"; gjendja: Gjendja }
  | { kod: "hyr" | "fushe" | "mungon" };

export type Dergim = "ruajtur" | "ekziston" | "hyr" | "ndaluar" | "fushe" | "mungon" | "plot";

export type Pranim = "pranuar" | "ekziston" | "hyr" | "ndaluar" | "fushe" | "mungon" | "plot";

const ID_RREGULL = /^\d{1,6}$/;
const KERKESA_ID_RREGULL = /^\d{1,9}$/;

export async function lexoGjendjen(udhetimId: string): Promise<Lexim> {
  if (!ID_RREGULL.test(udhetimId)) return { kod: "fushe" };
  const p = await profiliIm();
  if (!p) return { kod: "hyr" };
  const sql = getSql();
  const trips = await sql`SELECT id, vende, shofer_id FROM udhetimet WHERE id = ${udhetimId}`;
  const t = trips[0];
  if (!t) return { kod: "mungon" };

  // Pronari vjen nga sesioni dhe nga databaza, jo nga telefoni.
  const eshtePronar = p.roli === "shofer" && t.shofer_id === p.id;
  const rows = eshtePronar
    ? await sql`
        SELECT k.id, k.udhetim_id, k.udhetar_id, pr.emri, k.statusi
        FROM kerkesat k JOIN profilet pr ON pr.github_id = k.udhetar_id
        WHERE k.udhetim_id = ${udhetimId} ORDER BY k.id`
    : await sql`
        SELECT k.id, k.udhetim_id, k.udhetar_id, pr.emri, k.statusi
        FROM kerkesat k JOIN profilet pr ON pr.github_id = k.udhetar_id
        WHERE k.udhetim_id = ${udhetimId} AND k.udhetar_id = ${p.id} ORDER BY k.id`;

  return {
    kod: "ok",
    gjendja: {
      roli: p.roli,
      eshtePronar,
      vende: t.vende as number,
      kerkesat: rows.map((r) => ({
        id: r.id as number,
        udhetimId: r.udhetim_id as string,
        udhetarId: r.udhetar_id as string,
        udhetarEmri: r.emri as string,
        statusi: r.statusi as Statusi,
      })),
    },
  };
}

export async function dergoKerkesen(udhetimId: string): Promise<Dergim> {
  if (!ID_RREGULL.test(udhetimId)) return "fushe";
  const p = await profiliIm();
  if (!p) return "hyr";
  if (p.roli !== "udhetar") return "ndaluar";
  const sql = getSql();

  // Ruhet vetem nese udhetimi ekziston dhe ka vende; nje kerkese per udhetar.
  const rows = await sql`
    INSERT INTO kerkesat (udhetim_id, udhetar_id)
    SELECT ${udhetimId}::text, ${p.id}::text FROM udhetimet
    WHERE id = ${udhetimId} AND vende > 0
    ON CONFLICT (udhetim_id, udhetar_id) DO NOTHING
    RETURNING id`;
  if (rows.length === 1) return "ruajtur";

  const t = await sql`SELECT id FROM udhetimet WHERE id = ${udhetimId}`;
  if (t.length === 0) return "mungon";
  const e = await sql`
    SELECT id FROM kerkesat WHERE udhetim_id = ${udhetimId} AND udhetar_id = ${p.id}`;
  return e.length > 0 ? "ekziston" : "plot";
}

// Pranimi nga shoferi pronar: statusi, vendet dhe njoftimi ruhen bashke
// ne nje ceshtje te vetme SQL (atomike). Pronari vjen nga sesioni.
export async function pranoKerkesen(kerkesaId: string): Promise<Pranim> {
  if (!KERKESA_ID_RREGULL.test(kerkesaId)) return "fushe";
  const p = await profiliIm();
  if (!p) return "hyr";
  if (p.roli !== "shofer") return "ndaluar";
  const sql = getSql();

  // FOR UPDATE e ben udhetimin te vetem per nje pranim njekohesisht,
  // qe dy kerkesa te ndryshme te mos e ulin vendin nen zero.
  const rows = await sql`
    WITH u AS (
      SELECT id FROM udhetimet
      WHERE id = (SELECT udhetim_id FROM kerkesat WHERE id = ${kerkesaId}::int)
        AND shofer_id = ${p.id} AND vende > 0
      FOR UPDATE
    ),
    k AS (
      UPDATE kerkesat SET statusi = 'e_pranuar'
      WHERE id = ${kerkesaId}::int AND statusi = 'ne_pritje'
        AND udhetim_id IN (SELECT id FROM u)
      RETURNING id, udhetim_id, udhetar_id
    ),
    v AS (
      UPDATE udhetimet SET vende = vende - 1
      WHERE id IN (SELECT udhetim_id FROM k)
      RETURNING id
    ),
    n AS (
      INSERT INTO njoftimet (kerkesa_id, marresi_id, lloji)
      SELECT id, udhetar_id, 'pranuar' FROM k
      ON CONFLICT (kerkesa_id, lloji) DO NOTHING
      RETURNING id
    )
    SELECT count(*)::int AS pranuar FROM k`;
  if (Number(rows[0]?.pranuar) === 1) return "pranuar";

  // Asgje nuk ndryshoi: gjej arsyen.
  const d = await sql`
    SELECT k.statusi, u.shofer_id
    FROM kerkesat k JOIN udhetimet u ON u.id = k.udhetim_id
    WHERE k.id = ${kerkesaId}::int`;
  const r = d[0];
  if (!r) return "mungon";
  if (r.shofer_id !== p.id) return "ndaluar";
  if (r.statusi === "e_pranuar") return "ekziston";
  return "plot";
}
export type KerkesaDetaje =
  | { kod: "ok"; kerkesa: Kerkesa; eshtePronar: boolean }
  | { kod: "hyr" | "fushe" | "mungon" };

// Kerkesen e sheh vetem udhetari i saj ose shoferi pronar i udhetimit.
// Te tjeret marrin "mungon", pa zbuluar nese kerkesa ekziston.
export async function lexoKerkesen(kerkesaId: string): Promise<KerkesaDetaje> {
  if (!KERKESA_ID_RREGULL.test(kerkesaId)) return { kod: "fushe" };
  const p = await profiliIm();
  if (!p) return { kod: "hyr" };
  const sql = getSql();
  const rows = await sql`
    SELECT k.id, k.udhetim_id, k.udhetar_id, pr.emri, k.statusi, u.shofer_id
    FROM kerkesat k
    JOIN profilet pr ON pr.github_id = k.udhetar_id
    JOIN udhetimet u ON u.id = k.udhetim_id
    WHERE k.id = ${kerkesaId}::int`;
  const r = rows[0];
  if (!r) return { kod: "mungon" };

  const eshtePronar = p.roli === "shofer" && r.shofer_id === p.id;
  const eshteUdhetari = r.udhetar_id === p.id;
  if (!eshtePronar && !eshteUdhetari) return { kod: "mungon" };

  return {
    kod: "ok",
    eshtePronar,
    kerkesa: {
      id: r.id as number,
      udhetimId: r.udhetim_id as string,
      udhetarId: r.udhetar_id as string,
      udhetarEmri: r.emri as string,
      statusi: r.statusi as Statusi,
    },
  };
}