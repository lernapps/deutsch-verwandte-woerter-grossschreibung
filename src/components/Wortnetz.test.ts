// Test von Wortnetz (K-14): Netze stimmen in sich, Lösung besteht, Fehler nicht, Meldungen ohne Platzhalter.
import { expect, test } from "vite-plus/test";
import { parse } from "yaml";
import artenRoh from "../data/verbindungsarten.yaml?raw";
import netzeRoh from "../data/wortfamilien.yaml?raw";
import meldungen from "../data/meldungen.yaml?raw";
import { check, describe, generate, reason, solution, teile, wrong, type Netz, type Props } from "./Wortnetz.ts";

const netze: Netz[] = parse(netzeRoh);
const basis = { arten: parse(artenRoh), netze, texte: parse(meldungen), verbindungen: ["wortfamilie", "keine"] };
const verbinden: Props = { ...basis, modus: "verbinden" };
const bauen: Props = { ...basis, modus: "bauen" };

const fertig = (s: string | undefined) => {
  expect(s).toBeTruthy();
  expect(s).not.toMatch(/[{}]/);
};

test("jedes Wort: vor + stamm + nach ergibt das Wort", () => {
  for (const netz of netze)
    for (const k of [netz.kern, ...netz.nachbarn]) {
      expect(
        teile(k)
          .map((t) => t.text)
          .join(""),
      ).toBe(k.wort);
      if (k.stamm) expect(`${k.vor ?? ""}${k.stamm}${k.nach ?? ""}`.toLowerCase()).toBe(k.wort.toLowerCase());
    }
});

test("verbinden: immer sechs Kandidaten, Lösung richtig, falsche Antwort mit Meldung", () => {
  for (let seed = 1; seed <= 300; seed++) {
    const task = generate(seed, verbinden);
    expect(generate(seed, verbinden)).toEqual(task);
    expect(task.kandidaten).toHaveLength(6);
    expect(new Set(task.kandidaten.map((k) => k.wort)).size).toBe(6);
    expect(check(task, solution(task))).toBe(true);
    expect(check(task, wrong(task))).toBe(false);
    fertig(reason(task, wrong(task), verbinden));
    fertig(reason(task, [], verbinden));
    fertig(describe(task, verbinden, "de").task);
    fertig(describe(task, verbinden, "de").solution);
  }
});

test("verbinden: die Zahl der fremden Wörter wechselt", () => {
  const zahlen = new Set<number>();
  for (let seed = 1; seed <= 100; seed++)
    zahlen.add(solution(generate(seed, verbinden)).filter((v) => v === "keine").length);
  expect([...zahlen].sort((a, b) => a - b)).toEqual([2, 3, 4]);
});

test("bauen: jedes echte Wort aus den Angeboten zählt, anderes nicht", () => {
  for (let seed = 1; seed <= 100; seed++) {
    const task = generate(seed, bauen);
    expect(task.vor).toHaveLength(4);
    expect(task.nach).toHaveLength(4);
    let richtig = 0;
    for (const v of task.vor)
      for (const n of task.nach) {
        const antwort = [v || "-", n || "-"];
        if (check(task, antwort)) richtig++;
        else fertig(reason(task, antwort, bauen));
      }
    expect(richtig).toBe(task.treffer.length);
    expect(check(task, solution(task))).toBe(true);
    fertig(describe(task, bauen, "de").solution);
  }
});

test("bauen: jedes Wort aus den angebotenen Bausteinen zählt", () => {
  for (let seed = 1; seed <= 30; seed++) {
    const t = generate(seed, bauen);
    const netz = netze.find((n) => n.id === t.netz)!;
    for (const n of netz.nachbarn) {
      const vor = (n.vor ?? "").toLowerCase();
      const hinten = n.nach ?? "";
      if (n.art !== t.wortart || (!vor && !hinten) || !t.vor.includes(vor) || !t.nach.includes(hinten)) continue;
      expect(check(t, [vor || "-", hinten || "-"]), n.wort).toBe(true);
    }
  }
});
