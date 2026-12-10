import Link from "next/link";
import type { Udhetim } from "@/lib/udhetimet";

export function KartaUdhetimi({ udhetim }: { udhetim: Udhetim }) {
  return (
    <article className="trip-card">
      <h2>{udhetim.nisja} – {udhetim.destinacioni}</h2>
      <p>Ora: {udhetim.ora} · Vende të lira: {udhetim.vende}</p>
      <p className="trip-card-meta">Udhëtimi {udhetim.id}</p>
      <div className="trip-actions">
        <Link className="action" href={`/udhetimi/${udhetim.id}`}>
          Shiko detajet
        </Link>
        <Link className="action" href={`/udhetimi/${udhetim.id}/kerkesa`}>
          Kërko një vend
        </Link>
      </div>
    </article>
  );
}