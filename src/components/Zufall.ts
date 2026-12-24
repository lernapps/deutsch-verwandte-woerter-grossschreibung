// Zufall mit Seed (derselbe Seed, dieselbe Folge), für alle Generatoren der App. Nie Math.random.
export type Zufall = {
  zahl(): number;
  ganz(n: number): number;
  wahl<T>(xs: readonly T[]): T;
  mische<T>(xs: readonly T[]): T[];
};

export function zufall(seed: number): Zufall {
  let a = (seed * 2654435761) >>> 0;
  const zahl = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const ganz = (n: number) => Math.floor(zahl() * n);
  return {
    zahl,
    ganz,
    wahl: <T>(xs: readonly T[]) => xs[ganz(xs.length)] as T,
    mische: <T>(xs: readonly T[]) => {
      const r = [...xs];
      for (let i = r.length - 1; i > 0; i--) {
        const j = ganz(i + 1);
        [r[i], r[j]] = [r[j] as T, r[i] as T];
      }
      return r;
    },
  };
}

/** Der Text zur id aus den Texten der App, mit gefüllten {Platzhaltern}; unbekannte id: die id selbst. */
export function text(texte: { id: string; text: string }[], id: string, werte: Record<string, string> = {}): string {
  const vorlage = texte.find((t) => t.id === id)?.text ?? id;
  return vorlage.replace(/\{([a-zäöü]+)\}/g, (ganz, name: string) => werte[name] ?? ganz);
}
