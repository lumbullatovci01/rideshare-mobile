import Link from "next/link";
import { notFound } from "next/navigation";
import { lexoKerkesen } from "@/lib/kerkesat";
import { gjejUdhetimin } from "@/lib/udhetimet";
import PranoButton from "@/components/PranoButton";

export const dynamic = "force-dynamic";

export default async function Kerkesa({
  params,
}: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let r;
  let udhetim;
  try {
    r = await lexoKerkesen(id);
    if (r.kod === "ok") udhetim = await gjejUdhetimin(r.kerkesa.udhetimId);
  } catch {
    return (
      <main>
        <h1>RideShare</h1>
        <p role="alert">Nuk u lidhem me databazen. Provo perseri.</p>
        <Link href="/">← Kthehu te lista</Link>
      </main>
    );
  }

  if (r.kod === "hyr") {
    return (
      <main>
        <h1>RideShare</h1>
        <p>Hyr me GitHub per ta pare kerkesen.</p>
        <Link href="/panel">Shko te paneli</Link>
      </main>
    );
  }
  if (r.kod !== "ok" || !udhetim) notFound();

  const k = r.kerkesa;
  const pranuar = k.statusi === "e_pranuar";

  return (
    <main>
      <Link href="/">← Kthehu te lista</Link>
      <h1>Kerkesa K-{k.id}</h1>
      <p>{udhetim.nisja} → {udhetim.destinacioni} · {udhetim.ora}</p>
      <p>Statusi: <strong>{pranuar ? "U pranua" : "Ne pritje"}</strong></p>
      <p>Vende te lira: {udhetim.vende}</p>
      {r.eshtePronar ? (
        <>
          <p>Udhetari: {k.udhetarEmri}</p>
          {!pranuar && <PranoButton kerkesaId={k.id} />}
        </>
      ) : (
        <p>Kjo eshte kerkesa jote.</p>
      )}
      <p><Link href={`/udhetimi/${k.udhetimId}`}>Shiko udhetimin</Link></p>
    </main>
  );
}