"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

type Njoftim = {
  id: number;
  kerkesaId: number;
  udhetimId: string;
  lloji: "pranuar" | "refuzuar";
  krijuar: string;
  lexuar: string | null;
};

type Lista = { njoftimet: Njoftim[]; palexuar: number };

const POLL_MS = 5000;

function tekstiI(n: Njoftim) {
  return n.lloji === "pranuar"
    ? "Shoferi e pranoi kerkesen"
    : "Shoferi e refuzoi kerkesen";
}

export default function Njoftimet() {
  const router = useRouter();
  const [visible, setVisible] = useState(false);
  const [items, setItems] = useState<Njoftim[]>([]);
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const [offline, setOffline] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [error, setError] = useState("");
  // null = leximi i pare nuk ka ardhur ende. Pas tij mban ID-te qe i kemi pare.
  const knownIds = useRef<Set<number> | null>(null);

  // Leximi periodik: nje kerkese ne here, i radhes planifikohet pasi mbaron i pari.
  useEffect(() => {
    let closed = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    async function load() {
      try {
        const res = await fetch("/api/njoftimet", { cache: "no-store" });
        if (closed) return;
        if (res.status === 401) {
          setVisible(false); // vizitor: nuk ka njoftime, ndalo leximin
          return;
        }
        if (!res.ok) throw new Error("status");
        const data = (await res.json()) as Lista;
        if (closed) return;

        const known = knownIds.current;
        if (known === null) {
          // Hapja e pare: historia nuk trajtohet si alarm i ri.
          knownIds.current = new Set(data.njoftimet.map((n) => n.id));
        } else {
          const fresh = data.njoftimet.filter(
            (n) => !known.has(n.id) && n.lexuar === null,
          );
          data.njoftimet.forEach((n) => known.add(n.id));
          if (fresh.length === 1) setToast(tekstiI(fresh[0]));
          else if (fresh.length > 1) setToast(`${fresh.length} njoftime te reja`);
        }

        setItems(data.njoftimet);
        setUnread(data.palexuar);
        setVisible(true);
        setOffline(false);
      } catch {
        if (closed) return;
        setOffline(true); // mbaj vlerat e fundit, trego paralajmerimin
      }
      timer = setTimeout(load, POLL_MS);
    }

    load();
    return () => {
      closed = true;
      clearTimeout(timer);
    };
  }, []);

  // Toast-i zhduket vete; lista mbetet.
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  async function openRequest(n: Njoftim) {
    setError("");
    if (n.lexuar === null) {
      try {
        const res = await fetch(`/api/njoftimet/${n.id}/lexuar`, { method: "POST" });
        if (!res.ok) {
          setError("Leximi nuk u ruajt. Provo perseri.");
          return; // mos pretendo sukses: mbetet i palexuar
        }
        // Numri ulet vetem pasi serveri e konfirmoi.
        setItems((list) =>
          list.map((x) => (x.id === n.id ? { ...x, lexuar: new Date().toISOString() } : x)),
        );
        setUnread((c) => Math.max(0, c - 1));
      } catch {
        setError("Nuk u lidhem me serverin. Provo perseri.");
        return;
      }
    }
    setOpen(false);
    router.push(`/kerkesa/${n.kerkesaId}`);
  }

  if (!visible) return null;

  return (
    <div className="njoftimet">
      <button
        type="button"
        className="zilja"
        aria-expanded={open}
        aria-label={`Njoftimet, ${unread} te palexuara`}
        onClick={() => setOpen((o) => !o)}
      >
        🔔 {unread}
      </button>

      {offline && (
        <p className="njoftimet-offline" role="status">
          Po rilidhemi · te dhenat mund te jene te vjetra
        </p>
      )}

      {open && (
        <section className="njoftimet-lista" aria-label="Njoftimet">
          {items.length === 0 && <p>Ende pa njoftime.</p>}
          {items.map((n) => (
            <article
              key={n.id}
              className={n.lexuar === null ? "njoftim njoftim-palexuar" : "njoftim"}
            >
              <small>{n.lexuar === null ? "I PALEXUAR" : "I LEXUAR"}</small>
              <strong>{tekstiI(n)}</strong>
              <small>Kerkesa K-{n.kerkesaId} · udhetimi {n.udhetimId}</small>
              <button type="button" className="action" onClick={() => openRequest(n)}>
                Hap kerkesen K-{n.kerkesaId}
              </button>
            </article>
          ))}
          {error && <p role="alert">{error}</p>}
        </section>
      )}

      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}