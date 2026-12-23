// Prüft alle festen Fragen der Seiten: gleich viele Angebote, die richtige Antwort steht nicht immer an derselben
// Stelle (Nachtrag 5: Die Runtime mischt Single-Choice nicht).
import { expect, test } from "vite-plus/test";
import { parse } from "yaml";

const seiten = import.meta.glob("../*/*.yaml", { query: "?raw", import: "default", eager: true }) as Record<
  string,
  string
>;
type Block = { type?: string; id?: string; blocks?: Block[]; options?: { correct: boolean }[] };
const alle = (bs: Block[]): Block[] => bs.flatMap((b) => [b, ...alle(b.blocks ?? [])]);
const fragen = Object.values(seiten).flatMap((s) =>
  alle((parse(s) as Block).blocks ?? []).filter((b) => b.type === "single-choice"),
);

test("jede Single-Choice-Frage hat drei Angebote", () => {
  for (const f of fragen) expect(f.options, f.id).toHaveLength(3);
});

test("die richtige Antwort verteilt sich auf alle Stellen", () => {
  const stellen = [0, 0, 0];
  for (const f of fragen) stellen[f.options?.findIndex((o) => o.correct) ?? 0]!++;
  if (fragen.length >= 6) for (const n of stellen) expect(n / fragen.length).toBeLessThanOrEqual(0.5);
});
