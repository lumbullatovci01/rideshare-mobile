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

const ID_RREGULL = /^\d{1,6}$/;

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