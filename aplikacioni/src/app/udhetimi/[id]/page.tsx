import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { gjejUdhetimin } from "@/lib/udhetimet";
import { profiliIm } from "@/lib/lejet";
import VendtakimiForm from "@/components/VendtakimiForm";
import PreferimButton from "@/components/PreferimButton";
import { aEKaPreferuar } from "@/lib/preferimet";
import { lexoGjendjen, type Kerkesa } from "@/lib/kerkesat";

export const dynamic = "force-dynamic";

export default async function Detajet({
  params,
}: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let udhetim;
  let profili;
  let preferuar = false;
  let kerkesat: Kerkesa[] = [];
  let eshtePronar = false;
  try {
    udhetim = await gjejUdhetimin(id);
    profili = await profiliIm();
    preferuar = await aEKaPreferuar(id);
    if (profili?.roli === "shofer") {
      const g = await lexoGjendjen(id);
      if (g.kod === "ok" && g.gjendja.eshtePronar) {
        eshtePronar = true;
        kerkesat = g.gjendja.kerkesat;
      }
    }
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
      <Link href="/">← Kthehu te lista</Link>
      <h1>{udhetim.nisja} → {udhetim.destinacioni}</h1>
      <figure className="route-map">
        <Image
          src="/route-map.svg"
          alt={`Hartë skematike nga ${udhetim.nisja} në ${udhetim.destinacioni}`}
          fill
          sizes="(max-width: 720px) 100vw, 672px"
        />
        <figcaption>{udhetim.nisja} → {udhetim.destinacioni}</figcaption>
      </figure>
      <p>Ora: {udhetim.ora}</p>
      <p>Vendtakimi: {udhetim.vendtakimi}</p>
      <p>Vende të lira: {udhetim.vende}</p>
      <p>Roli yt: {profili?.roli ?? "vizitor"}</p>
      <PreferimButton
        udhetimId={udhetim.id}
        fillimishtPreferuar={preferuar}
      />
      <VendtakimiForm />
      {eshtePronar && (
        <section>
          <h2>Kërkesat për këtë udhëtim</h2>
          {kerkesat.length === 0 ? (
            <p>Ende pa kërkesa.</p>
          ) : (
            <ul>
              {kerkesat.map((k) => (
                <li key={k.id}>
                  K-{k.id} · {k.udhetarEmri} ·{" "}
                  {k.statusi === "e_pranuar" ? "U pranua" : "Në pritje"} ·{" "}
                  <Link href={`/kerkesa/${k.id}`}>Hap</Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
      {profili?.roli === "shofer" ? (
        <button className="action" disabled>Vetëm lexim</button>
      ) : udhetim.vende > 0 ? (
        <Link className="action" href={`/udhetimi/${id}/kerkesa`}>
          Kërko vend
        </Link>
      ) : (
        <button className="action" disabled>Nuk ka vende të lira</button>
      )}
    </main>
  );
}