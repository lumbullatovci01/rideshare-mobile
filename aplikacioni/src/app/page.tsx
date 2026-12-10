import Link from "next/link";
import { KartaUdhetimi } from "@/components/KartaUdhetimi";
import { lexoUdhetimet, type Udhetim } from "@/lib/udhetimet";

// Lexo bazën përsëri në çdo kërkesë për këtë faqe.
export const dynamic = "force-dynamic";

type HomeProps = {
  searchParams: Promise<{ nisja?: string | string[] }>;
};

export default async function Home({ searchParams }: HomeProps) {
  const params = await searchParams;
  const nisjaParam = params.nisja;
  const nisja = (Array.isArray(nisjaParam) ? nisjaParam[0] : nisjaParam)?.trim() ?? "";
  let udhetimet: Udhetim[];
  try {
    udhetimet = await lexoUdhetimet(nisja || undefined);
  } catch {
    return (
      <main>
        <h1>RideShare</h1>
      <p><Link href="/panel">Hyr / Paneli im</Link></p>
        <p role="alert">Nuk u lidhëm me databazën. Provo përsëri.</p>
        <Link className="action" href="/">Provo përsëri</Link>
      </main>
    );
  }

  return (
    <main>
      <h1>RideShare · Udhëtimet për AAB</h1>
      <p><Link href="/panel">Hyr / Paneli im</Link></p>
      <p>Burimi: Neon · të dhëna fiktive për ushtrime</p>
      <form className="search-form" action="/" method="get">
        <label htmlFor="nisja">Qyteti i nisjes</label>
        <div className="search-controls">
          <input
            id="nisja"
            name="nisja"
            type="search"
            placeholder="p.sh. Gjilan"
            defaultValue={nisja}
          />
          <button className="action" type="submit">Kërko</button>
        </div>
      </form>
      {nisja && (
        <p role="status">
          {nisja} · {udhetimet.length} {udhetimet.length === 1 ? "udhëtim" : "udhëtime"}
        </p>
      )}
      {udhetimet.length === 0 ? (
        <p>{nisja ? `Nuk u gjet udhëtim nga ${nisja}.` : "Nuk ka udhëtime për momentin."}</p>
      ) : (
        <div className="trip-list">
          {udhetimet.map((udhetim) => (
            <KartaUdhetimi key={udhetim.id} udhetim={udhetim} />
          ))}
        </div>
      )}
    </main>
  );
}
