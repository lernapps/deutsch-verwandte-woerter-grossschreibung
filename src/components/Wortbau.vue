<script setup lang="ts">
// Wortbau: Stamm antippen, Zusammensetzung zerlegen oder bauen, Vorsilbe und Nachsilbe wählen. Logik: Wortbau.ts.
import { computed, ref, watch } from "vue";
import Wahl from "./Wahl.vue";
import { generate, type Answer } from "./Wortbau.ts";

const props = defineProps<{
  /** stamm, zerlegen, zusammensetzen, drei, vorsilbe oder nachsilbe. @verbatim */
  modus: string;
  /** Die Netze mit Bausteinen (src/data/wortfamilien.yaml). */
  netze?: {
    id: string;
    kern: { wort: string; art: string; artikel?: string; vor?: string; stamm?: string; nach?: string };
    nachbarn: {
      wort: string;
      art: string;
      artikel?: string;
      vor?: string;
      stamm?: string;
      nach?: string;
      verbindungen: string[];
      hinweis?: string;
    }[];
    bauteile?: { vor: string[]; nach: string[] };
  }[];
  /** Die Zusammensetzungen (src/data/). */
  zusammensetzungen?: {
    id: string;
    wort: string;
    artikel: string;
    erst: string;
    erstArtikel: string;
    grund: string;
    fuge: string;
    bedeutung: string;
  }[];
  /** Zusammensetzungen aus drei Wörtern (src/data/dreiteiler.yaml). */
  dreiteiler?: { id: string; wort: string; artikel: string; teile: string[]; falsch: string[]; bedeutung: string }[];
  /** Die Verben mit Vorsilben (src/data/). */
  vorsilben?: { id: string; grund: string; v: string; bedeutung: string; nicht: string }[];
  /** Die abgeleiteten Wörter (src/data/). */
  ableitungen?: { id: string; wort: string; art: string; stamm: string; nach: string }[];
  /** Die Texte der App (src/data/meldungen.yaml). */
  texte: { id: string; text: string }[];
  /** Die Aufgabennummer, die der Explainer gibt. */
  seed: number;
  /** Ob der Explainer die Antwort geprüft hat. */
  checked: boolean;
}>();
const emit = defineEmits<{ answer: [Answer | undefined] }>();

const task = computed(() => generate(props.seed, props));
const marken = ref<number[]>([]);
const schnitt = ref(-1);
const werte = ref<string[]>([]);
watch(
  () => props.seed,
  () => {
    marken.value = [];
    schnitt.value = -1;
    werte.value = [];
  },
);
const t = (key: string) => props.texte.find((x) => x.id === key)?.text ?? key;

function melde(): void {
  const tk = task.value;
  if (tk.modus === "stamm") {
    emit("answer", marken.value.length ? marken.value.map(String) : undefined);
    return;
  }
  const gruppen = tk.gruppen.map((_, i) => werte.value[i] ?? "");
  const a = tk.modus === "zerlegen" ? [schnitt.value < 0 ? "" : String(schnitt.value), ...gruppen] : gruppen;
  emit("answer", a.some((x) => x !== "") ? a : undefined);
}
function tippe(i: number): void {
  marken.value = marken.value.includes(i) ? marken.value.filter((x) => x !== i) : [...marken.value, i];
  melde();
}
function trenne(i: number): void {
  schnitt.value = i;
  melde();
}
function setze(i: number, v: string): void {
  const neu = task.value.gruppen.map((_, k) => werte.value[k] ?? "");
  neu[i] = v;
  werte.value = neu;
  melde();
}
</script>

<template>
  <div class="wortbau">
    <p>{{ task.auftrag }}</p>

    <div v-if="task.modus === 'stamm'" class="buchstaben">
      <button
        v-for="(b, i) in task.buchstaben"
        :key="i"
        type="button"
        class="buchstabe"
        :aria-pressed="marken.includes(i)"
        :aria-label="
          t('bau.buchstabe')
            .replace('{b}', b)
            .replace('{n}', String(i + 1))
        "
        @click="tippe(i)"
      >
        {{ b }}
      </button>
    </div>

    <div v-if="task.modus === 'zerlegen'" class="buchstaben">
      <template v-for="(b, i) in task.buchstaben" :key="i">
        <button
          v-if="i > 1 && i < task.buchstaben.length - 1"
          type="button"
          class="trenner"
          :aria-pressed="schnitt === i"
          :aria-label="
            t('bau.trennen')
              .replace('{a}', task.buchstaben[i - 1] ?? '')
              .replace('{b}', b)
              .replace('{n}', String(i))
          "
          @click="trenne(i)"
        >
          |
        </button>
        <span class="buchstabe-fest">{{ b }}</span>
      </template>
    </div>

    <Wahl
      v-for="(g, i) in task.gruppen"
      :key="g.id"
      :legende="g.legende"
      :optionen="g.optionen"
      :wert="werte[i] ?? ''"
      @wahl="setze(i, $event)"
    />
  </div>
</template>

<style scoped>
.buchstaben {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 2px;
  margin-bottom: 0.75rem;
}
.buchstabe,
.trenner {
  min-width: 2.2rem;
  min-height: 44px;
  font: inherit;
  font-size: 1.3rem;
  color: var(--page-text);
  background: var(--page-background);
  border: 2px solid var(--page-border);
  border-radius: 0.3rem;
  cursor: pointer;
}
.buchstabe[aria-pressed="true"] {
  border: 3px solid var(--page-accent);
  text-decoration: underline;
  font-weight: 700;
}
.trenner {
  min-width: 1.5rem;
  color: var(--page-muted);
  border-style: dashed;
}
.trenner[aria-pressed="true"] {
  border: 3px solid var(--page-accent);
  color: var(--page-accent);
  font-weight: 700;
}
.buchstabe-fest {
  font-size: 1.3rem;
  padding: 0 1px;
}
</style>
