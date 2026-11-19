"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const MESAZHET: Record<string, string> = {
  hyr: "Hyr per te derguar kerkese.",
  plot: "Nuk ka vende te lira.",
  ndaluar: "Ky veprim nuk lejohet per rolin tend.",
  mungon: "Udhetimi nuk u gjet.",
};

export default function KerkesaButton({ udhetimId }: { udhetimId: string }) {
  const router = useRouter();
  const [pritje, setPritje] = useState(false);
  const [mesazhi, setMesazhi] = useState("");

  async function dergo() {
    setPritje(true);
    setMesazhi("");
    try {
      const res = await fetch(`/api/udhetimet/${udhetimId}/kerkesa`, { method: "POST" });
      const data = await res.json();
      if (res.ok) {
        router.refresh(); // suksesi shfaqet vetem pasi serveri e konfirmon
      } else {
        setMesazhi(MESAZHET[data.kod] ?? "Kerkesa nuk u ruajt. Provo perseri.");
      }
    } catch {
      setMesazhi("Nuk u lidhem me serverin. Provo perseri.");
    } finally {
      setPritje(false);
    }
  }

  return (
    <>
      <button className="action" onClick={dergo} disabled={pritje}>
        {pritje ? "Po dergohet..." : "Dergo kerkesen"}
      </button>
      {mesazhi && <p role="alert">{mesazhi}</p>}
    </>
  );
}