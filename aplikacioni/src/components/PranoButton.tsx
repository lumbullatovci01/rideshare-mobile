"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const MESAZHET: Record<string, string> = {
  hyr: "Hyr per te vazhduar.",
  ndaluar: "Ky veprim nuk lejohet per ty.",
  mungon: "Kerkesa nuk u gjet.",
  plot: "Nuk ka vende te lira.",
  fushe: "ID e pavlefshme.",
};

export default function PranoButton({ kerkesaId }: { kerkesaId: number }) {
  const router = useRouter();
  const [pritje, setPritje] = useState(false);
  const [mesazhi, setMesazhi] = useState("");

  async function prano() {
    setPritje(true);
    setMesazhi("");
    try {
      const res = await fetch(`/api/kerkesat/${kerkesaId}/pranim`, { method: "POST" });
      const data = await res.json();
      if (res.ok) {
        router.refresh(); // suksesi shfaqet vetem pasi serveri e konfirmon
      } else {
        setMesazhi(MESAZHET[data.kod] ?? "Pranimi nuk u ruajt. Provo perseri.");
      }
    } catch {
      setMesazhi("Nuk u lidhem me serverin. Provo perseri.");
    } finally {
      setPritje(false);
    }
  }

  return (
    <>
      <button className="action" onClick={prano} disabled={pritje}>
        {pritje ? "Po ruhet..." : "Prano"}
      </button>
      {mesazhi && <p role="alert">{mesazhi}</p>}
    </>
  );
}