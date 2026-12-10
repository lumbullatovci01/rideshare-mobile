"use client";

import { useEffect, useState, type ComponentType } from "react";

export default function NjoftimetDiferuara() {
  const [Njoftimet, setNjoftimet] = useState<ComponentType | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = () => {
      import("./Njoftimet")
        .then((module) => {
          if (!cancelled) setNjoftimet(() => module.default);
        })
        .catch((error: unknown) => {
          console.error("Nuk u ngarkua moduli i njoftimeve.", error);
        });
    };
    let idleId: number | undefined;
    let timerId: number | undefined;

    if (typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(load, { timeout: 2000 });
    } else {
      timerId = window.setTimeout(load, 0);
    }

    return () => {
      cancelled = true;
      if (idleId !== undefined) window.cancelIdleCallback(idleId);
      if (timerId !== undefined) window.clearTimeout(timerId);
    };
  }, []);

  return Njoftimet ? <Njoftimet /> : null;
}
