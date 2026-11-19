import Link from "next/link";
import { notFound } from "next/navigation";
import { gjejUdhetimin } from "@/lib/udhetimet";
import { profiliIm } from "@/lib/lejet";
import { lexoGjendjen, type Kerkesa } from "@/lib/kerkesat";
import KerkesaButton from "@/components/KerkesaButton";

export const dynamic = "force-dynamic";

export default async function Kerkesa({
  params,
}: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let udhetim;
  let profili;
  let kerkesaIme: Kerkesa | undefined;
  try {
    udhetim = await gjejUdhetimin(id);
    profili = await profiliIm();
    const lexim = await lexoGjendjen(id);
    if (lexim.kod === "ok") kerkesaIme = lexim.gjendja.kerkesat[0];
  } catch {
    return (
      <main>
        <h1>RideShare</h1>
        <p role="alert">Nuk u lidhëm me databazën. Provo përsëri.</p>
        <Link href="/">← Kthehu te lista</Link>
      </main>
    );
  }
  if (!udhetim) notFound();

  return (
    <main>
      <Link href={`/udhetimi/${id}`}>← Kthehu te detajet</Link>
      {profili?.roli === "shofer" ? (
        <>
          <h1>Shoferi nuk mund të kërkojë vend.</h1>
          <p>Ky ekran është vetëm për udhëtarët.</p>
        </>
      ) : kerkesaIme ? (
        <>
          <h1>
            Kerkesa jote: {kerkesaIme.statusi === "e_pranuar" ? "E pranuar" : "Ne pritje"}
          </h1>
          <p>Kerkesa per {udhetim.nisja} u ruajt ne server.</p>
        </>
      ) : udhetim.vende > 0 ? (
        <>
          <h1>Kerko vend per {udhetim.nisja}</h1>
          <p>Kerkesa ruhet ne server dhe shoferi e sheh pas leximit te radhes.</p>
          <KerkesaButton udhetimId={id} />
        </>
      ) : (
        <h1>Nuk ka vende të lira.</h1>
      )}
    </main>
  );
}